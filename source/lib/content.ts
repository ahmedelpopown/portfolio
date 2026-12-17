/**
 * Every word and link on the site lives here.
 * Edit this file to change copy, projects or contact links — no component needs to change.
 */

export const site = {
  name: "Ahmed Abdeldaym",
  firstName: "Ahmed",
  lastName: "Abdeldaym",
  brand: "AHMED A.",
  role: "Junior backend developer — Laravel",
  coords: "30.01°N 31.21°E",
  location: "Cairo, Egypt",
  availability: "Open to work",
  title: "Ahmed Abdeldaym — Junior Backend Developer",
  description:
    "Ahmed Abdeldaym, junior backend developer in Cairo. Laravel and MySQL. Foodify, a point of sale and a CMS.",
} as const;

/**
 * The CV download. One place for the label, the file and the name it saves as:
 * the nav pill and the Contact row both read this.
 *
 * Set `enabled` to true to bring the CV back everywhere (nav pill + Contact
 * row). It needs public/cv.pdf to exist when you do.
 */
export const cv = {
  enabled: true,
  label: "CV",
  contactValue: "Download CV (PDF)",
  href: "/cv.pdf",
  filename: "Ahmed_Abdeldaym_CV.pdf",
} as const;

export const navLinks = [
  { label: "About", href: "#about" },
  { label: "Stack", href: "#stack" },
  { label: "Work", href: "#work" },
  { label: "Contact", href: "#contact" },
] as const;

export const themes = [
  { id: "ember", label: "Ember", swatch: "#ff6a1f", pageBg: "#0b0908" },
  { id: "mint", label: "Mint", swatch: "#22e0a1", pageBg: "#060b0a" },
  { id: "violet", label: "Violet", swatch: "#9d6bff", pageBg: "#0a0810" },
  { id: "ice", label: "Ice", swatch: "#3fa9ff", pageBg: "#070a0e" },
] as const;

export type ThemeId = (typeof themes)[number]["id"];

export const hero = {
  nameLines: ["AHMED", "ABDELDAYM"],
  pitch:
    "I build the parts you don't see: orders, carts, payments, the data behind them. Laravel on the server, React when the page needs it.",
  primaryCta: { label: "See the work", href: "#work" },
  secondaryCta: { label: "Say hello", href: "#contact" },
  scrollCue: "Scroll",
  readout: "00 — 00",
} as const;

export const marquee = [
  "Laravel",
  "PHP",
  "MySQL",
  "React",
  "REST APIs",
  "Payment gateways",
  "RTL interfaces",
  "Git",
] as const;

export const about = {
  eyebrow: { number: "01", label: "About" },
  lede: [
    { text: "Backend developer", em: false },
    { text: "in Cairo. I care about", em: false },
    { text: "clean data and", em: false },
    { text: "things that ship.", em: true },
  ],
  paragraphs: [
    "I work mostly in Laravel and PHP. I write the front end in React when a project needs it, and I like a page that loads fast more than one that shows off.",
    "I'm a backend developer intern at Huma Volve, working on booking systems, ordering platforms and a returns system in Laravel and MySQL.",
  ],
  /**
   * The About figure: his photo, in a frame with a fixed 3:4 shape. Any image
   * dropped in at `src` fills that frame and is cropped to fit, so replacing
   * the photo never moves anything else on the page. `width` and `height` are
   * the file's real pixel size; they only stop the layout shifting while the
   * image loads.
   */
  portrait: {
    src: "/portrait.webp",
    width: 694,
    height: 925,
    alt: "Ahmed Abdeldaym, cut out, in a black suit and white shirt",
    label: "Portrait",
  },
  /** Two photographs of him, shown one at a time in the About figure. */
  slides: [
    {
      src: "/portraits/suit-01-black-v2.webp",
      fallback: "/portraits/suit-01-black-v2.jpg",
      cut: false,
      width: 820,
      height: 1093,
      alt: "Ahmed Abdeldaym in a black suit, white shirt and black tie, a steel watch on his wrist",
      caption: "01 - Portrait",
      text: "In Cairo. Laravel on the server, React when the page needs it.",
    },
    {
      src: "/portraits/suit-02-navy-v2.webp",
      fallback: "/portraits/suit-02-navy-v2.jpg",
      cut: false,
      width: 820,
      height: 1093,
      alt: "Ahmed Abdeldaym in a navy suit and a striped tie",
      caption: "02 - Portrait",
      text: "Studio portrait. Navy suit, white shirt, striped tie.",
    },
  ],
  chips: ["Laravel", "PHP", "MySQL", "React", "Git"],
  facts: [
    { key: "Based in", value: "Cairo, Egypt" },
    { key: "Education", value: "BIS, 2021 — 2025" },
    { key: "Status", value: "Open to work" },
  ],
} as const;

