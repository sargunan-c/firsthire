const COMPANIES = [
  { name: 'Linearity', initials: 'LN', color: '#0f213d' },
  { name: 'Vercelia', initials: 'VC', color: '#1e293b' },
  { name: 'Stripeflow', initials: 'SF', color: '#1e40af' },
  { name: 'Databridge', initials: 'DB', color: '#0369a1' },
  { name: 'Cloudscale', initials: 'CS', color: '#0f766e' },
  { name: 'Aether AI', initials: 'AE', color: '#4338ca' },
  { name: 'Finledger', initials: 'FL', color: '#1d4ed8' },
  { name: 'SentinelSec', initials: 'SS', color: '#334155' },
  { name: 'VectorLabs', initials: 'VL', color: '#0f213d' },
  { name: 'Meridian Health', initials: 'MH', color: '#0e7490' },
  { name: 'Kinetix Robotics', initials: 'KR', color: '#1e3a8a' },
  { name: 'PulseMetrics', initials: 'PM', color: '#27436e' },
  { name: 'Northstar Commerce', initials: 'NC', color: '#0f213d' },
  { name: 'HarborPay', initials: 'HP', color: '#1d4ed8' },
  { name: 'CortexDB', initials: 'CD', color: '#312e81' },
  { name: 'SignalGrid', initials: 'SG', color: '#0f766e' },
];

