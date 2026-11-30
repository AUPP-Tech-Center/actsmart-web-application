import { z } from "zod";

export const FoundingMemberSchema = z.object({
  fullName: z.string().min(2, "Founder full name is required"),
  role: z.string().min(1, "Founder role is required"),
  employmentType: z.enum(["Full-time", "Part-time", "Advisor / Co-founder"]),
  yearsExperience: z.string().min(1, "Experience is required"),
  linkedinUrl: z.string().optional(),
});

export const DigitalStartupFormSchema = z.object({
  // Section 2: Business Basics and Screening
  businessName: z.string().min(2, "Startup or MSME name is required"),
  industry: z.string().min(1, "Please select your industry"),
  industryOther: z.string().optional(),
  category: z
    .string()
    .min(1, "Please select an organization category")
    .refine((val) => !val.includes("Ideation stage"), {
      message: "Ideation stage is not eligible for the Digital Startup track. Please apply to the Student track instead.",
    }),
  startDate: z.string().min(2, "Start date (Month & Year) is required"),
  registrationStatus: z.string().min(1, "Registration status is required"),
  registrationDetail: z.string().optional(),
  onlineLink: z
    .string()
    .min(1, "Please provide a website, app store, or social media link")
    .refine(
      (val) => {
        try { new URL(val.startsWith("http") ? val : `https://${val}`); return true; } catch { return false; }
      },
      { message: "Please provide a valid URL (e.g. https://yoursite.com)" }
    ),

  // Section 3: Contact Information
  mainContactName: z.string().min(2, "Main contact full name is required"),
  mainContactEmail: z.string().email("Valid main contact email is required"),
  mainContactPhone: z.string().min(6, "Main contact phone number is required"),
  mainContactTelegram: z.string().min(2, "Main contact Telegram link or username is required"),
  secondContactName: z.string().optional(),
  secondContactEmail: z.string().optional().refine(
    (val) => !val || val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
    { message: "Invalid email" }
  ),
  secondContactPhone: z.string().optional(),
  secondContactTelegram: z.string().optional(),

  // Section 4: Your Solution
  businessDescription: z
    .string()
    .min(30, "Please describe your business (minimum 30 characters, max 150 words)"),
  problemStatement: z
    .string()
    .min(30, "Please describe the problem you address (max 150 words)"),
  productService: z
    .string()
    .min(30, "Please describe the product or service offered (max 150 words)"),
  digitalRole: z
    .string()
    .min(20, "Explain the role of digital technology in your solution (max 100 words)"),
  productStage: z.string().min(1, "Please select your product stage"),
  demoUrl: z
    .string()
    .min(1, "Please provide a demo link (video, screenshots, or live product)")
    .refine(
      (val) => {
        try { new URL(val.startsWith("http") ? val : `https://${val}`); return true; } catch { return false; }
      },
      { message: "Please provide a valid URL (e.g. https://youtube.com/...)" }
    ),
  targetCustomers: z.string().min(15, "Describe your target customers (max 100 words)"),
  marketSize: z.string().optional(),
  competitorsDiff: z
    .string()
    .min(20, "Describe your competitors and how you differentiate (max 100 words)"),
  revenueModel: z.string().min(20, "Describe your revenue model (max 100 words)"),
  pricingDetails: z.string().optional(),

  // Section 5: Traction and Validation
  tractionDescription: z
    .string()
    .min(30, "Describe your traction, sales, or pilot milestones (max 150 words)"),
  payingCustomersCount: z.string().min(1, "Please enter paying customer count (or 0)"),
  activeUsersCount: z.string().min(1, "Please enter active users count (or 0)"),
  testedUsersCount: z.string().min(1, "Please enter users interviewed/tested count"),
  partnershipsCount: z.string().min(1, "Please enter number of partnerships/pilots"),
  revenueLast12Months: z.string().optional(),

  // Section 6: Team
  teamSize: z.coerce.number().min(2, "Minimum team size is 2").max(4, "Maximum team size is 4"),
  fullTimeCount: z.string().min(1, "Please specify number of full-time team members"),
  partTimeCount: z.string().min(1, "Please specify number of part-time team members"),
  founders: z.array(FoundingMemberSchema).min(1, "At least one founder must be listed"),
  missingSkills: z.string().min(10, "Describe missing team skills or roles (max 75 words)"),
  hoursPerWeek: z.string().min(1, "Hours per week dedicated to the program"),

  // Section 7: Investment, Funding and Growth
  personalInvestment: z.string().min(1, "Please indicate personal financial investment"),
  personalInvestmentAmount: z.string().optional(),
  otherFunding: z.string().min(1, "Please select other funding received"),
  otherFundingDetail: z.string().optional(),
  seekingFunding: z.string().optional(),
  scalePlan: z.string().min(25, "Describe your 1-3 year scaling plan (max 150 words)"),
  biggestChallenges: z.string().min(20, "List your 3 biggest challenges right now (max 100 words)"),

  // Section 8: Why ACTSmart
  whyJoin: z.string().min(30, "Provide at least 3 reasons why you want to join (max 150 words)"),
  whySelectUs: z.string().min(30, "Provide at least 3 reasons why we should select you (max 150 words)"),
  successDefinition: z.string().min(15, "What does success look like for you? (max 75 words)"),
  pitchDeckUrl: z
    .string()
    .min(1, "Please provide a link to your pitch deck or business plan")
    .refine(
      (val) => {
        try { new URL(val.startsWith("http") ? val : `https://${val}`); return true; } catch { return false; }
      },
      { message: "Please provide a valid URL (e.g. https://drive.google.com/...)" }
    ),
  hasPastPrograms: z.string().min(1, "Specify past program participation"),
  pastProgramsDetail: z.string().optional(),
  hasCurrentPrograms: z.string().min(1, "Specify current program participation"),
  currentProgramsDetail: z.string().optional(),
  hearAbout: z.string().optional(),

  // Section 10: Availability Commitment
  availOrientation: z.boolean().refine((val) => val === true, {
    message: "Confirm availability for orientation",
  }),
  availWorkshops: z.boolean().refine((val) => val === true, {
    message: "Confirm commitment to mentoring & workshops",
  }),
  availDemoDay: z.boolean().refine((val) => val === true, {
    message: "Confirm availability for demo day",
  }),

  // Section 11: Consent and Agreement
  consentFullTimeMember: z.boolean().refine((val) => val === true, {
    message: "Must confirm full-time member commitment",
  }),
  consentSixMonthsWork: z.boolean().refine((val) => val === true, {
    message: "Must confirm 6 months work or MVP",
  }),
  consentProofUponRequest: z.boolean().refine((val) => val === true, {
    message: "Must confirm readiness to provide proof",
  }),
  consentTrueInfo: z.boolean().refine((val) => val === true, {
    message: "Must confirm all information is true",
  }),
  consentDisqualification: z.boolean().refine((val) => val === true, {
    message: "Must acknowledge disqualification terms",
  }),
  consentPartnersData: z.boolean().refine((val) => val === true, {
    message: "Must consent to program team and partner data usage",
  }),
  consentShareNonConfidential: z.boolean().refine((val) => val === true, {
    message: "Must permit sharing non-confidential info with mentors",
  }),

  signatureName: z.string().min(2, "Full typed signature is required"),

  // Honeypot anti-spam
  website_hp: z.string().max(0, "Invalid submission").optional(),
});

export type DigitalStartupFormData = z.infer<typeof DigitalStartupFormSchema>;
