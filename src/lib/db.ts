import { isSupabaseConfigured, supabase } from './supabase'
import { saveRazorpayConfig, type RazorpayConfig } from './razorpay'

export interface DbEvent {
  id: string
  slug: string
  title: string
  card_title: string
  status: 'upcoming' | 'past' | 'draft'
  image_url: string
  image_alt: string
  price_inr: number
  tax_note: string
  bullets: string[]
  date_range: string
  time_range: string
  sessions: string[]
  session_capacities?: Record<string, number>
  duration: string
  venue: string
  what_to_bring: string
  cta_label: string
  description: string[]
  max_seats: number
  sort_order: number
}

export interface DbEventRegistration {
  id: string
  event_id: string | null
  event_slug: string
  session_label: string
  seats: number
  guest_name: string
  guest_email: string
  guest_phone: string
  amount_inr: number
  status: 'pending' | 'confirmed' | 'cancelled'
  payment_reference: string
  created_at: string
}

export interface DbServicePackage {
  id: string
  slug: string
  display_number: string
  name: string
  subtitle: string
  price_label: string
  unit_price_inr: number | null
  description: string
  bullets: string[]
  closing_lines: string[]
  is_active: boolean
  sort_order: number
}

export interface DbServicePackageOrder {
  id: string
  order_ref: string
  guest_name: string
  guest_email: string
  guest_whatsapp: string
  handover_mode: string
  garment_note: string
  items: Array<{ id: string; name: string; quantity: number; priceLabel: string }>
  estimated_total_inr: number
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'
  created_at: string
}

export interface DbRepairEnquiry {
  id: string
  enquiry_ref: string
  guest_name: string
  guest_email: string
  guest_mobile: string
  photo_urls: string[]
  comment: string
  status: 'pending' | 'quoted' | 'in_progress' | 'completed' | 'cancelled'
  created_at: string
}

export interface DbGiftCardOrder {
  id: string
  reference_code: string
  amount_inr: number
  from_name: string
  to_name: string
  recipient_email: string
  recipient_whatsapp: string
  message: string
  delivery_date: string
  valid_upto: string
  status: 'pending' | 'sent' | 'redeemed' | 'cancelled'
  created_at: string
}

export interface DbAppointment {
  id: string
  service_number: string
  service_title: string
  guest_name: string
  guest_contact: string
  preferred_date: string
  preferred_slot: string
  note: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  created_at: string
}

export interface DbInStoreService {
  id: string
  display_number: string
  title: string
  bullets: string[]
  cta_label: string
  action_type: 'appointment' | 'route' | 'mailto' | 'note'
  action_target: string
  time_slots?: string[]
  max_guests_per_slot?: number
  slot_capacities?: Record<string, number>
  blocked_dates?: string[]
  sort_order: number
}

export interface DbPerson {
  id: string
  image_url: string
  name: string
  occupation: string
  row_group: 'row_1' | 'row_2' | 'row_3' | 'main'
  sort_order: number
  is_visible: boolean
}

export interface DbAboutPhoto {
  id: string
  image_url: string
  section_key: string
  caption_top: string
  caption_body: string
  sort_order: number
  is_visible: boolean
}

export interface DbJournalPost {
  id: string
  slug: string
  display_number: string
  title: string
  excerpt: string
  publish_date: string
  body_paragraphs: string[]
  signoff_text: string
  is_published: boolean
  sort_order: number
}

export interface HeaderSubmenuItem {
  label: string
  href: string
  visible: boolean
}

export interface HeaderConfig {
  eventsLabel: string
  shopLabel: string
  storeLabel: string
  submenu: HeaderSubmenuItem[]
}

export interface FooterLinkItem {
  label: string
  href: string
  external?: boolean
  visible: boolean
}

export interface FooterConfig {
  instagramUrl: string
  centerLinks: FooterLinkItem[]
  rightLinks: FooterLinkItem[]
}

