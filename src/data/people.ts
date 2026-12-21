export interface TeamMember {
  id: string
  image: string
  name: string
  occupation: string
  tenure?: string
}

export interface CraftPhoto {
  id: string
  src: string
  alt: string
}

// Team portraits from local Drive folder (D:\drive-download-20261221T123450Z-1-001)
// Update names & occupations here anytime; more people can be appended directly to this list.
export const TEAM_LEADERSHIP: TeamMember[] = [
  {
    id: 'team-12',
    image: '/assets/people/team-12.jpg',
    name: 'Chetan Daruka',
    occupation: 'Founder',
  },
  {
    id: 'team-02',
    image: '/assets/people/team-02.jpg',
    name: 'Lotus Veda Team',
    occupation: 'Design & Textiles',
  },
  {
    id: 'team-03',
    image: '/assets/people/team-03.jpg',
    name: 'Lotus Veda Team',
    occupation: 'Studio & Craft',
  },
]

export const TEAM_ROW_TWO: TeamMember[] = [
  {
    id: 'team-04',
    image: '/assets/people/team-04.jpg',
    name: 'Lotus Veda Artisan',
    occupation: 'Tailor',
    tenure: '4 years',
  },
  {
    id: 'team-05',
    image: '/assets/people/team-05.jpg',
    name: 'Lotus Veda Artisan',
    occupation: 'Embroidery Artisan',
  },
  {
    id: 'team-06',
    image: '/assets/people/team-06.jpg',
    name: 'Lotus Veda Artisan',
    occupation: 'Master Tailor',
  },
]

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'team-07',
    image: '/assets/people/team-07.jpg',
    name: 'Lotus Veda Artisan',
    occupation: 'Handloom Weaver',
  },
  {
    id: 'team-08',
    image: '/assets/people/team-08.jpg',
    name: 'Lotus Veda Artisan',
    occupation: 'Quality Checker',
  },
  {
    id: 'team-09',
    image: '/assets/people/team-09.jpg',
    name: 'Lotus Veda Artisan',
    occupation: 'Block Printer',
  },
  {
    id: 'team-10',
    image: '/assets/people/team-10.jpg',
    name: 'Lotus Veda Artisan',
    occupation: 'Studio Manager',
  },
  {
    id: 'team-11',
    image: '/assets/people/team-11.jpg',
    name: 'Lotus Veda Artisan',
    occupation: 'Natural Dyer',
  },
  {
    id: 'team-01',
    image: '/assets/people/team-01.jpg',
    name: 'Lotus Veda Artisan',
    occupation: 'Pattern Maker',
  },
]

export const CRAFT_ESSAY_TOP: CraftPhoto[] = [
  {
    id: 'craft-01',
    src: '/assets/people/craft-01.jpg',
    alt: 'Artisan hands dyeing natural cotton in an indigo vat',
  },
  {
    id: 'craft-02',
    src: '/assets/people/craft-02.jpg',
    alt: 'Hands weaving fine yarn on a traditional handloom',
  },
]

export const CRAFT_ESSAY_PAIR_ONE: CraftPhoto[] = [
  {
    id: 'craft-03',
    src: '/assets/people/craft-03.jpg',
    alt: 'Hand-carved wooden block-printing blocks on studio shelves',
  },
  {
    id: 'craft-04',
    src: '/assets/people/craft-04.jpg',
    alt: 'Artisans conversing on woven charpais in the courtyard',
  },
]

export const CRAFT_ESSAY_FEATURE: CraftPhoto = {
  id: 'craft-05',
  src: '/assets/people/craft-05.jpg',
  alt: 'Pouring deep natural indigo dye in the workshop',
}

export const CRAFT_ESSAY_MOSAIC: CraftPhoto[] = [
  {
    id: 'craft-06',
    src: '/assets/people/craft-06.jpg',
    alt: 'Indigo-dyed handloom fabrics drying in sunlight',
  },
  {
    id: 'craft-07',
    src: '/assets/people/craft-07.jpg',
    alt: 'Wooden thread bobbins resting on handstitched quilt',
  },
  {
    id: 'craft-08',
    src: '/assets/people/craft-08.jpg',
    alt: 'Block-printed indigo textile swatch on sandstone',
  },
  {
    id: 'craft-09',
    src: '/assets/people/craft-09.jpg',
    alt: 'Artisan hand-embroidering seated on a floor mat',
  },
  {
    id: 'craft-10',
    src: '/assets/people/craft-10.jpg',
    alt: 'Floral motif in a wooden embroidery hoop',
  },
  {
    id: 'craft-11',
    src: '/assets/people/craft-11.jpg',
    alt: 'Checkered handloom swatches and color study notebook',
  },
  {
    id: 'craft-12',
    src: '/assets/people/craft-12.jpg',
    alt: 'Naturally dyed yarn skeins with handwritten dye notes',
  },
  {
    id: 'craft-13',
    src: '/assets/people/craft-13.jpg',
    alt: 'Barefoot on autumn-brown sandstone floor in sage linen',
  },
]

export const CRAFT_ESSAY_MID: CraftPhoto[] = [
  {
    id: 'craft-14',
    src: '/assets/people/craft-14.jpg',
    alt: 'Artisan hands holding indigo and rust handloom swatch',
  },
  {
    id: 'craft-15',
    src: '/assets/people/craft-15.jpg',
    alt: 'Community visitor waving inside Lotus Veda Jaipur store',
  },
  {
    id: 'craft-16',
    src: '/assets/people/craft-16.jpg',
    alt: 'Artisan hands throwing clay on a potter wheel',
  },
]

export const CRAFT_ESSAY_PAIR_TWO: CraftPhoto[] = [
  {
    id: 'craft-17',
    src: '/assets/people/craft-17.jpg',
    alt: 'Hand-painted botanical floral study for textile motifs',
  },
  {
    id: 'craft-18',
    src: '/assets/people/craft-18.png',
    alt: 'Folded handloom garments in lime-washed studio niche',
  },
]

export const CRAFT_ESSAY_CLOSING: CraftPhoto = {
  id: 'craft-19',
  src: '/assets/people/craft-19.png',
  alt: 'Handwoven red-checkered cotton shirt fold detail',
}