export type ExperienceProject = {
  name: string;
  /** No live production link, so the repo is the link. Placeholder for now. */
  repo: { label: string; href: string };
  /** One short line: what the project does. */
  whatItDoes: string;
  /** One short line: exactly what he did on it. */
  whatIDid: string;
};

export type ExperienceSlide = {
  id: string;
  /** Short label on the slide tab. */
  tab: string;
  title: string;
  bullets?: string[];
  project?: ExperienceProject;
  /** How the slide shows its content: a code panel, a pull quote, numbered rows, or a project card. */
  kind: "code" | "note" | "list" | "project";
  /** True while this slide's copy is sample data; the page shows a Placeholder badge. */
  placeholder?: boolean;
  /** A public repository for this project, when one opens for a signed-out visitor. */
  repo?: { label: string; href: string };
};

export type ExperienceCompany = {
  id: string;
  name: string;
  role: string;
  period: string;
  /** True while the company's name, role or dates are sample data. */
  placeholder?: boolean;
  slides: ExperienceSlide[];
};

/**
 * Real experience, straight from his CV.
 *
 * Huma Volve appears twice because the CV lists two internships there: the one
 * that ran 01/2025 to 12/2025, and the one still in progress. Every bullet is
 * either a line from the CV or a fact visible in the company repos' commits,
 * lightly normalised. No metrics, no team sizes, no client names, nothing added.
 *
 * iCareer is not here: it is a training program, not a job, so it lives in
 * `training` below instead of pretending to be a third employer.
 */
export const companies: ExperienceCompany[] = [
  {
    id: "huma-2026",
    name: "Huma Volve",
    role: "Backend Developer Intern · Remote",
    period: "2026 — present",
    slides: [
      {
        id: "cure",
        tab: "Cure",
        title: "Cure — doctor appointment booking",
        kind: "list",
        repo: { label: "Code on GitHub", href: "https://github.com/Huma-volve/round7-cure-php-team-one" },
        bullets: [
          "Built the chat system end to end: schema, Eloquent relations, Laravel Reverb broadcasting, the message API.",
          "Attachments and PDF handling, read receipts, favourites, archive and chat search.",
          "Filament admin for time slots and availabilities, plus booking notifications.",
          "A search API for finding the right doctor.",
        ],
      },
      {
        id: "grocery",
        tab: "Grocery",
        title: "Grocery ordering platform",
        kind: "list",
        bullets: [
          "The cart API behind every order.",
          "Coupons and points, favourites with queued email, and smart lists.",
          "A daily sales report command.",
        ],
      },
      {
        id: "returns",
        tab: "Returns",
        title: "Smart returns system",
        kind: "list",
        bullets: [
          "Support chat, policy and ticket updates.",
          "Secure API authentication using JWT.",
        ],
      },
      {
        id: "yalla",
        tab: "Yalla Nelaab",
        title: "Yalla Nelaab — sports pitch booking",
        kind: "list",
        bullets: [
          "Multi-tenant: a company owns many pitches across cities and governorates, and each pitch has its own owner.",
          "Player: finds the nearest pitch, books a slot, invites friends, and picks the sport.",
          "Pitch owner: that day's bookings for their pitch, who has paid, and which matches have been played.",
          "Company owner: every booking across their halls, plus the revenue.",
        ],
      },
    ],
  },
  {
    id: "huma-2025",
    name: "Huma Volve",
    role: "Backend Developer Intern · Remote",
    period: "01/2025 — 12/2025",
    slides: [
      {
        id: "safarni-hotels",
        tab: "Safarni · hotels",
        title: "Safarni — hotel booking",
        kind: "list",
        repo: { label: "Code on GitHub", href: "https://github.com/Huma-volve/round7-safarni-php-team-two" },
        bullets: [
          "Hotels and rooms schema, Eloquent models, factories and seeders.",
          "Nested CRUD API with FormRequest validation and API Resources.",
          "Nearby geosearch with ST_Distance_Sphere.",
          "Booking engine: date-range availability, per-night pricing, booking and payment records.",
          "Polymorphic reviews for hotels and rooms.",
        ],
      },
      {
        id: "safarni-tours",
        tab: "Safarni · tours",
        title: "Safarni — tours and payments",
        kind: "list",
        repo: { label: "Code on GitHub", href: "https://github.com/Huma-volve/round7-safarni-php-team-two" },
        bullets: [
          "Tour module API and its booking service.",
          "PayPal Orders API, create and capture, with success and cancel handling.",
          "Stripe and PayPal flows with return URLs.",
          "A job that expires pending bookings, and image-sync commands.",
          "Modular Laravel through nwidart/laravel-modules, the HMVC on my CV.",
        ],
      },
      {
        id: "food",
        tab: "Food ordering",
        title: "Food ordering platform",
        kind: "list",
        bullets: [
          "Cart and order management, including order status transitions.",
          "PayPal payment gateway integration for online transactions.",
        ],
      },
    ],
  },
];

