# Scripts de données (migration scripts)

Exécutés une seule fois chacun par `medusa db:migrate`, **dans l'ordre alphabétique**,
d'où le préfixe numérique : un nouveau script prend le numéro suivant.

Chaque script doit être idempotent (vérifier si son travail est déjà fait), car un
script renommé est considéré comme nouveau.

| Script | Rôle |
|---|---|
| `01-initial-data-seed` | Région Tunisie (TND), boutique, 4 coffrets, stock, clé publique |
| `02-region-store-policies` | Politiques par défaut de la région |
| `03-add-arabic-translations` | Langue ar-TN et traductions des produits |
| `04-delivery-zones-and-cod` | Zones et tarifs par gouvernorat, paiement à la livraison |
| `05-delivery-companies` | Aramex, First Delivery, livreur de test |
| `06-tunisia-store-policies` | Rétractation 10 jours, délais de livraison (données structurées) |
