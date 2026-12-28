import type { DbServicePackage } from '../lib/db'

export interface ServicePackageItem {
  id: string
  number: string
  name: string
  subtitle: string
  priceLabel: string
  unitPriceInr: number | null
  description: string
  bullets: string[]
  closingLines: string[]
}

export const DEFAULT_SERVICE_PACKAGES: ServicePackageItem[] = [
  {
    id: 'refresh',
    number: '01.',
    name: 'REFRESH',
    subtitle: 'Professional Wash & Press',
    priceLabel: '₹450',
    unitPriceInr: 450,
    description:
      'Give your garment a little refresh. We offer professional washing and steam pressing to bring it back looking and feeling its best.',
    bullets: [
      "Drop off your garment at our store, or request a pick-up. We'll collect it within 24 hours.",
      'Available in jaipur only',
      'Turnaround time: 1 week.',
    ],
    closingLines: [],
  },
  {
    id: 'repair',
    number: '02.',
    name: 'REPAIR',
    subtitle: 'Mending & Fixes',
    priceLabel: 'Price on assessment',
    unitPriceInr: null,
    description:
      "A little wear and tear shouldn't mean the end of a good garment. From loose buttons and damaged buttonholes to tears and other everyday fixes, we'll help you mend and make it last.",
    bullets: [
      'Share an image of the garment with us.',
      'Our team will assess the repair and share the estimated cost before proceeding.',
      'We use visible mending wherever possible, making the repair a thoughtful design detail.',
    ],
    closingLines: [
      'Pick-up and drop-off services are available across India and internationally. For pick-ups, please allow up to 7 working days. Additional charges apply to international orders.',
    ],
  },
  {
    id: 'restore',
    number: '03.',
    name: 'RESTORE',
    subtitle: 'Refurbish & Reimagine',
    priceLabel: '₹3,000 onwards',
    unitPriceInr: 3000,
    description:
      'Sometimes, a garment deserves more than a repair. We reimagine and restore your existing pieces through thoughtful interventions such as embroidery, block printing, button changes and other design details.\n\nEach restoration is designed by our team, with the final design determined by us based on the garment.\n\nGive an old favourite a new identity and keep its story going.',
    bullets: [
      'Share images of the garment you would like to restore.',
      'Our team will review the piece and suggest a suitable design intervention.',
      'Drop off your garment at our store or request a pick-up.',
      "We'll share the design changes and pricing before proceeding.",
    ],
    closingLines: [
      'Pick-up and drop-off services are available across India and internationally. For pick-ups, please allow up to 7 working days. Additional charges apply to international orders.',
    ],
  },
]

export function mapDbServicePackage(r: DbServicePackage): ServicePackageItem {
  return {
    id: r.slug,
    number: r.display_number,
    name: r.name,
    subtitle: r.subtitle,
    priceLabel: r.price_label,
    unitPriceInr: r.unit_price_inr,
    description: r.description,
    bullets: r.bullets ?? [],
    closingLines: r.closing_lines ?? [],
  }
}

export function isBookablePackage(pkg: ServicePackageItem): boolean {
  return pkg.id !== 'repair'
}

export function splitDescriptionParagraphs(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
}