/** Kept for the page's footnote slot; empty means no note is rendered. */
export const experienceNote = "";

export type TrainingItem = {
  id: string;
  name: string;
  program: string;
  period: string;
  points: string[];
  /** The soft-skills side of the program, in one line. */
  soft: string;
};

/**
 * Training, in his own words from his voice note: the iCareer program he did
 * in 2026. It sits beside Experience, not inside it - it is a course, not a
 * job. No project link: he does not have one to give.
 */
export const training: { title: string; items: TrainingItem[] } = {
  title: "Training",
  items: [
    {
      id: "icareer",
      name: "iCareer",
      program: "AI & Agile Training Program",
      period: "2026",
      points: [
        "AI-assisted development: how to build with AI and take it through to production.",
        "Built a complete project with AI, and built its presentation in Lovable.",
        "Agile: business requirements (BRD), product requirements (PRD), and the work breakdown structure.",
        "Delivered one project end to end alone, with no UI, frontend or backend teammates on it.",
      ],
      soft: "Soft skills, 8-10 sessions: communication, emotional intelligence, presentation skills, career direction.",
    },
  ],
};

export type SlideVisual = "code-page";

export type Slide = {
  label: string;
  ghost: string;
  title: string;
  body: string;
  tags: string[];
  /** Optional: a step can carry a visual instead of leaving the right half empty. */
  visual?: SlideVisual;
};

export const stack = {
  eyebrow: { number: "02", label: "How I work" },
  footHint: "Scroll to change",
  slides: [
    {
      label: "Server",
      ghost: "SERVER",
      title: "Data first. Then the screen.",
      body: "Models, migrations and validation before any view exists. If the shape of the data is wrong, every layer above it pays for it.",
      tags: ["Laravel", "PHP", "MySQL"],
    },
    {
      label: "Interface",
      ghost: "INTERFACE",
      title: "Fast pages, readable code.",
      body: "Server-rendered where it is simpler, React where it earns its weight. Arabic and English from the same layout, right to left included.",
      tags: ["React", "Blade", "RTL"],
    },
    {
      label: "Payments",
      ghost: "PAYMENTS",
      title: "PayPal, wired in properly.",
      body: "Integrated PayPal in two products, with webhook handling for payment events and queued jobs for the work that follows a charge.",
      tags: ["PayPal", "Webhooks", "Queues"],
    },
  ] satisfies Slide[],
} as const;

export type Project = {
  /** Small number above the name. */
  index: string;
  title: string;
  /** One line. No more. */
  line: string;
  stack: string[];
  image: string;
  imageAlt: string;
  link?: { label: string; href: string };
  /** The public repository, when there is one. */
  repo?: { label: string; href: string };
  /** Shown instead of a repo link when the code is not public. */
  codeNote?: string;
  /** The longer "what it does" list, folded behind the scene's button. */
  detail?: string[];
};