const ROLES = [
  {
    title: 'Senior Frontend Engineer',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Web Performance', 'GraphQL'],
    baseMin: 155000,
    baseMax: 195000,
    level: 'Senior',
    years: '5+ years',
    summary:
      'Lead architecture and delivery of high-throughput customer-facing web applications with strict performance budgets and accessibility standards.',
    responsibilities: [
      'Architect modular React and TypeScript interfaces for real-time collaborative workflows',
      'Establish Core Web Vitals budgets and optimize rendering for large virtualized datasets',
      'Partner with Product Design to maintain a cohesive, WCAG AA compliant component system',
      'Mentor engineers through code reviews, RFCs, and technical design sessions',
    ],
    requirements: [
      '5+ years of production experience with React, TypeScript, and modern state management',
      'Deep understanding of browser rendering, bundle optimization, and accessibility (WCAG 2.1)',
      'Experience testing complex UIs with Vitest, Testing Library, and Playwright',
      'Strong product sense and clear written communication in distributed teams',
    ],
  },
  {
    title: 'Staff Full-Stack Engineer',
    skills: ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'WebSockets'],
    baseMin: 185000,
    baseMax: 235000,
    level: 'Staff',
    years: '7+ years',
    summary:
      'Drive end-to-end technical strategy across our real-time streaming platform, bridging frontend responsiveness with resilient backend APIs.',
    responsibilities: [
      'Design low-latency WebSocket and REST contracts powering live customer dashboards',
      'Lead cross-team technical initiatives and set engineering standards across 4 product squads',
      'Improve system reliability, observability, and offline-first client synchronization',
      'Evaluate build-vs-buy tradeoffs and guide long-term platform architecture',
    ],
    requirements: [
      '7+ years building full-stack web applications at scale',
      'Expertise in TypeScript across both React frontends and Node.js services',
      'Proven track record with distributed state, caching, and relational databases',
      'Experience mentoring senior engineers and leading multi-quarter architecture projects',
    ],
  },
  {
    title: 'Frontend Platform Engineer',
    skills: ['React', 'Vite', 'Design Systems', 'Accessibility', 'TypeScript'],
    baseMin: 140000,
    baseMax: 178000,
    level: 'Mid',
    years: '3-5 years',
    summary:
      'Build and scale the core UI foundation, build tooling, and component primitives used by every product engineering team.',
    responsibilities: [
      'Maintain and evolve our accessible component library and design tokens',
      'Optimize Vite build pipelines, code-splitting, and CI performance checks',
      'Partner with product teams to eliminate UI regressions via automated visual testing',
      'Document component patterns and accessibility guidelines for internal developers',
    ],
    requirements: [
      '3+ years building frontend infrastructure or design systems in React',
      'Strong command of semantic HTML, ARIA patterns, and keyboard navigation',
      'Familiarity with Vite, Rollup, and frontend observability tooling',
      'Passion for developer experience and crisp visual craft',
    ],
  },
  {
    title: 'Backend Systems Engineer',
    skills: ['Go', 'Node.js', 'Kafka', 'PostgreSQL', 'Kubernetes'],
    baseMin: 150000,
    baseMax: 190000,
    level: 'Senior',
    years: '5+ years',
    summary:
      'Build fault-tolerant event ingestion pipelines and low-latency APIs that process millions of real-time updates daily.',
    responsibilities: [
      'Design and operate high-throughput event streaming services and WebSocket gateways',
      'Optimize PostgreSQL queries, indexing strategies, and connection pooling',
      'Implement comprehensive telemetry, alerting, and SLO tracking',
      'Collaborate with security and SRE teams on zero-downtime deployments',
    ],
    requirements: [
      '5+ years of backend systems development in Go, Node.js, or Rust',
      'Production experience with message queues, event-driven architectures, and SQL',
      'Strong debugging skills under load and familiarity with container orchestration',
      'Commitment to clean API design and thorough automated integration testing',
    ],
  },
  {
    title: 'Product Designer, Design Systems',
    skills: ['Figma', 'Design Systems', 'Prototyping', 'WCAG', 'CSS'],
    baseMin: 135000,
    baseMax: 170000,
    level: 'Mid',
    years: '3-5 years',
    summary:
      'Shape the visual language and interaction patterns of our flagship SaaS workspace, balancing clarity, speed, and accessibility.',
    responsibilities: [
      'Own core Figma component libraries, typography scales, and token specifications',
      'Collaborate directly with frontend engineers to ship pixel-accurate UI components',
      'Conduct usability sessions and accessibility audits across desktop and mobile flows',
      'Refine information hierarchy for dense data views and filtering workflows',
    ],
    requirements: [
      '3+ years designing B2B SaaS products or multi-platform design systems',
      'Fluency in Figma auto-layout, variables, and interactive prototyping',
      'Working knowledge of CSS layout systems and WCAG 2.1 AA contrast/focus standards',
      'Portfolio demonstrating restrained, high-craft product interfaces',
    ],
  },
  {
    title: 'Machine Learning Engineer',
    skills: ['Python', 'PyTorch', 'LLMs', 'Vector Search', 'FastAPI'],
    baseMin: 170000,
    baseMax: 220000,
    level: 'Senior',
    years: '4+ years',
    summary:
      'Develop semantic matching, ranking models, and evaluation pipelines that connect candidates with high-signal opportunities.',
    responsibilities: [
      'Train and fine-tune ranking and retrieval models for real-time search relevance',
      'Build automated offline and online evaluation harnesses for model quality',
      'Optimize inference latency and embedding pipelines in production',
      'Collaborate with product engineers to surface explainable match signals',
    ],
    requirements: [
      '4+ years in applied ML, search ranking, or NLP in production environments',
      'Strong Python engineering skills and experience with PyTorch or JAX',
      'Experience with vector databases, hybrid search, and A/B experimentation',
      'Ability to translate ambiguous product goals into measurable ML metrics',
    ],
  },
  {
    title: 'DevOps & Site Reliability Engineer',
    skills: ['Terraform', 'AWS', 'Kubernetes', 'Prometheus', 'GitHub Actions'],
    baseMin: 150000,
    baseMax: 188000,
    level: 'Senior',
    years: '4+ years',
    summary:
      'Scale our multi-region cloud infrastructure, CI/CD pipelines, and reliability automation to support 99.99% uptime.',
    responsibilities: [
      'Manage infrastructure-as-code with Terraform across multi-region AWS clusters',
      'Automate CI/CD workflows, canary rollouts, and synthetic monitoring',
      'Lead incident response, blameless postmortems, and capacity planning',
      'Harden container security, IAM policies, and secrets management',
    ],
    requirements: [
      '4+ years in SRE, DevOps, or cloud infrastructure roles',
      'Hands-on experience with Kubernetes, Terraform, and modern observability stacks',
      'Strong scripting skills in Bash, Python, or Go',
      'Pragmatic approach to balancing velocity with operational reliability',
    ],
  },
  {
    title: 'Software Engineer, Early Career',
    skills: ['React', 'TypeScript', 'JavaScript', 'HTML/CSS', 'Git'],
    baseMin: 105000,
    baseMax: 132000,
    level: 'Entry',
    years: '0-2 years',
    summary:
      'Join a collaborative product squad to ship customer-facing features, write well-tested TypeScript, and grow with dedicated mentorship.',
    responsibilities: [
      'Implement responsive UI features and REST/WebSocket integrations',
      'Write unit and end-to-end tests to ensure reliable product releases',
      'Participate in sprint planning, bug triage, and pair programming',
      'Contribute to internal documentation and developer tooling improvements',
    ],
    requirements: [
      '0-2 years of software engineering experience, internships, or strong portfolio projects',
      'Solid fundamentals in JavaScript/TypeScript, React, and web standards',
      'Curiosity, ownership mindset, and eagerness to learn from code reviews',
      'Clear communication and comfort working in a fast-paced team',
    ],
  },
  {
    title: 'Engineering Manager, Core Product',
    skills: ['Leadership', 'Architecture', 'Agile', 'TypeScript', 'Hiring'],
    baseMin: 195000,
    baseMax: 245000,
    level: 'Lead',
    years: '8+ years',
    summary:
      'Lead, coach, and grow a team of 6-8 full-stack engineers building the core discovery and workflow experience.',
    responsibilities: [
      'Support career growth, performance feedback, and technical mentorship for engineers',
      'Partner with Product Management to shape quarterly roadmaps and execution cadence',
      'Maintain high engineering quality standards around testing, reliability, and velocity',
      'Drive technical recruiting and structured interviewing across engineering',
    ],
    requirements: [
      '3+ years of engineering management experience plus 5+ years as an IC',
      'Track record of shipping high-quality web products on predictable schedules',
      'Empathetic leadership style with strong technical judgment',
      'Experience scaling teams in high-growth startup environments',
    ],
  },
  {
    title: 'QA Automation Engineer',
    skills: ['Playwright', 'TypeScript', 'Vitest', 'CI/CD', 'Accessibility'],
    baseMin: 120000,
    baseMax: 155000,
    level: 'Mid',
    years: '3+ years',
    summary:
      'Own our end-to-end quality strategy, building fast, deterministic Playwright suites and automated accessibility gates.',
    responsibilities: [
      'Architect and maintain Playwright E2E, visual regression, and offline test suites',
      'Integrate axe-core accessibility audits and Lighthouse CI budgets into GitHub Actions',
      'Partner with engineers to reproduce edge cases and eliminate flaky tests',
      'Track release readiness metrics and quality trends across sprints',
    ],
    requirements: [
      '3+ years in QA automation or SDET roles for modern web applications',
      'Deep expertise with Playwright, TypeScript, and network/WebSocket mocking',
      'Familiarity with WCAG accessibility testing and performance profiling',
      'Detail-oriented mindset with strong debugging skills',
    ],
  },
];

