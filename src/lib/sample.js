// Placeholder content so the site is not empty on first run.
// Everything here is editable or deletable from the admin panel.
const now = Date.now();

export const sampleSettings = {
  name: 'Ritish K.c.',
  role: 'Your title goes here (edit in Settings)',
  availability: 'Available for new projects',
  intro: "Hi, I'm Ritish. Replace this intro with one or two sentences about what you do and who you help.",
  aboutHeadline: "I'm Ritish.",
  about: 'This is sample text for your about page.\n\nOpen Settings in the admin panel and write your own story here. Separate paragraphs with a blank line.',
  location: 'Kathmandu, Nepal',
  skills: ['Next.js', 'React', 'Firebase'],
  updatedAt: now,
};

export const sampleWorks = [1, 2, 3].map((n) => ({
  id: `sample-work-${n}`,
  title: `Sample project ${n}`,
  slug: `sample-project-${n}`,
  subtitle: 'Short line about the client or product',
  category: 'Web design',
  summary: 'A one or two sentence summary shown on the home page and project cards. Replace this with your own.',
  description: 'Write the full case study here: the problem, what you did, and the result.\n\nSeparate paragraphs with a blank line.',
  coverImage: '',
  tags: ['Design', 'Development'],
  metricValue: String(n * 5),
  metricLabel: 'pages, designed and built',
  featured: true,
  published: true,
  order: n,
  createdAt: now - n * 1000,
  updatedAt: now,
}));

export const sampleServices = [
  ['web-design', 'Web design', 'Custom websites designed for clarity, structure and intent.'],
  ['development', 'Development', 'Fast, accessible builds with a CMS you can run yourself.'],
  ['support', 'Care and support', 'Updates and technical help after launch.'],
].map(([slug, title, description], i) => ({
  id: `sample-service-${slug}`,
  slug,
  title,
  description,
  details: 'Add more detail about this service here.',
  published: true,
  order: i + 1,
  createdAt: now - i * 1000,
  updatedAt: now,
}));

export const sampleFaqs = [
  ['How do I get started?', 'Send me a message with a few lines about your project and I will reply by email.'],
  ['How long does a project take?', 'It depends on the scope. Share your idea and I will give you an honest estimate.'],
].map(([question, answer], i) => ({
  id: `sample-faq-${i + 1}`,
  question,
  answer,
  published: true,
  order: i + 1,
  createdAt: now - i * 1000,
  updatedAt: now,
}));

export const sampleExperience = [
  { title: 'Your current role', org: 'Company', period: '2025 to present', kind: 'now', description: 'What you do here.' },
  { title: 'Bachelor of Information Management', org: 'Tribhuvan University', period: 'Ongoing', kind: 'education', description: '' },
].map((e, i) => ({
  id: `sample-exp-${i + 1}`,
  ...e,
  published: true,
  order: i + 1,
  createdAt: now - i * 1000,
  updatedAt: now,
}));
