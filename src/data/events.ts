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
  schedule: string
  sessions: string[]
  time: string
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
    image: '/assets/event-upcoming-1.jpg',
    imageAlt: 'Hand embroidery workshop on gingham fabric in wooden hoop',
    cardTitle: 'PERSONALISE AND CUSTOMISE :',
    title: 'PERSONALISE AND CUSTOMISE',
    priceInr: 1500,
    taxNote: 'Incl. of all embroidery materials, chai & mithai',
    bullets: [
      '- Hand embroider: your name, a flower, a small motif or something beautiful.',
      '- On Lotus Veda or any garment of your own, even a sneaker.',
    ],
    schedule: 'Wednesday and Saturday, 3.00pm-6.00pm',
    sessions: [
      'Wednesday · 3:00 PM – 6:00 PM',
      'Saturday · 3:00 PM – 6:00 PM',
    ],
    time: '3:00 PM – 6:00 PM IST',
    duration: '3 hours',
    venue:
      'Lotus Veda Jaipur, 3rd Floor, KK Square 2, Prithviraj Rd, C Scheme, Jaipur',
    whatToBring:
      'A Lotus Veda garment or any piece of your own — even a sneaker',
    cta: 'CLICK HERE TO REGISTER',
    description: [
      'Slow down for an unhurried afternoon of hand embroidery inside the Lotus Veda flagship store in Jaipur. Guided by our artisans, you will learn foundational hand-stitching techniques to personalise a piece with your initials, a floral sprig, or a small motif of your choice.',
      'Bring a Lotus Veda garment or a favourite piece from your own wardrobe — a shirt, tote, scarf, or even a pair of canvas sneakers. All hoops, needles, and naturally dyed threads are provided at the studio.',
      'No prior embroidery experience is needed. Come along to learn something new, connect with fellow craft lovers, and enjoy a relaxed afternoon over chai and mithai.',
    ],
  },
  {
    id: 'upcoming-2',
    slug: 'personalise-and-customise-studio',
    image: '/assets/event-upcoming-2.jpg',
    imageAlt:
      'Lotus Veda Jaipur workshop seating space with cotton gadda and cane stools',
    cardTitle: 'PERSONALISE AND CUSTOMISE :',
    title: 'PERSONALISE AND CUSTOMISE',
    priceInr: 1500,
    taxNote: 'Incl. of all embroidery materials, chai & mithai',
    bullets: [
      '- Hand embroider: your name, a flower, a small motif or something beautiful.',
      '- On Lotus Veda or any garment of your own, even a sneaker.',
    ],
    schedule: 'Wednesday and Saturday, 3.00pm-6.00pm',
    sessions: [
      'Wednesday · 3:00 PM – 6:00 PM',
      'Saturday · 3:00 PM – 6:00 PM',
    ],
    time: '3:00 PM – 6:00 PM IST',
    duration: '3 hours',
    venue:
      'Lotus Veda Jaipur, 3rd Floor, KK Square 2, Prithviraj Rd, C Scheme, Jaipur',
    whatToBring:
      'A Lotus Veda garment or any piece of your own — even a sneaker',
    cta: 'CLICK HERE TO REGISTER',
    description: [
      'Gather on our sunlit cotton floor seating in the Lotus Veda Jaipur workshop corner for an intimate hand-embroidery session. Work directly with our craftspeople to design and stitch a personal motif onto fabric.',
      'Whether you choose a Lotus Veda piece or bring a much-loved garment from home, we provide hoops, needles, and curated threads so you can experiment freely at your own pace.',
      'Open to complete beginners and seasoned makers alike — an afternoon rooted in slow craft, conversation, chai, and mithai.',
    ],
  },
]

export function getUpcomingEventBySlug(slug: string): UpcomingEventItem {
  return (
    UPCOMING_EVENTS.find((item) => item.slug === slug) ?? UPCOMING_EVENTS[0]
  )
}
