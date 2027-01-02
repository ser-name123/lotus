import { useCallback, useEffect, useState, type FormEvent } from 'react'
import {
  getCurrentAdminSession,
  sendAdminPasswordReset,
  signInAdmin,
  signOutAdmin,
  updateAdminPassword,
  updateAdminProfile,
  type AdminAuthResult,
} from '../lib/adminAuth'
import { supabase } from '../lib/supabase'
import {
  getRazorpayConfig,
  openRazorpayCheckout,
  type RazorpayConfig,
} from '../lib/razorpay'
import {
  adminDeleteAboutPhoto,
  adminDeleteEvent,
  adminDeleteJournalPost,
  adminDeletePerson,
  adminDeleteRepairEnquiry,
  adminFetchAppointments,
  adminFetchGiftCards,
  adminFetchRegistrations,
  adminFetchRepairEnquiries,
  adminFetchServiceOrders,
  adminSavePaymentSettings,
  adminSaveSiteSettings,
  adminUpdateAppointmentStatus,
  adminUpdateGiftCardStatus,
  adminUpdateRegistrationStatus,
  adminUpdateRepairEnquiryStatus,
  adminUpdateServiceOrderStatus,
  adminUploadMedia,
  adminUpsertAboutPhoto,
  adminUpsertEvent,
  adminUpsertInStoreService,
  adminUpsertJournalPost,
  adminUpsertPerson,
  adminUpsertServicePackage,
  createAppointment,
  createEventRegistration,
  createGiftCardOrder,
  createServicePackageOrder,
  fetchAboutGallery,
  fetchEvents,
  fetchInStoreServices,
  fetchJournalPosts,
  fetchPeople,
  fetchServicePackages,
  fetchSiteSettings,
  hydrateRazorpayFromDb,
  type DbAboutPhoto,
  type DbAppointment,
  type DbEvent,
  type DbEventRegistration,
  type DbGiftCardOrder,
  type DbInStoreService,
  type DbJournalPost,
  type DbPerson,
  type DbRepairEnquiry,
  type DbServicePackage,
  type DbServicePackageOrder,
  type DbSiteSettings,
  type FooterConfig,
  type HeaderConfig,
} from '../lib/db'
import type { AdminSectionId } from './adminMockData'
import './admin.css'

interface AdminAppProps {
  currentPath: string
  onNavigate: (path: string) => void
}

type DrawerMode =
  | { type: 'event'; item?: DbEvent }
  | { type: 'registration' }
  | { type: 'package'; item?: DbServicePackage }
  | { type: 'service-order' }
  | { type: 'gift-card' }
  | { type: 'appointment' }
  | { type: 'in-store-service'; item?: DbInStoreService }
  | { type: 'person'; item?: DbPerson }
  | { type: 'about'; item?: DbAboutPhoto }
  | { type: 'journal'; item?: DbJournalPost }

const SECTION_META: Record<
  AdminSectionId,
  { thin: string; light: string; subtitle: string; primaryAction?: string }
> = {
  overview: {
    thin: 'STUDIO ',
    light: 'OVERVIEW',
    subtitle: 'Lotus Veda Jaipur · Live Supabase Database Summary',
  },
  events: {
    thin: 'EVENTS ',
    light: '& TICKETS',
    subtitle: 'Manage Event Calendar, Shop Events & Live Seat Bookings',
    primaryAction: '+ NEW EVENT',
  },
  'services-shop': {
    thin: 'SERVICE ',
    light: 'PACKAGES',
    subtitle: 'Garment Care Catalog & Live Customer Cart Orders',
    primaryAction: '+ NEW PACKAGE',
  },
  'gift-cards': {
    thin: 'GIFT ',
    light: 'CARDS',
    subtitle: 'Live Digital Gift Card Orders & Valid Upto Tracking',
    primaryAction: '+ ISSUE GIFT CARD',
  },
  appointments: {
    thin: 'IN-STORE ',
    light: 'APPOINTMENTS',
    subtitle: 'Live Store Appointment Requests & 01–12 Services Directory',
    primaryAction: '+ ADD APPOINTMENT',
  },
  payments: {
    thin: 'RAZORPAY ',
    light: 'PAYMENTS',
    subtitle: 'Paste Razorpay Key ID to Activate Live Checkout Across Website',
  },
  people: {
    thin: 'PEOPLE ',
    light: 'DIRECTORY',
    subtitle: 'Manage Portraits, Names, Occupations & Row Placement',
    primaryAction: '+ ADD PERSON',
  },
  'about-gallery': {
    thin: 'A LIL BIT ',
    light: 'OF US',
    subtitle: 'Manage Picture-Book Images & Captions',
    primaryAction: '+ UPLOAD IMAGE',
  },
  conversations: {
    thin: 'CONVERSATIONS ',
    light: 'JOURNAL',
    subtitle: 'Manage Stories & Published Journal Entries',
    primaryAction: '+ NEW STORY',
  },
  'site-settings': {
    thin: 'HEADER, HOME ',
    light: '& FOOTER',
    subtitle: 'Manage Header Logo & Menu, Home Hero, Footer Links & Store Info',
  },
  profile: {
    thin: 'ADMIN ',
    light: 'PROFILE',
    subtitle: 'Manage Your Studio Profile, Photo & Account Security',
  },
}

const DEFAULT_HEADER_CONFIG: HeaderConfig = {
  eventsLabel: 'EVENTS',
  shopLabel: 'SHOP- other than clothes',
  storeLabel: 'JAIPUR  STORE',
  submenu: [
    { label: 'Events', href: '/shop/events', visible: true },
    { label: 'Service packages', href: '/service-packages', visible: true },
    { label: 'Gift card', href: '/shop', visible: true },
    { label: 'Reworn garments', href: '/reworn-garments', visible: true },
    { label: 'One of a kind', href: '/one-of-a-kind', visible: true },
  ],
}

const DEFAULT_FOOTER_CONFIG: FooterConfig = {
  instagramUrl: 'https://www.instagram.com/lotusveda/',
  centerLinks: [
    { label: 'A LIL BIT OF US', href: '/about', visible: true },
    { label: 'CONVERSATIONS', href: '/conversations', visible: true },
    { label: 'PEOPLE', href: '/people', visible: true },
    { label: 'IN-STORE SERVICES', href: '/in-store-services', visible: true },
  ],
  rightLinks: [
    {
      label: 'INSTAGRAM',
      href: 'https://www.instagram.com/lotusveda/',
      external: true,
      visible: true,
    },
    { label: 'CONTACT US', href: '/connect', external: false, visible: true },
  ],
}

const DEFAULT_SITE_SETTINGS: Omit<DbSiteSettings, 'id'> = {
  store_address:
    '3rd Floor, KK Square 2, Prithviraj Rd, C Scheme, Jaipur, Rajasthan 302005 , INDIA',
  phone: '+91 9897670989',
  email: 'lotus.veda@yahoo.com',
  store_hours: '10.00am - 8.00pm',
  call_hours: '10.00am - 6.00pm',
  maps_url: 'https://maps.app.goo.gl/M14gaZujfKJy4mev7?g_st=ic',
  hero_image_url: '/assets/homepage-hero.jpg',
  hero_alt: 'Lotus Veda editorial portrait',
  header_logo_url: '/assets/lotus-veda-logo.png',
  header_config: DEFAULT_HEADER_CONFIG,
  footer_emblem_url: '/assets/bottom-menu-bar.png',
  footer_config: DEFAULT_FOOTER_CONFIG,
}

const VALID_SECTIONS: AdminSectionId[] = [
  'overview',
  'events',
  'services-shop',
  'gift-cards',
  'appointments',
  'payments',
  'people',
  'about-gallery',
  'conversations',
  'site-settings',
  'profile',
]

function getSectionFromPath(pathname: string): AdminSectionId {
  if (!pathname.startsWith('/admin/')) return 'overview'
  const slug = pathname.slice('/admin/'.length).split('/')[0] as AdminSectionId
  return VALID_SECTIONS.includes(slug) ? slug : 'overview'
}

