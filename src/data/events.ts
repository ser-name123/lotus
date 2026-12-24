export interface UpcomingEventItem {
  id: string
  slug: string
  image: string
  imageAlt: string
  cardTitle: string
  title: string
  priceInr: number
  taxNote: string
  bullets: string[]
  dateRange: string
  timeRange: string
  sessions: string[]
  duration: string
  venue: string
  whatToBring: string
  cta: string
  description: string[]
}

export const UPCOMING_EVENTS: UpcomingEventItem[] = [
  {
    id: 'upcoming-1',
    slug: 'personalise-and-customise',
    image: '/assets/event-upcoming-2.jpg',
    imageAlt:
      'Lotus Veda Jaipur workshop seating space with cotton gadda and cane stools',
    cardTitle: 'PERSONALISE AND CUSTOMISE :',
    title: 'PERSONALISE / CUSTOMISE',
    priceInr: 1500,
    taxNote: 'Incl. of all embroidery materials',
    bullets: [
      '• Hand embroider: your name, a flower, a small motif or something beautiful.',
      '• On Lotus Veda or any garment of your own, even a sneaker.',
    ],
    dateRange: '14th January - 18th January',
    timeRange: '3.00pm-6.00pm',
    sessions: [
      '14th January · 3:00 PM – 6:00 PM',
      '15th January · 3:00 PM – 6:00 PM',
      '16th January · 3:00 PM – 6:00 PM',
      '17th January · 3:00 PM – 6:00 PM',
      '18th January · 3:00 PM – 6:00 PM',
    ],
    duration: '3 hours',
    venue:
      'Lotus Veda Jaipur, 3rd Floor, KK Square 2, Prithviraj Rd, C Scheme, Jaipur',
    whatToBring:
      'A Lotus Veda garment or any piece of your own — even a sneaker',
    cta: 'CLICK HERE TO REGISTER',
    description: [
      'Slow down for an unhurried afternoon of hand embroidery inside the Lotus Veda flagship store in Jaipur. Guided by our artisans, you will learn foundational hand-stitching techniques to personalise a piece with your initials, a floral sprig, or a small motif of your choice.',
      'Bring a Lotus Veda garment or a favourite piece from your own wardrobe — a shirt, tote, scarf, or even a pair of canvas sneakers. All hoops, needles, and threads are provided at the studio.',
      'No prior embroidery experience is needed. Come along to learn something new, connect with fellow craft lovers, and enjoy a relaxed afternoon.',
    ],
  },
]

export function getUpcomingEventBySlug(slug: string): UpcomingEventItem {
  return (
    UPCOMING_EVENTS.find((item) => item.slug === slug) ?? UPCOMING_EVENTS[0]
  )
}
