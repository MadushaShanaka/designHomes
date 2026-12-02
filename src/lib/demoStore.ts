// Demo-only persistence in the visitor's browser so the owner can submit a quote on
// the public site and then see it appear in the admin panel. Replaced by Supabase later.

export type QuoteRequest = {
  id: string
  createdAt: string
  kind: 'Quotation' | 'Enquiry'
  service: string
  name: string
  phone: string
  email: string
  location: string
  budget?: string
  timeline?: string
  landSize?: string
  message: string
  status: 'New' | 'Contacted' | 'Quoted' | 'Closed'
  notes?: string
}

const KEY = 'dh-demo-requests'

const seed: QuoteRequest[] = [
  { id: 'Q-1042', createdAt: '2026-11-18T09:24:00', kind: 'Quotation', service: 'Build on Your Land', name: 'Sanjeewa Kumara', phone: '+94 71 555 0142', email: 'sanjeewa.k@example.com', location: 'Kottawa', budget: 'LKR 30 – 50 Mn', timeline: 'Within 6 months', landSize: '15 perches', message: 'Looking to build a two-storey 4 bedroom house on my land. Have the survey plan ready.', status: 'New' },
  { id: 'Q-1041', createdAt: '2026-11-17T16:02:00', kind: 'Quotation', service: 'Maintenance & Renovation', name: 'Ishara Gunawardena', phone: '+94 77 555 0198', email: 'ishara.g@example.com', location: 'Dehiwala', budget: 'LKR 2 – 5 Mn', timeline: 'ASAP', message: 'Roof leaking in two rooms and want to redo the kitchen as well.', status: 'Contacted', notes: 'Site visit booked for Saturday 10am.' },
  { id: 'E-0318', createdAt: '2026-11-16T11:40:00', kind: 'Enquiry', service: 'Property P-101', name: 'Mohamed Rizwan', phone: '+94 76 555 0110', email: 'rizwan.m@example.com', location: 'Colombo 6', message: 'Is the Thalawathugoda 4BR still available? Would like to view this weekend.', status: 'New' },
  { id: 'Q-1040', createdAt: '2026-11-14T08:15:00', kind: 'Quotation', service: 'In-House Architects and Quantity Surveying', name: 'Harshani de Silva', phone: '+94 70 555 0177', email: 'harshani.ds@example.com', location: 'Battaramulla', budget: 'LKR 50 – 100 Mn', timeline: '6 – 12 months', landSize: '20 perches', message: 'Need full architectural design for a luxury home with a pool.', status: 'Quoted' },
  { id: 'Q-1039', createdAt: '2026-11-10T13:50:00', kind: 'Quotation', service: 'Project Management & Consultation', name: 'Nuwan Abeysekara', phone: '+94 72 555 0133', email: 'nuwan.a@example.com', location: 'Maharagama', budget: 'LKR 10 – 30 Mn', timeline: 'Already started', message: 'Contractor is delayed; need independent supervision and cost check.', status: 'Closed' },
]

function readLocal(): QuoteRequest[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] }
}
function writeLocal(list: QuoteRequest[]) {
  try { localStorage.setItem(KEY, JSON.stringify(list)) } catch { /* storage unavailable */ }
}

export function getRequests(): QuoteRequest[] {
  const local = readLocal()
  const ids = new Set(local.map((r) => r.id))
  return [...local, ...seed.filter((s) => !ids.has(s.id))].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function addRequest(r: Omit<QuoteRequest, 'id' | 'createdAt' | 'status'>): QuoteRequest {
  const full: QuoteRequest = {
    ...r,
    id: `${r.kind === 'Quotation' ? 'Q' : 'E'}-${Math.floor(1100 + Math.random() * 800)}`,
    createdAt: new Date().toISOString().slice(0, 19),
    status: 'New',
  }
  writeLocal([full, ...readLocal()])
  return full
}

export function updateRequest(id: string, patch: Partial<QuoteRequest>) {
  const all = getRequests().map((r) => (r.id === id ? { ...r, ...patch } : r))
  writeLocal(all)
}