export interface DbSiteSettings {
  id: string
  store_address: string
  phone: string
  email: string
  store_hours: string
  call_hours: string
  maps_url: string
  hero_image_url: string
  hero_alt?: string
  header_logo_url?: string
  header_config?: HeaderConfig
  footer_emblem_url?: string
  footer_config?: FooterConfig
  notification_emails?: string[]
}

// ============================================================================
// Public Website Read Helpers
// ============================================================================

export async function fetchEvents(): Promise<DbEvent[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('sort_order', { ascending: true })
  if (error || !data || data.length === 0) return null
  return data as DbEvent[]
}

export async function fetchEventBookedSeats(
  slug: string,
): Promise<Record<string, number> | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase.rpc('get_event_booked_seats', {
    p_event_slug: slug,
  })
  if (error || !data) return null
  const map: Record<string, number> = {}
  for (const row of data as Array<{ session_label: string; booked_seats: number }>) {
    map[row.session_label] = Number(row.booked_seats) || 0
  }
  return map
}

export async function fetchBookedAppointmentSlots(
  serviceNumber: string,
  preferredDate: string,
): Promise<Record<string, number> | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase.rpc('get_booked_appointment_slots', {
    p_service_number: serviceNumber,
    p_preferred_date: preferredDate,
  })
  if (error || !data) return null
  const map: Record<string, number> = {}
  for (const row of data as Array<{ preferred_slot: string; booked_count: number }>) {
    map[row.preferred_slot] = Number(row.booked_count) || 0
  }
  return map
}

export async function fetchServicePackages(): Promise<DbServicePackage[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('service_packages')
    .select('*')
    .order('sort_order', { ascending: true })
  if (error || !data || data.length === 0) return null
  return data as DbServicePackage[]
}

export async function fetchInStoreServices(): Promise<DbInStoreService[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('in_store_services')
    .select('*')
    .order('sort_order', { ascending: true })
  if (error || !data || data.length === 0) return null
  return data as DbInStoreService[]
}

export async function fetchPeople(): Promise<DbPerson[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('people')
    .select('*')
    .order('sort_order', { ascending: true })
  if (error || !data || data.length === 0) return null
  return data as DbPerson[]
}

export async function fetchAboutGallery(): Promise<DbAboutPhoto[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('about_gallery')
    .select('*')
    .order('sort_order', { ascending: true })
  if (error || !data || data.length === 0) return null
  return data as DbAboutPhoto[]
}

export async function fetchJournalPosts(): Promise<DbJournalPost[] | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('journal_posts')
    .select('*')
    .order('sort_order', { ascending: true })
  if (error || !data || data.length === 0) return null
  return data as DbJournalPost[]
}

export async function fetchSiteSettings(): Promise<DbSiteSettings | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('site_settings')
    .select('*')
    .eq('id', 'default')
    .maybeSingle()
  if (error || !data) return null
  return data as DbSiteSettings
}

export async function hydrateRazorpayFromDb(): Promise<RazorpayConfig | null> {
  if (!isSupabaseConfigured || !supabase) return null
  const { data, error } = await supabase
    .from('payment_settings')
    .select('*')
    .eq('id', 'razorpay')
    .maybeSingle()
  if (error || !data) return null
  const row = data as {
    key_id: string
    mode: 'test' | 'live'
    business_name: string
    enable_events: boolean
    enable_gift_cards: boolean
    enable_service_packages: boolean
  }
  if (!row.key_id) return null
  return saveRazorpayConfig({
    keyId: row.key_id,
    mode: row.mode,
    businessName: row.business_name,
    enableEvents: row.enable_events,
    enableGiftCards: row.enable_gift_cards,
    enableServicePackages: row.enable_service_packages,
  })
}

// ============================================================================
// Public Customer Submission Writes (Website -> Supabase DB)
// ============================================================================

export async function createEventRegistration(payload: {
  event_slug: string
  session_label: string
  seats: number
  guest_name: string
  guest_email: string
  guest_phone: string
  amount_inr: number
  payment_reference?: string
}): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false
  const { error } = await supabase.from('event_registrations').insert({
    ...payload,
    payment_reference: payload.payment_reference ?? '',
    status: 'confirmed',
  })
  return !error
}

