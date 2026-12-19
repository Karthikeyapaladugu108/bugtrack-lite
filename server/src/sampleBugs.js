// Fictional examples; seed is opt-in and never runs on startup.
export const sampleBugs = [
  { title: 'Export action produces an empty CSV', description: 'Exporting a filtered report returns only the header row. Expected: all matching rows appear in the downloaded file.', priority: 'Critical', status: 'Open' },
  { title: 'Session expires without a warning', description: 'After an idle session, the next form submission redirects users to login and loses unsaved changes.', priority: 'High', status: 'In Progress' },
  { title: 'Navigation overlaps on narrow screens', description: 'At 360px width, the secondary navigation overlaps the profile button. Reproduce on the mobile layout.', priority: 'Medium', status: 'Open' },
  { title: 'Search ignores leading whitespace', description: 'Queries with extra spaces unexpectedly return no matches. Trim the input before searching.', priority: 'Medium', status: 'Resolved' },
  { title: 'Retry network request after a timeout', description: 'The loading state remains active after a timeout. Provide an actionable retry message instead.', priority: 'High', status: 'Open' },
  { title: 'Incorrect label on confirmation dialog', description: 'The secondary action says Close rather than Cancel when deleting a record.', priority: 'Low', status: 'Resolved' },
  { title: 'Focus is lost after closing the form', description: 'Keyboard focus should return to the button that opened the form so navigation can continue.', priority: 'Low', status: 'In Progress' },
];
