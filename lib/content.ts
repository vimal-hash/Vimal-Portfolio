/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║  EDIT EVERYTHING ON THE SITE FROM THIS FILE.                    ║
 * ║                                                                  ║
 * ║  Section markers below tell you exactly what's editable and     ║
 * ║  where it appears. Save the file → the site updates.            ║
 * ║                                                                  ║
 * ║  Order matters in arrays (projects, stats, links). Reorder       ║
 * ║  here and the site reorders.                                     ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */

/* ─────────────────────────────────────────────────────────────────── *
 * 1. IDENTITY — name, role, location, availability
 * Used in: nav, hero, about, contact, footer, metadata
 * ─────────────────────────────────────────────────────────────────── */
export const identity = {
  name: 'Vimal',
  role: 'Design Engineer',
  availability: 'Available',
  email: 'vimaloffi1@gmail.com',
  resumePath: '/resume/Vimalraj_Murugan_Resume.pdf',
  websiteUrl: 'https://vimal-portfolio-blond.vercel.app',
} as const;

/* ─────────────────────────────────────────────────────────────────── *
 * 2. HERO — the first thing they see
 * Used in: components/showcase.tsx
 * ─────────────────────────────────────────────────────────────────── */
export const hero = {
  // Split into 3 parts for italic styling
  headline: {
    line1: 'Hi!',
    line1Italic: `I'm`, // rendered muted
    line2: 'Vimal',
  },
  subhead:
    "Design engineer / Full stack dev. I build fast websites, often with 3D in them, using React, Next.js, Three.js and Blender.",
  primaryCta: { label: 'Get in touch', href: 'mailto:vimaloffi1@gmail.com' },
  secondaryCta: { label: 'Resume', href: identity.resumePath },
} as const;

/* ─────────────────────────────────────────────────────────────────── *
 * 3. NAVIGATION — top bar links
 * Used in: components/nav.tsx
 * ─────────────────────────────────────────────────────────────────── */
