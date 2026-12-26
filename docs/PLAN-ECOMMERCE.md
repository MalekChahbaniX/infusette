# Infusette — Refonte e-commerce : architecture & plan

> Version 1, 11/12/2026. À valider avant de commencer le développement.

## 1. Objectif

Transformer le site vitrine Infusette (Symfony) en **plateforme e-commerce** pour le marché tunisien, avec deux parties :

1. **Boutique client** : rapide, claire, sécurisée, fidèle à la charte graphique.
2. **Dashboard de gestion** : produits, commandes, clients, livraison (sociétés et livreurs), statistiques, et activation/désactivation des fonctionnalités.

Ce qui ne change pas : le nom, le logo, la charte et les textes de la marque.

---

## 2. Stack retenue

| Couche | Technologie | Rôle |
|---|---|---|
| Boutique client | **Next.js 15** (App Router) + **TypeScript** | Pages rendues côté serveur (SEO, vitesse) |
| Style | **Tailwind CSS** | Couleurs et typographies de la charte centralisées |
| Back-end e-commerce | **Medusa.js v2** (Node.js, TypeScript) | Catalogue, stock, panier, commandes, clients, promotions, API |
| Dashboard | **Admin Medusa** étendu avec nos propres pages (React) | Gestion complète + modules Infusette |
| Base de données | **PostgreSQL 16** | Données |
| Cache / files d'attente | **Redis** | Sessions, événements, tâches de fond (emails, SMS) |
| Images | Stockage local sur le VPS (puis S3 si besoin) | Photos produits |
| Déploiement | **Docker Compose** sur le VPS AWS + reverse proxy HTTPS | Géré par toi |

Un seul langage (TypeScript) partout : la boutique, l'API et le dashboard.

### Organisation du code (monorepo)

```
infusette-shop/
├── apps/
│   ├── backend/          # Medusa v2 : API + dashboard admin
│   │   └── src/
│   │       ├── modules/      # Modules métier Infusette (voir §4)
│   │       ├── admin/        # Pages et widgets ajoutés au dashboard
│   │       ├── api/          # Routes API personnalisées
│   │       ├── workflows/    # Logique métier (commande → livraison…)
│   │       └── scripts/seed.ts
│   └── storefront/       # Next.js : site client
│       └── src/
│           ├── app/          # Pages
│           ├── components/
│           └── lib/          # Client API Medusa, utilitaires
├── docker-compose.yml    # Postgres + Redis (dev) / stack complète (prod)
└── docs/
```

---

## 3. Charte graphique (extraite du PDF)

| Nom | Hex | Usage web |
|---|---|---|
| Bleu Canari | `#00545E` | Couleur dominante : titres, boutons principaux, header |
| Vert | `#B7B981` | Couleur dominante : accents, sous-titres, icônes du logo |
| Bleu Foncé | `#00313B` | Fonds sombres, footer, texte fort |
| Beige Clair | `#F5F3EB` | Fond des sections |
| Jaune Clair | `#FFFCF4` | Fond alternatif |
| Nuances | 70 %, 50 %, 20 % de Bleu Canari et de Vert | Contrastes, états hover, bordures |

- **Police** : Montserrat (Light pour le texte, Regular pour les titres, Medium pour les grands titres, Bold en majuscules espacées pour les labels de section).
- **Logo** : on reprend les SVG existants (`logo nav bar.svg`, `logo footer.svg`). Pas de rotation, pas d'effet, pas de changement de couleur. Taille minimale de 60 px.
- **Ton** : doux, bien-être, « Happiness inside », marque pensée par et pour les femmes.
- Les couleurs des coffrets (rose pour Self Care, vert pour Concentration…) peuvent servir d'accent sur chaque fiche produit.

---

## 4. Fonctionnalités

### 4.1 Boutique client

- **Accueil** : vidéo/hero « Pack Self Care Rituals », les 4 coffrets, « Pourquoi Infusette », « À propos », contact.
- **Catalogue** et **fiche produit** : photos (coffret et sachets), description, ingrédients avec leurs bienfaits, nombre de sachets, poids, prix en TND et promotion éventuelle.
- **Recherche « Décrivez vos douleurs »** : mots-clés liés aux coffrets (par exemple « ballonnements » mène au Pack Digestion). Ces liens sont gérés depuis le dashboard.
- **Panier** et **checkout** : livraison ou retrait, adresse tunisienne (24 gouvernorats, délégation, téléphone +216), choix du paiement.
- **Compte client** (facultatif, commande invité possible) : historique et suivi des commandes.
- **Suivi de commande** par numéro et téléphone.
- **Pages légales** : CGV, livraison et retours, confidentialité.
- Emails et/ou SMS de confirmation et de changement de statut.

### 4.2 Paiement

