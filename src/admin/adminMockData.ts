export type AdminSectionId =
  | 'overview'
  | 'events'
  | 'services-shop'
  | 'gift-cards'
  | 'appointments'
  | 'people'
  | 'about-gallery'
  | 'conversations'
  | 'site-settings'
  | 'payments'
  | 'profile'

export const MOCK_PAYMENT_TRANSACTIONS = [
  {
    id: 'tx-1',
    paymentId: 'pay_LV981204aB',
    type: 'Gift Card',
    guest: 'Aarav → Diya',
    amount: '₹10,000',
    mode: 'TEST',
    status: 'Captured',
    date: '25.12.26',
  },
  {
    id: 'tx-2',
    paymentId: 'pay_LV981192cD',
    type: 'Event Ticket',
    guest: 'Ananya Sharma (2 seats)',
    amount: '₹3,000',
    mode: 'TEST',
    status: 'Captured',
    date: '24.12.26',
  },
]

export interface AdminTeamAccount {
  id: string
  name: string
  email: string
  role: 'Super Admin' | 'Admin' | 'Editor'
  lastActive: string
  status: 'Active' | 'Invited'
}

export const MOCK_ADMIN_ACCOUNTS: AdminTeamAccount[] = [
  {
    id: 'adm-1',
    name: 'Chetan Daruka',
    email: 'chetan@lotusveda.in',
    role: 'Super Admin',
    lastActive: 'Active now',
    status: 'Active',
  },
  {
    id: 'adm-2',
    name: 'Mahak Gangwal',
    email: 'mahak@lotusveda.in',
    role: 'Admin',
    lastActive: '2 hours ago',
    status: 'Active',
  },
  {
    id: 'adm-3',
    name: 'Purnima Narayanan',
    email: 'purnima@lotusveda.in',
    role: 'Editor',
    lastActive: 'Yesterday',
    status: 'Active',
  },
]

export const MOCK_LOGIN_ACTIVITY = [
  {
    id: 'log-1',
    date: '25.12.26 · 2:14 PM',
    device: 'Chrome on Windows · Jaipur, IN',
    status: 'Current Session',
  },
  {
    id: 'log-2',
    date: '24.12.26 · 6:42 PM',
    device: 'Safari on macOS · Jaipur, IN',
    status: 'Signed In',
  },
  {
    id: 'log-3',
    date: '22.12.26 · 11:05 AM',
    device: 'Safari on iPhone · Jaipur, IN',
    status: 'Signed In',
  },
]

export interface AdminRegistration {
  id: string
  eventTitle: string
  session: string
  guestName: string
  email: string
  phone: string
  seats: number
  amountInr: number
  status: 'Confirmed' | 'Pending' | 'Cancelled'
  date: string
}

export interface AdminServiceOrder {
  id: string
  orderRef: string
  guestName: string
  email: string
  whatsapp: string
  itemsSummary: string
  handover: string
  estimatedTotal: string
  status: 'Pending' | 'Confirmed' | 'In Progress' | 'Completed'
  date: string
}

export interface AdminGiftCard {
  id: string
  refCode: string
  amountInr: number
  fromName: string
  toName: string
  recipientEmail: string
  recipientWhatsApp: string
  deliveryDate: string
  validUpto: string
  message: string
  status: 'Pending' | 'Sent' | 'Redeemed'
}

export interface AdminAppointment {
  id: string
  serviceNumber: string
  serviceTitle: string
  guestName: string
  contact: string
  preferredDate: string
  slot: string
  note: string
  status: 'Pending' | 'Confirmed' | 'Completed'
}

export const MOCK_REGISTRATIONS: AdminRegistration[] = [
  {
    id: 'reg-1',
    eventTitle: 'PERSONALISE / CUSTOMISE',
    session: '14th January · 3:00 PM – 6:00 PM',
    guestName: 'Ananya Sharma',
    email: 'ananya.s@example.com',
    phone: '+91 98290 11234',
    seats: 2,
    amountInr: 3000,
    status: 'Confirmed',
    date: '24.12.26',
  },
  {
    id: 'reg-2',
    eventTitle: 'PERSONALISE / CUSTOMISE',
    session: '15th January · 3:00 PM – 6:00 PM',
    guestName: 'Meera Rathore',
    email: 'meera.rathore@example.com',
    phone: '+91 98291 44567',
    seats: 1,
    amountInr: 1500,
    status: 'Confirmed',
    date: '24.12.26',
  },
  {
    id: 'reg-3',
    eventTitle: 'PERSONALISE / CUSTOMISE',
    session: '16th January · 3:00 PM – 6:00 PM',
    guestName: 'Rhea Kapoor',
    email: 'rhea.k@example.com',
    phone: '+91 98102 77890',
    seats: 2,
    amountInr: 3000,
    status: 'Pending',
    date: '25.12.26',
  },
]

