import type { Section } from './types';

/**
 * The shared content model. Keys and machine names match the
 * gov-wordpress plugins and gov-drupal modules, so one frontend reads both.
 */
export const SECTIONS: Section[] = [
  {
    path: 'news', type: 'gov_news', label: 'News', singular: 'News', schema: 'NewsArticle',
    vocabularies: ['gov_news_category'], dateField: 'published',
    intro: 'Announcements and updates.',
    fields: {
      subtitle: { label: 'Subtitle', type: 'text' },
      media_contact: { label: 'Media contact', type: 'text' },
      source_url: { label: 'Source', type: 'url' },
    },
  },
  {
    path: 'events', type: 'gov_event', label: 'Events', singular: 'Event', schema: 'Event',
    vocabularies: ['gov_event_type'], dateField: 'start', upcoming: true,
    intro: 'What is happening around town.',
    fields: {
      start: { label: 'Starts', type: 'datetime' },
      end: { label: 'Ends', type: 'datetime' },
      location: { label: 'Location', type: 'text' },
      address: { label: 'Address', type: 'textarea' },
      cost: { label: 'Cost', type: 'text' },
      organizer: { label: 'Organizer', type: 'text' },
      registration_url: { label: 'Register', type: 'url' },
      online_url: { label: 'Join online', type: 'url' },
      accessibility: { label: 'Accessibility', type: 'textarea' },
    },
  },
  {
    path: 'services', type: 'gov_service', label: 'Services', singular: 'Service', schema: 'GovernmentService',
    vocabularies: ['gov_service_category'], dateField: '',
    intro: 'Apply, pay, report and request online.',
    fields: {
      online_url: { label: 'Do it online', type: 'url' },
      fee: { label: 'Fee', type: 'text' },
      processing_time: { label: 'Processing time', type: 'text' },
      eligibility: { label: 'Who can apply', type: 'textarea' },
    },
  },
  {
    path: 'departments', type: 'gov_department', label: 'Departments', singular: 'Department', schema: 'GovernmentOffice',
    vocabularies: [], dateField: '',
    intro: 'Offices, contacts and opening hours.',
    fields: {
      head: { label: 'Director', type: 'text' },
      phone: { label: 'Phone', type: 'tel' },
      email: { label: 'Email', type: 'email' },
      address: { label: 'Address', type: 'textarea' },
      hours: { label: 'Hours', type: 'textarea' },
    },
  },
  {
    path: 'directory', type: 'gov_person', label: 'Directory', singular: 'Contact', schema: 'Person',
    vocabularies: ['gov_directory_group'], dateField: '',
    intro: 'Elected officials and staff.',
    fields: {
      job_title: { label: 'Title', type: 'text' },
      phone: { label: 'Phone', type: 'tel' },
      email: { label: 'Email', type: 'email' },
      office: { label: 'Office', type: 'text' },
    },
  },
  {
    path: 'meetings', type: 'gov_meeting', label: 'Meetings', singular: 'Meeting', schema: 'Event',
    vocabularies: ['gov_public_body'], dateField: 'start',
    intro: 'Agendas, minutes and recordings.',
    fields: {
      start: { label: 'Date', type: 'datetime' },
      status: { label: 'Status', type: 'select' },
      location: { label: 'Location', type: 'text' },
      virtual_url: { label: 'Watch online', type: 'url' },
      agenda: { label: 'Agenda', type: 'attachment' },
      minutes: { label: 'Minutes', type: 'attachment' },
      video_url: { label: 'Recording', type: 'url' },
    },
  },
  {
    path: 'documents', type: 'gov_document', label: 'Documents', singular: 'Document', schema: 'DigitalDocument',
    vocabularies: ['gov_document_type'], dateField: 'issued',
    intro: 'Plans, reports, forms and ordinances.',
    fields: {
      document_number: { label: 'Number', type: 'text' },
      issued: { label: 'Issued', type: 'date' },
      file: { label: 'File', type: 'attachment' },
      alternative_format: { label: 'Accessible version', type: 'url' },
    },
  },
  {
    path: 'bids', type: 'gov_bid', label: 'Bids & RFPs', singular: 'Bid', schema: 'Demand',
    vocabularies: ['gov_bid_category'], dateField: 'due',
    intro: 'Open solicitations and results.',
    fields: {
      number: { label: 'Number', type: 'text' },
      status: { label: 'Status', type: 'select' },
      due: { label: 'Due', type: 'datetime' },
      questions_due: { label: 'Questions due', type: 'datetime' },
      portal_url: { label: 'Bid portal', type: 'url' },
      contact_email: { label: 'Contact', type: 'email' },
    },
  },
  {
    path: 'jobs', type: 'gov_job', label: 'Jobs', singular: 'Job', schema: 'JobPosting',
    vocabularies: ['gov_job_category'], dateField: 'closing_date',
    intro: 'Work for the community.',
    fields: {
      salary: { label: 'Salary', type: 'text' },
      employment_type: { label: 'Type', type: 'select' },
      location: { label: 'Location', type: 'text' },
      closing_date: { label: 'Closes', type: 'date' },
      apply_url: { label: 'Apply', type: 'url' },
    },
  },
  {
    path: 'faq', type: 'gov_faq', label: 'FAQ', singular: 'Question', schema: 'Question',
    vocabularies: ['gov_faq_topic'], dateField: '',
    intro: 'Answers to common questions.',
    fields: {},
  },
  {
    path: 'places', type: 'gov_listing', label: 'Things to do', singular: 'Place', schema: 'TouristAttraction',
    vocabularies: ['gov_listing_category', 'gov_town'], dateField: '',
    intro: 'Eat, stay and explore.',
    fields: {
      address: { label: 'Address', type: 'textarea' },
      phone: { label: 'Phone', type: 'tel' },
      website: { label: 'Website', type: 'url' },
      booking_url: { label: 'Book', type: 'url' },
    },
  },
  {
    path: 'sites', type: 'gov_property', label: 'Sites & buildings', singular: 'Site', schema: 'Place',
    vocabularies: ['gov_property_type'], dateField: '',
    intro: 'Available land and buildings for business.',
    fields: {
      address: { label: 'Address', type: 'textarea' },
      offer: { label: 'For', type: 'select' },
      acreage: { label: 'Acres', type: 'number' },
      sqft: { label: 'Square feet', type: 'number' },
      zoning: { label: 'Zoning', type: 'text' },
      price: { label: 'Price', type: 'text' },
    },
  },
  // City features from closed RFPs (gov_facilities, gov_programs, gov_boards, gov_donations, gov_timeline).
  {
    path: 'facilities', type: 'gov_facility', label: 'Parks & facilities', singular: 'Facility', schema: 'CivicStructure',
    vocabularies: ['gov_facility_type'], dateField: '',
    intro: 'Parks, halls and rooms you can visit or rent.',
    hidden: ['lat', 'lng', 'form'],
    fields: {
      address: { label: 'Address', type: 'textarea' },
      capacity: { label: 'Capacity', type: 'number' },
      amenities: { label: 'Amenities', type: 'textarea' },
      rates: { label: 'Rental rates', type: 'textarea' },
      hours: { label: 'Hours', type: 'textarea' },
      accessibility: { label: 'Accessibility', type: 'textarea' },
      booking_url: { label: 'Book', type: 'url' },
      contact_email: { label: 'Contact', type: 'email' },
      phone: { label: 'Phone', type: 'tel' },
      form: { label: 'Booking request', type: 'post' },
      lat: { label: 'Latitude', type: 'number' },
      lng: { label: 'Longitude', type: 'number' },
    },
  },
  {
    path: 'programs', type: 'gov_program', label: 'Classes & programs', singular: 'Program', schema: 'EducationEvent',
    vocabularies: ['gov_program_category'], dateField: 'start', upcoming: true, until: 'end',
    intro: 'Classes, camps and recreation programs.',
    hidden: ['form'],
    fields: {
      start: { label: 'Starts', type: 'date' },
      end: { label: 'Ends', type: 'date' },
      schedule: { label: 'When', type: 'text' },
      location: { label: 'Location', type: 'text' },
      ages: { label: 'Ages', type: 'text' },
      fee: { label: 'Fee', type: 'text' },
      capacity: { label: 'Places', type: 'number' },
      registration_url: { label: 'Register', type: 'url' },
      instructor: { label: 'Instructor', type: 'text' },
      form: { label: 'Registration', type: 'post' },
    },
  },
  {
    path: 'boards', type: 'gov_board', label: 'Boards & commissions', singular: 'Board', schema: 'GovernmentOrganization',
    vocabularies: [], dateField: '',
    intro: 'Who serves, when they meet and how to apply.',
    hidden: ['form'],
    fields: {
      members: { label: 'Members', type: 'textarea' },
      schedule: { label: 'Meets', type: 'text' },
      seats: { label: 'Seats', type: 'number' },
      vacancies: { label: 'Open seats', type: 'number' },
      apply_url: { label: 'Apply', type: 'url' },
      staff_contact: { label: 'Staff contact', type: 'email' },
      authority: { label: 'Created by', type: 'text' },
      form: { label: 'Application', type: 'post' },
    },
  },
  {
    path: 'give', type: 'gov_campaign', label: 'Ways to give', singular: 'Campaign', schema: 'CreativeWork',
    vocabularies: [], dateField: '',
    intro: 'Support parks, the library and community projects.',
    hidden: ['goal', 'raised'],
    fields: {
      goal: { label: 'Goal', type: 'number' },
      raised: { label: 'Raised so far', type: 'number' },
      donate_url: { label: 'Donate', type: 'url' },
      ends: { label: 'Campaign ends', type: 'date' },
      tax_note: { label: 'Tax note', type: 'text' },
    },
  },
  {
    path: 'history', type: 'gov_milestone', label: 'History', singular: 'Milestone', schema: 'CreativeWork',
    vocabularies: [], dateField: '', order: { field: 'year', dir: 'asc' },
    intro: 'Milestones in the life of our community.',
    hidden: ['year'],
    fields: {
      year: { label: 'Year', type: 'number' },
      date_label: { label: 'Date', type: 'text' },
    },
  },
  // Company sites (gov_portfolio, gov_testimonials, gov_pricing).
  {
    path: 'projects', type: 'gov_project', label: 'Projects', singular: 'Project', schema: 'CreativeWork',
    vocabularies: ['gov_sector'], dateField: '',
    intro: 'Work we have delivered for our clients.',
    fields: {
      client: { label: 'Client', type: 'text' },
      year: { label: 'Year', type: 'number' },
      results: { label: 'Results', type: 'textarea' },
      url: { label: 'Live site', type: 'url' },
    },
  },
  {
    path: 'testimonials', type: 'gov_testimonial', label: 'Testimonials', singular: 'Testimonial', schema: 'Quotation',
    vocabularies: [], dateField: '',
    intro: 'What clients and partners say about working with us.',
    fields: {
      person: { label: 'Name', type: 'text' },
      role: { label: 'Role', type: 'text' },
      organization: { label: 'Organization', type: 'text' },
      consent: { label: 'Consent to publish', type: 'checkbox' },
    },
  },
  {
    path: 'pricing', type: 'gov_plan', label: 'Pricing', singular: 'Plan', schema: 'Offer',
    vocabularies: [], dateField: '',
    intro: 'Plans and prices. Ask us for a quote for anything not listed.',
    fields: {
      price: { label: 'Price', type: 'text' },
      period: { label: 'Per', type: 'text' },
      includes: { label: 'What is included', type: 'textarea' },
      cta_url: { label: 'Link', type: 'url' },
      cta_label: { label: 'Button text', type: 'text' },
      recommended: { label: 'Recommended', type: 'checkbox' },
    },
  },
];

