# Mise en production d'Infusette (VPS)

Tout tourne dans Docker sur un seul serveur :

| Service | Rôle |
|---|---|
| `caddy` | Reçoit le trafic (ports 80/443), certificats HTTPS automatiques (Let's Encrypt), compression |
| `storefront` | Boutique Next.js — `https://infusette.tn` |
| `backend` | API Medusa + dashboard — `https://api.infusette.tn/app` |
| `postgres` | Base de données (pas exposée sur Internet) |
| `redis` | Événements, tâches, sessions |
| `backup` | Sauvegarde quotidienne de la base et des images |

Fichiers : `docker-compose.prod.yml`, `deploy/` (Caddyfile, sauvegarde, restauration, modèle de configuration), `apps/*/Dockerfile`.

---

## 1. Ce qu'il faut

- Un VPS **Ubuntu 24.04**, 2 vCPU et **4 Go de RAM** minimum (la construction des images est l'étape la plus gourmande), 40 Go de disque.
- Le nom de domaine (ex. `infusette.tn`) et l'accès à sa zone DNS.
- Un fournisseur d'emails SMTP (Brevo, Mailjet, Amazon SES…) avec le domaine vérifié (SPF/DKIM), pour que les confirmations de commande n'arrivent pas en spam.

## 2. Préparer le serveur (une seule fois)

```bash
# Utilisateur non-root avec sudo, connexion par clé SSH
adduser infusette && usermod -aG sudo infusette
# (copier sa clé publique dans /home/infusette/.ssh/authorized_keys)

# Désactiver la connexion SSH par mot de passe et en root
sudo sed -i 's/^#\?PasswordAuthentication.*/PasswordAuthentication no/; s/^#\?PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config
sudo systemctl restart ssh

# Pare-feu : SSH + web uniquement
sudo ufw allow OpenSSH && sudo ufw allow 80/tcp && sudo ufw allow 443/tcp && sudo ufw allow 443/udp
sudo ufw enable

# Mises à jour de sécurité automatiques + protection contre les attaques SSH
sudo apt update && sudo apt install -y unattended-upgrades fail2ban git
sudo dpkg-reconfigure -plow unattended-upgrades

# Docker (script officiel) puis droits pour l'utilisateur
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker infusette   # se reconnecter ensuite
```

Sur AWS, ouvrir aussi les ports 80 et 443 dans le **Security Group** de l'instance (et garder 22 limité à votre IP si possible).

## 3. DNS

Chez le registraire du domaine, enregistrements de type **A** vers l'IP publique du VPS :

| Nom | Type | Valeur |
|---|---|---|
| `infusette.tn` | A | IP du VPS |
| `www.infusette.tn` | A | IP du VPS |
| `api.infusette.tn` | A | IP du VPS |

Attendre que `ping api.infusette.tn` réponde avec la bonne IP avant le premier démarrage (sinon Let's Encrypt échoue).

## 4. Installer le code et configurer

```bash
git clone <URL du dépôt> infusette-shop && cd infusette-shop

cp deploy/.env.example deploy/.env
cp apps/backend/.env.production.example apps/backend/.env.production

# Générer les secrets (à coller dans les fichiers)
openssl rand -hex 24   # POSTGRES_PASSWORD        → deploy/.env
openssl rand -hex 32   # JWT_SECRET               → apps/backend/.env.production
openssl rand -hex 32   # COOKIE_SECRET            → apps/backend/.env.production
openssl rand -hex 32   # AUTH_MFA_ENCRYPTION_KEY  → apps/backend/.env.production

nano deploy/.env                     # domaines, ACME_EMAIL, mot de passe base
nano apps/backend/.env.production    # secrets, SMTP
chmod 600 deploy/.env apps/backend/.env.production
```

Le backend refuse de démarrer si un secret manque ou fait moins de 32 caractères.

## 5. Premier démarrage

```bash
alias infu='docker compose -f docker-compose.prod.yml --env-file deploy/.env'   # à mettre dans ~/.bashrc

infu up -d --build          # 10 à 15 min la première fois (construction des images)
infu ps                     # tous les services doivent être « healthy » / « running »
infu logs -f backend        # migrations puis « Server is ready »
```

Au premier démarrage, les migrations créent la région Tunisie, les 4 coffrets, la version arabe, les zones et tarifs de livraison, le paiement à la livraison, Aramex / First Delivery et un « Livreur test ».

**Créer le compte administrateur** (mot de passe long, gardé dans un gestionnaire de mots de passe) :

```bash
infu exec backend /app/node_modules/.bin/medusa user -e votre@email.tn -p 'MotDePasseTrèsLong'
```

**Relier la boutique au backend** (clé publique, pas un secret) :

```bash
infu exec backend /app/node_modules/.bin/medusa exec ./src/scripts/publishable-key.js
# copier le token affiché dans deploy/.env : MEDUSA_PUBLISHABLE_KEY=pk_…
infu up -d storefront
```

Vérifier : `https://infusette.tn` (boutique), `https://api.infusette.tn/app` (dashboard), `https://api.infusette.tn/health` (doit répondre `OK`).

## 6. Mettre à jour le site

```bash
cd infusette-shop
infu exec backup sh /backup.sh now     # sauvegarde avant mise à jour
git pull
infu up -d --build                     # reconstruit et redémarre ; migrations automatiques
infu logs -f backend
```

Revenir en arrière : `git log` pour trouver la version précédente, `git checkout <commit>`, puis `infu up -d --build`. Si la mise à jour contenait une migration de base, restaurer aussi la sauvegarde faite juste avant (section 7).

## 7. Sauvegardes et restauration

- Le service `backup` sauvegarde **chaque nuit à 3 h** (heure de Tunis) la base (`infusette-db-….dump`) et les images envoyées (`infusette-uploads-….tar.gz`) dans `deploy/backups/`, conservées **14 jours** (`BACKUP_RETENTION_DAYS`).
- Sauvegarde immédiate : `infu exec backup sh /backup.sh now`
- **Copie hors du serveur (indispensable)** : si le VPS est perdu, ses sauvegardes aussi. Par exemple vers S3, chaque nuit à 4 h (crontab de l'utilisateur) :

  ```bash
  0 4 * * * aws s3 sync ~/infusette-shop/deploy/backups s3://infusette-backups/ --delete
  ```

- Restaurer (remplace la base actuelle, demande confirmation) :

  ```bash
  sh deploy/restore.sh deploy/backups/infusette-db-2027-01-15_0300.dump deploy/backups/infusette-uploads-2027-01-15_0300.tar.gz
  ```

Tester une restauration de temps en temps (par exemple sur un second petit serveur) : une sauvegarde jamais restaurée n'est pas une sauvegarde.

## 8. Surveiller

- Journaux : `infu logs -f backend`, `infu logs -f storefront`, `infu logs -f caddy`, `infu logs backup`.
- Espace disque : `df -h` et `docker system df` ; nettoyer les anciennes images : `docker image prune -f`.
- Surveillance externe gratuite (UptimeRobot, Better Stack…) sur `https://infusette.tn` et `https://api.infusette.tn/health`, avec alerte par email / SMS.

## 9. Sécurité en place

- HTTPS partout (certificats renouvelés automatiquement), HSTS, compression.
- Base de données et Redis inaccessibles depuis Internet ; conteneurs lancés sans droits root.
- Backend : refuse de démarrer sans secrets solides ; cookies du dashboard `Secure` + `HttpOnly` ; CORS limité aux deux domaines.
- Limitation des requêtes par IP : connexion / mot de passe (10 / 15 min), inscription (5 / h), validation de commande (10 / 10 min), création de panier (60 / 10 min).
- Boutique : en-têtes de sécurité (CSP, anti-iframe, nosniff, Referrer-Policy, Permissions-Policy).
- Interrupteurs du dashboard (« Fonctionnalités ») appliqués aussi côté API.

À faire de votre côté : mot de passe admin long et unique, accès SSH par clé uniquement, comptes admin nominatifs (un par personne, à supprimer au départ d'une personne), mises à jour régulières (section 6).

## 10. Checklist avant d'ouvrir la boutique

- [ ] Prix, stocks et descriptions réels dans le dashboard (les valeurs actuelles sont des valeurs de test).
- [ ] Tarifs de livraison réels par zone (*Settings → Locations & Shipping*).
- [ ] Sociétés de livraison et livreurs réels (*Livraisons → Livreurs & sociétés*) ; supprimer le « Livreur test ».
- [ ] SMTP configuré et testé : passer une commande et vérifier la réception de l'email (et qu'il n'est pas en spam).
- [ ] Pages légales relues (textes dans `apps/storefront/src/lib/content/legal.ts`, modèles adaptés au droit tunisien à faire valider).
- [ ] Coordonnées de la page Contact : `STORE_PHONE`, `STORE_WHATSAPP`, `STORE_EMAIL`, `STORE_ADDRESS` dans `deploy/.env` (relues au démarrage : `infu up -d storefront`).
- [ ] `CONTACT_EMAIL` dans `apps/backend/.env.production` : adresse qui reçoit les messages du formulaire ; envoyer un message de test.
- [ ] Liens Facebook / Instagram (`FACEBOOK_URL`, `INSTAGRAM_URL` dans `deploy/.env`, puis `infu up -d --build storefront`).
- [ ] Interrupteurs « Fonctionnalités » vérifiés (comptes clients, codes promo, arabe…).
- [ ] Commande de test complète sur le vrai domaine, en FR et en AR, puis l'annuler.
- [ ] Sauvegarde hors serveur en place et une restauration testée.
- [ ] Surveillance externe configurée.
- [ ] Plus tard : clés Konnect / Flouci (phase 5).