const LOCATIONS = [
  { city: 'San Francisco, CA', currency: 'USD', factor: 1.12 },
  { city: 'New York, NY', currency: 'USD', factor: 1.1 },
  { city: 'Seattle, WA', currency: 'USD', factor: 1.05 },
  { city: 'Austin, TX', currency: 'USD', factor: 0.96 },
  { city: 'Boston, MA', currency: 'USD', factor: 1.04 },
  { city: 'Remote (US)', currency: 'USD', factor: 1.0 },
  { city: 'London, UK', currency: 'GBP', factor: 0.82 },
  { city: 'Toronto, Canada', currency: 'CAD', factor: 1.15 },
  { city: 'Berlin, Germany', currency: 'EUR', factor: 0.85 },
  { city: 'Singapore', currency: 'SGD', factor: 1.18 },
];

const EMPLOYMENT_TYPES = ['Full-time', 'Full-time', 'Full-time', 'Contract', 'Part-time', 'Internship'];
const WORKPLACE_TYPES = ['Remote', 'Hybrid', 'Onsite'];

function roundSalary(value) {
  return Math.round(value / 1000) * 1000;
}

export function generateInitialJobs(count = 120) {
  const baseTime = new Date('2026-12-02T12:00:00.000Z').getTime();
  const jobs = [];

  for (let i = 0; i < count; i++) {
    const role = ROLES[i % ROLES.length];
    const company = COMPANIES[(i * 3 + Math.floor(i / ROLES.length)) % COMPANIES.length];
    const loc = LOCATIONS[(i * 7 + Math.floor(i / ROLES.length)) % LOCATIONS.length];
    const empType =
      role.level === 'Entry' && i % 7 === 0
        ? 'Internship'
        : EMPLOYMENT_TYPES[(i * 2 + 1) % EMPLOYMENT_TYPES.length];
    const workplaceType = loc.city.startsWith('Remote')
      ? 'Remote'
      : WORKPLACE_TYPES[(i + 1) % WORKPLACE_TYPES.length];

    const variance = ((i % 5) - 2) * 4000;
    const salaryMin = roundSalary((role.baseMin + variance) * loc.factor);
    const salaryMax = roundSalary((role.baseMax + variance) * loc.factor);
    const postedAt = new Date(baseTime - i * 47 * 60 * 1000).toISOString();

    jobs.push({
      id: `job-${String(i + 1).padStart(3, '0')}`,
      title: role.title,
      company: company.name,
      companyInitials: company.initials,
      companyColor: company.color,
      location: loc.city,
      employmentType: empType,
      experienceLevel: role.level,
      experienceYears: role.years,
      salaryMin,
      salaryMax,
      currency: loc.currency,
      skills: role.skills,
      description: `${company.name} is seeking a ${role.title} to join our ${workplaceType.toLowerCase()} engineering organization in ${loc.city}. ${role.summary}`,
      responsibilities: role.responsibilities,
      requirements: role.requirements,
      postedAt,
      workplaceType,
    });
  }

  return jobs;
}