export async function createServicePackageOrder(payload: {
  order_ref: string
  guest_name: string
  guest_email: string
  guest_whatsapp: string
  handover_mode: string
  garment_note: string
  items: Array<{ id: string; name: string; quantity: number; priceLabel: string }>
  estimated_total_inr: number
}): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false
  const { error } = await supabase.from('service_package_orders').insert({
    ...payload,
    status: 'pending',
  })
  return !error
}

export async function createGiftCardOrder(payload: {
  reference_code: string
  amount_inr: number
  from_name: string
  to_name: string
  recipient_email: string
  recipient_whatsapp: string
  message: string
  delivery_date: string
  valid_upto: string
}): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false
  const { error } = await supabase.from('gift_card_orders').insert({
    ...payload,
    status: 'pending',
  })
  return !error
}

export async function createAppointment(payload: {
  service_number: string
  service_title: string
  guest_name: string
  guest_contact: string
  preferred_date: string
  preferred_slot: string
  note: string
}): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false
  const { error } = await supabase.from('appointments').insert({
    ...payload,
    status: 'pending',
  })
  return !error
}

// ============================================================================
// Admin Full CRUD Helpers (Authenticated Admin -> Supabase DB)
// ============================================================================

export async function adminFetchRegistrations(): Promise<DbEventRegistration[]> {
  if (!supabase) return []
  const { data } = await supabase
    .from('event_registrations')
    .select('*')
    .order('created_at', { ascending: false })
  return (data as DbEventRegistration[]) ?? []
}

export async function adminUpdateRegistrationStatus(
  id: string,
  status: DbEventRegistration['status'],
) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase
    .from('event_registrations')
    .update({ status })
    .eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminFetchServiceOrders(): Promise<DbServicePackageOrder[]> {
  if (!supabase) return []
  const { data } = await supabase
    .from('service_package_orders')
    .select('*')
    .order('created_at', { ascending: false })
  return (data as DbServicePackageOrder[]) ?? []
}

export async function adminUpdateServiceOrderStatus(
  id: string,
  status: DbServicePackageOrder['status'],
) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase
    .from('service_package_orders')
    .update({ status })
    .eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminFetchGiftCards(): Promise<DbGiftCardOrder[]> {
  if (!supabase) return []
  const { data } = await supabase
    .from('gift_card_orders')
    .select('*')
    .order('created_at', { ascending: false })
  return (data as DbGiftCardOrder[]) ?? []
}

export async function adminUpdateGiftCardStatus(
  id: string,
  status: DbGiftCardOrder['status'],
) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase
    .from('gift_card_orders')
    .update({ status })
    .eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminFetchAppointments(): Promise<DbAppointment[]> {
  if (!supabase) return []
  const { data } = await supabase
    .from('appointments')
    .select('*')
    .order('created_at', { ascending: false })
  return (data as DbAppointment[]) ?? []
}

export async function adminUpdateAppointmentStatus(
  id: string,
  status: DbAppointment['status'],
) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase
    .from('appointments')
    .update({ status })
    .eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminUpsertEvent(
  event: Partial<DbEvent> & { slug: string; title: string; card_title: string },
) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase
    .from('events')
    .upsert(event, { onConflict: 'slug' })
  if (error) throw new Error(error.message)
}

export async function adminDeleteEvent(id: string) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase.from('events').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminUpsertServicePackage(
  pkg: Partial<DbServicePackage> & { slug: string; name: string },
) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase
    .from('service_packages')
    .upsert(pkg, { onConflict: 'slug' })
  if (error) throw new Error(error.message)
}

export async function adminUpsertInStoreService(
  svc: Partial<DbInStoreService> & { display_number: string; title: string },
) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase
    .from('in_store_services')
    .upsert(svc, { onConflict: 'display_number' })
  if (error) throw new Error(error.message)
}

