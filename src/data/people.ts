export interface TeamMember {
  id: string
  image: string
  name?: string
  occupation?: string
}

// First 6 people carry name & occupation on hover (black text, no blur).
// Update #2–#6 names/occupations whenever client shares the finalized list.
const FIRST_SIX_META: Record<number, { name: string; occupation: string }> = {
  1: { name: 'Chetan Daruka', occupation: 'Founder' },
  2: { name: 'Lotus Veda Team', occupation: 'Design & Textiles' },
  3: { name: 'Lotus Veda Team', occupation: 'Studio & Craft' },
  4: { name: 'Lotus Veda Team', occupation: 'Tailor' },
  5: { name: 'Lotus Veda Team', occupation: 'Embroidery Artisan' },
  6: { name: 'Lotus Veda Team', occupation: 'Master Tailor' },
}

function buildPerson(index: number): TeamMember {
  const num = String(index).padStart(2, '0')
  const meta = FIRST_SIX_META[index]
  return {
    id: `p-${num}`,
    image: `/assets/people/p-${num}.jpg`,
    ...(meta ? { name: meta.name, occupation: meta.occupation } : {}),
  }
}

// Exact Readymag /7/ row structure (77 portraits across 16 rows):
// Row 1: 4 portraits (#1–#4)
// Row 2: 4 portraits (#5–#8)
// Rows 3–15: 5 portraits per row (#9–#73)
// Row 16: 4 portraits (#74–#77)
export const PEOPLE_ROW_ONE: TeamMember[] = [1, 2, 3, 4].map(buildPerson)
export const PEOPLE_ROW_TWO: TeamMember[] = [5, 6, 7, 8].map(buildPerson)
export const PEOPLE_MAIN_ROWS: TeamMember[] = Array.from(
  { length: 65 },
  (_, i) => buildPerson(i + 9),
)
export const PEOPLE_LAST_ROW: TeamMember[] = [74, 75, 76, 77].map(buildPerson)