export function createLiveJob(sequenceNumber) {
  const role = ROLES[(sequenceNumber * 3 + 1) % ROLES.length];
  const company = COMPANIES[(sequenceNumber * 5 + 2) % COMPANIES.length];
  const loc = LOCATIONS[(sequenceNumber * 7) % LOCATIONS.length];
  const workplaceType = loc.city.startsWith('Remote')
    ? 'Remote'
    : WORKPLACE_TYPES[sequenceNumber % WORKPLACE_TYPES.length];

  const salaryMin = roundSalary((role.baseMin + 5000) * loc.factor);
  const salaryMax = roundSalary((role.baseMax + 8000) * loc.factor);

  return {
    id: `job-live-${Date.now()}-${sequenceNumber}`,
    title: role.title,
    company: company.name,
    companyInitials: company.initials,
    companyColor: company.color,
    location: loc.city,
    employmentType: 'Full-time',
    experienceLevel: role.level,
    experienceYears: role.years,
    salaryMin,
    salaryMax,
    currency: loc.currency,
    skills: role.skills,
    description: `${company.name} just opened a new ${role.title} position (${workplaceType}) in ${loc.city}. ${role.summary}`,
    responsibilities: role.responsibilities,
    requirements: role.requirements,
    postedAt: new Date().toISOString(),
    workplaceType,
  };
}
