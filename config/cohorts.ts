export interface CohortTrack {
  id: "student" | "digital-startup";
  slug: string;
  name: string;
  subtitle: string;
  tagline: string;
  badge: string;
  targetAudience: string;
  keyBenefits: string[];
  eligibility: string[];
  dates: {
    label: string;
    value: string;
  }[];
  contacts: {
    name: string;
    role: string;
    email: string;
    phone: string;
    telegram?: string;
  }[];
}

export interface LandingTrackOption {
  number: 1 | 2 | 3;
  key: "student" | "digital-startup" | "non-digital-msme";
  badge: string;
  title: string;
  subtitle: string;
  question: string;
  note?: string;
  targetApplicant: string;
  ventureMaturity: string;
  teamStructure: string;
  formLabel: string;
  href: string;
}

export interface CohortConfig {
  cohortId: string;
  cohortNumber: number;
  badgeText: string;
  year: number;
  title: string;
  tagline: string;
  description: string;
  studentMaxTeamSize: number;
  digitalMaxTeamSize: number;
  tracks: Record<"student" | "digital-startup", CohortTrack>;
}

export const LANDING_TRACKS: LandingTrackOption[] = [
  {
    number: 1,
    key: "student",
    badge: "Track 1",
    title: "Student Track",
    subtitle: "Turn Your Idea into a Startup",
    question:
      "Are you a university student with a business idea but haven't started a business yet? Do you want to learn how to develop your idea into a startup?",
    note: "Please note that this track is only eligible for university students.",
    targetApplicant: "University students (3rd year or above)",
    ventureMaturity: "Business idea, validation, or early prototype",
    teamStructure: "Individual or team of 2–4 members",
    formLabel: "Start Student Form",
    href: "/form/cohort-3/student",
  },
  {
    number: 2,
    key: "digital-startup",
    badge: "Track 2",
    title: "Digital Startup Track",
    subtitle: "Take Your MVP to the Market",
    question:
      "Have you already developed a digital product or solution (MVP)? Are you ready to further develop and improve it, prepare it for real-world testing, get feedback from users, and eventually bring it to market?",
    targetApplicant: "Founders with a digital product / MVP",
    ventureMaturity: "6+ months of work or working digital MVP",
    teamStructure: "Team of 2–4 (at least 1 full-time)",
    formLabel: "Start MVP / MSME Form",
    href: "/form/cohort-3/digital-startup?track=digital-startup",
  },
  {
    number: 3,
    key: "non-digital-msme",
    badge: "Track 3",
    title: "Non-Digital-MSME Track",
    subtitle: "Make Your Business Go Digital",
    question:
      "Are you already running a business and making sales? Do you want to use digital tools or technology to improve your business operations, reach more customers, or grow your business?",
    targetApplicant: "Existing MSMEs adopting digital tools",
    ventureMaturity: "Active business already generating sales",
    teamStructure: "Team of 2–4 (at least 1 full-time)",
    formLabel: "Start MVP / MSME Form",
    href: "/form/cohort-3/digital-startup?track=non-digital-msme",
  },
];

export const CAMBODIA_PROVINCES = [
  "Phnom Penh",
  "Banteay Meanchey",
  "Battambang",
  "Kampong Cham",
  "Kampong Chhnang",
  "Kampong Speu",
  "Kampong Thom",
  "Kampot",
  "Kandal",
  "Kep",
  "Koh Kong",
  "Kratie",
  "Mondulkiri",
  "Oddar Meanchey",
  "Pailin",
  "Preah Sihanouk",
  "Preah Vihear",
  "Prey Veng",
  "Pursat",
  "Ratanakiri",
  "Siem Reap",
  "Stung Treng",
  "Svay Rieng",
  "Takeo",
  "Tboung Khmum",
  "Outside Cambodia / Other",
];

export const CAMBODIAN_UNIVERSITIES = [
  "American University of Phnom Penh (AUPP)",
  "Cambodia Academy of Digital Technology (CADT)",
  "Institute of Technology of Cambodia (ITC)",
  "Royal University of Phnom Penh (RUPP)",
  "National University of Management (NUM)",
  "Royal University of Law and Economics (RULE)",
  "Paragon International University",
  "CamEd Business School",
  "Paññāsāstra University of Cambodia (PUC)",
  "Norton University",
  "Build Bright University (BBU)",
  "Western University",
  "University of Puthisastra (UP)",
  "Vanda Institute",
  "University of South-East Asia (USEA)",
  "University of Battambang (UBB)",
  "Svay Rieng University",
  "Other",
];