export function AdminApp({ currentPath, onNavigate }: AdminAppProps) {
  const isLoginRoute = currentPath === '/admin/login'
  const activeSection = getSectionFromPath(currentPath)
  const setActiveSection = (section: AdminSectionId) => {
    onNavigate(section === 'overview' ? '/admin' : `/admin/${section}`)
  }
  const [authChecking, setAuthChecking] = useState(true)
  const [adminSession, setAdminSession] = useState<AdminAuthResult | null>(null)
  const [authError, setAuthError] = useState('')
  const [authBusy, setAuthBusy] = useState(false)
  const [authView, setAuthView] = useState<'signin' | 'forgot' | 'reset-sent'>(
    'signin',
  )
  const [showPassword, setShowPassword] = useState(false)
  const [rememberDevice, setRememberDevice] = useState(true)
  const [loginEmail, setLoginEmail] = useState('admin@lotusveda.in')
  const [loginPassword, setLoginPassword] = useState('')
  const [resetEmail, setResetEmail] = useState('admin@lotusveda.in')

  // Navigation & Tabs
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [eventsTab, setEventsTab] = useState<'catalog' | 'registrations'>(
    'catalog',
  )
  const [servicesTab, setServicesTab] = useState<
    'orders' | 'enquiries' | 'catalog'
  >('orders')
  const [appointmentsTab, setAppointmentsTab] = useState<
    'requests' | 'directory'
  >('requests')
  const [settingsTab, setSettingsTab] = useState<
    'header' | 'home' | 'footer' | 'store'
  >('header')
  const [peopleFilter, setPeopleFilter] = useState<'all' | 'named' | 'unnamed'>(
    'all',
  )

  // Live Supabase Database State
  const [dbLoading, setDbLoading] = useState(false)
  const [toast, setToast] = useState('')
  const [events, setEvents] = useState<DbEvent[]>([])
  const [registrations, setRegistrations] = useState<DbEventRegistration[]>([])
  const [servicePackages, setServicePackages] = useState<DbServicePackage[]>([])
  const [serviceOrders, setServiceOrders] = useState<DbServicePackageOrder[]>(
    [],
  )
  const [repairEnquiries, setRepairEnquiries] = useState<DbRepairEnquiry[]>([])
  const [giftCards, setGiftCards] = useState<DbGiftCardOrder[]>([])
  const [appointments, setAppointments] = useState<DbAppointment[]>([])
  const [inStoreServices, setInStoreServices] = useState<DbInStoreService[]>([])
  const [people, setPeople] = useState<DbPerson[]>([])
  const [aboutPhotos, setAboutPhotos] = useState<DbAboutPhoto[]>([])
  const [journalPosts, setJournalPosts] = useState<DbJournalPost[]>([])
  const [siteSettings, setSiteSettings] = useState<Omit<DbSiteSettings, 'id'>>(
    DEFAULT_SITE_SETTINGS,
  )
  const [rzpConfig, setRzpConfig] = useState<RazorpayConfig>(() =>
    getRazorpayConfig(),
  )

  // Single-Admin Profile & Password State
  const [profileForm, setProfileForm] = useState({
    email: 'admin@lotusveda.in',
    full_name: 'Lotus Veda Admin',
    designation: 'Founder & Studio Admin',
    phone: '+91 9897670989',
    location: 'Lotus Veda Jaipur Flagship',
    avatar_url: '/assets/people/p-01.jpg',
  })
  const [profileSaving, setProfileSaving] = useState(false)
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [newReceiverEmail, setNewReceiverEmail] = useState('')
  const [savingReceivers, setSavingReceivers] = useState(false)

  // Drawer Editor State
  const [drawer, setDrawer] = useState<DrawerMode | null>(null)
  const [savingDrawer, setSavingDrawer] = useState(false)
  const [uploadingFile, setUploadingFile] = useState(false)
  const [formTitle, setFormTitle] = useState('')
  const [formSubtitle, setFormSubtitle] = useState('')
  const [formSlug, setFormSlug] = useState('')
  const [formPrice, setFormPrice] = useState('')
  const [formStatus, setFormStatus] = useState('upcoming')
  const [formDateRange, setFormDateRange] = useState('')
  const [formTimeRange, setFormTimeRange] = useState('')
  const [formRowGroup, setFormRowGroup] = useState<
    'row_1' | 'row_2' | 'row_3' | 'main'
  >('main')
  const [formImageUrl, setFormImageUrl] = useState('')
  const [formSlotRows, setFormSlotRows] = useState<
    Array<{ label: string; maxPeople: string }>
  >([])
  const [formBlockedDates, setFormBlockedDates] = useState('')
  const [formBody, setFormBody] = useState('')

  const loadAllDatabaseData = useCallback(async () => {
    setDbLoading(true)
    try {
      const [
        ev,
        reg,
        pkgs,
        sOrders,
        gCards,
        apts,
        iss,
        ppl,
        about,
        journal,
        settings,
        rzp,
        repEnq,
      ] = await Promise.all([
        fetchEvents(),
        adminFetchRegistrations(),
        fetchServicePackages(),
        adminFetchServiceOrders(),
        adminFetchGiftCards(),
        adminFetchAppointments(),
        fetchInStoreServices(),
        fetchPeople(),
        fetchAboutGallery(),
        fetchJournalPosts(),
        fetchSiteSettings(),
        hydrateRazorpayFromDb(),
        adminFetchRepairEnquiries(),
      ])

      if (ev) setEvents(ev)
      setRegistrations(reg)
      if (pkgs) setServicePackages(pkgs)
      setServiceOrders(sOrders)
      setRepairEnquiries(repEnq)
      setGiftCards(gCards)
      setAppointments(apts)
      if (iss) setInStoreServices(iss)
      if (ppl) setPeople(ppl)
      if (about) setAboutPhotos(about)
      if (journal) setJournalPosts(journal)
      if (settings) {
        const { id: _id, ...rest } = settings
        setSiteSettings({
          ...DEFAULT_SITE_SETTINGS,
          ...rest,
          header_config: rest.header_config || DEFAULT_HEADER_CONFIG,
          footer_config: rest.footer_config || DEFAULT_FOOTER_CONFIG,
          notification_emails:
            rest.notification_emails && rest.notification_emails.length > 0
              ? rest.notification_emails
              : ['services@lotusveda.in'],
        })
      }
      if (rzp) setRzpConfig(rzp)
    } finally {
      setDbLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    getCurrentAdminSession()
      .then((session) => {
        if (!active) return
        setAdminSession(session)
        setAuthChecking(false)
      })
      .catch(() => {
        if (!active) return
        setAdminSession(null)
        setAuthChecking(false)
      })

    if (!supabase) return () => { active = false }

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) {
          setAdminSession(null)
        } else {
          getCurrentAdminSession().then((res) => {
            if (active) setAdminSession(res)
          })
        }
      },
    )

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (adminSession) {
      setProfileForm({
        email: adminSession.admin.email || 'admin@lotusveda.in',
        full_name: adminSession.admin.full_name || 'Lotus Veda Admin',
        designation: adminSession.admin.designation || 'Founder & Studio Admin',
        phone: adminSession.admin.phone || '+91 9897670989',
        location: adminSession.admin.location || 'Lotus Veda Jaipur Flagship',
        avatar_url: adminSession.admin.avatar_url || '/assets/people/p-01.jpg',
      })
      loadAllDatabaseData()
    }
  }, [adminSession, loadAllDatabaseData])

  useEffect(() => {
    if (!authChecking && adminSession && isLoginRoute) {
      onNavigate('/admin')
    }
  }, [authChecking, adminSession, isLoginRoute, onNavigate])

  const openEditor = (mode: DrawerMode) => {
    setDrawer(mode)
    if (mode.type === 'event') {
      const it = mode.item
      setFormTitle(it?.title || '')
      setFormSlug(it?.slug || '')
      setFormPrice(it ? String(it.price_inr) : '1500')
      setFormStatus(it?.status || 'upcoming')
      setFormDateRange(it?.date_range || '')
      setFormTimeRange(it?.time_range || '')
      setFormImageUrl(it?.image_url || '/assets/event-upcoming-2.jpg')
      setFormBody(it?.description.join('\n\n') || '')
      const defaultSessions =
        it?.sessions && it.sessions.length > 0
          ? it.sessions
          : [
              '14th January · 3:00 PM – 6:00 PM',
              '15th January · 3:00 PM – 6:00 PM',
            ]
      const capMap = it?.session_capacities ?? {}
      const fallbackCap = it?.max_seats ?? 10
      setFormSlotRows(
        defaultSessions.map((label) => ({
          label,
          maxPeople: String(capMap[label] ?? fallbackCap),
        })),
      )
    } else if (mode.type === 'package') {
      const it = mode.item
      setFormTitle(it?.name || '')
      setFormSubtitle(it?.subtitle || '')
      setFormSlug(it?.slug || '')
      setFormPrice(it?.price_label || '')
      setFormBody(it?.description || '')
    } else if (mode.type === 'in-store-service') {
      const it = mode.item
      setFormTitle(it?.title || '')
      setFormSubtitle(it?.cta_label || 'ASK THE STORE TEAM FOR MORE INFORMATION')
      setFormSlug(
        it?.display_number ||
          String(inStoreServices.length + 1).padStart(2, '0'),
      )
      setFormBody(it?.bullets.join('\n') || '')
      const defaultSlots =
        it?.time_slots && it.time_slots.length > 0
          ? it.time_slots
          : [
              '11:00 AM - 1:00 PM',
              '1:00 PM - 3:00 PM',
              '3:00 PM - 5:00 PM',
              '5:00 PM - 7:00 PM',
            ]
      const capMap = it?.slot_capacities ?? {}
      const fallbackCap = it?.max_guests_per_slot ?? 1
      setFormSlotRows(
        defaultSlots.map((label) => ({
          label,
          maxPeople: String(capMap[label] ?? fallbackCap),
        })),
      )
      setFormBlockedDates((it?.blocked_dates ?? []).join('\n'))
    } else if (mode.type === 'registration') {
      setFormTitle('')
      setFormSubtitle('')
      setFormSlug(events[0]?.slug || 'personalise-and-customise')
      setFormPrice('1500')
      setFormDateRange('14th January · 3:00 PM – 6:00 PM')
      setFormTimeRange('1')
      setFormBody('')
    } else if (mode.type === 'service-order') {
      setFormTitle('')
      setFormSubtitle('')
      setFormSlug('')
      setFormPrice('450')
      setFormDateRange('Drop off at Jaipur store')
      setFormBody('01. REFRESH')
    } else if (mode.type === 'gift-card') {
      const today = new Date().toISOString().slice(0, 10)
      setFormTitle('')
      setFormSubtitle('')
      setFormSlug('')
      setFormPrice('5000')
      setFormDateRange(today)
      setFormTimeRange('')
      setFormBody('')
    } else if (mode.type === 'appointment') {
      const today = new Date().toISOString().slice(0, 10)
      setFormTitle('')
      setFormSubtitle('')
      setFormSlug('03 · PERSONAL SHOPPER')
      setFormDateRange(today)
      setFormTimeRange('3:00 PM - 5:00 PM')
      setFormBody('')
    } else if (mode.type === 'person') {
      const it = mode.item
      setFormTitle(it?.name || '')
      setFormSubtitle(it?.occupation || '')
      setFormRowGroup(it?.row_group || 'main')
      setFormImageUrl(it?.image_url || '')
    } else if (mode.type === 'about') {
      const it = mode.item
      setFormTitle(it?.caption_top || '')
      setFormBody(it?.caption_body || '')
      setFormImageUrl(it?.image_url || '')
    } else if (mode.type === 'journal') {
      const it = mode.item
      setFormTitle(it?.title || '')
      setFormSlug(it?.slug || '')
      setFormSubtitle(it?.excerpt || '')
      setFormDateRange(it?.publish_date || '')
      setFormBody(it?.body_paragraphs.join('\n\n') || '')
    }
  }

  const handleFileUpload = async (file: File | undefined, folder: string) => {
    if (!file) return
    setUploadingFile(true)
    try {
      const url = await adminUploadMedia(file, folder)
      setFormImageUrl(url)
      setToast('Image uploaded to Supabase Storage.')
    } catch (err) {
      setToast(
        err instanceof Error
          ? `Upload failed: ${err.message}`
          : 'Image upload failed.',
      )
    } finally {
      setUploadingFile(false)
    }
  }

  const handleDrawerSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!drawer || savingDrawer) return
    setSavingDrawer(true)
    try {
      if (drawer.type === 'event') {
        const slug =
          formSlug.trim() ||
          formTitle
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
        const cleanRows = formSlotRows
          .map((r) => ({
            label: r.label.trim(),
            maxPeople: Math.max(1, Number(r.maxPeople) || 1),
          }))
          .filter((r) => r.label.length > 0)
        const sessionCapacities: Record<string, number> = {}
        for (const r of cleanRows) {
          sessionCapacities[r.label] = r.maxPeople
        }
        await adminUpsertEvent({
          id: drawer.item?.id,
          slug,
          title: formTitle.trim(),
          card_title: `${formTitle.trim().toUpperCase()} :`,
          status: formStatus as DbEvent['status'],
          price_inr: Number(formPrice) || 0,
          date_range: formDateRange.trim(),
          time_range: formTimeRange.trim(),
          sessions:
            cleanRows.length > 0
              ? cleanRows.map((r) => r.label)
              : drawer.item?.sessions ?? [],
          session_capacities: sessionCapacities,
          max_seats: cleanRows[0]?.maxPeople ?? drawer.item?.max_seats ?? 10,
          image_url: formImageUrl.trim() || '/assets/event-upcoming-2.jpg',
          description: formBody
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean),
          sort_order: drawer.item?.sort_order ?? events.length + 1,
        })
        setToast('Event saved to database.')
      } else if (drawer.type === 'package') {
        const slug =
          formSlug.trim() ||
          formTitle
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
        const parsedPrice = Number(formPrice.replace(/[^\d]/g, ''))
        await adminUpsertServicePackage({
          id: drawer.item?.id,
          slug,
          display_number:
            drawer.item?.display_number ||
            `${String(servicePackages.length + 1).padStart(2, '0')}.`,
          name: formTitle.trim(),
          subtitle: formSubtitle.trim(),
          price_label: formPrice.trim(),
          unit_price_inr: parsedPrice > 0 ? parsedPrice : null,
          description: formBody.trim(),
          is_active: true,
          sort_order: drawer.item?.sort_order ?? servicePackages.length + 1,
        })
        setToast('Service package saved to database.')
      } else if (drawer.type === 'in-store-service') {
        const cleanRows = formSlotRows
          .map((r) => ({
            label: r.label.trim(),
            maxPeople: Math.max(1, Number(r.maxPeople) || 1),
          }))
          .filter((r) => r.label.length > 0)
        const finalRows =
          cleanRows.length > 0
            ? cleanRows
            : [
                { label: '11:00 AM - 1:00 PM', maxPeople: 1 },
                { label: '1:00 PM - 3:00 PM', maxPeople: 1 },
                { label: '3:00 PM - 5:00 PM', maxPeople: 1 },
                { label: '5:00 PM - 7:00 PM', maxPeople: 1 },
              ]
        const slotCapacities: Record<string, number> = {}
        for (const r of finalRows) {
          slotCapacities[r.label] = r.maxPeople
        }
        const parsedBlocked = formBlockedDates
          .split('\n')
          .map((d) => d.trim())
          .filter(Boolean)
        await adminUpsertInStoreService({
          display_number:
            drawer.item?.display_number ||
            formSlug.trim() ||
            String(inStoreServices.length + 1).padStart(2, '0'),
          title: formTitle.trim().toUpperCase(),
          cta_label: formSubtitle.trim(),
          bullets: formBody
            .split('\n')
            .map((b) => b.trim())
            .filter(Boolean),
          action_type: drawer.item?.action_type || 'appointment',
          action_target: drawer.item?.action_target || '',
          time_slots: finalRows.map((r) => r.label),
          max_guests_per_slot: finalRows[0]?.maxPeople ?? 1,
          slot_capacities: slotCapacities,
          blocked_dates: parsedBlocked,
          sort_order: drawer.item?.sort_order ?? inStoreServices.length + 1,
        })
        setToast('In-store service & per-slot limits saved to database.')
      } else if (drawer.type === 'registration') {
        const seats = Math.max(1, Number(formTimeRange) || 1)
        const ok = await createEventRegistration({
          event_slug: formSlug.trim() || 'personalise-and-customise',
          session_label: formDateRange.trim() || '14th January · 3:00 PM – 6:00 PM',
          seats,
          guest_name: formTitle.trim(),
          guest_email: formSubtitle.trim(),
          guest_phone: formBody.trim(),
          amount_inr: (Number(formPrice) || 0) * seats,
          payment_reference: 'ADMIN_ENTRY',
        })
        if (!ok) throw new Error('Could not save registration.')
        setToast('Event registration added to database.')
      } else if (drawer.type === 'service-order') {
        const code = `LV-GCARE-${Math.floor(100000 + Math.random() * 900000)}`
        const ok = await createServicePackageOrder({
          order_ref: code,
          guest_name: formTitle.trim(),
          guest_email: formSubtitle.trim(),
          guest_whatsapp: formSlug.trim(),
          handover_mode: formDateRange.trim() || 'Drop off at Jaipur store',
          garment_note: '',
          items: [
            {
              id: 'manual',
              name: formBody.trim() || '01. REFRESH',
              quantity: 1,
              priceLabel: `₹${Number(formPrice) || 0}`,
            },
          ],
          estimated_total_inr: Number(formPrice) || 0,
        })
        if (!ok) throw new Error('Could not save service order.')
        setToast(`Service order ${code} added to database.`)
      } else if (drawer.type === 'gift-card') {
        const code = `LV-GC-${Math.floor(100000 + Math.random() * 900000)}`
        const [y, m, d] = formDateRange.split('-').map(Number)
        const exp = new Date((y || 2026) + 1, (m || 1) - 1, d || 1)
        const validUpto = `${exp.getFullYear()}-${String(exp.getMonth() + 1).padStart(2, '0')}-${String(exp.getDate()).padStart(2, '0')}`
        const ok = await createGiftCardOrder({
          reference_code: code,
          amount_inr: Math.min(100000, Math.max(2500, Number(formPrice) || 2500)),
          from_name: formTitle.trim(),
          to_name: formSubtitle.trim(),
          recipient_email: formSlug.trim(),
          recipient_whatsapp: formTimeRange.trim(),
          message: formBody.trim(),
          delivery_date: formDateRange,
          valid_upto: validUpto,
        })
        if (!ok) throw new Error('Could not issue gift card.')
        setToast(`Gift Card ${code} issued & saved to database.`)
      } else if (drawer.type === 'appointment') {
        const [numPart, ...titleParts] = formSlug.split('·')
        const ok = await createAppointment({
          service_number: (numPart || '01').trim(),
          service_title: (titleParts.join('·') || 'PERSONAL SHOPPER').trim(),
          guest_name: formTitle.trim(),
          guest_contact: formSubtitle.trim(),
          preferred_date: formDateRange,
          preferred_slot: formTimeRange.trim() || '3:00 PM - 5:00 PM',
          note: formBody.trim(),
        })
        if (!ok) throw new Error('Could not save appointment.')
        setToast('Appointment added to database.')
      } else if (drawer.type === 'person') {
        await adminUpsertPerson({
          id: drawer.item?.id,
          name: formTitle.trim(),
          occupation: formSubtitle.trim(),
          row_group: formRowGroup,
          image_url: formImageUrl.trim() || '/assets/people/p-01.jpg',
          sort_order: drawer.item?.sort_order ?? people.length + 1,
          is_visible: true,
        })
        setToast('Person saved to database.')
      } else if (drawer.type === 'about') {
        await adminUpsertAboutPhoto({
          id: drawer.item?.id,
          image_url: formImageUrl.trim(),
          caption_top: formTitle.trim(),
          caption_body: formBody.trim(),
          section_key: drawer.item?.section_key || 'mosaic',
          sort_order: drawer.item?.sort_order ?? aboutPhotos.length + 1,
          is_visible: true,
        })
        setToast('Gallery photo saved to database.')
      } else if (drawer.type === 'journal') {
        const slug =
          formSlug.trim() ||
          formTitle
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/(^-|-$)/g, '')
        await adminUpsertJournalPost({
          id: drawer.item?.id,
          slug,
          display_number:
            drawer.item?.display_number ||
            String(journalPosts.length + 1).padStart(2, '0'),
          title: formTitle.trim().toUpperCase(),
          excerpt: formSubtitle.trim(),
          publish_date: formDateRange.trim(),
          body_paragraphs: formBody
            .split(/\n{2,}/)
            .map((p) => p.trim())
            .filter(Boolean),
          is_published: true,
          sort_order: drawer.item?.sort_order ?? journalPosts.length + 1,
        })
        setToast('Journal story saved to database.')
      }
      setDrawer(null)
      await loadAllDatabaseData()
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Save failed.')
    } finally {
      setSavingDrawer(false)
    }
  }

  const handleLoginSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (authBusy) return
    setAuthError('')
    setAuthBusy(true)
    try {
      const session = await signInAdmin(loginEmail, loginPassword)
      setAdminSession(session)
      setLoginPassword('')
      onNavigate('/admin')
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign in failed.')
    } finally {
      setAuthBusy(false)
    }
  }

  const handleResetSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (authBusy) return
    setAuthError('')
    setAuthBusy(true)
    try {
      await sendAdminPasswordReset(resetEmail)
      setAuthView('reset-sent')
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Unable to send reset link.',
      )
    } finally {
      setAuthBusy(false)
    }
  }

  const handleSignOut = async () => {
    await signOutAdmin()
    setAdminSession(null)
    setAuthView('signin')
    setAuthError('')
    onNavigate('/admin/login')
  }

  const handlePasswordUpdate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (passwordBusy) return
    if (newPassword !== confirmPassword) {
      setToast('New password and confirmation do not match.')
      return
    }
    setPasswordBusy(true)
    try {
      await updateAdminPassword(newPassword)
      setNewPassword('')
      setConfirmPassword('')
      setToast('Password updated successfully in Supabase Auth.')
    } catch (err) {
      setToast(
        err instanceof Error ? err.message : 'Failed to update password.',
      )
    } finally {
      setPasswordBusy(false)
    }
  }

  const adminEmail = adminSession?.admin.email || ''
  const adminDisplayName =
    adminSession?.admin.full_name || adminEmail || 'Admin'
  const adminInitials = adminDisplayName
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  const meta = SECTION_META[activeSection]

  const filteredPeople = people.filter((p) => {
    if (peopleFilter === 'named') return Boolean(p.name.trim())
    if (peopleFilter === 'unnamed') return !p.name.trim()
    return true
  })

  const navGroups: Array<{
    heading: string
    items: Array<{ id: AdminSectionId; label: string; count?: string }>
  }> = [
    {
      heading: 'STUDIO',
      items: [{ id: 'overview', label: 'OVERVIEW' }],
    },
    {
      heading: 'BOOKINGS & ORDERS',
      items: [
        {
          id: 'events',
          label: 'EVENTS & TICKETS',
          count: String(events.length),
        },
        {
          id: 'services-shop',
          label: 'SERVICE PACKAGES',
          count: String(servicePackages.length),
        },
        {
          id: 'gift-cards',
          label: 'GIFT CARDS',
          count: String(giftCards.length),
        },
        {
          id: 'appointments',
          label: 'APPOINTMENTS',
          count: String(appointments.length),
        },
        { id: 'payments', label: 'RAZORPAY PAYMENTS' },
      ],
    },
    {
      heading: 'WEBSITE CONTENT',
      items: [
        { id: 'people', label: 'PEOPLE', count: String(people.length) },
        {
          id: 'about-gallery',
          label: 'A LIL BIT OF US',
          count: String(aboutPhotos.length),
        },
        {
          id: 'conversations',
          label: 'CONVERSATIONS',
          count: String(journalPosts.length),
        },
        { id: 'site-settings', label: 'HEADER / HOME / FOOTER' },
      ],
    },
    {
      heading: 'ACCOUNT',
      items: [{ id: 'profile', label: 'ADMIN PROFILE' }],
    },
  ]

  if (authChecking) {
    return (
      <div className="lv-admin-login-shell">
        <div className="lv-admin-login-card">
          <div className="lv-admin-login-brand">
            <img
              src="/assets/lotus-veda-logo.png"
              alt="Lotus Veda"
              className="lv-admin-login-logo"
            />
            <span className="lv-admin-eyebrow">STUDIO ADMIN</span>
          </div>
          <p className="lv-admin-login-sub">
            Verifying administrator session...
          </p>
        </div>
      </div>
    )
  }

  if (!adminSession || isLoginRoute) {
    return (
      <div className="lv-admin-login-shell">
        <div className="lv-admin-login-card">
          <div className="lv-admin-login-brand">
            <img
              src="/assets/lotus-veda-logo.png"
              alt="Lotus Veda"
              className="lv-admin-login-logo"
            />
            <span className="lv-admin-eyebrow">STUDIO ADMIN</span>
          </div>

          {authError && (
            <div className="lv-admin-error-box" role="alert">
              {authError}
            </div>
          )}

          {authView === 'signin' && (
            <>
              <div>
                <h1 className="lv-admin-login-title">
                  <span className="store-title-thin">ADMIN </span>
                  <span className="store-title-light">SIGN IN</span>
                </h1>
                <p className="lv-admin-login-sub">
                  Sign in with your Supabase administrator credentials to manage
                  events, orders, people and stories.
                </p>
              </div>

              <form className="lv-admin-form" onSubmit={handleLoginSubmit}>
                <div className="lv-admin-field">
                  <label htmlFor="adm-email" className="lv-admin-label">
                    EMAIL ADDRESS
                  </label>
                  <input
                    id="adm-email"
                    type="email"
                    required
                    className="lv-admin-input"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                  />
                </div>

                <div className="lv-admin-field">
                  <div className="lv-admin-label-row">
                    <label htmlFor="adm-pass" className="lv-admin-label">
                      PASSWORD
                    </label>
                    <button
                      type="button"
                      className="lv-admin-text-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                    >
                      {showPassword ? 'HIDE' : 'SHOW'}
                    </button>
                  </div>
                  <input
                    id="adm-pass"
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="Enter your password"
                    className="lv-admin-input"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                  />
                </div>

                <div className="lv-admin-login-options">
                  <label className="lv-admin-checkbox-label">
                    <input
                      type="checkbox"
                      checked={rememberDevice}
                      onChange={(e) => setRememberDevice(e.target.checked)}
                    />
                    <span>REMEMBER THIS DEVICE</span>
                  </label>

                  <button
                    type="button"
                    className="lv-admin-text-btn"
                    onClick={() => {
                      setAuthError('')
                      setAuthView('forgot')
                    }}
                  >
                    FORGOT PASSWORD?
                  </button>
                </div>

                <button
                  type="submit"
                  className="lv-admin-btn lv-admin-btn--solid"
                  disabled={authBusy}
                >
                  {authBusy ? 'VERIFYING...' : 'SIGN IN TO ADMIN PANEL'}
                </button>
              </form>
            </>
          )}

          {authView === 'forgot' && (
            <>
              <div>
                <h1 className="lv-admin-login-title">
                  <span className="store-title-thin">RESET </span>
                  <span className="store-title-light">PASSWORD</span>
                </h1>
                <p className="lv-admin-login-sub">
                  Enter your administrator email address and we will send a
                  secure password reset link via Supabase Auth.
                </p>
              </div>

              <form className="lv-admin-form" onSubmit={handleResetSubmit}>
                <div className="lv-admin-field">
                  <label htmlFor="adm-reset-email" className="lv-admin-label">
                    ADMIN EMAIL ADDRESS
                  </label>
                  <input
                    id="adm-reset-email"
                    type="email"
                    required
                    className="lv-admin-input"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                  />
                </div>

                <button
                  type="submit"
                  className="lv-admin-btn lv-admin-btn--solid"
                  disabled={authBusy}
                >
                  {authBusy ? 'SENDING...' : 'SEND RESET LINK'}
                </button>

                <button
                  type="button"
                  className="lv-admin-text-btn"
                  onClick={() => {
                    setAuthError('')
                    setAuthView('signin')
                  }}
                >
                  BACK TO SIGN IN
                </button>
              </form>
            </>
          )}

          {authView === 'reset-sent' && (
            <div className="lv-admin-form">
              <h1 className="lv-admin-login-title">
                <span className="store-title-thin">CHECK </span>
                <span className="store-title-light">YOUR EMAIL</span>
              </h1>
              <p className="lv-admin-login-sub">
                A password reset link has been sent to{' '}
                <strong>{resetEmail}</strong>.
              </p>
              <button
                type="button"
                className="lv-admin-btn lv-admin-btn--solid"
                onClick={() => {
                  setAuthError('')
                  setAuthView('signin')
                }}
              >
                RETURN TO SIGN IN
              </button>
            </div>
          )}

          <div className="lv-admin-login-footer">
            <button
              type="button"
              className="lv-admin-text-btn"
              onClick={() => onNavigate('/')}
            >
              RETURN TO WEBSITE
            </button>
            <span className="lv-admin-cell-sub">SUPABASE AUTH</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="lv-admin-shell">
      {mobileNavOpen && (
        <div
          className="lv-admin-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`lv-admin-sidebar${mobileNavOpen ? ' is-open' : ''}`}
        aria-label="Admin navigation"
      >
        <div className="lv-admin-sidebar-top">
          <a
            href="/"
            className="lv-admin-brand-link"
            onClick={(e) => {
              e.preventDefault()
              onNavigate('/')
            }}
          >
            <img
              src="/assets/lotus-veda-logo.png"
              alt="Lotus Veda"
              className="lv-admin-logo"
            />
          </a>
          <span className="lv-admin-eyebrow">STUDIO ADMIN</span>
        </div>

        <nav className="lv-admin-nav">
          {navGroups.map((group) => (
            <div key={group.heading} className="lv-admin-nav-group">
              <p className="lv-admin-nav-heading">{group.heading}</p>
              <ul className="lv-admin-nav-list">
                {group.items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`lv-admin-nav-btn${
                        activeSection === item.id ? ' is-active' : ''
                      }`}
                      onClick={() => {
                        setActiveSection(item.id)
                        setMobileNavOpen(false)
                      }}
                    >
                      <span>{item.label}</span>
                      {item.count !== undefined && (
                        <span className="lv-admin-nav-count">{item.count}</span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="lv-admin-sidebar-bottom">
          <button
            type="button"
            className="lv-admin-text-btn"
            onClick={() => onNavigate('/')}
          >
            VIEW LIVE SITE
          </button>
          <button
            type="button"
            className="lv-admin-text-btn"
            onClick={handleSignOut}
          >
            SIGN OUT
          </button>
        </div>
      </aside>

      <div className="lv-admin-main">
        <header className="lv-admin-topbar">
          <div className="lv-admin-topbar-left">
            <button
              type="button"
              className="lv-admin-mobile-toggle"
              onClick={() => setMobileNavOpen((prev) => !prev)}
            >
              {mobileNavOpen ? 'CLOSE' : 'MENU'}
            </button>
            <div>
              <h1 className="lv-admin-title">
                <span className="store-title-thin">{meta.thin}</span>
                <span className="store-title-light">{meta.light}</span>
              </h1>
              <p className="lv-admin-subtitle">{meta.subtitle}</p>
            </div>
          </div>

          <div className="lv-admin-topbar-right">
            <button
              type="button"
              className="lv-admin-text-btn"
              onClick={loadAllDatabaseData}
              disabled={dbLoading}
            >
              {dbLoading ? 'SYNCING...' : 'REFRESH'}
            </button>
            {meta.primaryAction && (
              <button
                type="button"
                className="lv-admin-btn"
                onClick={() => {
                  if (activeSection === 'events') {
                    openEditor(
                      eventsTab === 'registrations'
                        ? { type: 'registration' }
                        : { type: 'event' },
                    )
                  }
                  if (activeSection === 'services-shop') {
                    openEditor(
                      servicesTab === 'orders'
                        ? { type: 'service-order' }
                        : { type: 'package' },
                    )
                  }
                  if (activeSection === 'gift-cards') {
                    openEditor({ type: 'gift-card' })
                  }
                  if (activeSection === 'appointments') {
                    openEditor(
                      appointmentsTab === 'directory'
                        ? { type: 'in-store-service' }
                        : { type: 'appointment' },
                    )
                  }
                  if (activeSection === 'people') openEditor({ type: 'person' })
                  if (activeSection === 'about-gallery')
                    openEditor({ type: 'about' })
                  if (activeSection === 'conversations')
                    openEditor({ type: 'journal' })
                }}
              >
                {activeSection === 'events' && eventsTab === 'registrations'
                  ? '+ ADD REGISTRATION'
                  : activeSection === 'services-shop' &&
                      servicesTab === 'orders'
                    ? '+ ADD ORDER'
                    : activeSection === 'appointments' &&
                        appointmentsTab === 'directory'
                      ? '+ ADD SERVICE'
                      : meta.primaryAction}
              </button>
            )}
            <button
              type="button"
              className={`lv-admin-profile-chip${
                activeSection === 'profile' ? ' is-active' : ''
              }`}
              onClick={() => setActiveSection('profile')}
            >
              <span className="lv-admin-avatar">
                {profileForm.avatar_url ? (
                  <img src={profileForm.avatar_url} alt={adminDisplayName} />
                ) : (
                  adminInitials
                )}
              </span>
              <span className="lv-admin-profile-chip-text">
                <strong>{adminDisplayName}</strong>
                <span>{adminEmail}</span>
              </span>
            </button>
          </div>
        </header>

        <div className="lv-admin-content">
          {toast && (
            <div className="lv-admin-toast" role="status">
              <span>{toast}</span>
              <button
                type="button"
                className="lv-admin-text-btn"
                onClick={() => setToast('')}
              >
                DISMISS
              </button>
            </div>
          )}

          {/* 1. OVERVIEW */}
          {activeSection === 'overview' && (
            <>
              <div className="lv-admin-quick-bar">
                <span className="lv-admin-eyebrow">QUICK ADD TO DATABASE:</span>
                <button
                  type="button"
                  className="lv-admin-btn"
                  onClick={() => openEditor({ type: 'event' })}
                >
                  + EVENT
                </button>
                <button
                  type="button"
                  className="lv-admin-btn"
                  onClick={() => openEditor({ type: 'registration' })}
                >
                  + REGISTRATION
                </button>
                <button
                  type="button"
                  className="lv-admin-btn"
                  onClick={() => openEditor({ type: 'gift-card' })}
                >
                  + GIFT CARD
                </button>
                <button
                  type="button"
                  className="lv-admin-btn"
                  onClick={() => openEditor({ type: 'service-order' })}
                >
                  + SERVICE ORDER
                </button>
                <button
                  type="button"
                  className="lv-admin-btn"
                  onClick={() => openEditor({ type: 'appointment' })}
                >
                  + APPOINTMENT
                </button>
                <button
                  type="button"
                  className="lv-admin-btn"
                  onClick={() => openEditor({ type: 'person' })}
                >
                  + PERSON
                </button>
                <button
                  type="button"
                  className="lv-admin-btn"
                  onClick={() => openEditor({ type: 'journal' })}
                >
                  + STORY
                </button>
              </div>

              <section className="lv-admin-kpi-grid" aria-label="Studio metrics">
                <div className="lv-admin-kpi-cell">
                  <span className="lv-admin-kpi-label">EVENT REGISTRATIONS</span>
                  <span className="lv-admin-kpi-value">
                    {String(registrations.length).padStart(2, '0')}
                  </span>
                  <span className="lv-admin-kpi-meta">
                    {events.filter((e) => e.status === 'upcoming').length}{' '}
                    active event(s)
                  </span>
                </div>
                <div className="lv-admin-kpi-cell">
                  <span className="lv-admin-kpi-label">GIFT CARD ORDERS</span>
                  <span className="lv-admin-kpi-value">
                    {String(giftCards.length).padStart(2, '0')}
                  </span>
                  <span className="lv-admin-kpi-meta">
                    ₹
                    {giftCards
                      .reduce((s, g) => s + g.amount_inr, 0)
                      .toLocaleString('en-IN')}{' '}
                    total
                  </span>
                </div>
                <div className="lv-admin-kpi-cell">
                  <span className="lv-admin-kpi-label">SERVICE ORDERS</span>
                  <span className="lv-admin-kpi-value">
                    {String(serviceOrders.length).padStart(2, '0')}
                  </span>
                  <span className="lv-admin-kpi-meta">
                    {servicePackages.length} Garment Care tiers
                  </span>
                </div>
                <div className="lv-admin-kpi-cell">
                  <span className="lv-admin-kpi-label">APPOINTMENTS</span>
                  <span className="lv-admin-kpi-value">
                    {String(appointments.length).padStart(2, '0')}
                  </span>
                  <span className="lv-admin-kpi-meta">
                    {appointments.filter((a) => a.status === 'pending').length}{' '}
                    pending
                  </span>
                </div>
              </section>

              <section className="lv-admin-split-grid">
                <div className="lv-admin-panel">
                  <div className="lv-admin-panel-head">
                    <h2 className="lv-admin-panel-title">
                      RECENT EVENT REGISTRATIONS
                    </h2>
                    <button
                      type="button"
                      className="lv-admin-text-btn"
                      onClick={() => {
                        setActiveSection('events')
                        setEventsTab('registrations')
                      }}
                    >
                      VIEW ALL
                    </button>
                  </div>
                  {registrations.length === 0 ? (
                    <p className="lv-admin-row-meta">
                      No registrations recorded in Supabase yet.
                    </p>
                  ) : (
                    <div className="lv-admin-table-wrap">
                      <table className="lv-admin-table">
                        <thead>
                          <tr>
                            <th>GUEST</th>
                            <th>SESSION</th>
                            <th>SEATS</th>
                            <th>STATUS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {registrations.slice(0, 5).map((reg) => (
                            <tr key={reg.id}>
                              <td>
                                <strong>{reg.guest_name}</strong>
                                <span className="lv-admin-cell-sub">
                                  {reg.guest_phone}
                                </span>
                              </td>
                              <td>{reg.session_label}</td>
                              <td>{reg.seats}</td>
                              <td>
                                <span className="lv-admin-status">
                                  {reg.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="lv-admin-panel">
                  <div className="lv-admin-panel-head">
                    <h2 className="lv-admin-panel-title">
                      LIVE DATABASE INVENTORY
                    </h2>
                  </div>
                  <ul className="lv-admin-inventory-list">
                    <li>
                      <span>Events</span>
                      <strong>{events.length} rows</strong>
                    </li>
                    <li>
                      <span>Garment Care Packages</span>
                      <strong>{servicePackages.length} rows</strong>
                    </li>
                    <li>
                      <span>In-Store Services</span>
                      <strong>{inStoreServices.length} rows</strong>
                    </li>
                    <li>
                      <span>People Portraits</span>
                      <strong>
                        {people.length} total ·{' '}
                        {people.filter((p) => p.name.trim()).length} named
                      </strong>
                    </li>
                    <li>
                      <span>A Lil Bit Of Us Gallery</span>
                      <strong>{aboutPhotos.length} photos</strong>
                    </li>
                    <li>
                      <span>Conversations Journal</span>
                      <strong>{journalPosts.length} stories</strong>
                    </li>
                  </ul>
                </div>
              </section>
            </>
          )}

          {/* 2. EVENTS & TICKETS */}
          {activeSection === 'events' && (
            <>
              <div className="lv-admin-section-bar">
                <div className="lv-admin-tabs">
                  <button
                    type="button"
                    className={`lv-admin-tab${eventsTab === 'catalog' ? ' is-active' : ''}`}
                    onClick={() => setEventsTab('catalog')}
                  >
                    EVENTS CATALOG ({events.length})
                  </button>
                  <button
                    type="button"
                    className={`lv-admin-tab${eventsTab === 'registrations' ? ' is-active' : ''}`}
                    onClick={() => setEventsTab('registrations')}
                  >
                    REGISTRATIONS ({registrations.length})
                  </button>
                </div>
                <div className="lv-admin-section-actions">
                  <button
                    type="button"
                    className="lv-admin-btn lv-admin-btn--solid"
                    onClick={() => openEditor({ type: 'event' })}
                  >
                    + NEW EVENT
                  </button>
                  <button
                    type="button"
                    className="lv-admin-btn"
                    onClick={() => openEditor({ type: 'registration' })}
                  >
                    + ADD REGISTRATION
                  </button>
                </div>
              </div>

              {eventsTab === 'catalog' ? (
                <div className="lv-admin-card-list">
                  {events.map((ev) => (
                    <article key={ev.id} className="lv-admin-media-row">
                      <img
                        src={ev.image_url}
                        alt={ev.title}
                        className="lv-admin-row-thumb"
                      />
                      <div className="lv-admin-row-body">
                        <div className="lv-admin-row-top">
                          <span className="lv-admin-status">{ev.status}</span>
                          <span className="lv-admin-cell-sub">
                            CAP: {ev.max_seats} SEATS · ₹{ev.price_inr}
                          </span>
                        </div>
                        <h3 className="lv-admin-row-title">{ev.card_title}</h3>
                        <p className="lv-admin-row-meta">
                          {ev.date_range} {ev.time_range && `· ${ev.time_range}`}
                        </p>
                      </div>
                      <div className="lv-admin-row-actions">
                        <button
                          type="button"
                          className="lv-admin-btn"
                          onClick={() => openEditor({ type: 'event', item: ev })}
                        >
                          EDIT
                        </button>
                        <button
                          type="button"
                          className="lv-admin-text-btn"
                          style={{ marginLeft: 12 }}
                          onClick={async () => {
                            await adminDeleteEvent(ev.id)
                            setToast('Event deleted.')
                            loadAllDatabaseData()
                          }}
                        >
                          DELETE
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="lv-admin-table-wrap">
                  <table className="lv-admin-table">
                    <thead>
                      <tr>
                        <th>DATE</th>
                        <th>GUEST</th>
                        <th>CONTACT</th>
                        <th>SESSION</th>
                        <th>SEATS</th>
                        <th>AMOUNT</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {registrations.map((reg) => (
                        <tr key={reg.id}>
                          <td>
                            {new Date(reg.created_at).toLocaleDateString(
                              'en-IN',
                            )}
                          </td>
                          <td>
                            <strong>{reg.guest_name}</strong>
                          </td>
                          <td>
                            {reg.guest_email}
                            <span className="lv-admin-cell-sub">
                              {reg.guest_phone}
                            </span>
                          </td>
                          <td>{reg.session_label}</td>
                          <td>{reg.seats}</td>
                          <td>₹{reg.amount_inr.toLocaleString('en-IN')}</td>
                          <td>
                            <select
                              className="lv-admin-input"
                              value={reg.status}
                              onChange={async (e) => {
                                await adminUpdateRegistrationStatus(
                                  reg.id,
                                  e.target.value as DbEventRegistration['status'],
                                )
                                setToast('Registration status updated.')
                                loadAllDatabaseData()
                              }}
                            >
                              <option value="pending">PENDING</option>
                              <option value="confirmed">CONFIRMED</option>
                              <option value="cancelled">CANCELLED</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </>
          )}

          {/* 3. SERVICE PACKAGES */}
          {activeSection === 'services-shop' && (
            <>
              <div className="lv-admin-section-bar">
                <div className="lv-admin-tabs">
                  <button
                    type="button"
                    className={`lv-admin-tab${servicesTab === 'orders' ? ' is-active' : ''}`}
                    onClick={() => setServicesTab('orders')}
                  >
                    CUSTOMER ORDERS ({serviceOrders.length})
                  </button>
                  <button
                    type="button"
                    className={`lv-admin-tab${servicesTab === 'enquiries' ? ' is-active' : ''}`}
                    onClick={() => setServicesTab('enquiries')}
                  >
                    REPAIR ENQUIRIES ({repairEnquiries.length})
                  </button>
                  <button
                    type="button"
                    className={`lv-admin-tab${servicesTab === 'catalog' ? ' is-active' : ''}`}
                    onClick={() => setServicesTab('catalog')}
                  >
                    GARMENT CARE PACKAGES ({servicePackages.length})
                  </button>
                </div>
                <div className="lv-admin-section-actions">
                  <button
                    type="button"
                    className="lv-admin-btn lv-admin-btn--solid"
                    onClick={() => openEditor({ type: 'package' })}
                  >
                    + NEW PACKAGE
                  </button>
                  <button
                    type="button"
                    className="lv-admin-btn"
                    onClick={() => openEditor({ type: 'service-order' })}
                  >
                    + ADD ORDER
                  </button>
                </div>
              </div>

              {servicesTab === 'enquiries' ? (
                <div className="lv-admin-table-wrap">
                  <table className="lv-admin-table">
                    <thead>
                      <tr>
                        <th>REF / DATE</th>
                        <th>CUSTOMER</th>
                        <th>PHOTOS</th>
                        <th>COMMENT</th>
                        <th>STATUS</th>
                        <th>ACTION</th>
                      </tr>
                    </thead>
                    <tbody>
                      {repairEnquiries.length === 0 ? (
                        <tr>
                          <td colSpan={6}>
                            No repair enquiries submitted yet.
                          </td>
                        </tr>
                      ) : (
                        repairEnquiries.map((enq) => (
                          <tr key={enq.id}>
                            <td>
                              <strong>{enq.enquiry_ref}</strong>
                              <span className="lv-admin-cell-sub">
                                {new Date(enq.created_at).toLocaleDateString(
                                  'en-IN',
                                )}
                              </span>
                            </td>
                            <td>
                              <strong>{enq.guest_name}</strong>
                              <span className="lv-admin-cell-sub">
                                {enq.guest_email}
                              </span>
                              <span className="lv-admin-cell-sub">
                                {enq.guest_mobile}
                              </span>
                            </td>
                            <td>
                              {enq.photo_urls.length === 0 ? (
                                <span className="lv-admin-cell-sub">
                                  No photos
                                </span>
                              ) : (
                                <div
                                  style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: '6px',
                                  }}
                                >
                                  {enq.photo_urls.map((url, idx) => (
                                    <a
                                      key={url}
                                      href={url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      title={`View photo ${idx + 1}`}
                                      style={{
                                        display: 'block',
                                        width: '44px',
                                        height: '44px',
                                        border: '1px solid rgba(0,0,0,0.2)',
                                        overflow: 'hidden',
                                      }}
                                    >
                                      <img
                                        src={url}
                                        alt={`Repair ${idx + 1}`}
                                        style={{
                                          width: '100%',
                                          height: '100%',
                                          objectFit: 'cover',
                                          display: 'block',
                                        }}
                                      />
                                    </a>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td style={{ maxWidth: '240px' }}>
                              {enq.comment || '—'}
                            </td>
                            <td>
                              <select
                                className="lv-admin-input"
                                value={enq.status}
                                onChange={async (e) => {
                                  await adminUpdateRepairEnquiryStatus(
                                    enq.id,
                                    e.target.value as DbRepairEnquiry['status'],
                                  )
                                  setToast('Repair enquiry status updated.')
                                  loadAllDatabaseData()
                                }}
                              >
                                <option value="pending">PENDING</option>
                                <option value="quoted">QUOTED</option>
                                <option value="in_progress">IN PROGRESS</option>
                                <option value="completed">COMPLETED</option>
                                <option value="cancelled">CANCELLED</option>
                              </select>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="lv-admin-text-btn"
                                onClick={async () => {
                                  await adminDeleteRepairEnquiry(enq.id)
                                  setToast('Repair enquiry deleted.')
                                  loadAllDatabaseData()
                                }}
                              >
                                DELETE
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : servicesTab === 'orders' ? (
                <div className="lv-admin-table-wrap">
                  <table className="lv-admin-table">
                    <thead>
                      <tr>
                        <th>ORDER REF</th>
                        <th>GUEST</th>
                        <th>PACKAGES</th>
                        <th>HANDOVER</th>
                        <th>EST. TOTAL</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {serviceOrders.map((order) => (
                        <tr key={order.id}>
                          <td>
                            <strong>{order.order_ref}</strong>
                            <span className="lv-admin-cell-sub">
                              {new Date(order.created_at).toLocaleDateString(
                                'en-IN',
                              )}
                            </span>
                          </td>
                          <td>
                            <strong>{order.guest_name}</strong>
                            <span className="lv-admin-cell-sub">
                              {order.guest_whatsapp}
                            </span>
                          </td>
                          <td>
                            {order.items
                              .map((i) => `${i.name} (×${i.quantity})`)
                              .join(', ')}
                          </td>
                          <td>{order.handover_mode}</td>
                          <td>
                            ₹{order.estimated_total_inr.toLocaleString('en-IN')}
                          </td>
                          <td>
                            <select
                              className="lv-admin-input"
                              value={order.status}
                              onChange={async (e) => {
                                await adminUpdateServiceOrderStatus(
                                  order.id,
                                  e.target
                                    .value as DbServicePackageOrder['status'],
                                )
                                setToast('Order status updated.')
                                loadAllDatabaseData()
                              }}
                            >
                              <option value="pending">PENDING</option>
                              <option value="confirmed">CONFIRMED</option>
                              <option value="in_progress">IN PROGRESS</option>
                              <option value="completed">COMPLETED</option>
                              <option value="cancelled">CANCELLED</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="lv-admin-card-list">
                  {servicePackages.map((pkg) => (
                    <article key={pkg.id} className="lv-admin-media-row">
                      <div className="lv-admin-row-num">
                        {pkg.display_number}
                      </div>
                      <div className="lv-admin-row-body">
                        <h3 className="lv-admin-row-title">{pkg.name}</h3>
                        <p className="lv-admin-row-meta">
                          {pkg.subtitle} | {pkg.price_label}
                        </p>
                      </div>
                      <div className="lv-admin-row-actions">
                        <button
                          type="button"
                          className="lv-admin-btn"
                          onClick={() =>
                            openEditor({ type: 'package', item: pkg })
                          }
                        >
                          EDIT
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {/* 4. GIFT CARDS */}
          {activeSection === 'gift-cards' && (
            <>
              <div className="lv-admin-section-bar">
                <span className="lv-admin-eyebrow">
                  ALL GIFT CARD ORDERS ({giftCards.length})
                </span>
                <div className="lv-admin-section-actions">
                  <button
                    type="button"
                    className="lv-admin-btn lv-admin-btn--solid"
                    onClick={() => openEditor({ type: 'gift-card' })}
                  >
                    + ISSUE GIFT CARD
                  </button>
                </div>
              </div>

              <div className="lv-admin-table-wrap">
              <table className="lv-admin-table">
                <thead>
                  <tr>
                    <th>REFERENCE</th>
                    <th>VALUE</th>
                    <th>FROM / TO</th>
                    <th>EMAIL & WHATSAPP</th>
                    <th>DELIVERY / VALID UPTO</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {giftCards.map((gc) => (
                    <tr key={gc.id}>
                      <td>
                        <strong>{gc.reference_code}</strong>
                      </td>
                      <td>₹{gc.amount_inr.toLocaleString('en-IN')}</td>
                      <td>
                        {gc.from_name} → {gc.to_name}
                        {gc.message && (
                          <span className="lv-admin-cell-sub">
                            &ldquo;{gc.message}&rdquo;
                          </span>
                        )}
                      </td>
                      <td>
                        {gc.recipient_email}
                        <span className="lv-admin-cell-sub">
                          {gc.recipient_whatsapp}
                        </span>
                      </td>
                      <td>
                        {gc.delivery_date}
                        <span className="lv-admin-cell-sub">
                          Valid upto {gc.valid_upto}
                        </span>
                      </td>
                      <td>
                        <select
                          className="lv-admin-input"
                          value={gc.status}
                          onChange={async (e) => {
                            await adminUpdateGiftCardStatus(
                              gc.id,
                              e.target.value as DbGiftCardOrder['status'],
                            )
                            setToast('Gift card status updated.')
                            loadAllDatabaseData()
                          }}
                        >
                          <option value="pending">PENDING</option>
                          <option value="sent">SENT</option>
                          <option value="redeemed">REDEEMED</option>
                          <option value="cancelled">CANCELLED</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}

          {/* 5. APPOINTMENTS & 01-12 DIRECTORY */}
          {activeSection === 'appointments' && (
            <>
              <div className="lv-admin-section-bar">
                <div className="lv-admin-tabs">
                  <button
                    type="button"
                    className={`lv-admin-tab${appointmentsTab === 'requests' ? ' is-active' : ''}`}
                    onClick={() => setAppointmentsTab('requests')}
                  >
                    APPOINTMENT REQUESTS ({appointments.length})
                  </button>
                  <button
                    type="button"
                    className={`lv-admin-tab${appointmentsTab === 'directory' ? ' is-active' : ''}`}
                    onClick={() => setAppointmentsTab('directory')}
                  >
                    01–12 SERVICES DIRECTORY ({inStoreServices.length})
                  </button>
                </div>
                <div className="lv-admin-section-actions">
                  <button
                    type="button"
                    className="lv-admin-btn lv-admin-btn--solid"
                    onClick={() => openEditor({ type: 'appointment' })}
                  >
                    + ADD APPOINTMENT
                  </button>
                  <button
                    type="button"
                    className="lv-admin-btn"
                    onClick={() => openEditor({ type: 'in-store-service' })}
                  >
                    + ADD SERVICE
                  </button>
                </div>
              </div>

              {appointmentsTab === 'requests' ? (
                <div className="lv-admin-table-wrap">
                  <table className="lv-admin-table">
                    <thead>
                      <tr>
                        <th>SERVICE</th>
                        <th>GUEST</th>
                        <th>PREFERRED DATE & SLOT</th>
                        <th>NOTE</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {appointments.map((apt) => (
                        <tr key={apt.id}>
                          <td>
                            <strong>
                              {apt.service_number} · {apt.service_title}
                            </strong>
                          </td>
                          <td>
                            <strong>{apt.guest_name}</strong>
                            <span className="lv-admin-cell-sub">
                              {apt.guest_contact}
                            </span>
                          </td>
                          <td>
                            {apt.preferred_date}
                            <span className="lv-admin-cell-sub">
                              {apt.preferred_slot}
                            </span>
                          </td>
                          <td>{apt.note}</td>
                          <td>
                            <select
                              className="lv-admin-input"
                              value={apt.status}
                              onChange={async (e) => {
                                await adminUpdateAppointmentStatus(
                                  apt.id,
                                  e.target.value as DbAppointment['status'],
                                )
                                setToast('Appointment status updated.')
                                loadAllDatabaseData()
                              }}
                            >
                              <option value="pending">PENDING</option>
                              <option value="confirmed">CONFIRMED</option>
                              <option value="completed">COMPLETED</option>
                              <option value="cancelled">CANCELLED</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="lv-admin-services-grid">
                  {inStoreServices.map((svc) => (
                    <div key={svc.id} className="lv-admin-service-cell">
                      <span className="lv-admin-row-num">
                        {svc.display_number}
                      </span>
                      <h3 className="lv-admin-row-title">{svc.title}</h3>
                      <p className="lv-admin-cell-sub">{svc.cta_label}</p>
                      {svc.action_type === 'appointment' && (
                        <p className="lv-admin-cell-sub">
                          {(svc.time_slots?.length ?? 4)} SLOTS ·{' '}
                          {Object.values(svc.slot_capacities ?? {}).length > 0
                            ? `${Math.min(...Object.values(svc.slot_capacities ?? {}))}–${Math.max(...Object.values(svc.slot_capacities ?? {}))} / SLOT`
                            : `MAX ${svc.max_guests_per_slot ?? 1} / SLOT`}
                        </p>
                      )}
                      <button
                        type="button"
                        className="lv-admin-text-btn"
                        onClick={() =>
                          openEditor({ type: 'in-store-service', item: svc })
                        }
                      >
                        {svc.action_type === 'appointment'
                          ? 'EDIT SERVICE & SLOTS'
                          : 'EDIT COPY'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* 6. RAZORPAY PAYMENTS */}
          {activeSection === 'payments' && (
            <div className="lv-admin-settings-grid">
              <form
                className="lv-admin-panel lv-admin-form"
                onSubmit={async (e) => {
                  e.preventDefault()
                  try {
                    await adminSavePaymentSettings(rzpConfig)
                    setToast(
                      rzpConfig.keyId.trim()
                        ? `Razorpay saved to Supabase & activated (${rzpConfig.mode.toUpperCase()} MODE).`
                        : 'Razorpay Key ID cleared — switched to Demo Mode.',
                    )
                  } catch (err) {
                    setToast(
                      err instanceof Error ? err.message : 'Save failed.',
                    )
                  }
                }}
              >
                <div className="lv-admin-panel-head">
                  <h2 className="lv-admin-panel-title">
                    RAZORPAY GATEWAY CONFIGURATION
                  </h2>
                  <span className="lv-admin-status">
                    {rzpConfig.keyId
                      ? `ACTIVE · ${rzpConfig.mode.toUpperCase()}`
                      : 'DEMO MODE'}
                  </span>
                </div>

                <div className="lv-admin-field">
                  <label htmlFor="rzp-key" className="lv-admin-label">
                    RAZORPAY KEY ID (rzp_test_... OR rzp_live_...)
                  </label>
                  <input
                    id="rzp-key"
                    type="text"
                    className="lv-admin-input"
                    placeholder="rzp_test_xxxxxxxxxxxxxx"
                    value={rzpConfig.keyId}
                    onChange={(e) =>
                      setRzpConfig((prev) => ({
                        ...prev,
                        keyId: e.target.value,
                        mode: e.target.value.trim().startsWith('rzp_live_')
                          ? 'live'
                          : prev.mode,
                      }))
                    }
                  />
                </div>

                <div className="lv-admin-field-row">
                  <div className="lv-admin-field">
                    <label htmlFor="rzp-name" className="lv-admin-label">
                      BUSINESS DISPLAY NAME
                    </label>
                    <input
                      id="rzp-name"
                      type="text"
                      className="lv-admin-input"
                      value={rzpConfig.businessName}
                      onChange={(e) =>
                        setRzpConfig((prev) => ({
                          ...prev,
                          businessName: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="lv-admin-field">
                    <label htmlFor="rzp-mode" className="lv-admin-label">
                      ENVIRONMENT MODE
                    </label>
                    <select
                      id="rzp-mode"
                      className="lv-admin-input"
                      value={rzpConfig.mode}
                      onChange={(e) =>
                        setRzpConfig((prev) => ({
                          ...prev,
                          mode: e.target.value as 'test' | 'live',
                        }))
                      }
                    >
                      <option value="test">TEST MODE</option>
                      <option value="live">LIVE MODE</option>
                    </select>
                  </div>
                </div>

                <div className="lv-admin-check-stack">
                  <label className="lv-admin-checkbox-label">
                    <input
                      type="checkbox"
                      checked={rzpConfig.enableEvents}
                      onChange={(e) =>
                        setRzpConfig((prev) => ({
                          ...prev,
                          enableEvents: e.target.checked,
                        }))
                      }
                    />
                    <span>EVENT TICKETS (/events/:slug)</span>
                  </label>
                  <label className="lv-admin-checkbox-label">
                    <input
                      type="checkbox"
                      checked={rzpConfig.enableGiftCards}
                      onChange={(e) =>
                        setRzpConfig((prev) => ({
                          ...prev,
                          enableGiftCards: e.target.checked,
                        }))
                      }
                    />
                    <span>GIFT CARDS (/shop)</span>
                  </label>
                  <label className="lv-admin-checkbox-label">
                    <input
                      type="checkbox"
                      checked={rzpConfig.enableServicePackages}
                      onChange={(e) =>
                        setRzpConfig((prev) => ({
                          ...prev,
                          enableServicePackages: e.target.checked,
                        }))
                      }
                    />
                    <span>SERVICE PACKAGES (/service-packages)</span>
                  </label>
                </div>

                <div className="lv-admin-login-options">
                  <button
                    type="submit"
                    className="lv-admin-btn lv-admin-btn--solid"
                  >
                    SAVE & ACTIVATE RAZORPAY
                  </button>
                  <button
                    type="button"
                    className="lv-admin-btn"
                    onClick={async () => {
                      if (!rzpConfig.keyId.trim()) {
                        setToast('Enter a Razorpay Key ID and save first.')
                        return
                      }
                      try {
                        const res = await openRazorpayCheckout({
                          amountInr: 1,
                          description: 'Lotus Veda Razorpay Test Payment',
                          receipt: `test_${Date.now()}`,
                        })
                        setToast(`Test payment succeeded: ${res.paymentId}`)
                      } catch (err) {
                        const msg =
                          err instanceof Error ? err.message : 'Test failed'
                        if (msg !== 'PAYMENT_CANCELLED') setToast(msg)
                      }
                    }}
                  >
                    TEST ₹1 CHECKOUT
                  </button>
                </div>
              </form>

              <div className="lv-admin-panel">
                <h2 className="lv-admin-panel-title">LIVE SYNC STATUS</h2>
                <ul className="lv-admin-inventory-list">
                  <li>
                    <span>Database Table</span>
                    <strong>public.payment_settings</strong>
                  </li>
                  <li>
                    <span>Serverless Order API</span>
                    <strong>/api/razorpay-order</strong>
                  </li>
                  <li>
                    <span>Secret Key</span>
                    <strong>RAZORPAY_KEY_SECRET (Vercel Env)</strong>
                  </li>
                </ul>
              </div>
            </div>
          )}

          {/* 7. PEOPLE DIRECTORY */}
          {activeSection === 'people' && (
            <>
              <div className="lv-admin-section-bar">
                <div className="lv-admin-tabs">
                  <button
                    type="button"
                    className={`lv-admin-tab${peopleFilter === 'all' ? ' is-active' : ''}`}
                    onClick={() => setPeopleFilter('all')}
                  >
                    ALL ({people.length})
                  </button>
                  <button
                    type="button"
                    className={`lv-admin-tab${peopleFilter === 'named' ? ' is-active' : ''}`}
                    onClick={() => setPeopleFilter('named')}
                  >
                    NAMED ({people.filter((p) => p.name.trim()).length})
                  </button>
                  <button
                    type="button"
                    className={`lv-admin-tab${peopleFilter === 'unnamed' ? ' is-active' : ''}`}
                    onClick={() => setPeopleFilter('unnamed')}
                  >
                    UNNAMED ({people.filter((p) => !p.name.trim()).length})
                  </button>
                </div>
                <div className="lv-admin-section-actions">
                  <button
                    type="button"
                    className="lv-admin-btn lv-admin-btn--solid"
                    onClick={() => openEditor({ type: 'person' })}
                  >
                    + ADD PERSON
                  </button>
                </div>
              </div>

              <div className="lv-admin-people-grid">
                {filteredPeople.map((person) => (
                  <article key={person.id} className="lv-admin-person-card">
                    <div className="lv-admin-person-photo">
                      <img
                        src={person.image_url}
                        alt={person.name || 'Portrait'}
                        loading="lazy"
                      />
                    </div>
                    <div className="lv-admin-person-meta">
                      <span className="lv-admin-cell-sub">
                        #{person.sort_order} · {person.row_group}
                      </span>
                      <p className="lv-admin-person-name">
                        {person.name || 'Unnamed Portrait'}
                      </p>
                      <p className="lv-admin-cell-sub">
                        {person.occupation || 'Add role'}
                      </p>
                      <div className="lv-admin-login-options">
                        <button
                          type="button"
                          className="lv-admin-text-btn"
                          onClick={() =>
                            openEditor({ type: 'person', item: person })
                          }
                        >
                          EDIT
                        </button>
                        <button
                          type="button"
                          className="lv-admin-text-btn"
                          onClick={async () => {
                            await adminDeletePerson(person.id)
                            setToast('Portrait removed.')
                            loadAllDatabaseData()
                          }}
                        >
                          DELETE
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          {/* 8. A LIL BIT OF US */}
          {activeSection === 'about-gallery' && (
            <>
              <div className="lv-admin-section-bar">
                <span className="lv-admin-eyebrow">
                  PICTURE BOOK GALLERY ({aboutPhotos.length} PHOTOS)
                </span>
                <div className="lv-admin-section-actions">
                  <button
                    type="button"
                    className="lv-admin-btn lv-admin-btn--solid"
                    onClick={() => openEditor({ type: 'about' })}
                  >
                    + UPLOAD IMAGE
                  </button>
                </div>
              </div>

              <div className="lv-admin-about-grid">
              {aboutPhotos.map((photo) => (
                <article key={photo.id} className="lv-admin-about-card">
                  <div className="lv-admin-about-photo">
                    <img
                      src={photo.image_url}
                      alt={`Photo ${photo.sort_order}`}
                      loading="lazy"
                    />
                  </div>
                  <div className="lv-admin-about-meta">
                    <span>#{String(photo.sort_order).padStart(2, '0')}</span>
                    <div>
                      <button
                        type="button"
                        className="lv-admin-text-btn"
                        onClick={() =>
                          openEditor({ type: 'about', item: photo })
                        }
                      >
                        EDIT
                      </button>
                      <button
                        type="button"
                        className="lv-admin-text-btn"
                        style={{ marginLeft: 8 }}
                        onClick={async () => {
                          await adminDeleteAboutPhoto(photo.id)
                          setToast('Gallery photo deleted.')
                          loadAllDatabaseData()
                        }}
                      >
                        DEL
                      </button>
                    </div>
                  </div>
                  {photo.caption_top && (
                    <p className="lv-admin-cell-sub">{photo.caption_top}</p>
                  )}
                </article>
              ))}
            </div>
            </>
          )}

          {/* 9. CONVERSATIONS */}
          {activeSection === 'conversations' && (
            <>
              <div className="lv-admin-section-bar">
                <span className="lv-admin-eyebrow">
                  JOURNAL STORIES ({journalPosts.length})
                </span>
                <div className="lv-admin-section-actions">
                  <button
                    type="button"
                    className="lv-admin-btn lv-admin-btn--solid"
                    onClick={() => openEditor({ type: 'journal' })}
                  >
                    + NEW STORY
                  </button>
                </div>
              </div>

              <div className="lv-admin-card-list">
              {journalPosts.map((post) => (
                <article key={post.id} className="lv-admin-media-row">
                  <div className="lv-admin-row-num">{post.display_number}</div>
                  <div className="lv-admin-row-body">
                    <div className="lv-admin-row-top">
                      <span className="lv-admin-status">
                        {post.is_published ? 'PUBLISHED' : 'DRAFT'}
                      </span>
                      <span className="lv-admin-cell-sub">
                        {post.publish_date}
                      </span>
                    </div>
                    <h3 className="lv-admin-row-title">{post.title}</h3>
                    <p className="lv-admin-row-meta">{post.excerpt}</p>
                  </div>
                  <div className="lv-admin-row-actions">
                    <button
                      type="button"
                      className="lv-admin-btn"
                      onClick={() => openEditor({ type: 'journal', item: post })}
                    >
                      EDIT
                    </button>
                    <button
                      type="button"
                      className="lv-admin-text-btn"
                      style={{ marginLeft: 12 }}
                      onClick={async () => {
                        await adminDeleteJournalPost(post.id)
                        setToast('Story deleted.')
                        loadAllDatabaseData()
                      }}
                    >
                      DELETE
                    </button>
                  </div>
                </article>
              ))}
            </div>
            </>
          )}

          {/* 10. HEADER, HOME PAGE, FOOTER & STORE SETTINGS */}
          {activeSection === 'site-settings' && (
            <>
              <div className="lv-admin-section-bar">
                <div className="lv-admin-tabs">
                  <button
                    type="button"
                    className={`lv-admin-tab${settingsTab === 'header' ? ' is-active' : ''}`}
                    onClick={() => setSettingsTab('header')}
                  >
                    HEADER & MENU
                  </button>
                  <button
                    type="button"
                    className={`lv-admin-tab${settingsTab === 'home' ? ' is-active' : ''}`}
                    onClick={() => setSettingsTab('home')}
                  >
                    HOME PAGE
                  </button>
                  <button
                    type="button"
                    className={`lv-admin-tab${settingsTab === 'footer' ? ' is-active' : ''}`}
                    onClick={() => setSettingsTab('footer')}
                  >
                    FOOTER
                  </button>
                  <button
                    type="button"
                    className={`lv-admin-tab${settingsTab === 'store' ? ' is-active' : ''}`}
                    onClick={() => setSettingsTab('store')}
                  >
                    JAIPUR STORE & CONNECT
                  </button>
                </div>
              </div>

              <form
                className="lv-admin-panel lv-admin-form"
                onSubmit={async (e) => {
                  e.preventDefault()
                  try {
                    await adminSaveSiteSettings(siteSettings)
                    setToast(
                      'Header, Home, Footer & Store settings saved to Supabase.',
                    )
                  } catch (err) {
                    setToast(
                      err instanceof Error ? err.message : 'Save failed.',
                    )
                  }
                }}
              >
                {/* TAB 1: HEADER & MENU */}
                {settingsTab === 'header' && (
                  <>
                    <h2 className="lv-admin-panel-title">
                      HEADER LOGO & NAVIGATION MENU
                    </h2>

                    <div className="lv-admin-profile-header">
                      <img
                        src={
                          siteSettings.header_logo_url ||
                          '/assets/lotus-veda-logo.png'
                        }
                        alt="Header Logo Preview"
                        style={{ height: 48, width: 'auto', display: 'block' }}
                      />
                      <div className="lv-admin-profile-header-info">
                        <span className="lv-admin-label">HEADER LOGO</span>
                        <label className="lv-admin-text-btn">
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={async (e) => {
                              const file = e.target.files?.[0]
                              if (!file) return
                              setUploadingFile(true)
                              try {
                                const url = await adminUploadMedia(
                                  file,
                                  'brand',
                                )
                                setSiteSettings((s) => ({
                                  ...s,
                                  header_logo_url: url,
                                }))
                                setToast(
                                  'Header logo uploaded. Click SAVE SETTINGS to apply.',
                                )
                              } catch (err) {
                                setToast(
                                  err instanceof Error
                                    ? err.message
                                    : 'Upload failed.',
                                )
                              } finally {
                                setUploadingFile(false)
                              }
                            }}
                          />
                          {uploadingFile ? 'UPLOADING...' : 'UPLOAD NEW LOGO'}
                        </label>
                      </div>
                    </div>

                    <div className="lv-admin-field-row">
                      <div className="lv-admin-field">
                        <label className="lv-admin-label">
                          EVENTS MENU LABEL
                        </label>
                        <input
                          type="text"
                          className="lv-admin-input"
                          value={
                            siteSettings.header_config?.eventsLabel || 'EVENTS'
                          }
                          onChange={(e) =>
                            setSiteSettings((s) => ({
                              ...s,
                              header_config: {
                                ...(s.header_config || DEFAULT_HEADER_CONFIG),
                                eventsLabel: e.target.value,
                              },
                            }))
                          }
                        />
                      </div>
                      <div className="lv-admin-field">
                        <label className="lv-admin-label">
                          SHOP DROPDOWN LABEL
                        </label>
                        <input
                          type="text"
                          className="lv-admin-input"
                          value={
                            siteSettings.header_config?.shopLabel ||
                            'SHOP- other than clothes'
                          }
                          onChange={(e) =>
                            setSiteSettings((s) => ({
                              ...s,
                              header_config: {
                                ...(s.header_config || DEFAULT_HEADER_CONFIG),
                                shopLabel: e.target.value,
                              },
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div className="lv-admin-field">
                      <label className="lv-admin-label">
                        RIGHT STORE LINK LABEL
                      </label>
                      <input
                        type="text"
                        className="lv-admin-input"
                        value={
                          siteSettings.header_config?.storeLabel ||
                          'JAIPUR  STORE'
                        }
                        onChange={(e) =>
                          setSiteSettings((s) => ({
                            ...s,
                            header_config: {
                              ...(s.header_config || DEFAULT_HEADER_CONFIG),
                              storeLabel: e.target.value,
                            },
                          }))
                        }
                      />
                    </div>

                    <div className="lv-admin-field">
                      <span className="lv-admin-label">
                        SHOP SUBMENU ITEMS (SHOW / HIDE & RENAME)
                      </span>
                      <div className="lv-admin-card-list">
                        {(
                          siteSettings.header_config?.submenu ||
                          DEFAULT_HEADER_CONFIG.submenu
                        ).map((sub, idx) => (
                          <div
                            key={sub.href}
                            className="lv-admin-media-row"
                            style={{ padding: '12px 0' }}
                          >
                            <label className="lv-admin-checkbox-label">
                              <input
                                type="checkbox"
                                checked={sub.visible !== false}
                                onChange={(e) =>
                                  setSiteSettings((s) => {
                                    const cfg =
                                      s.header_config || DEFAULT_HEADER_CONFIG
                                    const next = cfg.submenu.map((item, i) =>
                                      i === idx
                                        ? { ...item, visible: e.target.checked }
                                        : item,
                                    )
                                    return {
                                      ...s,
                                      header_config: { ...cfg, submenu: next },
                                    }
                                  })
                                }
                              />
                              <span>SHOW</span>
                            </label>
                            <input
                              type="text"
                              className="lv-admin-input"
                              value={sub.label}
                              onChange={(e) =>
                                setSiteSettings((s) => {
                                  const cfg =
                                    s.header_config || DEFAULT_HEADER_CONFIG
                                  const next = cfg.submenu.map((item, i) =>
                                    i === idx
                                      ? { ...item, label: e.target.value }
                                      : item,
                                  )
                                  return {
                                    ...s,
                                    header_config: { ...cfg, submenu: next },
                                  }
                                })
                              }
                            />
                            <span className="lv-admin-cell-sub">
                              {sub.href}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* TAB 2: HOME PAGE */}
                {settingsTab === 'home' && (
                  <>
                    <h2 className="lv-admin-panel-title">
                      HOME PAGE HERO MANAGEMENT
                    </h2>

                    <div className="lv-admin-field">
                      <span className="lv-admin-label">CURRENT HERO PHOTO</span>
                      <img
                        src={
                          siteSettings.hero_image_url ||
                          '/assets/homepage-hero.jpg'
                        }
                        alt={siteSettings.hero_alt || 'Home Hero'}
                        style={{
                          width: '100%',
                          maxWidth: 520,
                          aspectRatio: '16 / 10',
                          objectFit: 'cover',
                          border: '1px solid rgba(0,0,0,0.2)',
                          display: 'block',
                        }}
                      />
                    </div>

                    <div className="lv-admin-field">
                      <label className="lv-admin-label">
                        HERO IMAGE URL / UPLOAD
                      </label>
                      <input
                        type="text"
                        className="lv-admin-input"
                        value={siteSettings.hero_image_url}
                        onChange={(e) =>
                          setSiteSettings((s) => ({
                            ...s,
                            hero_image_url: e.target.value,
                          }))
                        }
                      />
                      <label className="lv-admin-upload-box">
                        <input
                          type="file"
                          accept="image/*"
                          style={{ display: 'none' }}
                          onChange={async (e) => {
                            const file = e.target.files?.[0]
                            if (!file) return
                            setUploadingFile(true)
                            try {
                              const url = await adminUploadMedia(file, 'hero')
                              setSiteSettings((s) => ({
                                ...s,
                                hero_image_url: url,
                              }))
                              setToast(
                                'Home hero uploaded. Click SAVE SETTINGS to apply.',
                              )
                            } catch (err) {
                              setToast(
                                err instanceof Error
                                  ? err.message
                                  : 'Upload failed.',
                              )
                            } finally {
                              setUploadingFile(false)
                            }
                          }}
                        />
                        {uploadingFile
                          ? 'UPLOADING...'
                          : 'CLICK TO UPLOAD NEW HOME HERO IMAGE'}
                      </label>
                    </div>

                    <div className="lv-admin-field">
                      <label className="lv-admin-label">
                        HERO IMAGE ALT TEXT
                      </label>
                      <input
                        type="text"
                        className="lv-admin-input"
                        value={
                          siteSettings.hero_alt ||
                          'Lotus Veda editorial portrait'
                        }
                        onChange={(e) =>
                          setSiteSettings((s) => ({
                            ...s,
                            hero_alt: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </>
                )}

                {/* TAB 3: FOOTER */}
                {settingsTab === 'footer' && (
                  <>
                    <h2 className="lv-admin-panel-title">
                      FOOTER EMBLEM & NAVIGATION LINKS
                    </h2>

                    <div className="lv-admin-profile-header">
                      <img
                        src={
                          siteSettings.footer_emblem_url ||
                          '/assets/bottom-menu-bar.png'
                        }
                        alt="Footer Emblem Preview"
                        style={{ height: 42, width: 'auto', display: 'block' }}
                      />
                      <div className="lv-admin-profile-header-info">
                        <span className="lv-admin-label">
                          BOTTOM LEFT EMBLEM
                        </span>
                        <label className="lv-admin-text-btn">
                          <input
                            type="file"
                            accept="image/*"
                            style={{ display: 'none' }}
                            onChange={async (e) => {
                              const file = e.target.files?.[0]
                              if (!file) return
                              setUploadingFile(true)
                              try {
                                const url = await adminUploadMedia(
                                  file,
                                  'brand',
                                )
                                setSiteSettings((s) => ({
                                  ...s,
                                  footer_emblem_url: url,
                                }))
                                setToast(
                                  'Footer emblem uploaded. Click SAVE SETTINGS to apply.',
                                )
                              } catch (err) {
                                setToast(
                                  err instanceof Error
                                    ? err.message
                                    : 'Upload failed.',
                                )
                              } finally {
                                setUploadingFile(false)
                              }
                            }}
                          />
                          {uploadingFile ? 'UPLOADING...' : 'UPLOAD NEW EMBLEM'}
                        </label>
                      </div>
                    </div>

                    <div className="lv-admin-field">
                      <span className="lv-admin-label">
                        CENTER FOOTER LINKS
                      </span>
                      <div className="lv-admin-card-list">
                        {(
                          siteSettings.footer_config?.centerLinks ||
                          DEFAULT_FOOTER_CONFIG.centerLinks
                        ).map((link, idx) => (
                          <div
                            key={link.href}
                            className="lv-admin-media-row"
                            style={{ padding: '12px 0' }}
                          >
                            <label className="lv-admin-checkbox-label">
                              <input
                                type="checkbox"
                                checked={link.visible !== false}
                                onChange={(e) =>
                                  setSiteSettings((s) => {
                                    const cfg =
                                      s.footer_config || DEFAULT_FOOTER_CONFIG
                                    const next = cfg.centerLinks.map(
                                      (item, i) =>
                                        i === idx
                                          ? {
                                              ...item,
                                              visible: e.target.checked,
                                            }
                                          : item,
                                    )
                                    return {
                                      ...s,
                                      footer_config: {
                                        ...cfg,
                                        centerLinks: next,
                                      },
                                    }
                                  })
                                }
                              />
                              <span>SHOW</span>
                            </label>
                            <input
                              type="text"
                              className="lv-admin-input"
                              value={link.label}
                              onChange={(e) =>
                                setSiteSettings((s) => {
                                  const cfg =
                                    s.footer_config || DEFAULT_FOOTER_CONFIG
                                  const next = cfg.centerLinks.map((item, i) =>
                                    i === idx
                                      ? { ...item, label: e.target.value }
                                      : item,
                                  )
                                  return {
                                    ...s,
                                    footer_config: {
                                      ...cfg,
                                      centerLinks: next,
                                    },
                                  }
                                })
                              }
                            />
                            <span className="lv-admin-cell-sub">
                              {link.href}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lv-admin-field">
                      <span className="lv-admin-label">
                        RIGHT FOOTER LINKS (INSTAGRAM & CONNECT)
                      </span>
                      <div className="lv-admin-card-list">
                        {(
                          siteSettings.footer_config?.rightLinks ||
                          DEFAULT_FOOTER_CONFIG.rightLinks
                        ).map((link, idx) => (
                          <div
                            key={idx}
                            className="lv-admin-media-row"
                            style={{ padding: '12px 0' }}
                          >
                            <label className="lv-admin-checkbox-label">
                              <input
                                type="checkbox"
                                checked={link.visible !== false}
                                onChange={(e) =>
                                  setSiteSettings((s) => {
                                    const cfg =
                                      s.footer_config || DEFAULT_FOOTER_CONFIG
                                    const next = cfg.rightLinks.map((item, i) =>
                                      i === idx
                                        ? { ...item, visible: e.target.checked }
                                        : item,
                                    )
                                    return {
                                      ...s,
                                      footer_config: {
                                        ...cfg,
                                        rightLinks: next,
                                      },
                                    }
                                  })
                                }
                              />
                              <span>SHOW</span>
                            </label>
                            <input
                              type="text"
                              className="lv-admin-input"
                              value={link.label}
                              onChange={(e) =>
                                setSiteSettings((s) => {
                                  const cfg =
                                    s.footer_config || DEFAULT_FOOTER_CONFIG
                                  const next = cfg.rightLinks.map((item, i) =>
                                    i === idx
                                      ? { ...item, label: e.target.value }
                                      : item,
                                  )
                                  return {
                                    ...s,
                                    footer_config: { ...cfg, rightLinks: next },
                                  }
                                })
                              }
                            />
                            <input
                              type="text"
                              className="lv-admin-input"
                              value={link.href}
                              onChange={(e) =>
                                setSiteSettings((s) => {
                                  const cfg =
                                    s.footer_config || DEFAULT_FOOTER_CONFIG
                                  const next = cfg.rightLinks.map((item, i) =>
                                    i === idx
                                      ? { ...item, href: e.target.value }
                                      : item,
                                  )
                                  return {
                                    ...s,
                                    footer_config: { ...cfg, rightLinks: next },
                                  }
                                })
                              }
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* TAB 4: JAIPUR STORE & CONNECT */}
                {settingsTab === 'store' && (
                  <>
                    <h2 className="lv-admin-panel-title">
                      JAIPUR STORE & CONNECT DETAILS
                    </h2>

                    <div className="lv-admin-field">
                      <label className="lv-admin-label">STORE ADDRESS</label>
                      <input
                        type="text"
                        className="lv-admin-input"
                        value={siteSettings.store_address}
                        onChange={(e) =>
                          setSiteSettings((s) => ({
                            ...s,
                            store_address: e.target.value,
                          }))
                        }
                      />
                    </div>

                    <div className="lv-admin-field-row">
                      <div className="lv-admin-field">
                        <label className="lv-admin-label">PHONE NUMBER</label>
                        <input
                          type="text"
                          className="lv-admin-input"
                          value={siteSettings.phone}
                          onChange={(e) =>
                            setSiteSettings((s) => ({
                              ...s,
                              phone: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="lv-admin-field">
                        <label className="lv-admin-label">EMAIL ADDRESS</label>
                        <input
                          type="email"
                          className="lv-admin-input"
                          value={siteSettings.email}
                          onChange={(e) =>
                            setSiteSettings((s) => ({
                              ...s,
                              email: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div className="lv-admin-field-row">
                      <div className="lv-admin-field">
                        <label className="lv-admin-label">STORE HOURS</label>
                        <input
                          type="text"
                          className="lv-admin-input"
                          value={siteSettings.store_hours}
                          onChange={(e) =>
                            setSiteSettings((s) => ({
                              ...s,
                              store_hours: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <div className="lv-admin-field">
                        <label className="lv-admin-label">CALL HOURS</label>
                        <input
                          type="text"
                          className="lv-admin-input"
                          value={siteSettings.call_hours}
                          onChange={(e) =>
                            setSiteSettings((s) => ({
                              ...s,
                              call_hours: e.target.value,
                            }))
                          }
                        />
                      </div>
                    </div>

                    <div className="lv-admin-field">
                      <label className="lv-admin-label">
                        GOOGLE MAPS LINK
                      </label>
                      <input
                        type="url"
                        className="lv-admin-input"
                        value={siteSettings.maps_url}
                        onChange={(e) =>
                          setSiteSettings((s) => ({
                            ...s,
                            maps_url: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  className="lv-admin-btn lv-admin-btn--solid"
                  disabled={uploadingFile}
                >
                  SAVE SETTINGS TO DATABASE
                </button>
              </form>
            </>
          )}

          {/* 11. SINGLE-ADMIN PROFILE & SECURITY MANAGEMENT */}
          {activeSection === 'profile' && (
            <div className="lv-admin-settings-grid">
              {/* Left Column: Editable Profile + Notification Receiver Emails */}
              <div className="lv-admin-form">
              <form
                className="lv-admin-panel lv-admin-form"
                onSubmit={async (e) => {
                  e.preventDefault()
                  if (!adminSession || profileSaving) return
                  setProfileSaving(true)
                  try {
                    const { admin: updated, emailChanged } =
                      await updateAdminProfile(
                        adminSession.user.id,
                        adminEmail,
                        profileForm,
                      )
                    setAdminSession({ ...adminSession, admin: updated })
                    setToast(
                      emailChanged
                        ? 'Profile saved! Please check your new email inbox to confirm the login email update.'
                        : 'Admin profile saved to database.',
                    )
                  } catch (err) {
                    setToast(
                      err instanceof Error
                        ? err.message
                        : 'Unable to save profile.',
                    )
                  } finally {
                    setProfileSaving(false)
                  }
                }}
              >
                <div className="lv-admin-profile-header">
                  <div className="lv-admin-avatar lv-admin-avatar--lg">
                    <img
                      src={profileForm.avatar_url || '/assets/people/p-01.jpg'}
                      alt={profileForm.full_name}
                    />
                  </div>
                  <div className="lv-admin-profile-header-info">
                    <h2 className="lv-admin-row-title">
                      {profileForm.full_name}
                    </h2>
                    <p className="lv-admin-cell-sub">
                      {profileForm.designation} · {adminEmail}
                    </p>
                    <label className="lv-admin-text-btn">
                      <input
                        type="file"
                        accept="image/*"
                        style={{ display: 'none' }}
                        onChange={async (e) => {
                          const file = e.target.files?.[0]
                          if (!file) return
                          setUploadingFile(true)
                          try {
                            const url = await adminUploadMedia(file, 'admin')
                            setProfileForm((p) => ({ ...p, avatar_url: url }))
                            setToast(
                              'Profile photo uploaded. Click SAVE PROFILE to apply.',
                            )
                          } catch (err) {
                            setToast(
                              err instanceof Error
                                ? err.message
                                : 'Upload failed.',
                            )
                          } finally {
                            setUploadingFile(false)
                          }
                        }}
                      />
                      {uploadingFile ? 'UPLOADING...' : 'CHANGE PHOTO'}
                    </label>
                  </div>
                </div>

                <div className="lv-admin-field-row">
                  <div className="lv-admin-field">
                    <label className="lv-admin-label">FULL NAME</label>
                    <input
                      type="text"
                      required
                      className="lv-admin-input"
                      value={profileForm.full_name}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          full_name: e.target.value,
                        }))
                      }
                    />
                  </div>
                  <div className="lv-admin-field">
                    <label className="lv-admin-label">DESIGNATION</label>
                    <input
                      type="text"
                      className="lv-admin-input"
                      value={profileForm.designation}
                      onChange={(e) =>
                        setProfileForm((p) => ({
                          ...p,
                          designation: e.target.value,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="lv-admin-field-row">
                  <div className="lv-admin-field">
                    <label className="lv-admin-label">LOGIN EMAIL</label>
                    <input
                      type="email"
                      required
                      className="lv-admin-input"
                      value={profileForm.email}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, email: e.target.value }))
                      }
                    />
                  </div>
                  <div className="lv-admin-field">
                    <label className="lv-admin-label">PHONE / WHATSAPP</label>
                    <input
                      type="tel"
                      className="lv-admin-input"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm((p) => ({ ...p, phone: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className="lv-admin-field">
                  <label className="lv-admin-label">STUDIO LOCATION</label>
                  <input
                    type="text"
                    className="lv-admin-input"
                    value={profileForm.location}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        location: e.target.value,
                      }))
                    }
                  />
                </div>

                <button
                  type="submit"
                  className="lv-admin-btn lv-admin-btn--solid"
                  disabled={profileSaving || uploadingFile}
                >
                  {profileSaving ? 'SAVING PROFILE...' : 'SAVE PROFILE'}
                </button>
              </form>

              {/* Notification Receiver Emails Panel (Multiple Recipients) */}
              <div className="lv-admin-panel lv-admin-form">
                <h2 className="lv-admin-panel-title">
                  NOTIFICATION RECEIVER EMAILS
                </h2>
                <p className="lv-admin-cell-sub" style={{ marginTop: '-8px' }}>
                  Orders, appointments, gift cards &amp; repair enquiry alerts
                  sent from <strong>services@lotusveda.in</strong> will be
                  delivered to every email listed below.
                </p>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  {(
                    siteSettings.notification_emails &&
                    siteSettings.notification_emails.length > 0
                      ? siteSettings.notification_emails
                      : ['services@lotusveda.in']
                  ).map((emailAddr) => (
                    <div
                      key={emailAddr}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '8px 12px',
                        border: '1px solid rgba(0,0,0,0.14)',
                        fontSize: '13px',
                      }}
                    >
                      <span>{emailAddr}</span>
                      <button
                        type="button"
                        className="lv-admin-text-btn"
                        onClick={() => {
                          const current =
                            siteSettings.notification_emails ?? [
                              'services@lotusveda.in',
                            ]
                          setSiteSettings((prev) => ({
                            ...prev,
                            notification_emails: current.filter(
                              (e) => e !== emailAddr,
                            ),
                          }))
                        }}
                      >
                        REMOVE
                      </button>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: '10px',
                    alignItems: 'center',
                  }}
                >
                  <input
                    type="email"
                    placeholder="Add receiver email (e.g. team@lotusveda.in)"
                    className="lv-admin-input"
                    value={newReceiverEmail}
                    onChange={(e) => setNewReceiverEmail(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        const cleaned = newReceiverEmail.trim().toLowerCase()
                        if (!cleaned || !cleaned.includes('@')) return
                        const current =
                          siteSettings.notification_emails ?? [
                            'services@lotusveda.in',
                          ]
                        if (!current.includes(cleaned)) {
                          setSiteSettings((prev) => ({
                            ...prev,
                            notification_emails: [...current, cleaned],
                          }))
                        }
                        setNewReceiverEmail('')
                      }
                    }}
                  />
                  <button
                    type="button"
                    className="lv-admin-btn"
                    style={{ whiteSpace: 'nowrap' }}
                    onClick={() => {
                      const cleaned = newReceiverEmail.trim().toLowerCase()
                      if (!cleaned || !cleaned.includes('@')) {
                        setToast('Please enter a valid email address.')
                        return
                      }
                      const current =
                        siteSettings.notification_emails ?? [
                          'services@lotusveda.in',
                        ]
                      if (!current.includes(cleaned)) {
                        setSiteSettings((prev) => ({
                          ...prev,
                          notification_emails: [...current, cleaned],
                        }))
                      }
                      setNewReceiverEmail('')
                    }}
                  >
                    + ADD EMAIL
                  </button>
                </div>

                <button
                  type="button"
                  className="lv-admin-btn lv-admin-btn--solid"
                  disabled={savingReceivers}
                  onClick={async () => {
                    setSavingReceivers(true)
                    try {
                      const cleanedList = Array.from(
                        new Set(
                          (siteSettings.notification_emails ?? [])
                            .map((e) => e.trim().toLowerCase())
                            .filter(Boolean),
                        ),
                      )
                      const nextSettings = {
                        ...siteSettings,
                        notification_emails:
                          cleanedList.length > 0
                            ? cleanedList
                            : ['services@lotusveda.in'],
                      }
                      setSiteSettings(nextSettings)
                      await adminSaveSiteSettings(nextSettings)
                      setToast(
                        `Saved ${nextSettings.notification_emails.length} receiver email(s) to database.`,
                      )
                    } catch (err) {
                      setToast(
                        err instanceof Error
                          ? err.message
                          : 'Failed to save receiver emails.',
                      )
                    } finally {
                      setSavingReceivers(false)
                    }
                  }}
                >
                  {savingReceivers
                    ? 'SAVING RECEIVER EMAILS...'
                    : 'SAVE RECEIVER EMAILS'}
                </button>
              </div>
              </div>

              {/* Right Column: Password Security & Account Session */}
              <div className="lv-admin-form">
                <form
                  className="lv-admin-panel lv-admin-form"
                  onSubmit={handlePasswordUpdate}
                >
                  <h2 className="lv-admin-panel-title">CHANGE PASSWORD</h2>
                  <div className="lv-admin-field">
                    <label className="lv-admin-label">NEW PASSWORD</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      placeholder="Minimum 8 characters"
                      className="lv-admin-input"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                  <div className="lv-admin-field">
                    <label className="lv-admin-label">
                      CONFIRM NEW PASSWORD
                    </label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      placeholder="Re-enter new password"
                      className="lv-admin-input"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                    />
                  </div>
                  <button
                    type="submit"
                    className="lv-admin-btn lv-admin-btn--solid"
                    disabled={passwordBusy}
                  >
                    {passwordBusy ? 'UPDATING...' : 'UPDATE PASSWORD'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Live Database CRUD Slide-over Editor Drawer */}
      {drawer && (
        <div
          className="lv-admin-drawer-backdrop"
          onClick={() => setDrawer(null)}
        >
          <aside
            className="lv-admin-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="lv-admin-drawer-top">
              <span className="lv-admin-eyebrow">
                {drawer.type.toUpperCase()} EDITOR
              </span>
              <button
                type="button"
                className="lv-admin-text-btn"
                onClick={() => setDrawer(null)}
              >
                CLOSE ×
              </button>
            </div>

            <form className="lv-admin-form" onSubmit={handleDrawerSave}>
              <div className="lv-admin-field">
                <label className="lv-admin-label">
                  {drawer.type === 'person'
                    ? 'NAME'
                    : drawer.type === 'about'
                      ? 'CAPTION TOP (OPTIONAL)'
                      : drawer.type === 'gift-card'
                        ? 'FROM NAME'
                        : drawer.type === 'registration' ||
                            drawer.type === 'service-order' ||
                            drawer.type === 'appointment'
                          ? 'GUEST NAME'
                          : 'TITLE / NAME'}
                </label>
                <input
                  type="text"
                  required={drawer.type !== 'person' && drawer.type !== 'about'}
                  className="lv-admin-input"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                />
              </div>

              {(drawer.type === 'event' ||
                drawer.type === 'package' ||
                drawer.type === 'journal' ||
                drawer.type === 'in-store-service' ||
                drawer.type === 'registration' ||
                drawer.type === 'service-order' ||
                drawer.type === 'gift-card' ||
                drawer.type === 'appointment') && (
                <div className="lv-admin-field">
                  <label className="lv-admin-label">
                    {drawer.type === 'in-store-service'
                      ? 'DISPLAY NUMBER (e.g. 13)'
                      : drawer.type === 'registration'
                        ? 'EVENT SLUG'
                        : drawer.type === 'service-order'
                          ? 'GUEST WHATSAPP NUMBER'
                          : drawer.type === 'gift-card'
                            ? 'RECIPIENT EMAIL ADDRESS'
                            : drawer.type === 'appointment'
                              ? 'SERVICE (e.g. 03 · PERSONAL SHOPPER)'
                              : 'URL SLUG'}
                  </label>
                  <input
                    type={drawer.type === 'gift-card' ? 'email' : 'text'}
                    required={
                      drawer.type === 'gift-card' ||
                      drawer.type === 'service-order' ||
                      drawer.type === 'appointment'
                    }
                    className="lv-admin-input"
                    value={formSlug}
                    onChange={(e) => setFormSlug(e.target.value)}
                  />
                </div>
              )}

              {(drawer.type === 'person' ||
                drawer.type === 'package' ||
                drawer.type === 'journal' ||
                drawer.type === 'in-store-service' ||
                drawer.type === 'registration' ||
                drawer.type === 'service-order' ||
                drawer.type === 'gift-card' ||
                drawer.type === 'appointment') && (
                <div className="lv-admin-field">
                  <label className="lv-admin-label">
                    {drawer.type === 'person'
                      ? 'OCCUPATION'
                      : drawer.type === 'in-store-service'
                        ? 'CTA LABEL'
                        : drawer.type === 'gift-card'
                          ? 'TO NAME (RECIPIENT)'
                          : drawer.type === 'appointment'
                            ? 'GUEST PHONE OR EMAIL'
                            : drawer.type === 'registration' ||
                                drawer.type === 'service-order'
                              ? 'GUEST EMAIL'
                              : 'SUBTITLE / EXCERPT'}
                  </label>
                  <input
                    type={
                      drawer.type === 'registration' ||
                      drawer.type === 'service-order'
                        ? 'email'
                        : 'text'
                    }
                    required={
                      drawer.type === 'gift-card' ||
                      drawer.type === 'registration' ||
                      drawer.type === 'service-order' ||
                      drawer.type === 'appointment'
                    }
                    className="lv-admin-input"
                    value={formSubtitle}
                    onChange={(e) => setFormSubtitle(e.target.value)}
                  />
                </div>
              )}

              {(drawer.type === 'event' ||
                drawer.type === 'package' ||
                drawer.type === 'registration' ||
                drawer.type === 'service-order' ||
                drawer.type === 'gift-card') && (
                <div className="lv-admin-field">
                  <label className="lv-admin-label">
                    {drawer.type === 'package'
                      ? 'PRICE LABEL (e.g. ₹450)'
                      : drawer.type === 'gift-card'
                        ? 'GIFT CARD AMOUNT (₹2,500 – ₹1,00,000)'
                        : 'AMOUNT / PRICE (INR)'}
                  </label>
                  <input
                    type="text"
                    className="lv-admin-input"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                  />
                </div>
              )}

              {(drawer.type === 'registration' ||
                drawer.type === 'service-order' ||
                drawer.type === 'gift-card' ||
                drawer.type === 'appointment') && (
                <div className="lv-admin-field-row">
                  <div className="lv-admin-field">
                    <label className="lv-admin-label">
                      {drawer.type === 'registration'
                        ? 'SESSION'
                        : drawer.type === 'service-order'
                          ? 'HANDOVER MODE'
                          : drawer.type === 'gift-card'
                            ? 'DELIVERY DATE'
                            : 'PREFERRED DATE'}
                    </label>
                    <input
                      type={
                        drawer.type === 'gift-card' ||
                        drawer.type === 'appointment'
                          ? 'date'
                          : 'text'
                      }
                      required
                      className="lv-admin-input"
                      value={formDateRange}
                      onChange={(e) => setFormDateRange(e.target.value)}
                    />
                  </div>
                  {drawer.type !== 'service-order' && (
                    <div className="lv-admin-field">
                      <label className="lv-admin-label">
                        {drawer.type === 'registration'
                          ? 'SEATS'
                          : drawer.type === 'gift-card'
                            ? 'RECIPIENT WHATSAPP'
                            : 'TIME SLOT'}
                      </label>
                      <input
                        type="text"
                        required
                        className="lv-admin-input"
                        value={formTimeRange}
                        onChange={(e) => setFormTimeRange(e.target.value)}
                      />
                    </div>
                  )}
                </div>
              )}

              {drawer.type === 'event' && (
                <>
                  <div className="lv-admin-field">
                    <label className="lv-admin-label">STATUS</label>
                    <select
                      className="lv-admin-input"
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value)}
                    >
                      <option value="upcoming">UPCOMING</option>
                      <option value="past">PAST</option>
                      <option value="draft">DRAFT</option>
                    </select>
                  </div>
                  <div className="lv-admin-field-row">
                    <div className="lv-admin-field">
                      <label className="lv-admin-label">DATE RANGE</label>
                      <input
                        type="text"
                        className="lv-admin-input"
                        value={formDateRange}
                        onChange={(e) => setFormDateRange(e.target.value)}
                      />
                    </div>
                    <div className="lv-admin-field">
                      <label className="lv-admin-label">TIME RANGE</label>
                      <input
                        type="text"
                        className="lv-admin-input"
                        value={formTimeRange}
                        onChange={(e) => setFormTimeRange(e.target.value)}
                      />
                    </div>
                  </div>
                </>
              )}

              {drawer.type === 'journal' && (
                <div className="lv-admin-field">
                  <label className="lv-admin-label">PUBLISH DATE</label>
                  <input
                    type="text"
                    className="lv-admin-input"
                    placeholder="22.12.26"
                    value={formDateRange}
                    onChange={(e) => setFormDateRange(e.target.value)}
                  />
                </div>
              )}

              {drawer.type === 'person' && (
                <div className="lv-admin-field">
                  <label className="lv-admin-label">ROW GROUP</label>
                  <select
                    className="lv-admin-input"
                    value={formRowGroup}
                    onChange={(e) =>
                      setFormRowGroup(
                        e.target.value as 'row_1' | 'row_2' | 'row_3' | 'main',
                      )
                    }
                  >
                    <option value="row_1">Row 1 · Leadership (2)</option>
                    <option value="row_2">Row 2 · Core Leads (4)</option>
                    <option value="row_3">Row 3 (4)</option>
                    <option value="main">Rows 4–17 · Community (5/row)</option>
                  </select>
                </div>
              )}

              {(drawer.type === 'event' ||
                drawer.type === 'person' ||
                drawer.type === 'about') && (
                <div className="lv-admin-field">
                  <label className="lv-admin-label">IMAGE URL / UPLOAD</label>
                  <input
                    type="text"
                    className="lv-admin-input"
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="/assets/..."
                  />
                  <label className="lv-admin-upload-box">
                    <input
                      type="file"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={(e) =>
                        handleFileUpload(e.target.files?.[0], drawer.type)
                      }
                    />
                    {uploadingFile
                      ? 'UPLOADING TO SUPABASE STORAGE...'
                      : 'CLICK TO UPLOAD IMAGE TO SUPABASE STORAGE'}
                  </label>
                </div>
              )}

              {drawer.type !== 'person' && (
                <div className="lv-admin-field">
                  <label className="lv-admin-label">
                    {drawer.type === 'in-store-service'
                      ? 'BULLETS (ONE PER LINE)'
                      : drawer.type === 'registration'
                        ? 'GUEST PHONE NUMBER'
                        : drawer.type === 'service-order'
                          ? 'PACKAGE NAME (e.g. 01. REFRESH)'
                          : drawer.type === 'gift-card'
                            ? 'MESSAGE ON GIFT CARD'
                            : drawer.type === 'appointment'
                              ? 'NOTE (OPTIONAL)'
                              : 'DESCRIPTION / BODY'}
                  </label>
                  <textarea
                    rows={
                      drawer.type === 'registration' ||
                      drawer.type === 'service-order'
                        ? 2
                        : 5
                    }
                    className="lv-admin-input"
                    value={formBody}
                    onChange={(e) => setFormBody(e.target.value)}
                  />
                </div>
              )}

              {(drawer.type === 'in-store-service' ||
                drawer.type === 'event') && (
                <>
                  <div className="lv-admin-field">
                    <label className="lv-admin-label">
                      {drawer.type === 'event'
                        ? 'EVENT SESSIONS & PEOPLE ALLOWED PER SLOT'
                        : 'TIME SLOTS & PEOPLE ALLOWED PER SLOT'}
                    </label>
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                      }}
                    >
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '1fr 84px 32px',
                          gap: '8px',
                          fontSize: '10px',
                          letterSpacing: '0.08em',
                          opacity: 0.65,
                        }}
                      >
                        <span>
                          {drawer.type === 'event'
                            ? 'SESSION DATE & TIME'
                            : 'SLOT TIME'}
                        </span>
                        <span>PEOPLE</span>
                        <span />
                      </div>
                      {formSlotRows.map((row, idx) => (
                        <div
                          key={idx}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 84px 32px',
                            gap: '8px',
                            alignItems: 'center',
                          }}
                        >
                          <input
                            type="text"
                            className="lv-admin-input"
                            placeholder={
                              drawer.type === 'event'
                                ? '14th January · 3:00 PM – 6:00 PM'
                                : '11:00 AM - 1:00 PM'
                            }
                            value={row.label}
                            onChange={(e) => {
                              const next = [...formSlotRows]
                              next[idx] = { ...next[idx], label: e.target.value }
                              setFormSlotRows(next)
                            }}
                          />
                          <input
                            type="number"
                            min={1}
                            max={100}
                            className="lv-admin-input"
                            value={row.maxPeople}
                            onChange={(e) => {
                              const next = [...formSlotRows]
                              next[idx] = {
                                ...next[idx],
                                maxPeople: e.target.value,
                              }
                              setFormSlotRows(next)
                            }}
                          />
                          <button
                            type="button"
                            className="lv-admin-btn"
                            style={{ padding: '0', height: '36px' }}
                            title="Remove slot"
                            onClick={() =>
                              setFormSlotRows((prev) =>
                                prev.filter((_, i) => i !== idx),
                              )
                            }
                          >
                            ×
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        className="lv-admin-btn"
                        style={{ alignSelf: 'flex-start', marginTop: '4px' }}
                        onClick={() =>
                          setFormSlotRows((prev) => [
                            ...prev,
                            {
                              label: '',
                              maxPeople: drawer.type === 'event' ? '10' : '1',
                            },
                          ])
                        }
                      >
                        {drawer.type === 'event'
                          ? '+ ADD SESSION SLOT'
                          : '+ ADD TIME SLOT'}
                      </button>
                    </div>
                  </div>

                  {drawer.type === 'in-store-service' && (
                    <div className="lv-admin-field">
                      <label className="lv-admin-label">
                        BLOCKED DATES (YYYY-MM-DD, ONE PER LINE — OPTIONAL)
                      </label>
                      <textarea
                        rows={2}
                        className="lv-admin-input"
                        placeholder="2027-01-26"
                        value={formBlockedDates}
                        onChange={(e) => setFormBlockedDates(e.target.value)}
                      />
                    </div>
                  )}
                </>
              )}

              <button
                type="submit"
                className="lv-admin-btn lv-admin-btn--solid"
                disabled={savingDrawer || uploadingFile}
              >
                {savingDrawer ? 'SAVING TO DATABASE...' : 'SAVE TO DATABASE'}
              </button>
            </form>
          </aside>
        </div>
      )}
    </div>
  )
}
