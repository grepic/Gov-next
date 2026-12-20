import { ALERT_SECTION, SECTIONS } from '../sections';
import type { Alert, Item, ListOptions, SearchHit, Section, Source } from '../types';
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
    places: [
      s('Riverfront Park', 'Two miles of paved trail, playgrounds and a kayak launch.', { address: '100 River Rd' }, ['Outdoors']),
      s('The Mill Kitchen', 'Seasonal dishes in a restored 1890s grain mill.', { address: '22 Mill St', website: 'https://example.com' }, ['Eat & drink']),
      s('Historic Depot Museum', 'Railroad history in the town’s original train station.', { address: '5 Depot Sq' }, ['Museums']),
    ],
    sites: [
      s('Riverton Business Park, Lot 7', 'Shovel-ready lot with all utilities at the site.', { offer: 'Sale', acreage: '12.5', zoning: 'Light industrial', price: 'Call for price' }, ['Land']),
      s('Former Hardware Building', 'Two-story brick building downtown, ground-floor retail.', { offer: 'Lease', sqft: '8400', zoning: 'Downtown mixed use' }, ['Buildings']),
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
}
