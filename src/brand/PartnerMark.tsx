// ============================================================
// Partner mark (spec 18 / 30).
// Verified official logos were not supplied, so each partner is rendered as
// a typographic wordmark in its declared brand colour — no fabricated logo
// marks and no invented claims. Swap in `logo` when the real asset arrives.
// ============================================================

import type { Partner } from '@/data/site'

export function PartnerMark({ partner }: { partner: Partner }) {
  return (
    <span
      className="sp-frame__mark"
      style={{ ['--brand' as string]: partner.brand, color: partner.brand }}
      aria-label={partner.name}
    >
      {partner.name}
    </span>
  )
}
