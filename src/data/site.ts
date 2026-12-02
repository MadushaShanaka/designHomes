// Demo content. In the full build these come from Supabase (settings, services,
// projects, properties tables) and are editable from the admin panel.

export const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`

export const site = {
  name: 'Design Homes',
  fullName: 'Design Homes & Constructions',
  founded: 2012,
  tagline: 'Premium Homes. Engineered to Perfection.',
  phone: '071 320 8611',
  phoneHref: 'tel:+94713208611',
  whatsapp: 'https://wa.me/94713208611',
  email: 'designhomesconstruction@gmail.com',
  address: '41/A, Sinhapura, Pelawatta, Battaramulla, Sri Lanka',
  serving: 'Colombo, Sri Lanka',
  hours: 'Mon – Sat, 8.30am – 5.00pm',
  facebook: 'https://www.facebook.com/designhomes.lk',
  mapEmbed:
    'https://www.google.com/maps?q=6.892720,79.924348&z=17&output=embed',
  /** Link for directions, as shared from Google Maps. */
  mapLink: 'https://maps.app.goo.gl/jQGSPYG1M9GApH6T9',
}

/** Full years in business, so the figure stays correct without editing. */
export const yearsBuilding = () => new Date().getFullYear() - site.founded

const numberWords = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty']
/** e.g. 14 → "Fourteen" (falls back to digits above twenty). */
export const yearsInWords = () => { const n = yearsBuilding(); const w = numberWords[n]; return w ? w[0].toUpperCase() + w.slice(1) : String(n) }

export type Service = {
  slug: string
  no: string
  title: string
  short: string
  body: string
  points: string[]
  image: string
  icon: 'home' | 'gem' | 'hammer' | 'wrench' | 'clipboard' | 'ruler' | 'map'
}

/** Brand positioning, from the 2026–27 brand plan. */
export const brand = {
  promise: ['Prime location', 'Premium quality', 'Strong resale appeal', 'Peace of mind'],
  formula: ['Premium Location', 'Premium Quality', 'Cost Control', 'Buyer Confidence', 'Peace of Mind'],
  culture: ['Quality', 'Honesty', 'Speed', 'Cleanliness', 'Respect', 'Accountability', 'Client care'],
}

export const services: Service[] = [
  {
    slug: 'luxury-homes',
    no: '01',
    title: 'Luxury House Selling',
    short: 'Architect-designed residences with premium finishes.',
    body: 'Architect-designed homes with pools, double-height living spaces and imported finishes, for buyers who want something exceptional.',
    points: ['Private viewings', 'Premium materials', 'Smart-home ready'],
    image: img('1613490493576-7fde63acd811'),
    icon: 'gem',
  },
  {
    slug: 'new-construction',
    no: '02',
    title: 'Build on Your Land',
    short: 'From empty plot to finished home, end to end.',
    body: 'Own a plot? We handle the soil test, design, approvals, construction and handover, with one contract and one team accountable for all of it.',
    points: ['Fixed, itemised BOQ', 'Weekly progress photos', 'Approval handling'],
    image: img('1541888946425-d81bb19240f5'),
    icon: 'hammer',
  },
  {
    slug: 'renovation',
    no: '03',
    title: 'Maintenance & Renovation',
    short: 'Repairs, extensions and makeovers across Colombo.',
    body: 'Leaks, cracks, new kitchens, extra floors or a full makeover. Our Colombo-area crews keep homes in shape with minimal disruption.',
    points: ['Colombo & suburbs', 'Rapid site inspection', 'Clean, tidy crews'],
    image: img('1621905251189-08b45d6a269e'),
    icon: 'wrench',
  },
  {
    slug: 'project-management',
    no: '04',
    title: 'Project Management & Consultation',
    short: 'Independent oversight that keeps budgets honest.',
    body: 'Expert quantity surveying, engineering and architecture advice, with a clear cost estimate before work begins and tight control of every expense once building starts. Already have a contractor? We’ll be your eyes on site.',
    points: ['Quantity surveying', 'Engineering & architecture consultation', 'Cost estimate before you build', 'Expense control during construction'],
    image: img('1503387762-592deb58ef4e'),
    icon: 'clipboard',
  },
  {
    slug: 'architects',
    no: '05',
    title: 'In-House Architects and Quantity Surveying',
    short: 'Design and construction under one roof.',
    body: 'Our chartered architects design homes that are beautiful, buildable and on budget, because they work side by side with the people who build them.',
    points: ['3D walkthroughs', 'Tropical, climate-smart design', 'Approval drawings'],
    image: img('1600607687939-ce8a6c25118c'),
    icon: 'ruler',
  },
  {
    slug: 'real-estate',
    no: '06',
    title: 'Real Estate & Land Sales',
    short: 'Verified bare land and plots ready to build on.',
    body: 'Carefully selected plots with clear titles, road access and utilities, which we can also design and build on for you. Share your exact requirements and preferred location with us, and we’ll find the plot that fits.',
    points: ['Title-checked plots', 'Build-ready land', 'Land + house packages'],
    image: img('1500382017468-9049fed747ef'),
    icon: 'map',
  },
]

/** Development stage gates every project passes through. */
export const stages = [
  ['Land selection', 'Location prestige, road access, neighbourhood and resale value.'],
  ['Feasibility', 'Land, construction and finance costs against selling price.'],
  ['Design', 'Architect-led design, 3D walkthroughs and specification.'],
  ['Approvals', 'Local-authority drawings and submissions.'],
  ['Costing', 'Itemised BOQ and a fixed budget before work begins.'],
  ['Construction', 'Daily site diaries, weekly reviews and quality checklists.'],
  ['Finishing', 'Material approvals and a dedicated finishing supervisor.'],
  ['Staging', 'Interiors staged and photographed like a finished home.'],
  ['Marketing', 'Premium photography, video and a location story.'],
  ['Sale', 'Transparent pricing, legal and bank-finance coordination.'],
  ['Handover', 'Keys, documents, warranty and defect-liability follow-up.'],
] as const

/** Who our homes are built for. */
export const buyers = [
  ['Professionals & senior executives', 'A home that matches where your career is going, in a location that saves you time.'],
  ['Entrepreneurs & investors', 'A prime-location asset with strong resale appeal, built with disciplined cost control.'],
  ['Expatriate Sri Lankans', 'Buy or build from abroad with 3D walkthroughs, drone progress videos and WhatsApp updates.'],
  ['High-net-worth families', 'Premium design, finishing quality and peace of mind for the next generation.'],
] as const

/** Options offered on every home. */
export const features = ['Smart-home systems', 'Energy-efficient design', 'Solar-ready roofs', 'Rainwater harvesting', 'Security systems', 'Modern lighting design']

/** How buyers and clients follow their home. */
export const digital = [
  ['3D walkthroughs', 'Walk through your home before a single brick is laid.'],
  ['Drone progress videos', 'Regular aerial footage of your site, wherever you are in the world.'],
  ['WhatsApp updates', 'Progress photos, decisions and milestones, straight to your phone.'],
] as const

/** Specialist partners behind every project. */
export const partners = ['Architects', 'Structural engineers', 'MEP consultants', 'Interior designers', 'Landscapers', 'Smart-home suppliers', 'Valuers', 'Real estate agents', 'Lawyers', 'Specialist subcontractors']

export type Project = {
  slug: string
  title: string
  location: string
  year: number
  category: 'Residential' | 'Luxury' | 'Renovation' | 'Commercial'
  area: string
  duration: string
  cover: string
  gallery: string[]
  summary: string
  featured?: boolean
  /** Added after handover; shown on the project page and in the homepage testimonials. */
  ownerFeedback?: OwnerFeedback
}

export type OwnerFeedback = {
  quote: string
  name: string
  /** e.g. "Homeowner" or "Villa owner" */
  role: string
  rating: number // 1 to 5
  handedOver: string // e.g. "March 2025"
}

export const projects: Project[] = [
  {
    slug: 'villa-pelawatte',
    title: 'The Courtyard Villa',
    location: 'Pelawatte',
    year: 2025,
    category: 'Luxury',
    area: '4,800 sq.ft',
    duration: '14 months',
    cover: img('1600596542815-ffad4c1539a9'),
    gallery: [img('1600596542815-ffad4c1539a9'), img('1600210492486-724fe5c67fb0'), img('1600607687644-c7171b42498f'), img('1600566752355-35792bedcfea')],
    summary: 'A four-bedroom tropical modern villa wrapped around a central courtyard and lap pool, designed for cross-ventilation and soft daylight.',
    featured: true,
    ownerFeedback: {
      quote: 'The in-house architect understood exactly what we wanted. Design and construction talked to each other, so nothing was lost in translation.',
      name: 'Ruwan Jayasinghe',
      role: 'Villa owner',
      rating: 5,
      handedOver: 'August 2025',
    },
  },
  {
    slug: 'kottawa-residence',
    title: 'Kottawa Family Residence',
    location: 'Kottawa',
    year: 2025,
    category: 'Residential',
    area: '2,600 sq.ft',
    duration: '9 months',
    cover: img('1600047509807-ba8f99d2cdde'),
    gallery: [img('1600047509807-ba8f99d2cdde'), img('1513694203232-719a280e022f'), img('1556911220-bff31c812dba'), img('1595526114035-0d45ed16cfbf')],
    summary: 'A two-storey family home built on the client’s own land: brick feature walls, open-plan living and a rooftop terrace.',
    featured: true,
    ownerFeedback: {
      quote: 'They built our home on our own land in Kottawa and kept to the budget they promised. The weekly photo updates meant we never worried, even while living abroad.',
      name: 'Nadeesha Perera',
      role: 'Homeowner',
      rating: 5,
      handedOver: 'May 2025',
    },
  },
  {
    slug: 'battaramulla-glasshouse',
    title: 'Battaramulla Glasshouse',
    location: 'Battaramulla',
    year: 2024,
    category: 'Luxury',
    area: '5,200 sq.ft',
    duration: '16 months',
    cover: img('1613977257363-707ba9348227'),
    gallery: [img('1613977257363-707ba9348227'), img('1600573472550-8090b5e0745e'), img('1616594039964-ae9021a400a0'), img('1502005229762-cf1b2da7c5d6')],
    summary: 'Floor-to-ceiling glazing, a floating staircase and an infinity pool overlooking the Diyawanna wetlands.',
    featured: true,
  },
  {
    slug: 'nugegoda-renovation',
    title: 'Nugegoda Home Makeover',
    location: 'Nugegoda',
    year: 2024,
    category: 'Renovation',
    area: '1,900 sq.ft',
    duration: '4 months',
    cover: img('1507089947368-19c1da9775ae'),
    gallery: [img('1507089947368-19c1da9775ae'), img('1600566753190-17f0baa2a6c3'), img('1600607687939-ce8a6c25118c')],
    summary: 'A 1990s house transformed with a new kitchen, opened-up living areas, new roofing and full rewiring, all while the family lived on site.',
    ownerFeedback: {
      quote: 'Our renovation was finished in four months with the family still living in the house. Clean, polite and very professional crew.',
      name: 'Dilini Fernando',
      role: 'Renovation client',
      rating: 5,
      handedOver: 'October 2024',
    },
  },
  {
    slug: 'piliyandala-twin',
    title: 'Piliyandala Twin Homes',
    location: 'Piliyandala',
    year: 2023,
    category: 'Residential',
    area: '2 × 2,200 sq.ft',
    duration: '11 months',
    cover: img('1523217582562-09d0def993a6'),
    gallery: [img('1523217582562-09d0def993a6'), img('1600585154340-be6161a56a0c'), img('1600210492486-724fe5c67fb0')],
    summary: 'Two mirror-image contemporary homes on a shared plot, built and sold by Design Homes.',
  },
  {
    slug: 'maharagama-pool-house',
    title: 'Maharagama Pool House',
    location: 'Maharagama',
    year: 2023,
    category: 'Luxury',
    area: '3,900 sq.ft',
    duration: '13 months',
    cover: img('1580587771525-78b9dba3b914'),
    gallery: [img('1580587771525-78b9dba3b914'), img('1600607687644-c7171b42498f'), img('1556911220-bff31c812dba')],
    summary: 'A white-rendered modern home with a cantilevered upper floor shading a resort-style pool deck.',
  },
  {
    slug: 'rajagiriya-office',
    title: 'Rajagiriya Studio Office',
    location: 'Rajagiriya',
    year: 2022,
    category: 'Commercial',
    area: '3,100 sq.ft',
    duration: '7 months',
    cover: img('1497366216548-37526070297c'),
    gallery: [img('1497366216548-37526070297c'), img('1486406146926-c627a92ad1ab')],
    summary: 'Fit-out of a creative studio office with polished concrete, timber slats and acoustic ceilings.',
  },
  {
    slug: 'homagama-bungalow',
    title: 'Homagama Garden Bungalow',
    location: 'Homagama',
    year: 2022,
    category: 'Residential',
    area: '2,100 sq.ft',
    duration: '8 months',
    cover: img('1592595896551-12b371d546d5'),
    gallery: [img('1592595896551-12b371d546d5'), img('1513694203232-719a280e022f')],
    summary: 'Single-storey bungalow with a deep verandah and a large garden, ideal for a retired couple.',
  },
]

export type Property = {
  id: string
  title: string
  type: 'House' | 'Luxury House' | 'Land'
  location: string
  price: string
  status: 'Available' | 'Reserved' | 'Sold'
  beds?: number
  baths?: number
  size: string
  image: string
}

export const properties: Property[] = [
  { id: 'P-101', title: 'Modern 4BR with Pool', type: 'Luxury House', location: 'Thalawathugoda', price: 'LKR 98.5 Mn', status: 'Available', beds: 4, baths: 4, size: '3,800 sq.ft · 12 P', image: img('1613490493576-7fde63acd811', 900) },
  { id: 'P-102', title: 'Two-Storey Family Home', type: 'House', location: 'Pannipitiya', price: 'LKR 42 Mn', status: 'Available', beds: 3, baths: 3, size: '2,300 sq.ft · 9 P', image: img('1600566753190-17f0baa2a6c3', 900) },
  { id: 'P-103', title: 'Bare Land, Residential', type: 'Land', location: 'Kesbewa', price: 'LKR 1.9 Mn / perch', status: 'Available', size: '22 Perches', image: img('1500382017468-9049fed747ef', 900) },
  { id: 'P-104', title: 'Tropical Villa', type: 'Luxury House', location: 'Battaramulla', price: 'LKR 135 Mn', status: 'Reserved', beds: 5, baths: 5, size: '5,100 sq.ft · 18 P', image: img('1512917774080-9991f1c4c750', 900) },
  { id: 'P-105', title: 'Compact Smart Home', type: 'House', location: 'Maharagama', price: 'LKR 34.5 Mn', status: 'Available', beds: 3, baths: 2, size: '1,750 sq.ft · 7 P', image: img('1628744448840-55bdb2497bd4', 900) },
  { id: 'P-106', title: 'Land with Paddy View', type: 'Land', location: 'Homagama', price: 'LKR 950,000 / perch', status: 'Sold', size: '40 Perches', image: img('1449844908441-8829872d2607', 900) },
]

/** Homepage testimonials come from owner feedback on completed projects. */
export const testimonials = projects
  .filter((p) => p.ownerFeedback)
  .map((p) => ({ ...p.ownerFeedback!, role: `${p.ownerFeedback!.role}, ${p.location}`, project: p.slug }))

export const team = [
  { name: 'Arch. Kasun Wickramasinghe', role: 'Principal Architect', image: img('1500648767791-00dcc994a43e', 500) },
  { name: 'Eng. Tharindu Silva', role: 'Chief Engineer', image: img('1472099645785-5658abf4ff4e', 500) },
  { name: 'Arch. Sachini Rathnayake', role: 'Interior Architect', image: img('1438761681033-6461ffad8d80', 500) },
  { name: 'Chamara Bandara', role: 'Projects Director', image: img('1507003211169-0a1dd7228f2d', 500) },
]

export const faqs = [
  { q: 'Do you sell homes you build yourselves?', a: 'Yes. We select prime plots, design and build premium homes on them, and sell them finished, with clear title and full handover documents. You can view each home in 3D before it is complete.' },
  { q: 'Can you build on land I already own?', a: 'Yes. Building on the client’s own land is one of our core services. We start with a site visit, then prepare the design, BOQ and approvals before construction begins.' },
  { q: 'How is the cost controlled?', a: 'Our quantity surveyors prepare an itemised Bill of Quantities (BOQ) before work starts. Payments follow clear project milestones, and any additional work is priced and approved by you in writing before it begins.' },
  { q: 'I live abroad. Can I still buy or build with you?', a: 'Many of our clients are expatriates. You get 3D walkthroughs, drone progress videos and WhatsApp updates, and we coordinate legal and bank-finance paperwork for you.' },
  { q: 'Do you offer smart-home and solar options?', a: 'Yes. Smart-home, security, solar-ready roofs, energy-efficient design, rainwater harvesting and modern lighting are available on every home we build.' },
  { q: 'Which areas do you cover for renovation?', a: 'Our maintenance and renovation crews cover Colombo and its suburbs, including Nugegoda, Maharagama, Kottawa, Battaramulla, Rajagiriya and Dehiwala.' },
]