export const MOCK_SERVICE_ORDERS: AdminServiceOrder[] = [
  {
    id: 'so-1',
    orderRef: 'LV-GCARE-482190',
    guestName: 'Kavita Mehta',
    email: 'kavita.m@example.com',
    whatsapp: '+91 98290 55412',
    itemsSummary: '01. REFRESH (×2), 02. REPAIR (×1)',
    handover: 'Drop off at Jaipur store',
    estimatedTotal: '₹900+',
    status: 'Confirmed',
    date: '25.12.26',
  },
  {
    id: 'so-2',
    orderRef: 'LV-GCARE-482204',
    guestName: 'Nandini Joshi',
    email: 'nandini.j@example.com',
    whatsapp: '+91 98111 33902',
    itemsSummary: '03. RESTORE / REFURBISH (×1)',
    handover: 'Arrange a pick-up (Jaipur)',
    estimatedTotal: '₹3,000 onwards',
    status: 'Pending',
    date: '25.12.26',
  },
]

export const MOCK_GIFT_CARDS: AdminGiftCard[] = [
  {
    id: 'gc-1',
    refCode: 'LV-GC-839201',
    amountInr: 10000,
    fromName: 'Aarav',
    toName: 'Diya',
    recipientEmail: 'diya@example.com',
    recipientWhatsApp: '+91 98290 88210',
    deliveryDate: '26.12.26',
    validUpto: '26.12.27',
    message: 'Wishing you handmade joy and warmth.',
    status: 'Sent',
  },
  {
    id: 'gc-2',
    refCode: 'LV-GC-839245',
    amountInr: 5000,
    fromName: 'Simran',
    toName: 'Tara',
    recipientEmail: 'tara@example.com',
    recipientWhatsApp: '+91 98100 66541',
    deliveryDate: '28.12.26',
    validUpto: '28.12.27',
    message: 'Pick something you love at Lotus Veda Jaipur.',
    status: 'Pending',
  },
]

export const MOCK_APPOINTMENTS: AdminAppointment[] = [
  {
    id: 'apt-1',
    serviceNumber: '03',
    serviceTitle: 'PERSONAL SHOPPER',
    guestName: 'Devika Singh',
    contact: '+91 98290 77123',
    preferredDate: '2026-12-27',
    slot: '3:00 PM - 5:00 PM',
    note: 'Looking for handloom winter layers.',
    status: 'Pending',
  },
  {
    id: 'apt-2',
    serviceNumber: '05',
    serviceTitle: 'CO-CREATION',
    guestName: 'Rohan Malhotra',
    contact: 'rohan.m@example.com',
    preferredDate: '2026-12-29',
    slot: '1:00 PM - 3:00 PM',
    note: 'Custom indigo kurta silhouette.',
    status: 'Confirmed',
  },
  {
    id: 'apt-3',
    serviceNumber: '09',
    serviceTitle: 'PRIVATE SHOPPING',
    guestName: 'Suhani Agarwal',
    contact: '+91 98112 90876',
    preferredDate: '2027-01-03',
    slot: '5:00 PM - 7:00 PM',
    note: 'Group of 4 visiting from Mumbai.',
    status: 'Pending',
  },
]

export const MOCK_SERVICE_PACKAGES = [
  {
    id: 'refresh',
    number: '01.',
    name: 'REFRESH',
    subtitle: 'Professional Wash & Press',
    priceLabel: '₹450',
    active: true,
  },
  {
    id: 'repair',
    number: '02.',
    name: 'REPAIR',
    subtitle: 'Mending & Fixes',
    priceLabel: 'Price on assessment',
    active: true,
  },
  {
    id: 'restore',
    number: '03.',
    name: 'RESTORE / REFURBISH',
    subtitle: 'A New Lease of Life',
    priceLabel: '₹3,000 onwards',
    active: true,
  },
]

export const MOCK_IN_STORE_SERVICES_LIST = [
  { number: '01', title: 'PERSONALISE / CUSTOMISE', action: 'Appointment Popup' },
  { number: '02', title: 'REFRESH / REPAIR', action: 'Links to /service-packages' },
  { number: '03', title: 'PERSONAL SHOPPER', action: 'Appointment Popup' },
  { number: '04', title: 'RESERVE IN STORE', action: 'Store Team Note' },
  { number: '05', title: 'CO-CREATION', action: 'Appointment Popup' },
  { number: '06', title: 'GIFT CARDS', action: 'Links to /shop' },
  { number: '07', title: 'GIFT PACK', action: 'Store Team Note' },
  { number: '08', title: 'TOURIST SHIPPING', action: 'Store Team Note' },
  { number: '09', title: 'PRIVATE SHOPPING', action: 'Appointment Popup' },
  { number: '10', title: 'PRIVATE PREVIEWS AND EARLY ACCESS', action: 'Request Popup' },
  { number: '11', title: 'CONCIERGE FOR LOCAL DELIVERIES', action: 'Store Team Note' },
  { number: '12', title: 'HOST YOUR EVENT WITH US', action: 'Mailto Link' },
]

export const MOCK_JOURNAL_POSTS = [
  {
    id: 'post-1',
    number: '01',
    slug: 'website',
    title: 'WEBSITE',
    excerpt: 'Finally the website is up!!',
    date: '22.12.26',
    status: 'Published' as const,
  },
]