export const STUDENT_YEAR_OF_STUDY = [
  "Year 1",
  "Year 2",
  "Year 3",
  "Year 4",
  "Other",
];

export const EXPECTED_GRADUATION_YEARS = [
  "2025",
  "2026",
  "2027",
  "2028",
  "2029",
  "2030+",
];

export const STARTUP_INDUSTRIES = [
  "Fintech",
  "E-commerce",
  "EdTech",
  "HealthTech",
  "AgriTech",
  "Tourism and hospitality",
  "Logistics and mobility",
  "Creative and media",
  "Sustainability and CleanTech",
  "AI and software tools",
  "Other",
];

export const DIGITAL_STARTUP_INDUSTRIES = [
  "Agriculture and agribusiness",
  "Food and beverage",
  "Retail and trade",
  "Handicrafts and artisan products",
  "Garment and textile",
  "Beauty and personal care",
  "Tourism and hospitality",
  "Construction and home improvement",
  "Transportation and logistics",
  "Education, training and consultation",
  "Technology and digital services",
  "Green and sustainable enterprises",
  "Health and safety",
  "Real estate",
  "Other",
];

export const STARTUP_STAGES = [
  "Just an idea",
  "Researching or validating the problem",
  "Building a prototype or MVP",
  "Already launched, with early users or customers",
];

export const TEAM_ROLES = [
  "Business (strategy, sales, operations, finance)",
  "Creative (design, branding, content, marketing)",
  "Tech (software, product, data)",
  "Industry expert (deep knowledge of a specific sector)",
  "Other",
];

export const HEAR_CHANNELS = [
  "Facebook",
  "Instagram",
  "TikTok",
  "LinkedIn",
  "Telegram",
  "ACTSmart / Smart Axiata website",
  "University or educational institution",
  "Friends, family or colleagues",
  "Previous ACTSmart participants or alumni",
  "Partner organizations or business networks",
  "Events, workshops or networking sessions",
  "Direct outreach from the ACTSmart team",
  "Other",
];

export const DISABILITY_TYPES = [
  "Visual",
  "Hearing",
  "Physical or mobility",
  "Speech",
  "Intellectual or learning",
  "Psychosocial or mental health",
  "Other",
  "Prefer not to say",
];

// Digital Startup & MSME Track Constants (PDF pp. 15–29)
export const STARTUP_DEVELOPMENT_STAGES = [
  "Ideation",
  "Prototype",
  "MVP",
  "Operation",
  "Scaling",
] as const;

export type StartupDevelopmentStage = (typeof STARTUP_DEVELOPMENT_STAGES)[number];

export interface StageColumnData {
  stage: StartupDevelopmentStage;
  displayLabel: string;
  teams: string;
  products: string;
  markets: string;
  investments: string;
  revenueStreams: string;
  revenue: string;
}

export const STARTUP_STAGE_MATRIX: StageColumnData[] = [
  {
    stage: "Ideation",
    displayLabel: "Ideation",
    teams: "Co-Founders",
    products: "Concept, Slide Decks, Sketches",
    markets: "Hypothetical",
    investments: "Bootstrapping",
    revenueStreams: "No",
    revenue: "No",
  },
  {
    stage: "Prototype",
    displayLabel: "Prototype",
    teams: "Co-Founders + Technical Partners",
    products: "Proof of Concept (Internally-Testing Features)",
    markets: "Validation (Target Customer Testing)",
    investments: "Pre-Seed Funding",
    revenueStreams: "No",
    revenue: "No",
  },
  {
    stage: "MVP",
    displayLabel: "Minimum Viable Product (MVP)",
    teams: "Co-Founders + More Technical Personnel",
    products: "MVP",
    markets: "Target Customer Testing",
    investments: "Seed Funding",
    revenueStreams: "Inconsistent",
    revenue: "No",
  },
  {
    stage: "Operation",
    displayLabel: "Operation",
    teams: "Organizational Forms",
    products: "Full Product",
    markets: "Go-to-Market (Users-Specific Segments)",
    investments: "Series A/B",
    revenueStreams: "Consistent",
    revenue: "Yes (Negative / Breakeven)",
  },
  {
    stage: "Scaling",
    displayLabel: "Scaling",
    teams: "Organizational Expansion + More Staff",
    products: "Operational Feature Enhancement + More Features",
    markets: "Market Expansion (General Customers)",
    investments: "Series A/B/C",
    revenueStreams: "Consistent Both Size & Streams",
    revenue: "Yes",
  },
];

