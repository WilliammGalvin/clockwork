/**
 * Maker brand (§12 slug) for each notable timepiece (§11), where the
 * timepiece is that brand's. Harrison H4 has no §12 brand entry and is
 * absent. Templates resolve both slugs against their collections and
 * render a link only when both sides resolve.
 */
export const TIMEPIECE_BRAND_SLUG: Record<string, string> = {
  'breguet-tourbillon': 'breguet',
  'cartier-santos': 'cartier',
  'jaeger-lecoultre-reverso': 'jaeger-lecoultre',
  'longines-hour-angle': 'longines',
  'omega-speedmaster': 'omega',
  'rolex-oyster': 'rolex',
  'seiko-quartz-astron-35sq': 'seiko',
};

/** Timeline slug whose entry is the same event as the given timepiece. */
export const TIMELINE_TIMEPIECE_SLUG: Record<string, string> = {
  '1759-harrison-h4': 'harrison-h4',
  '1801-breguet-tourbillon': 'breguet-tourbillon',
  '1969-seiko-quartz-astron': 'seiko-quartz-astron-35sq',
};
