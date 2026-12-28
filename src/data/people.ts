export interface TeamMember {
  id: string
  image: string
  name?: string
  occupation?: string
}

// Exact names & occupations from Readymag /8/ (79 portraits, pure black hover text).
const PEOPLE_META: Record<number, { name?: string; occupation?: string }> = {
  1: { name: 'Chetan Daruka', occupation: 'Founder' },
  2: { name: 'Mahak Gangwal', occupation: 'Business Head' },
  3: { name: 'Laxmi', occupation: 'Training Lead' },
  4: { name: 'Saloni', occupation: 'Production Head' },
  5: { name: 'Keerti', occupation: 'Purchase manager' },
  6: { name: 'Purnima', occupation: 'HR & Admin' },
  7: { name: 'Vimlesh', occupation: 'Head – Embroidery & Finishing' },
  8: { name: 'Prachi', occupation: 'Merchandiser' },
  9: { name: 'Yogendra', occupation: 'Head- Accounts' },
  10: { name: 'Jeet Raj', occupation: 'Accounting Manager' },
  11: { name: 'Anju', occupation: 'Store Manager' },
  12: { name: 'Anita', occupation: 'Block printing unit manager' },
  13: { name: 'Vinod', occupation: 'Fabric stock incharge' },
  14: { name: 'Vipin', occupation: 'Store executive' },
  15: { name: 'Islam', occupation: 'Master' },
  16: { name: 'Shiv Kumar', occupation: 'Master' },
  17: { name: 'Kamlesh', occupation: 'Cook and All rounder' },
  18: { name: 'Santosh', occupation: 'Helper' },
  19: { name: 'Muna', occupation: 'Master' },
  20: { name: 'Kuldeep', occupation: 'Colour Master' },
  21: { name: 'Ayub', occupation: 'Tailor' },
  22: { name: 'Moinuddin', occupation: 'Tailor' },
  23: { name: 'Vinod', occupation: 'Master' },
  24: { name: 'Avinash', occupation: 'Helper' },
  25: { name: 'Kajal', occupation: 'Fabric checker' },
  26: { name: 'Pooja', occupation: 'Fabric checker' },
  27: { name: 'Rabban', occupation: 'Tailor' },
  28: { name: 'Lalita', occupation: 'Finishing: thread cutting' },
  29: { name: 'Salma', occupation: 'Tailor' },
  30: { name: 'Keshwarlal', occupation: 'Tailor' },
  31: { name: 'Naim', occupation: 'Tailor' },
  32: { name: 'Furkaan', occupation: 'Tailor' },
  33: { name: 'Manju', occupation: 'Hand Embroiderer' },
  34: { name: 'Kamlesh', occupation: 'Hand Embroiderer' },
  35: { name: 'Shaheed', occupation: 'Tailor' },
  36: { name: 'Ram Sakhi', occupation: 'Hand Embroiderer' },
  37: { name: 'Moim', occupation: 'Tailor' },
  38: { name: 'Sandeep', occupation: 'Block printer' },
  39: { name: 'Suraj', occupation: 'Helper' },
  40: { name: 'Satish', occupation: 'Master' },
  41: { name: 'Lokendra', occupation: 'Accessories Stock In-charge' },
  42: { name: 'Mahboob', occupation: 'Adda Embroiderer' },
  43: { name: 'Yogesh', occupation: 'maintenance' },
  44: { name: 'Kishan', occupation: 'Master' },
  45: { name: 'Haneef', occupation: 'Master' },
  46: { name: 'Guddi', occupation: 'Hand Embroiderer' },
  47: { name: 'Kamlesh', occupation: 'Guard' },
  48: { name: 'Abrar', occupation: 'Adda Embroiderer' },
  49: { name: 'Alisha', occupation: 'Button Machine Operator' },
  50: { name: 'Gayatri', occupation: 'Hand Embroiderer' },
  51: { name: 'Almas', occupation: 'Adda Embroiderer' },
  52: { name: 'Shakeel', occupation: 'Adda Embroiderer' },
  53: { name: 'Kashmira', occupation: 'Hand Embroiderer' },
  54: { name: 'Mukesh', occupation: 'Quality checker' },
  55: { name: 'Nazneen', occupation: 'Helper' },
  56: { name: 'Premlata', occupation: 'Hand Embroiderer' },
  57: { name: 'Neelam', occupation: 'Hand Embroiderer' },
  58: { name: 'Pradeep', occupation: 'Tailor' },
  59: { name: 'Naushad', occupation: 'Tailor' },
  60: { name: 'Uganta', occupation: 'Hand Embroiderer' },
  61: { name: 'Santosh', occupation: 'Hand Embroiderer' },
  62: { name: 'Idris', occupation: 'Tailor' },
  63: { name: 'Kuddus', occupation: 'Tailor' },
  64: { name: 'Rita', occupation: 'Helper' },
  65: { name: 'Jabeer', occupation: 'Tailor' },
  66: { name: 'Kamaaluddin', occupation: 'Tailor' },
  67: { name: 'Kaif', occupation: 'Tailor' },
  68: { name: 'Meera', occupation: 'Hand Embroiderer' },
  69: { name: 'Anisur', occupation: 'Tailor' },
  70: { name: 'Jubair', occupation: 'Tailor' },
  71: { name: 'Rani', occupation: 'Hand Embroiderer' },
  72: { name: 'Vivek', occupation: 'Ironing' },
  73: { name: 'Bhag Chand', occupation: 'Quality checker' },
  74: { name: 'Meena', occupation: 'Housekeeping' },
  75: { name: 'Sushila Devi', occupation: 'Hand Embroiderer' },
  76: { name: 'Kamla', occupation: 'Hand Embroiderer' },
  77: { name: 'Santra', occupation: 'Hand Embroiderer' },
  78: { name: 'Nazeer', occupation: 'Tailor' },
  79: { name: 'Anita', occupation: 'Tailor' },
}

function buildPerson(index: number): TeamMember {
  const num = String(index).padStart(2, '0')
  const meta = PEOPLE_META[index]
  return {
    id: `p-${num}`,
    image: `/assets/people/p-${num}.jpg`,
    ...(meta?.name ? { name: meta.name } : {}),
    ...(meta?.occupation ? { occupation: meta.occupation } : {}),
  }
}

// Exact Readymag /8/ 17-row structure (79 portraits total):
// Row 1: 2 portraits (#1–#2)
// Row 2: 4 portraits (#3–#6)
// Row 3: 4 portraits (#7–#10)
// Rows 4–17: 5 portraits per row (#11–#79 = 69 portraits)
export const PEOPLE_ROW_ONE: TeamMember[] = [1, 2].map(buildPerson)
export const PEOPLE_ROW_TWO: TeamMember[] = [3, 4, 5, 6].map(buildPerson)
export const PEOPLE_ROW_THREE: TeamMember[] = [7, 8, 9, 10].map(buildPerson)
export const PEOPLE_MAIN_ROWS: TeamMember[] = Array.from(
  { length: 69 },
  (_, i) => buildPerson(i + 11),
)