export const work = {
  eyebrow: { number: "03", label: "Selected work" },
  projects: [
    {
      index: "01",
      title: "Foodify",
      line: "Bilingual Laravel storefront with coupons, PayPal checkout and a Filament admin.",
      stack: ["Laravel 12", "Livewire 4", "Filament 5", "Redis", "PayPal"],
      image: "/projects/foodify-storefront.webp",
      imageAlt: "Foodify storefront: the bilingual header and the Good food, Better days hero",
      detail: [
        "A menu in Arabic and English: every dish has its name, description and ingredients in both.",
        "A cart, coupon codes and a PayPal checkout, with prices in Egyptian pounds.",
        "A Filament admin panel for categories, dishes, prices and orders, and an order page that refreshes itself.",
      ],
      link: { label: "foodify.pt-po.com", href: "https://foodify.pt-po.com/home" },
      repo: { label: "Code on GitHub", href: "https://github.com/ahmedelpopown/Restaurant-Management-System" },
    },
    {
      index: "02",
      title: "CMS",
      line: "Admin authentication, role-based access and CRUD over a REST API.",
      stack: ["Laravel", "PHP", "MySQL", "REST API"],
      image: "/projects/cms.webp",
      imageAlt: "The CMS front end: a full-width hero with a navigation bar above",
      detail: [
        "Articles with categories and a public page for each one, plus a most-read list.",
        "Readers can comment, like, rate and save an article, and the site counts the views.",
        "An admin area for articles, categories, comments and contact messages, with roles for each account.",
      ],
      link: { label: "cms.pt-po.com", href: "https://cms.pt-po.com" },
      repo: { label: "Code on GitHub", href: "https://github.com/ahmedelpopown/CMS-Project" },
    },
    {
      index: "03",
      title: "HelpDesk Lite",
      line: "Support chat that keeps the conversation and the customer in one place.",
      stack: ["React", "TypeScript", "Firebase"],
      image: "/projects/helpdisk.webp",
      imageAlt: "HelpDesk Lite landing screen in green with the support categories",
      detail: [
        "A customer sends a support request with a category and a description.",
        "My Requests shows what you sent and where it stands, and the ticket page keeps the conversation.",
        "A support queue for the team, an analytics page, settings, and a light and dark theme, all on Firebase.",
      ],
      link: { label: "helpdisklite.pt-po.com", href: "https://helpdisklite.pt-po.com" },
      repo: { label: "Code on GitHub", href: "https://github.com/ahmedelpopown/HelpDeskLite" },
    },
    {
      index: "04",
      title: "Point of Sale",
      line: "A Livewire point of sale with an inventory service behind the sales screens and reports.",
      stack: ["Laravel", "Livewire", "MySQL"],
      image: "/projects/pos.webp",
      imageAlt: "Point of Sales dashboard: revenue, orders and a performance chart",
      detail: [
        "Take an order at the counter: products, quantities and a total, saved with its items.",
        "Stock per warehouse, transfers between warehouses, and adjustments when a count does not match.",
        "Purchases from suppliers, customer debts and instalment plans, a dashboard and a global search.",
      ],
      repo: { label: "Code on GitHub", href: "https://github.com/ahmedelpopown/point-of-sales" },
    },
    {
      index: "05",
      title: "Barber House",
      line: "An Arabic barbershop site where a customer picks a barber, a service and a time, and the booking lands on their own account.",
      stack: ["Laravel 13", "Livewire 4", "Blade", "Sanctum", "Spatie Permission"],
      image: "/projects/barber.webp",
      imageAlt: "Barber House homepage: a barber at work behind the Arabic headline and the booking button",
      detail: [
        "Sign in with Google or an email account, then pick a barber, services and a time; the booking lands on your account.",
        "Every service has its own price and length, from a 15 minute beard line-up to a 90 minute groom's package.",
        "The owner edits services, prices and staff from an admin panel, and customers see past bookings in their profile.",
      ],
      link: { label: "barber.pt-po.com", href: "https://barber.pt-po.com" },
      repo: { label: "Code on GitHub", href: "https://github.com/ahmedelpopown/barber" },
    },
  ] satisfies Project[],
} as const;

/**
 * The Foodify case study: one project told properly, between the work scenes
 * and the contact block. Everything here comes from the project's own docs.
 */
export type ContactRow = {
  key: string;
  value: string;
  href: string;
  cursor: string;
  external?: boolean;
  placeholder?: boolean;
  /** Set on a file: saves it under this name instead of opening it. */
  download?: string;
  /** Defaults to the external-link arrow. */
  arrow?: string;
};

export const contact = {
  eyebrow: { number: "04", label: "Contact" },
  headline: ["Let's build", "something."],
  rows: [
    {
      key: "Email",
      value: "eng.ahmad.abdeldayem@gmail.com",
      href: "mailto:eng.ahmad.abdeldayem@gmail.com",
      cursor: "Mail",
    },
    ...(cv.enabled
      ? [
          {
            key: "CV",
            value: cv.contactValue,
            href: cv.href,
            cursor: "Download",
            download: cv.filename,
            arrow: "↓",
          },
        ]
      : []),
    {
      key: "GitHub",
      value: "github.com/ahmedelpopown",
      href: "https://github.com/ahmedelpopown",
      cursor: "GitHub",
      external: true,
    },
    {
      key: "LinkedIn",
      value: "linkedin.com/in/ahmed--abdeldaym",
      href: "https://www.linkedin.com/in/ahmed--abdeldaym",
      cursor: "LinkedIn",
      external: true,
    },
  ] satisfies ContactRow[],
  note: "",
} as const;

export const footer = {
  marqueeWord: "Ahmed Abdeldaym —",
  copyright: `© ${new Date().getFullYear()} ${site.name}`,
  tagline: "Built with Next.js and TypeScript. No UI libraries.",
  backToTop: "Back to top ↑",
} as const;
