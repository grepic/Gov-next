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
