# Infusette Shop

Boutique e-commerce Infusette (marché tunisien, TND) : site client + dashboard de gestion.

- **Backend + dashboard** : [Medusa v2](https://docs.medusajs.com) — `apps/backend`
- **Boutique client** : Next.js 16 + Tailwind — `apps/storefront`
- **Données** : PostgreSQL 16 + Redis 7 via Docker (`docker-compose.yml`)
- **Charte graphique** : `brand/` (logos, `tokens.js` = couleurs et polices)
- **Plan du projet** : [docs/PLAN-ECOMMERCE.md](docs/PLAN-ECOMMERCE.md)

## Prérequis

- Node.js ≥ 22.23
- Docker Desktop (lancé)

## Premier démarrage

```bash
# 1. Base de données et Redis
docker compose up -d

# 2. Dépendances
npm install

# 3. Tables + données de départ (boutique, région Tunisie, 4 coffrets, Aramex, First Delivery)
cd apps/backend
npx medusa db:migrate

# 4. Compte administrateur du dashboard
npx medusa user -e admin@infusette.tn -p <mot-de-passe>
cd ../..
```

> Sur ce PC, le compte est déjà créé : identifiants dans `ADMIN-LOCAL.txt` (non versionné).

5. Copier la **clé API publishable** (Dashboard → Paramètres → Publishable API Keys → « Storefront Infusette »)
   dans `apps/storefront/.env.local` : `NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY=pk_...`

## Développement au quotidien

```bash
docker compose up -d      # si les conteneurs ne tournent pas
npm run dev               # backend + boutique
```

| Service | URL |
|---|---|
| Boutique | http://localhost:8000 |
| Dashboard | http://localhost:9000/app |
| API | http://localhost:9000 |
| PostgreSQL (Docker) | localhost:**5440** — user `infusette` / base `infusette` |
| Redis (Docker) | localhost:**6380** |

Les ports 5440 et 6380 évitent le conflit avec PostgreSQL 17/19 et Redis déjà installés sur le PC.

## Où est quoi

| Besoin | Emplacement |
|---|---|
| Données de départ (produits, prix test, livraison) | `apps/backend/src/migration-scripts/01-initial-data-seed.ts` (scripts numérotés, exécutés dans l'ordre) |
| Photos produits | `apps/backend/static/products/` |
| Modules métier (livreurs, fonctionnalités, stats…) | `apps/backend/src/modules/` |
| Pages ajoutées au dashboard | `apps/backend/src/admin/` |
| Pages de la boutique | `apps/storefront/src/app/` et `src/modules/` |
| Couleurs / polices | `brand/tokens.js` |

Conventions de code et commandes détaillées : [AGENTS.md](AGENTS.md).

## Données de test

Prix et stocks sont **fictifs** (Self Care Rituals 89 TND, autres coffrets 45 TND, 100 unités chacun ;
livraison par zone : Grand Tunis 6/7 TND, Nord & Sahel 7/8 TND, Centre & Sud 8/9 TND pour First Delivery/Aramex).
À modifier depuis le dashboard. Code promo de test en local : `TEST10` (−10 %), créé à la main, à supprimer avant la production.

## Langues (FR / AR)

- **Textes de l'interface** : `apps/storefront/src/lib/i18n/dictionaries/fr.ts` et `ar.ts` (TypeScript vérifie que les deux ont les mêmes clés).
- **Contenu produit** (titre, sous-titre, description) : français dans Medusa, arabe dans le module Translation (locale `ar-TN`), modifiable depuis le dashboard.
- **Ingrédients, points forts, symptômes** : métadonnées produit (`metadata.ingredients`, `metadata.symptoms`…), version arabe sous `metadata.ar`.
- La langue est stockée dans le cookie `_medusa_locale` (`fr-FR` par défaut, `ar-TN`) ; en arabe la page passe en `dir="rtl"` avec la police Tajawal.
- **Recherche par symptôme** (`/search?q=…`) : `src/lib/i18n/product-content.ts`, insensible aux accents et aux signes diacritiques arabes.
- Liens Facebook / Instagram du pied de page : `NEXT_PUBLIC_FACEBOOK_URL` / `NEXT_PUBLIC_INSTAGRAM_URL` dans `apps/storefront/.env.local`.

## Commande (phase 2)

- **Checkout** en 3 étapes : coordonnées (gouvernorat, délégation, téléphone +216) → livraison & paiement → confirmation. Commande sans compte possible.
- **Paiement à la livraison** : fournisseur Medusa `pp_cod_cod` (`apps/backend/src/modules/payment-cod`). La commande est « autorisée » à la création ; on « capture » le paiement depuis le dashboard quand le livreur a encaissé.
- **Frais de livraison par gouvernorat** : 3 zones (Grand Tunis, Nord & Sahel, Centre & Sud) × 2 transporteurs de test. Tarifs modifiables dans le dashboard : *Settings → Locations & Shipping → Entrepôt Infusette*. La liste des gouvernorats et leur zone : `apps/backend/src/lib/gouvernorats.ts`.

  | Zone | Aramex | First Delivery |
  |---|---|---|
  | Grand Tunis (Tunis, Ariana, Ben Arous, Manouba) | 7 DT | 6 DT |
  | Nord & Sahel | 8 DT | 7 DT |
  | Centre & Sud | 9 DT | 8 DT |

- **Email de confirmation** (FR/AR selon la langue du client) : `apps/backend/src/subscribers/order-placed.ts` et `src/modules/notification-smtp`. Renseigner `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM` dans `apps/backend/.env` ; sans SMTP, les emails sont enregistrés dans `apps/backend/.emails/` (ouvrables dans un navigateur).

## Dashboard (phase 3)

- **Fonctionnalités** (menu de gauche du dashboard) : interrupteurs on/off appliqués sur le site en moins de 30 s, sans redémarrage.
  - Boutique : mode maintenance, version arabe, recherche par symptôme.
  - Clients : comptes clients, codes promo, email de confirmation.
  - Paiement : paiement à la livraison, Konnect, Flouci.
  - Le backend les fait respecter aussi (API refusée si la fonction est coupée), pas seulement l'affichage.
  - Ajouter un interrupteur : `apps/backend/src/modules/feature-toggle/definitions.ts`, puis `getFeatures()` côté storefront (`src/lib/data/features.ts`).
- **Fiche produit → « Contenu Infusette »** : sachets, poids, ingrédients, points forts et symptômes (recherche) en français et en arabe.
- **Commande → « Livraison Infusette »** : gouvernorat, téléphone cliquable, note de livraison, montant à encaisser.

## Livraisons (phase 4)

Menu **Livraisons** du dashboard (module `apps/backend/src/modules/delivery`).

- **Chaque commande crée une livraison « À préparer »** (`src/subscribers/order-delivery.ts`). La société est trouvée d'après le mode de livraison choisi (son « code » ou son nom doit apparaître dans le nom de l'option). Une commande annulée annule sa livraison.
- **Statuts** : À préparer → Prête → En cours de livraison → Livrée, avec Échec (nouvelle tentative possible), Retournée, Annulée. Les passages interdits sont refusés.
  - « Remis au livreur » crée l'expédition dans la commande Medusa (commande « Expédiée »).
  - « Livrée et encaissée » marque la commande comme livrée et le paiement à la livraison comme encaissé.
- **Bordereaux** : bouton sur la fiche livraison, ou sélection multiple dans la liste (format A5, montant à encaisser en gros).
- **Livreurs & sociétés** : ajout, modification, activation, zones (gouvernorats) des livreurs. Une société ou un livreur qui a déjà des livraisons se désactive au lieu d'être supprimé.
- **Encaissements** : argent en route, argent encaissé par chaque livreur / société et pas encore reversé ; on coche les commandes reçues et on pointe le versement avec une référence.
- Sociétés de test : Aramex et First Delivery, plus un « Livreur test » à modifier ou supprimer.

## Statistiques (phase 6)

Menu **Statistiques** du dashboard (`apps/backend/src/admin/routes/stats`, API `GET /admin/stats`).

- Période : 7 / 30 / 90 jours, ce mois, cette année ou dates libres (heure de Tunis), comparée à la période précédente de même durée.
- Chiffre d'affaires, commandes, panier moyen, coffrets vendus, clientes ; graphique par jour (par mois au-delà de 92 jours) avec vue tableau.
- Coffrets les plus vendus, ventes par gouvernorat, modes de paiement, langue (FR/AR).
- Livraisons : taux de réussite, délai moyen commande → livraison, performance par société.
- Les commandes annulées ne sont pas comptées. Montants TTC, livraison comprise.
- **Exports CSV** (Excel, séparateur « ; ») de la période : commandes, livraisons, clientes (`GET /admin/exports/orders|deliveries|customers?from=&to=`).

## Compte client

Pages `/{pays}/account` en français et en arabe (textes dans `t.account` des dictionnaires) :
connexion, inscription, profil (nom, téléphone), adresses tunisiennes (gouvernorat), commandes
avec statut de livraison et de paiement. Les téléphones sont normalisés (`+216 …`) et la
première adresse enregistrée pré-remplit le checkout. Désactivable via « Comptes clients »
dans le dashboard.

## Pages d'information et contact

- **Livraison, retours, CGV, confidentialité** (`/{pays}/shipping`, `returns`, `terms`, `privacy`) : textes FR/AR dans
  `apps/storefront/src/lib/content/legal.ts` (date de mise à jour : `LEGAL_UPDATED`). Ce sont des **modèles adaptés au
  droit tunisien** (loi 2000-83, loi organique 2004-63) : à faire relire avant l'ouverture.
- La page Livraison affiche les tarifs réels par zone via `GET /store/delivery-rates` (lu depuis *Settings → Locations & Shipping*).
- **Contact** (`/{pays}/contact`) : formulaire → `POST /store/contact` (anti-robot, 5 messages/heure/IP) → email à
  `CONTACT_EMAIL` (backend). Coordonnées affichées : `STORE_PHONE`, `STORE_WHATSAPP`, `STORE_EMAIL`, `STORE_ADDRESS`
  (storefront, lues au démarrage ; vide = ligne masquée).
- Pages 404, collections et catégories traduites ; en arabe, les titres produits du panier et des commandes sont traduits.

## Test en ligne sur Render

Environnement de test gratuit décrit par `render.yaml` : guide dans [docs/RENDER.md](docs/RENDER.md).

## Mise en production (phase 7)

Tout est décrit dans [docs/DEPLOIEMENT.md](docs/DEPLOIEMENT.md) : préparation du serveur, DNS,
fichiers `deploy/.env` et `apps/backend/.env.production`, premier démarrage, mises à jour,
sauvegardes et restauration.

- Stack : `docker-compose.prod.yml` (Postgres, Redis, backend, boutique, Caddy pour le HTTPS, sauvegardes quotidiennes).
- Sécurité : secrets vérifiés au démarrage, cookies sécurisés, en-têtes (CSP, HSTS…), limite de tentatives sur connexion, inscription et paiement.
- Base distante avec TLS (ex. AWS RDS) : `DATABASE_SSL=true` dans `apps/backend/.env.production`.
- Images produits sur S3 : renseigner `S3_BUCKET` et les clés (sinon stockage local sauvegardé).