export const navLinks = [
  { label: 'Work', href: '/#work' },
  { label: 'Stack', href: '/#stack' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
] as const;

/* ─────────────────────────────────────────────────────────────────── *
 * 4. PROJECTS — 3D gallery + /projects archive
 * Used in: components/work-gallery, components/work.tsx, components/projects-catalogue.tsx
 *
 * The order here is the order on the site.
 * ─────────────────────────────────────────────────────────────────── */
export type Project = {
  slug: string;
  index: string;
  title: string;
  client: string;
  location: string;
  year?: string;
  category: string;
  /** One short result, shown as a pill on the gallery card. */
  highlight?: string;
  impact: string;
  description: string;
  stack: string[];
  href?: string;
  accent: string;
  glyph?: string;
  size: 'sm' | 'lg';
  featured: boolean;
  image: string;
  bgc: string;
};

export const projects: Project[] = [
  {
    slug: 'modulus',
    index: '01',
    title: 'Modulus Housing',
    client: 'IIT Madras prefab housing startup',
    location: 'Chennai, India',
    year: '2025',
    category: 'Investor-facing brand site',
    highlight: 'Raised $7.83M Series A',
    impact:
      'The brand site for an IIT Madras startup that raised a $7.83M Series A from Kalaari Capital and Hero. Built for investors and B2B buyers.',
    description:
      'An interactive map of India shows the buildings they have made in each state on hover. A scroll-triggered crane animation, made in After Effects and played with Lottie, tells the "Build in 30 Days" story, and Framer Motion drives the brand sections. Underneath is a library of 20+ typed React components, with GitHub Actions and Vercel deploying a preview for every pull request.',
    stack: ['Next.js', 'TypeScript', 'Framer Motion', 'Lottie', 'After Effects', 'GitHub Actions'],
    accent: 'linear-gradient(135deg, #2D3142 0%, #4F5D75 100%)',
    glyph: '▣',
    size: 'lg',
    featured: true,
    href: 'https://www.modulushousing.com/',
    image: '/modulus.jpg',
    bgc: 'white',
  },
  {
    slug: 'new-wings',
    index: '02',
    title: 'New Wings Solutions',
    client: 'Cinema equipment dealer',
    location: 'Chennai, India',
    year: '2026',
    category: '3D brand site',
    highlight: 'Frame time cut from 187 ms to 14 ms',
    impact:
      'A 3D scroll website for a cinema equipment company. I modelled the cinema in Blender, and you scroll through it. Enquiries arrive by email through Resend.',
    description:
      'Custom GLSL shaders make a projector out of particles, a liquid morph, light reveals and the post-processing. KTX2 (UASTC), Draco and Meshopt keep downloads small: 2K textures load first, then 6K, all decoded in Web Workers. I cut the frame time from 187 ms to 14 ms and raised phone fps from 48 to 64, with quality that adapts to each device.',
    stack: ['Next.js', 'TypeScript', 'React Three Fiber', 'GLSL', 'Blender', 'Resend'],
    accent: 'linear-gradient(135deg, #2a1d16 0%, #7a5236 100%)',
    glyph: '◐',
    size: 'lg',
    featured: true,
    href: 'https://newwingssolutions.com/',
    image: '/new-wings-theatre.webp',
    bgc: '#1b1410',
  },
  {
    slug: 'sphere',
    index: '03',
    title: 'Sphere',
    client: 'Voice AI interface',
    location: 'Chennai, India',
    year: '2025',
    category: 'R3F + AI integration',
    impact:
      'A voice AI you talk to in the browser. Audio streams both ways with low latency, and the 3D visual moves with the sound.',
    description:
      'It talks to the model over WebSockets and handles sound with the Web Audio API. The 3D visual runs off live amplitude and FFT data, which also makes the wait for a reply feel shorter. Voice to response takes under 300ms in production.',
    stack: ['Next.js', 'TypeScript', 'WebSockets', 'R3F', 'Web Audio API'],
    accent: 'linear-gradient(135deg, #FF4500 0%, #1a1a1a 100%)',
    glyph: '◉',
    size: 'lg',
    featured: true,
    href: 'https://sphere-red.vercel.app/',
    image: '/Sphere.webp',
    bgc: 'black',
  },
  {
    slug: 'manvasam',
    index: '04',
    title: 'Manvasam',
    client: 'B2B coconut exporter',
    location: 'Singapore',
    year: '2024',
    category: 'B2B platform, design and build',
    impact:
      'A B2B platform for a Singapore coconut exporter. I did both the UI/UX design and the whole frontend, responsive and SEO-ready for buyers worldwide.',
    description:
      'I designed it, then turned the Figma designs into reusable, type-safe Next.js components. Building them with Claude Code made development about 30% faster.',
    stack: ['Next.js', 'TypeScript', 'Tailwind', 'Figma', 'Claude Code'],
    accent: 'linear-gradient(135deg, #E8DDD0 0%, #8B7355 100%)',
    glyph: '⬡',
    size: 'sm',
    featured: true,
    href: 'https://manvasam.vercel.app/',
    image: '/man.svg',
    bgc: 'white',
  },
  // Under NDA: the client name, logo, link and project details stay out of this file.
  {
    slug: 'confidential',
    index: '05',
    title: 'Confidential Project',
    client: 'Client withheld',
    location: 'Singapore',
    category: 'Full-stack grocery e-commerce',
    impact:
      "A full-stack grocery store. It's under NDA, so I can't share the name, logo, link or details.",
    description:
      "A full-stack grocery store. It's under NDA, so I can't share the name, logo, link or details.",
    stack: [],
    accent: 'linear-gradient(135deg, #2D3142 0%, #4F5D75 100%)',
    glyph: '▣',
    size: 'lg',
    featured: true,
    image: '',
    bgc: '#1a1c20',
  },
];

/* ─────────────────────────────────────────────────────────────────── *
 * 5. STACK — tools grouped by impact (Stack section)
 * Used in: components/stack.tsx
 *
 * To add a tool, add an object. To add a new group, add a key.
 * ─────────────────────────────────────────────────────────────────── */
export const stackGroups = {
  Core: [
    { name: 'React', detail: '4 yrs' },
    { name: 'Next.js', detail: 'App Router' },
    { name: 'TypeScript', detail: 'strict' },
    { name: 'Node.js', detail: 'REST APIs' },
    { name: 'Tailwind CSS', detail: 'NativeWind too' },
    { name: 'Zustand, Redux', detail: 'state' },
  ],
  'Motion & 3D': [
    { name: 'Three.js, R3F', detail: 'GLSL shaders' },
    { name: 'Blender', detail: 'modelling, baking' },
    { name: 'GSAP', detail: 'ScrollTrigger' },
    { name: 'Framer Motion', detail: 'UI motion' },
    { name: 'After Effects', detail: 'Lottie' },
    { name: 'Premiere Pro', detail: 'edits, subtitles' },
  ],
  Tooling: [
    { name: 'Vercel', detail: 'preview deploys' },
    { name: 'GitHub Actions', detail: 'CI/CD' },
    { name: 'Contentful', detail: 'headless CMS' },
    { name: 'Webflow', detail: 'no-code sites' },
    { name: 'Claude Code', detail: 'AI-assisted builds' },
    { name: 'KTX2, Draco, Meshopt', detail: '3D assets' },
  ],
} as const;

/* ─────────────────────────────────────────────────────────────────── *
 * 6. STATS — impact numbers in the Stack section
 * Used in: components/stack.tsx
 * ─────────────────────────────────────────────────────────────────── */
export const stats = [
  { value: '$7.83M', label: 'Series A raised by Modulus Housing, whose investor-facing site I built.' },
  { value: '14 ms', label: 'Frame time on the New Wings 3D site, down from 187 ms.' },
  { value: '64 fps', label: 'On phones for the same site, up from 48.' },
];

/* ─────────────────────────────────────────────────────────────────── *
 * 7. ABOUT — short note + meta strip
 * Used in: components/about.tsx
 * ─────────────────────────────────────────────────────────────────── */
export const about = {
  // The single big quote
  headline:
    'I care about how a website is built as much as how it looks.',
  // The word(s) inside `headline` to mute
  italicPhrase: 'how it looks',

  paragraphs: [
    "I've spent four years taking websites from design to production, often on my own: an investor-facing site for a funded startup, a 3D cinema I modelled in Blender, and a full-stack e-commerce platform.",
    "I like motion-heavy, interactive work, and I care about the details: loading states, accessibility and performance. I work with clients in any time zone.",
  ],
};

/* ─────────────────────────────────────────────────────────────────── *
 * 8. CONTACT — copy + email
 * Used in: components/contact.tsx
 * ─────────────────────────────────────────────────────────────────── */
export const contact = {
  eyebrow: 'Contact',
  headline: 'Got a project?',
  headlineItalic: "Let's talk.",
  pitch:
    `Tell me what you're working on and I'll reply within 24 hours.`,
  email: 'vimaloffi1@gmail.com',
  successHeadline: 'Thanks, got it.',
  successBody:
    'I\u2019ll get back to you within 24 hours, usually sooner.',
};

/* ─────────────────────────────────────────────────────────────────── *
 * 9. FOOTER — socials + meta
 * Used in: components/footer.tsx
 * ─────────────────────────────────────────────────────────────────── */
export const socials = [
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/vimalrjoffi/' },
  { label: 'GitHub', href: 'https://github.com/vimal-hash' },
  { label: 'Twitter', href: 'https://x.com/Vimal_dev_' },
];

export const footerCopy = {
  taglineActive: 'Available for new work',
  taglineRelocation: 'Open to remote and freelance work, in any time zone',
  copyright: '© 2026 Vimal. All rights reserved.',
};

/* ─────────────────────────────────────────────────────────────────── *
 * 10. SEO / METADATA
 * Used in: app/layout.tsx
 * ─────────────────────────────────────────────────────────────────── */
export const seo = {
  title: 'Vimal - Design Engineer',
  titleTemplate: '%s — Vimal',
  description:
    'Design engineer in India. I build fast websites and 3D web experiences with React, Next.js, Three.js and Blender, for clients in any time zone.',
  keywords: [
    'Design Engineer',
    'Creative Developer',
    'Frontend Engineer',
    'React Developer',
    'Next.js Developer',
    'TypeScript',
    'Three.js',
    'React Three Fiber',
    'WebGL',
    'Blender',
    'GSAP',
    'UK Remote',
    'US Remote',
  ],
};