/** Sections only company sites use; city designs leave them out of the home page. */
export const COMPANY_SECTIONS = ['projects', 'testimonials', 'pricing'];

export function sectionByPath(path: string): Section | undefined {
  return SECTIONS.find((s) => s.path === path);
}

export function sectionByType(type: string): Section | undefined {
  return SECTIONS.find((s) => s.type === type);
}

/** Site-wide alerts (gov_alerts); not a browsable section. */
export const ALERT_SECTION: Section = {
  path: 'alerts', type: 'gov_alert', label: 'Alerts', singular: 'Alert', schema: 'SpecialAnnouncement',
  vocabularies: [], dateField: '', intro: '',
  fields: {
    severity: { label: 'Severity', type: 'select' },
    expires: { label: 'Expires', type: 'datetime' },
    link: { label: 'Link', type: 'url' },
  },
};

/** Home page slides (gov_slides); not a browsable section. WordPress uses the featured image. */
export const SLIDE_SECTION: Section = {
  path: 'slides', type: 'gov_slide', label: 'Slides', singular: 'Slide', schema: 'CreativeWork',
  vocabularies: [], dateField: '', intro: '', order: { field: 'weight', dir: 'asc' },
  fields: {
    image: { label: 'Image', type: 'image' },
    alt: { label: 'Image description', type: 'text' },
    link: { label: 'Link', type: 'url' },
    link_text: { label: 'Button text', type: 'text' },
    weight: { label: 'Order', type: 'number' },
  },
};
