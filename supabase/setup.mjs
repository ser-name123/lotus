import fs from 'node:fs'
import pg from 'pg'
import { createClient } from '@supabase/supabase-js'

const envFile = fs.readFileSync(new URL('../.env.local', import.meta.url), 'utf8')
const env = Object.fromEntries(
  envFile
    .split(/\r?\n/)
    .filter((l) => l.trim() && !l.startsWith('#'))
    .map((l) => {
      const idx = l.indexOf('=')
      return [l.slice(0, idx).trim(), l.slice(idx + 1).trim()]
    }),
)

const client = new pg.Client({
  connectionString: env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 15000,
})

await client.connect()
console.log('Connected to Supabase Postgres!')

const schemaSql = fs.readFileSync(new URL('./schema.sql', import.meta.url), 'utf8')
await client.query(schemaSql)
console.log('Applied supabase/schema.sql successfully!')

const { rows: countRows } = await client.query('select count(*)::int as c from public.people')
if (countRows[0].c === 0) {
  const firstSix = {
    1: { name: 'Chetan Daruka', occupation: 'Founder' },
    2: { name: 'Mahak Gangwal', occupation: 'Business Head' },
    3: { name: 'Laxmi', occupation: 'Training Lead' },
    4: { name: 'Saloni', occupation: 'Production Head' },
    5: { name: 'Keerti', occupation: 'Purchase manager' },
    6: { name: 'Purnima Narayanan', occupation: 'HR' },
  }
  for (let i = 1; i <= 80; i++) {
    const num = String(i).padStart(2, '0')
    const rowGroup = i <= 2 ? 'row_1' : i <= 6 ? 'row_2' : i <= 10 ? 'row_3' : 'main'
    const meta = firstSix[i] || { name: '', occupation: '' }
    await client.query(
      'insert into public.people (image_url, name, occupation, row_group, sort_order) values ($1, $2, $3, $4, $5)',
      [`/assets/people/p-${num}.jpg`, meta.name, meta.occupation, rowGroup, i],
    )
  }
  console.log('Seeded 80 people portraits!')
}

await client.query("notify pgrst, 'reload schema'")

const { rows: tables } = await client.query(
  `select tablename, rowsecurity
   from pg_tables
   where schemaname = 'public'
   order by tablename`,
)
console.log('\nPublic tables & RLS:')
for (const t of tables) {
  console.log(`  - ${t.tablename}: rls=${t.rowsecurity}`)
}

await client.end()

const sb = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY)
const { data: events, error: evErr } = await sb.from('events').select('slug, status').order('sort_order')
const { data: pkgs, error: pkgErr } = await sb.from('service_packages').select('slug, name').order('sort_order')
const { count: peopleCount, error: pplErr } = await sb.from('people').select('*', { count: 'exact', head: true })
const { data: privateOrders, error: privErr } = await sb.from('gift_card_orders').select('id')

console.log('\nData API Verification:')
console.log('  events:', evErr ? evErr.message : events)
console.log('  service_packages:', pkgErr ? pkgErr.message : pkgs)
console.log('  people count:', pplErr ? pplErr.message : peopleCount)
console.log('  gift_card_orders (anon read must be blocked/empty):', privErr ? privErr.message : `rows=${privateOrders?.length}`)