| Méthode | Statut |
|---|---|
| Paiement à la livraison (COD) | Disponible dès le lancement |
| Konnect | Module prêt, activé quand la clé API sera fournie |
| Flouci | Module prêt, activé quand la clé API sera fournie |
| ClicToPay (SMT) | Prévu, ajouté après accord du service |

Les clés API vont uniquement dans `.env`, jamais dans le code. Chaque méthode s'active ou se désactive depuis le dashboard.

### 4.3 Dashboard

| Domaine | Ce qu'on peut faire | Origine |
|---|---|---|
| Produits | Créer, modifier, archiver ; prix, promotions, images, stock | Medusa natif |
| Commandes | Liste, filtres, statut, annulation, remboursement, facture | Medusa natif + extensions |
| Clients | Fiches, historique, notes | Medusa natif |
| Promotions | Codes promo, remises | Medusa natif |
| Livraison | Zones et tarifs par gouvernorat, sociétés de livraison, livreurs | **Module Infusette** |
| Livreurs | Fiche, téléphone, zone, assignation aux commandes, suivi | **Module Infusette** |
| Sociétés de livraison | Contrat, tarifs, commandes confiées, bordereaux, rapprochement des encaissements COD | **Module Infusette** |
| Fonctionnalités | Interrupteurs on/off : modes de paiement, comptes clients, recherche par douleurs, promotions, avis… | **Module Infusette** |
| Statistiques | CA, commandes par statut, panier moyen, top produits, ventes par gouvernorat, taux de retour COD | **Module Infusette** |
| Utilisateurs admin | Comptes et rôles (admin, gestionnaire, logistique) | Medusa natif + rôles |

---

## 5. Sécurité et performance

- HTTPS partout, en-têtes de sécurité (CSP, HSTS), cookies `httpOnly`.
- Validation de toutes les entrées (zod), limitation de débit sur la connexion, le checkout et la recherche.
- Webhooks de paiement vérifiés (signature et montant recalculé côté serveur).
- Secrets dans `.env`, jamais commités ; dépendances surveillées.
- Sauvegarde quotidienne de PostgreSQL.
- Boutique : images optimisées (WebP/AVIF), pages en cache, objectif Lighthouse ≥ 90.

---

## 6. Catalogue de départ (dossier `products/`)

| Produit | Contenu | Poids | Images | Prix |
|---|---|---|---|---|
| Pack Self Care Rituals | 28 sachets (1 par jour du cycle) | 84 g | Box + sachets « Jour 01/28 » | **à fournir** |
| Pack Digestion | 15 sachets | 90 g | Box + sachet | **à fournir** |
| Pack Relaxation | 15 sachets | 90 g | Box + sachet | **à fournir** |
| Pack Concentration | 15 sachets | 90 g | Box + sachet « Vitalité mentale » | **à fournir** |

Les descriptions, ingrédients et mots-clés « douleurs » viennent de `infusette texte.docx`.

---

## 7. Plan de développement

| Phase | Contenu | Résultat |
|---|---|---|
| **0. Fondations** | Monorepo, Medusa v2, Next.js, Postgres + Redis, Tailwind avec la charte | Projet qui démarre en local |
| **1. Catalogue & vitrine** | Région Tunisie (TND), seed des 4 coffrets, accueil, catalogue, fiche produit, recherche par douleurs | Site consultable |
| **2. Panier & commande** | Panier, checkout tunisien, paiement à la livraison, frais par gouvernorat, emails | Première commande possible |
| **3. Dashboard de base** | Produits, commandes, clients, module **Fonctionnalités** (on/off) | Gestion quotidienne |
| **4. Livraison** | Modules sociétés de livraison et livreurs, assignation, statuts, bordereaux, rapprochement COD | Logistique complète |
| **5. Paiement en ligne** | Konnect, Flouci (et ClicToPay plus tard), webhooks | Activation dès réception des clés |
| **6. Statistiques** | Tableaux de bord et exports | Pilotage |
| **7. Mise en production** | Durcissement sécurité, performance, Docker prod, sauvegardes, doc | Prêt pour le VPS |

---

## 8. Points à confirmer

1. **Prix** de chaque coffret en TND (non trouvés dans les fichiers) et stock de départ.
2. **Langues** : français uniquement, ou français et arabe (et anglais) ?
3. **Livraison** : sociétés déjà utilisées (noms), tarifs, livraison gratuite au-delà d'un montant ?
4. **Commande invité** autorisée, ou compte client obligatoire ?
5. **Dossier du nouveau projet** : `C:\Users\Malek\Desktop\Infusette\infusette-shop` ?
6. **Docker** n'est pas installé sur ce PC. On installe Docker Desktop pour avoir Postgres et Redis en local, ou on installe PostgreSQL et Redis directement ?