export async function adminUpsertPerson(
  person: Partial<DbPerson> & { image_url: string },
) {
  if (!supabase) throw new Error('Supabase not configured')
  if (person.id) {
    const { id, ...rest } = person
    const { error } = await supabase.from('people').update(rest).eq('id', id)
    if (error) throw new Error(error.message)
  } else {
    const { error } = await supabase.from('people').insert(person)
    if (error) throw new Error(error.message)
  }
}

export async function adminDeletePerson(id: string) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase.from('people').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminUpsertAboutPhoto(
  photo: Partial<DbAboutPhoto> & { image_url: string },
) {
  if (!supabase) throw new Error('Supabase not configured')
  if (photo.id) {
    const { id, ...rest } = photo
    const { error } = await supabase
      .from('about_gallery')
      .update(rest)
      .eq('id', id)
    if (error) throw new Error(error.message)
  } else {
    const { error } = await supabase.from('about_gallery').insert(photo)
    if (error) throw new Error(error.message)
  }
}

export async function adminDeleteAboutPhoto(id: string) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase.from('about_gallery').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminUpsertJournalPost(
  post: Partial<DbJournalPost> & { slug: string; title: string },
) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase
    .from('journal_posts')
    .upsert(post, { onConflict: 'slug' })
  if (error) throw new Error(error.message)
}

export async function adminDeleteJournalPost(id: string) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase.from('journal_posts').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminSaveSiteSettings(settings: Omit<DbSiteSettings, 'id'>) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase
    .from('site_settings')
    .upsert({ id: 'default', ...settings }, { onConflict: 'id' })
  if (error) throw new Error(error.message)
}

export async function adminSavePaymentSettings(config: RazorpayConfig) {
  saveRazorpayConfig(config)
  if (!supabase) return
  const { error } = await supabase.from('payment_settings').upsert(
    {
      id: 'razorpay',
      provider: 'razorpay',
      key_id: config.keyId.trim(),
      mode: config.mode,
      business_name: config.businessName.trim() || 'Lotus Veda Jaipur',
      enable_events: config.enableEvents,
      enable_gift_cards: config.enableGiftCards,
      enable_service_packages: config.enableServicePackages,
    },
    { onConflict: 'id' },
  )
  if (error) throw new Error(error.message)
}

export async function adminUploadMedia(
  file: File,
  folder: string,
): Promise<string> {
  if (!supabase) throw new Error('Supabase not configured')
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await supabase.storage
    .from('media')
    .upload(filePath, file, { upsert: true })
  if (error) throw new Error(error.message)
  const { data } = supabase.storage.from('media').getPublicUrl(filePath)
  return data.publicUrl
}

export async function uploadRepairEnquiryPhoto(file: File): Promise<string> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase not configured')
  }
  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const filePath = `repair-enquiries/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await supabase.storage
    .from('media')
    .upload(filePath, file, { upsert: false })
  if (error) throw new Error(error.message)
  const { data } = supabase.storage.from('media').getPublicUrl(filePath)
  return data.publicUrl
}

export async function createRepairEnquiry(payload: {
  enquiry_ref: string
  guest_name: string
  guest_email: string
  guest_mobile: string
  photo_urls: string[]
  comment: string
}): Promise<boolean> {
  if (!isSupabaseConfigured || !supabase) return false
  const { error } = await supabase.from('repair_enquiries').insert({
    ...payload,
    status: 'pending',
  })
  return !error
}

export async function adminFetchRepairEnquiries(): Promise<DbRepairEnquiry[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('repair_enquiries')
    .select('*')
    .order('created_at', { ascending: false })
  if (error || !data) return []
  return data as DbRepairEnquiry[]
}

export async function adminUpdateRepairEnquiryStatus(
  id: string,
  status: DbRepairEnquiry['status'],
) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase
    .from('repair_enquiries')
    .update({ status })
    .eq('id', id)
  if (error) throw new Error(error.message)
}

export async function adminDeleteRepairEnquiry(id: string) {
  if (!supabase) throw new Error('Supabase not configured')
  const { error } = await supabase
    .from('repair_enquiries')
    .delete()
    .eq('id', id)
  if (error) throw new Error(error.message)
}
