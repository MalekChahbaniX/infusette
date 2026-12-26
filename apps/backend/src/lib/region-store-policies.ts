/**
 * Store policy values kept in each region's `metadata`. The storefront renders
 * the shipping/returns pages and structured data from these keys, and merchants
 * can change them in Settings → Regions → Metadata.
 */
export type RegionStorePolicies = {
  return_window_days: number;
  free_returns: boolean;
  shipping_rate: number;
  handling_days_min: number;
  handling_days_max: number;
  transit_days_min: number;
  transit_days_max: number;
};

/** Tunisie : rétractation 10 jours (loi 2000-83), livraison 1 à 3 jours ouvrables. */
export const DEFAULT_REGION_STORE_POLICIES: RegionStorePolicies = {
  return_window_days: 10,
  free_returns: false,
  shipping_rate: 6,
  handling_days_min: 0,
  handling_days_max: 1,
  transit_days_min: 1,
  transit_days_max: 3,
};