export const BUSINESS_DURATION_OPTIONS = [
  "Less than 6 months",
  "Between 6 - 12 months",
  "Between 12 months - 24 months",
  "Between 2-3 years",
  "Between 3-5 years",
  "More than 5 years",
];

export const LEGAL_REGISTRATION_OPTIONS = [
  "Registered (please enter registration type and year)",
  "Registration in progress (paid fee and expect to get it soon)",
  "Not registered yet",
];

export const FOUNDER_STRUCTURE_OPTIONS = [
  "Sole founder",
  "Two co-founders",
  "Three co-founders",
  "Four co-founders",
];

export const OPERATING_LOCATION_OPTIONS = [
  "Phnom Penh",
  "Other provinces in Cambodia",
  "Multiple locations in Cambodia",
  "International market",
  "Local and international market",
  "Not yet operating",
  "Other",
];

export const TARGET_MARKET_OPTIONS = [
  "Cambodia",
  "Southeast Asia",
  "International market",
  "Other",
];

export const MEMBER_GENDER_OPTIONS = [
  "Male",
  "Female",
  "Non-binary",
  "Prefer not to share",
];

export const MEMBER_ROLE_STATUS_OPTIONS = [
  "Co-founder/Founder",
  "Team Member Only",
];

export const MEMBER_AVAILABILITY_OPTIONS = [
  "Part-Time",
  "Seasonally (no regular hour, base on project/need only)",
  "Full-Time",
];

export const MEMBER_WEEKLY_HOURS_OPTIONS = [
  "Less than 10 hours",
  "10–20 hours",
  "21–30 hours",
  "31–40 hours",
  "More than 40 hours",
];

export const MEMBER_PAID_OPTIONS = [
  "No",
  "Yes, the person gets paid monthly from the business.",
];

export const MEMBER_INVESTMENT_FORM_OPTIONS = [
  "Personal financial investment",
  "Time and skills",
  "Equipment, assets or other resources",
  "A combination of the above",
  "None so far",
];

export const SOLUTION_TECHNOLOGIES = [
  "Mobile application",
  "Web application / Platform",
  "Artificial Intelligence (AI)",
  "E-commerce",
  "Internet of Things (IoT)",
  "Data Analytics",
  "Software / SaaS",
  "Automation",
  "Other",
];

export const FIRST_SALE_OPTIONS = [
  "Not yet. I haven't launched or tested my product/service with customers.",
  "Not yet, but I have piloted or tested my product/service with potential customers.",
  "Yes, I have made my first sale.",
  "Yes, I have made multiple sales and started generating revenue.",
];

export const REVENUE_TIERS = [
  "None yet",
  "Under $1,000",
  "$1,000 – $5,000",
  "$5,000 – $20,000",
  "Above $20,000",
];

export const OTHER_FUNDING_OPTIONS = [
  "None",
  "Grant",
  "Loan",
  "Angel or investor",
  "Other",
];

export const DIGITAL_TRACK_CHOICES = [
  {
    value: "Digital Startup Track",
    label: "Track 2: Digital Startup Track — Take Your MVP to the Market",
    sublabel: "For ventures that have developed a digital product or solution (MVP) ready for testing and market launch.",
  },
  {
    value: "Non-Digital-MSME Track",
    label: "Track 3: Non-Digital-MSME Track — Make Your Business Go Digital",
    sublabel: "For existing businesses making sales that want to adopt digital tools to improve operations and grow.",
  },
];

