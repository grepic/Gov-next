import { ALERT_SECTION, SECTIONS } from '../sections';
import type { Alert, FormDef, FormResult, Item, ListOptions, Redirect, SearchHit, Section, Source } from '../types';
import { activeAlerts, arrange } from './common';

/** Wall-clock "YYYY-MM-DDTHH:MM" a number of days from now. */
function at(now: Date, days: number, hour = 18, minute = 0): string {
  const d = new Date(now.getTime() + days * 86400000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(hour)}:${pad(minute)}`;
}

function day(now: Date, days: number): string {
  return at(now, days).slice(0, 10);
}

type Seed = Omit<Item, 'id' | 'section' | 'bodyHtml' | 'published' | 'terms'> &
  Partial<Pick<Item, 'bodyHtml' | 'published' | 'terms'>>;

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function seeds(now: Date): Record<string, Seed[]> {
  const s = (title: string, summary: string, fields: Record<string, string> = {}, terms: string[] = [], published?: string): Seed => ({
    slug: slugify(title), title, summary, fields, terms, published,
  });
  return {
    news: [
      s('Main Street repaving starts Monday', 'Lanes between 1st and 5th Avenue close overnight for three weeks.', { subtitle: 'Overnight work keeps shops open during the day' }, ['Public works'], at(now, -1, 9)),
      s('New library hours from January', 'The library opens at 9 a.m. on weekdays and stays open until 8 p.m. on Thursdays.', {}, ['Library'], at(now, -4, 10)),
      s('City adopts 2027 budget', 'The council approved a balanced budget with more money for parks and street lighting.', { media_contact: 'Communications Office' }, ['Council'], at(now, -9, 15)),
      s('Leaf collection extended', 'Crews will pick up bagged leaves at the curb through the end of the month.', {}, ['Public works'], at(now, -12, 8)),
    ],
    events: [
      s('Winter farmers market', 'Local produce, baked goods and crafts in the Civic Center hall.', { start: at(now, 3, 9), end: at(now, 3, 13), location: 'Civic Center Hall', cost: 'Free', organizer: 'Parks & Recreation' }, ['Markets']),
      s('City Council meeting', 'Regular meeting of the City Council. Public comment opens at 6:30 p.m.', { start: at(now, 6, 18, 30), location: 'Council Chambers, City Hall', online_url: 'https://example.gov/live' }, ['Government']),
      s('Riverfront lantern walk', 'An evening walk along the river trail with live music and hot cider.', { start: at(now, 10, 17, 30), location: 'Riverfront Park', cost: 'Free', accessibility: 'Paved route, wheelchair accessible.' }, ['Festivals']),
      s('Small business workshop', 'How to apply for the façade improvement grant.', { start: at(now, 14, 12), location: 'Riverton Library, Room B', registration_url: 'https://example.gov/register' }, ['Business']),
      s('Fall clean-up day', 'Volunteers cleaned up the riverbank.', { start: at(now, -20, 9), location: 'Riverfront Park' }, ['Volunteer']),
    ],
    services: [
      s('Pay a utility bill', 'Pay water and sewer bills online, by phone or in person.', { online_url: 'https://example.gov/pay', fee: 'No fee for bank transfer' }, ['Payments']),
      s('Report a pothole', 'Tell Public Works about road damage and track the repair.', { online_url: 'https://example.gov/report', processing_time: 'Usually within 5 working days' }, ['Report a problem']),
      s('Apply for a building permit', 'Permits for new construction, additions, decks and fences.', { online_url: 'https://example.gov/permits', fee: 'From $75', processing_time: '10 working days' }, ['Permits & licenses']),
      s('Trash and recycling schedule', 'Find your pickup day and what goes in each cart.', {}, ['Trash & recycling']),
      s('Reserve a park shelter', 'Book a picnic shelter for family events and parties.', { online_url: 'https://example.gov/parks/reserve', fee: '$40 per day' }, ['Parks & recreation']),
      s('Register to vote', 'Check your registration and find your polling place.', { eligibility: 'U.S. citizens aged 18 or over who live in Riverton.' }, ['Elections']),
    ],
    departments: [
      s('Public Works', 'Streets, water, sewer and trash collection.', { phone: '(555) 010-2100', email: 'publicworks@example.gov', hours: 'Mon–Fri 7:30 a.m. – 4:30 p.m.' }),
      s('Parks & Recreation', 'Parks, trails, sports leagues and community programs.', { phone: '(555) 010-2200', email: 'parks@example.gov', hours: 'Mon–Fri 8 a.m. – 5 p.m.' }),
      s('City Clerk', 'Records, elections, council agendas and business licenses.', { phone: '(555) 010-2000', email: 'clerk@example.gov' }),
    ],
    directory: [
      s('Jordan Ellis', 'Mayor', { job_title: 'Mayor', email: 'mayor@example.gov', office: 'City Hall, 2nd floor' }, ['Elected officials']),
      s('Sam Rivera', 'City Clerk', { job_title: 'City Clerk', phone: '(555) 010-2000' }, ['Staff']),
    ],
    meetings: [
      s('City Council – regular meeting', 'Agenda includes the downtown parking study.', { start: at(now, 6, 18, 30), status: 'Scheduled', location: 'Council Chambers' }, ['City Council']),
      s('Planning Commission', 'Minutes and recording are available.', { start: at(now, -8, 17), status: 'Completed', video_url: 'https://example.gov/video/1' }, ['Planning Commission']),
    ],
    documents: [
      s('Comprehensive Plan 2040', 'The long-range plan for land use, housing and transportation.', { issued: day(now, -200), document_number: 'RES-2025-14' }, ['Plans']),
      s('Annual Water Quality Report', 'Results of drinking water testing for the past year.', { issued: day(now, -60) }, ['Reports']),
    ],
    bids: [
      s('Park playground replacement', 'Design and installation of new play equipment at Oak Park.', { number: 'RFP 27-03', status: 'Open', due: at(now, 21, 14) }, ['Construction']),
      s('Website redesign services', 'Solicitation for a new city website and hosting.', { number: 'RFP 27-01', status: 'Open', due: at(now, 12, 15) }, ['Professional services']),
    ],
    jobs: [
      s('Maintenance Worker II', 'Maintain streets, storm drains and city grounds.', { salary: '$21–$26 an hour', employment_type: 'Full-time', closing_date: day(now, 15) }, ['Public works']),
      s('Seasonal Lifeguard', 'Keep swimmers safe at the municipal pool.', { salary: '$17 an hour', employment_type: 'Seasonal', closing_date: day(now, 40) }, ['Parks & recreation']),
    ],
    faq: [
      s('When is my trash picked up?', 'Look up your address on the trash and recycling page to see your day.', {}, ['Trash & recycling']),
      s('How do I get a copy of a public record?', 'Send a records request to the City Clerk online or by mail.', {}, ['Records']),
    ],
    projects: [
      s('Riverton.gov redesign', 'A task-first city site rebuilt on Drupal 11 with plain-language service pages.', { client: 'City of Riverton', year: String(now.getUTCFullYear() - 1), results: 'Service pages found 40% faster in testing\nWCAG 2.1 AA audit passed', url: 'https://example.gov/' }, ['Public sector']),
      s('Harbor Health patient portal', 'Appointment booking and forms for a regional clinic group.', { client: 'Harbor Health', year: String(now.getUTCFullYear() - 2), results: 'Phone bookings down by a third' }, ['Healthcare']),
      s('Lakeside College admissions', 'Program finder and application tracker for a two-year college.', { client: 'Lakeside College', year: String(now.getUTCFullYear() - 2) }, ['Education']),
    ],
    testimonials: [
      s('“They listened to residents first.”', 'The new site answers the questions people used to phone us about.', { person: 'Dana Ortiz', role: 'Communications Director', organization: 'City of Riverton', consent: '1' }),
      s('“On time and on budget.”', 'Clear weekly updates and no surprises at launch.', { person: 'Sam Lee', role: 'IT Manager', organization: 'Harbor Health', consent: '1' }),
      s('“Quote without consent”', 'This one is hidden because the person has not agreed to publication.', { person: 'Hidden Person', organization: 'Example Co' }),
    ],
    pricing: [
      s('Starter', 'A small site with the essentials.', { price: '$4,900', period: 'one time', includes: 'Up to 10 pages\nContact form\nAccessibility check', cta_url: '/contact', cta_label: 'Ask for a quote' }),
      s('Standard', 'Most cities and companies start here.', { price: '$14,900', period: 'one time', includes: 'Up to 60 pages\nNews, events and documents\nNewsletter sign-up\nTraining for editors', cta_url: '/contact', cta_label: 'Ask for a quote', recommended: '1' }),
      s('Care plan', 'Updates, backups and support after launch.', { price: '$390', period: 'month', includes: 'Security updates\nDaily backups\n4 hours of changes', cta_url: '/contact', cta_label: 'Start a care plan' }),
    ],
    places: [
      s('Riverfront Park', 'Two miles of paved trail, playgrounds and a kayak launch.', { address: '100 River Rd' }, ['Outdoors']),
      s('The Mill Kitchen', 'Seasonal dishes in a restored 1890s grain mill.', { address: '22 Mill St', website: 'https://example.com' }, ['Eat & drink']),
      s('Historic Depot Museum', 'Railroad history in the town’s original train station.', { address: '5 Depot Sq' }, ['Museums']),
    ],
    sites: [
      s('Riverton Business Park, Lot 7', 'Shovel-ready lot with all utilities at the site.', { offer: 'Sale', acreage: '12.5', zoning: 'Light industrial', price: 'Call for price' }, ['Land']),
      s('Former Hardware Building', 'Two-story brick building downtown, ground-floor retail.', { offer: 'Lease', sqft: '8400', zoning: 'Downtown mixed use' }, ['Buildings']),
    ],
    facilities: [
      s('Riverfront Park Pavilion', 'A covered pavilion by the river with picnic tables and grills.', { address: '100 River Rd', capacity: '120', amenities: 'Picnic tables\nGrills\nRestrooms\nPower outlets', rates: 'Residents $40 a day\nNon-residents $60 a day', hours: 'Dawn to dusk', accessibility: 'Paved path from the parking lot, accessible restrooms.', form: '1', lat: '41.8781', lng: '-87.6298' }, ['Parks']),
      s('Community Center Hall', 'A hall for meetings, classes and family events.', { address: '200 Main St', capacity: '250', amenities: 'Kitchen\nStage\nProjector', rates: '$75 an hour', phone: '(555) 010-2200', booking_url: 'https://example.gov/rent', lat: '41.8790', lng: '-87.6305' }, ['Buildings']),
    ],
    programs: [
      s('Learn to swim (ages 5–8)', 'Small groups with certified instructors at the municipal pool.', { start: day(now, 7), end: day(now, 49), schedule: 'Saturdays 9–10 a.m.', location: 'Municipal Pool', ages: '5–8', fee: '$45 residents', capacity: '12', form: '1' }, ['Aquatics']),
      s('Senior fitness', 'Gentle strength and balance class.', { start: day(now, -30), end: day(now, 60), schedule: 'Tuesdays and Thursdays 10 a.m.', location: 'Community Center', ages: '60+', fee: 'Free' }, ['Fitness']),
      s('Summer art camp', 'Finished last summer.', { start: day(now, -200), end: day(now, -150), location: 'Library' }, ['Camps']),
    ],
    boards: [
      s('Planning Commission', 'Reviews zoning changes, site plans and the comprehensive plan.', { members: 'Alex Kim, Chair, term ends 2028\nPriya Shah, term ends 2027', schedule: 'Second Tuesday, 5 p.m.', seats: '7', vacancies: '1', form: '1', staff_contact: 'planning@example.gov', authority: 'City Code 2-140' }),
      s('Parks and Recreation Board', 'Advises the council on parks, trails and programs.', { schedule: 'First Monday, 6 p.m.', seats: '5', vacancies: '0' }),
    ],
    give: [
      s('New playground at Oak Park', 'Help us build an all-ages, accessible playground.', { goal: '50000', raised: '31500', donate_url: 'https://example.org/donate', ends: day(now, 60), tax_note: 'Gifts are tax deductible as allowed by law.' }),
    ],
    history: [
      s('Riverton is founded', 'Settlers build a mill by the river.', { year: '1852' }),
      s('The railroad arrives', 'The depot opens and the town grows quickly.', { year: '1871', date_label: 'Spring 1871' }),
      s('City charter adopted', 'Riverton becomes a city with a mayor and council.', { year: '1903' }),
    ],
    slides: [
      s('Winter farmers market', 'Saturdays at the Civic Center Hall.', { link: '/events', link_text: 'See events', weight: '1' }),
      s('Pay your utility bill online', 'No fee for bank transfer.', { link: '/services', link_text: 'Pay now', weight: '2' }),
    ],
    alerts: [
      s('Water main repair on Oak Street: expect low pressure until 6 p.m.', '', { severity: 'warning', expires: at(now, 1, 23) }),
    ],
  };
}

/** A fictional town, so the frontend runs and builds with no CMS. */
export class DemoSource implements Source {
  readonly name = 'demo';
  private readonly items: Map<string, Item[]>;

  constructor(private readonly now: Date = new Date(), private readonly timeZone = 'UTC') {
    this.items = new Map();
    for (const [path, list] of Object.entries(seeds(now))) {
      this.items.set(path, list.map((seed, i) => ({
        ...seed,
        id: `${path}-${i + 1}`,
        section: path,
        published: seed.published ?? at(now, -30 - i, 9),
        terms: seed.terms ?? [],
        bodyHtml: seed.bodyHtml ?? `<p>${seed.summary}</p><p>This is sample content. Connect the frontend to the WordPress or Drupal starter to show real pages.</p>`,
      })));
    }
  }

  async list(section: Section, options: ListOptions = {}): Promise<Item[]> {
    return arrange(this.items.get(section.path) ?? [], section, { now: this.now, ...options }, this.timeZone);
  }

  async get(section: Section, slug: string): Promise<Item | null> {
    return (this.items.get(section.path) ?? []).find((i) => i.slug === slug) ?? null;
  }

  async search(query: string): Promise<SearchHit[]> {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const hits: SearchHit[] = [];
    for (const section of SECTIONS) {
      for (const item of this.items.get(section.path) ?? []) {
        const text = `${item.title} ${item.summary} ${item.terms.join(' ')}`.toLowerCase();
        if (words.every((w) => text.includes(w))) {
          hits.push({ title: item.title, summary: item.summary, section: section.path, slug: item.slug, url: `/${section.path}/${item.slug}` });
        }
      }
    }
    return hits;
  }

  async alerts(now = this.now): Promise<Alert[]> {
    return activeAlerts(this.items.get(ALERT_SECTION.path) ?? [], now, this.timeZone);
  }

  async subscribe(email: string): Promise<{ ok: boolean; errors: Record<string, string> }> {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? { ok: true, errors: {} } : { ok: false, errors: { email: 'email' } };
  }

  async form(id: string): Promise<FormDef | null> {
    if (id !== '1') return null;
    return {
      id: '1',
      title: 'Request or register',
      intro: 'We reply within two working days.',
      full: false,
      fields: [
        { type: 'text', label: 'Your name', name: 'your_name', required: true, options: [] },
        { type: 'email', label: 'Email', name: 'email', required: true, options: [] },
        { type: 'date', label: 'Date', name: 'date', required: false, options: [] },
        { type: 'textarea', label: 'Message', name: 'message', required: false, options: [] },
      ],
    };
  }

  async submitForm(id: string, values: Record<string, string>): Promise<FormResult> {
    const def = await this.form(id);
    if (!def) return { ok: false, errors: { form: 'not_found' } };
    const errors: Record<string, string> = {};
    for (const f of def.fields) {
      const v = (values[f.name] ?? '').trim();
      if (f.required && !v) errors[f.name] = `Enter ${f.label.toLowerCase()}`;
      else if (f.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) errors[f.name] = 'Enter a valid email address';
    }
    return Object.keys(errors).length ? { ok: false, errors } : { ok: true, errors: {}, message: 'Thank you. We have received your form.' };
  }

  async redirect(path: string): Promise<Redirect | null> {
    const old: Record<string, string> = { '/departments/parks.aspx': '/departments/parks-recreation', '/index.php/news': '/news' };
    const target = old[path.toLowerCase().replace(/\/+$/, '')];
    return target ? { target, code: 301 } : null;
  }
}
