# Tester Infusette sur Render (plan gratuit)

Un environnement de **test** en ligne, à montrer ou à essayer sur téléphone. Il ne remplace pas la production
([DEPLOIEMENT.md](DEPLOIEMENT.md)). Tout est décrit dans [`render.yaml`](../render.yaml) :

| Élément | Rôle |
|---|---|
| `infusette-db` | PostgreSQL gratuit (1 Go) |
| `infusette-api` | Medusa : API et dashboard (`/app`) |
| `infusette-boutique` | Boutique Next.js |

Pas de Redis : Medusa utilise ses modules en mémoire, suffisants pour un seul serveur de test.

## Mise en ligne

1. Créer un compte sur [render.com](https://render.com) et y relier GitHub, avec accès au dépôt `infusette`.
2. **New → Blueprint**, choisir le dépôt, branche `main`. Render lit `render.yaml`.
3. Saisir les deux valeurs demandées :
   - `ADMIN_EMAIL` : email de connexion au dashboard ;
   - `ADMIN_PASSWORD` : mot de passe **long et réservé à ce test** (le dashboard est accessible à tous sur Internet).
4. **Deploy Blueprint**, en vérifiant que les trois éléments sont sur le plan *Free*.
5. Render indique vite `infusette-api` comme *Live*, mais la base se prépare encore : attendre « Infusette : prêt » dans
   ses journaux, environ 15 minutes la première fois. D'ici là, les deux adresses affichent une page d'attente.
6. Ouvrir l'adresse de `infusette-boutique`, puis `<adresse de infusette-api>/app` pour le dashboard.

Le premier démarrage crée les tables, les 4 coffrets, les zones de livraison, le compte admin et la clé publique
(lanceur `apps/backend/render/start.mjs`, qui répond pendant ce temps à la place de Medusa). Les adresses exactes sont affichées en haut de chaque service : Render ajoute un
suffixe si le nom est déjà pris.

Une fois le compte admin créé, on peut supprimer `ADMIN_PASSWORD` des variables de `infusette-api`.
Changer cette variable plus tard ne change pas le mot de passe du compte.

## Limites du plan gratuit

- **Mise en veille après 15 minutes sans visite.** Au réveil, l'API met 3 à 5 minutes à redémarrer (mesuré en local avec 0,1 CPU). Avant une démonstration,
  ouvrir d'abord `<adresse de infusette-api>/health`, attendre `OK`, puis ouvrir la boutique.
- **La base est supprimée** : elle expire 30 jours après sa création, puis 14 jours de grâce. Aucune sauvegarde.
- **Les images envoyées depuis le dashboard disparaissent** à chaque veille ou redémarrage (pas de disque), sauf avec un
  stockage S3 (`S3_*`, voir `apps/backend/.env.production.example`). Les photos de départ restent.
- **Aucun email ne part** par défaut : Render bloque les ports 25, 465 et 587. Il faut un fournisseur SMTP qui accepte
  un autre port (souvent 2525) et renseigner `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` et `EMAIL_FROM`.
  Les commandes passent normalement sans email.
- **La session du dashboard est perdue** à chaque veille : il faut se reconnecter.
- 750 heures gratuites par mois pour les deux services réunis.

## Mettre à jour

Le déploiement automatique est coupé pour économiser les minutes de construction. Après un `git push` :
**Manual Deploy → Deploy latest commit** sur `infusette-api` et/ou `infusette-boutique`. Les migrations sont relancées
une fois par nouvelle version.

## En cas de problème

| Symptôme | Que faire |
|---|---|
| Page « Nous revenons dans un instant » | L'API démarre encore : attendre `OK` sur `/health`, puis recharger |
| « échec de l'étape… » dans les journaux de `infusette-api` | Le lanceur réessaie 3 fois ; ensuite **Manual Deploy**, la préparation reprend où elle s'est arrêtée |
| « Out of memory » | Passer `infusette-api` à un plan payant avec plus de mémoire, le temps du test |
| Images manquantes | Recharger la page : elles sont redimensionnées à la première visite |

Pour tout arrêter : supprimer les deux services et la base, puis le Blueprint, dans le tableau de bord Render.