export const COHORT_3_CONFIG: CohortConfig = {
  cohortId: "cohort-3",
  cohortNumber: 3,
  badgeText: "#Cohort3",
  year: 2026,
  title: "ACTSmart Incubation Program",
  tagline: "Empowering Next-Generation Innovators & Digital Startups in Cambodia",
  description:
    "The ACTSmart Incubation Program is a specialized initiative, endorsed by the Ministry of Post and Telecommunications (MPTC) with support from the CBRD Fund, designed to empower early-stage SMEs and startups with the resources, mentorship, and funding opportunities needed to scale.",
  studentMaxTeamSize: 4,
  digitalMaxTeamSize: 4,
  tracks: {
    student: {
      id: "student",
      slug: "student",
      name: "Student Startup Program",
      subtitle: "Track 1 — Turn Your Idea into a Startup",
      tagline:
        "Are you a university student with a business idea who wants to learn how to develop your idea into a startup?",
      badge: "Student Track",
      targetAudience:
        "University students in Cambodia at least in 3rd year or above (Individuals or Teams of 2–4).",
      keyBenefits: [
        "Up to $8,000 seed funding opportunities",
        "Intensive hackathon & hands-on validation bootcamps",
        "1-on-1 mentorship from seasoned industry founders and tech leaders",
        "Coworking space & incubation facilities at AUPP Technology Center",
        "Access to Smart Axiata & CADT digital innovation networks",
      ],
      eligibility: [
        "Participants must be university students at least in 3rd year or above.",
        "In-person attendance is required for the full duration of the event.",
        "Teams must have 2–4 members, with a mix of creative, technical, and business skills (individuals may also apply with an idea).",
        "Digital or tech focus: the idea is built around a digital product or tech-enabled venture.",
      ],
      dates: [
        { label: "Application Opens", value: "Open Now" },
        { label: "Application Deadline", value: "10 January 2027" },
        { label: "Selection Announcement", value: "To be notified via Email & Telegram" },
        { label: "Orientation Session", value: "To be announced (AUPP Technology Center)" },
        { label: "Hackathon Event", value: "To be announced (In-person)" },
        { label: "Incubation Phase", value: "Structured 12-week incubation program" },
      ],
      contacts: [
        {
          name: "Mr. Rabou Lun",
          role: "Startup Programs Coordinator, AUPP Technology Center",
          email: "r.lun@aupptechcenter.com",
          phone: "(+855) 77 325 214",
          telegram: "@Raboulun",
        },
        {
          name: "Ms. CHANN Chantha",
          role: "Entrepreneurship Support Officer, Smart Axiata",
          email: "chann.chantha@smart.com.kh",
          phone: "+855 10 203 493",
        },
      ],
    },
    "digital-startup": {
      id: "digital-startup",
      slug: "digital-startup",
      name: "Digital Startup & MSME Program",
      subtitle: "Track 2 (Digital Startup) & Track 3 (Non-Digital-MSME)",
      tagline:
        "Take your MVP to the market or integrate digital technology to grow your existing MSME.",
      badge: "MVP / MSME Track",
      targetAudience:
        "Early-stage digital startups with an MVP and active MSMEs adopting digital tools (Teams of 2–4).",
      keyBenefits: [
        "Structured investment readiness & commercial scaling curriculum",
        "Direct connection to CBRD Fund support and regional venture investors",
        "Tailored mentorship on tech architecture, business models, and growth metrics",
        "Proof-of-concept testing with corporate and telecom partners",
        "Demo Day pitching to investors and government stakeholders",
      ],
      eligibility: [
        "Operates within the early-stage digital startup or MSME category.",
        "Has worked on the solution for at least six months, or has an MVP.",
        "Can show proof of sales, or a plan and potential to test the MVP with early adopters.",
        "Has at least one team member working full-time on the business.",
        "Demonstrates personal investment in developing the solution.",
        "Has a team of 2 to 4 members (founding team members are encouraged to join).",
      ],
      dates: [
        { label: "Application Opens", value: "Open Now (Cohort 3)" },
        { label: "Application Deadline", value: "10 January 2027" },
        { label: "Selection Announcement", value: "Shortlisted teams notified via Email & Telegram" },
        { label: "Orientation Session", value: "To be announced (AUPP Technology Center)" },
        { label: "Mentoring & Workshops", value: "Weekly structured mentoring & workshops" },
        { label: "Demo Day / Pitching Event", value: "Flagship Investor Showcase" },
      ],
      contacts: [
        {
          name: "Mr. Rabou Lun",
          role: "Startup Programs Coordinator, AUPP Technology Center",
          email: "r.lun@aupptechcenter.com",
          phone: "(+855) 77 325 214",
          telegram: "@Raboulun",
        },
        {
          name: "Ms. CHANN Chantha",
          role: "Entrepreneurship Support Officer, Smart Axiata",
          email: "chann.chantha@smart.com.kh",
          phone: "+855 10 203 493",
        },
      ],
    },
  },
};
