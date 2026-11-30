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

export interface CohortConfig {
  cohortId: string;
  cohortNumber: number;
  badgeText: string;
  year: number;
  title: string;
  tagline: string;
  description: string;
  tracks: Record<"student" | "digital-startup", CohortTrack>;
}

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
  "Outside Cambodia / Other"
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
  "Other"
];

export const STARTUP_INDUSTRIES = [
  "Fintech & Financial Services",
  "E-commerce & Digital Commerce",
  "EdTech & Future of Learning",
  "HealthTech & Digital Health",
  "AgriTech & Food Innovation",
  "Tourism, Hospitality & TravelTech",
  "Logistics & Mobility",
  "Creative & Media Technology",
  "Sustainability, CleanTech & GreenTech",
  "AI & Software Tools (SaaS)",
  "Other"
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
  "Other"
];

export const STARTUP_STAGES = [
  "Just an idea",
  "Researching or validating the problem",
  "Building a prototype or MVP",
  "Launched, with early users or customers",
  "Generating regular revenue"
];

export const TEAM_ROLES = [
  "Business (Strategy, Sales, Operations, Finance)",
  "Creative (Design, Branding, Content, Marketing)",
  "Tech (Software Engineering, Product, Data)",
  "Industry Expert (Deep Sector Domain Knowledge)",
  "Other"
];

export const HEAR_CHANNELS = [
  "University or Lecturer",
  "ATC Social Media (FB, IG, TikTok, LinkedIn)",
  "Smart Axiata Network",
  "CADT / Partner Network",
  "Friend, Colleague or Classmate",
  "Outreach or Information Session",
  "Event / Workshop",
  "Other"
];

export const COHORT_3_CONFIG: CohortConfig = {
  cohortId: "cohort-3",
  cohortNumber: 3,
  badgeText: "#Cohort3",
  year: 2026,
  title: "ACTSmart Incubation Program",
  tagline: "Empowering Next-Generation Innovators & Digital Startups in Cambodia",
  description:
    "ACTSmart is an incubation program by AUPP Technology Center (ATC) co-organized with CADT and Smart Axiata, and proudly supported by the Ministry of Post and Telecommunications (MPTC) through the CBRD Fund.",
  tracks: {
    student: {
      id: "student",
      slug: "student",
      name: "Student Startup Program",
      subtitle: "For University Students with Groundbreaking Ideas",
      tagline: "Turn your university project or innovative concept into a validated startup venture.",
      badge: "Student Track",
      targetAudience: "Undergraduate and graduate university students in Cambodia (Individuals or Teams of 2–4).",
      keyBenefits: [
        "Up to $8,000 seed funding opportunities",
        "Intensive hackathon & hands-on validation bootcamps",
        "1-on-1 mentorship from seasoned industry founders and tech leaders",
        "Free coworking space & incubation facilities at AUPP Tech Center",
        "Access to Smart Axiata & CADT digital innovation networks"
      ],
      eligibility: [
        "Currently enrolled university student in Cambodia (Year 1 to Year 4 or recent graduate).",
        "Applying with an innovative idea solving a clear real-world problem.",
        "Individual applicants or teams of 2 to 4 members (including Team Leader).",
        "Committed to attend orientation, hackathon, and full incubation sessions."
      ],
      dates: [
        { label: "Application Opens", value: "Open Now" },
        { label: "Application Deadline", value: "10 January 2027" },
        { label: "Selection Announcement", value: "To be notified via Email & Telegram" },
        { label: "Incubation Phase", value: "Structured 12-week incubation program" }
      ],
      contacts: [
        {
          name: "Mr. Rabou Lun",
          role: "Startup Programs Coordinator, AUPP Technology Center",
          email: "r.lun@aupptechcenter.com",
          phone: "(+855) 77 325 214",
          telegram: "@Raboulun"
        },
        {
          name: "Ms. CHANN Chantha",
          role: "Entrepreneurship Support Officer, Smart Axiata",
          email: "chann.chantha@smart.com.kh",
          phone: "+855 10 203 493"
        }
      ]
    },
    "digital-startup": {
      id: "digital-startup",
      slug: "digital-startup",
      name: "Digital Startup & MSME Incubation",
      subtitle: "For Early-Stage Digital Startups & Tech MSMEs",
      tagline: "Accelerate your product, scale market traction, and access investment readiness.",
      badge: "Digital Startup Track",
      targetAudience: "Founders with an MVP or active MSMEs integrating digital technology (Teams of 2–4).",
      keyBenefits: [
        "Structured investment readiness & commercial scaling curriculum",
        "Direct connection to CBRD Fund grants and regional venture investors",
        "Tailored mentorship on tech architecture, legal structure, and growth metrics",
        "Proof-of-concept testing with corporate and telecom partners",
        "High-visibility Demo Day pitching to investors and government stakeholders"
      ],
      eligibility: [
        "Early-stage digital startup or tech-enabled MSME.",
        "Has worked on the solution for at least 6 months, OR has a functioning MVP.",
        "Demonstrated proof of sales or validated user testing with early adopters.",
        "At least one founder/team member dedicated full-time to the venture.",
        "Team of 2 to 4 committed members with personal investment in the solution."
      ],
      dates: [
        { label: "Application Status", value: "Cohort 3 Open" },
        { label: "Application Deadline", value: "10 January 2027" },
        { label: "Review & Interviews", value: "Shortlisted candidates will be contacted" },
        { label: "Mentoring & Workshops", value: "Weekly intensive masterclasses" },
        { label: "Demo Day & Pitching", value: "Flagship Investor Showcase" }
      ],
      contacts: [
        {
          name: "Mr. Rabou Lun",
          role: "Startup Programs Coordinator",
          email: "r.lun@aupptechcenter.com",
          phone: "(+855) 77 325 214",
          telegram: "@Raboulun"
        },
        {
          name: "Ms. CHANN Chantha",
          role: "Entrepreneurship Support Officer, Smart Axiata",
          email: "chann.chantha@smart.com.kh",
          phone: "+855 10 203 493"
        }
      ]
    }
  }
};
