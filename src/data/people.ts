export interface TeamMember {
  id: string
  image: string
  name?: string
  occupation?: string
}

// First 6 people carry exact names & occupations from Readymag /7/ (pure black text).
const FIRST_SIX_META: Record<number, { name: string; occupation: string }> = {
  1: { name: 'Chetan Daruka', occupation: 'Founder' },
  2: { name: 'Mahak Gangwal', occupation: 'Business Head' },
  3: { name: 'Laxmi', occupation: 'Training Lead' },
  4: { name: 'Saloni', occupation: 'Production Head' },
  5: { name: 'Keerti', occupation: 'Purchase manager' },
  6: { name: 'Purnima Narayanan', occupation: 'HR' },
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

// Exact Readymag /7/ 17-row structure (80 portraits total):
// Row 1: 2 portraits (#1–#2)
// Row 2: 4 portraits (#3–#6)
// Row 3: 4 portraits (#7–#10)
// Rows 4–17: 5 portraits per row (#11–#80 = 70 portraits)
export const PEOPLE_ROW_ONE: TeamMember[] = [1, 2].map(buildPerson)
export const PEOPLE_ROW_TWO: TeamMember[] = [3, 4, 5, 6].map(buildPerson)
export const PEOPLE_ROW_THREE: TeamMember[] = [7, 8, 9, 10].map(buildPerson)
export const PEOPLE_MAIN_ROWS: TeamMember[] = Array.from(
  { length: 70 },
  (_, i) => buildPerson(i + 11),
)
