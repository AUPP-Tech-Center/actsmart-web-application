import { z } from "zod";

function wordCount(text: string | undefined): number {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

const optionalUrl = z
  .string()
  .trim()
  .refine((val) => !val || /^https?:\/\/.+/i.test(val), {
    message: "Please enter a valid URL starting with http:// or https://",
  })
  .optional();

export const DigitalTeamMemberSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required"),
  gender: z.string().trim().min(1, "Gender is required"),
  designation: z.string().trim().min(1, "Designation is required"),
  roleStatus: z.string().trim().min(1, "Role status is required"),
  workingAvailability: z.string().trim().min(1, "Working availability is required"),
  weeklyHours: z.string().trim().min(1, "Weekly hours commitment is required"),
  isGettingPaid: z.string().trim().min(1, "Please specify whether this member is getting paid"),
  email: z.string().trim().email("Valid email address is required"),
  phone: z.string().trim().min(6, "Phone number is required"),
  telegram: z.string().trim().min(2, "Personal Telegram link or ID is required"),
  investmentForm: z.string().trim().min(1, "Please select the form of investment committed"),
  ownershipPercentage: z.string().trim().min(1, "Enter ownership %, 0%, or N/A"),
  cvFileName: z.string().trim().optional(),
  cvLink: optionalUrl,
});

export const ProfessionalReferenceSchema = z.object({
  fullName: z.string().trim().min(2, "Reference full name is required"),
  designation: z.string().trim().min(2, "Designation / position is required"),
  organization: z.string().trim().min(2, "Organization is required"),
  email: z.string().trim().email("Valid reference email is required"),
  phone: z.string().trim().min(6, "Reference phone number is required"),
});

export const DigitalStartupFormSchema = z
  .object({
    // Track selection (Track 2 vs Track 3)
    selectedTrack: z
      .enum(["Digital Startup Track", "Non-Digital-MSME Track"])
      .default("Digital Startup Track"),

    // Section 1 opening question
    hearAbout: z.array(z.string()).optional(),
    hearAboutOther: z.string().trim().optional(),

    // Section 2: Business Basics and Screening
    businessName: z.string().trim().min(2, "Digital startup or MSME name is required"),
    industry: z.string().trim().min(1, "Please select your industry"),
    industryOther: z.string().trim().optional(),
    startupStage: z
      .string()
      .trim()
      .min(1, "Please select your startup development stage")
      .refine((val) => val !== "Ideation", {
        message:
          "Ideation-stage ventures are not eligible for the Digital Startup / MSME track. Please apply to the Student Track instead.",
      }),
    businessDuration: z.string().trim().min(1, "Please select when you started working on this business"),
    registrationStatus: z.string().trim().min(1, "Please select legal registration status"),
    registrationDetail: z.string().trim().optional(),
    registrationProofFileName: z.string().trim().optional(),
    registrationProofLink: optionalUrl,
    founderStructure: z.string().trim().min(1, "Please select the founder structure"),

    // Primary person responsible for leading the business (1 main contact)
    leadContactName: z.string().trim().min(2, "Primary leader full name is required"),
    leadContactDesignation: z.string().trim().min(2, "Primary leader designation is required"),
    leadContactEmail: z.string().trim().email("Valid primary leader email is required"),
    leadContactPhone: z.string().trim().min(6, "Primary leader phone number is required"),
    leadContactTelegram: z.string().trim().min(2, "Primary leader Telegram link or ID is required"),

    operatingLocation: z.string().trim().min(1, "Please select where your business operates"),
    operatingLocationOther: z.string().trim().optional(),
    targetMarket: z.string().trim().min(1, "Please select your primary target market"),
    targetMarketOther: z.string().trim().optional(),

    // Section 3: Team & Contact Information
    teamSize: z.coerce
      .number()
      .min(2, "Minimum team size is 2 members")
      .max(4, "Maximum team size is 4 members"),
    teamCommitmentConfirmed: z.boolean().refine((val) => val === true, {
      message: "Please confirm you understand the 2–4 team member participation requirement",
    }),
    teamMembers: z
      .array(DigitalTeamMemberSchema)
      .min(2, "Details for at least 2 team members are required")
      .max(4, "Maximum 4 team members allowed"),
    missingSkills: z
      .string()
      .trim()
      .min(10, "Please describe what skills or roles your team is missing (max 75 words)")
      .refine((v) => wordCount(v) <= 75, "Must be 75 words or fewer"),

    // Section 4: Your Solution
    businessDescription: z
      .string()
      .trim()
      .min(25, "Please describe your business in one paragraph (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    problemStatement: z
      .string()
      .trim()
      .min(25, "Please describe the problems or pain points addressed (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    productService: z
      .string()
      .trim()
      .min(25, "Please describe the product or service you offer (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    targetCustomers: z
      .string()
      .trim()
      .min(15, "Please describe your target customers (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    digitalRole: z
      .string()
      .trim()
      .min(20, "Please explain how digital technology plays a role in your product or service (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    technologiesUsed: z
      .array(z.string())
      .min(1, "Please select at least one technology your solution uses or plans to use"),
    technologiesOther: z.string().trim().optional(),
    marketSize: z
      .string()
      .trim()
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer")
      .optional(),
    competitorsDiff: z
      .string()
      .trim()
      .min(20, "Please describe your main competitors and differentiation (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    revenueModel: z
      .string()
      .trim()
      .min(15, "Please describe how you make money / your revenue model (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    pricingDetails: z.string().trim().optional(),

    // Section 5: Business Traction and Validation
    customerNeedEvidence: z
      .string()
      .trim()
      .min(20, "Please describe the evidence that customers need or will pay for your solution (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    firstSaleStatus: z.string().trim().min(1, "Please indicate whether you have made your first sale"),
    tractionDescription: z
      .string()
      .trim()
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer")
      .optional(),
    payingCustomersCount: z.string().trim().min(1, "Enter number of paying customers (or 0)"),
    activeUsersCount: z.string().trim().min(1, "Enter number of active users (or 0)"),
    testedUsersCount: z.string().trim().min(1, "Enter number of users interviewed or tested with (or 0)"),
    partnershipsCount: z.string().trim().min(1, "Enter number of partnerships or pilots (or 0)"),
    revenueLast12Months: z.string().trim().optional(),

    // Section 6: Investment, Funding and Growth
    personalInvestment: z.enum(["Yes", "No"], {
      errorMap: () => ({ message: "Please indicate whether you have made a personal financial investment" }),
    }),
    personalInvestmentAmount: z.string().trim().optional(),
    investmentBreakdown: z.string().trim().optional(),
    otherFunding: z
      .array(z.string())
      .min(1, "Please select at least one option (select None if no other funding received)"),
    otherFundingDetail: z.string().trim().optional(),
    seekingFunding: z
      .string()
      .trim()
      .refine((v) => wordCount(v) <= 75, "Must be 75 words or fewer")
      .optional(),
    scalePlan: z
      .string()
      .trim()
      .min(20, "Please describe your 1–3 year scaling plan (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    biggestChallenges: z
      .string()
      .trim()
      .min(20, "Please describe your three biggest challenges right now (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),

    // Section 7: Why ACTSmart
    whyJoin: z
      .string()
      .trim()
      .min(20, "Please provide your top three reasons for joining (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    whySelectUs: z
      .string()
      .trim()
      .min(15, "Please explain the one main reason ACTSmart should select your business (max 50 words)")
      .refine((v) => wordCount(v) <= 50, "Must be 50 words or fewer"),
    successDefinition: z
      .string()
      .trim()
      .min(10, "Please describe what success looks like at the end of the program (max 50 words)")
      .refine((v) => wordCount(v) <= 50, "Must be 50 words or fewer"),

    // Section 8: Important Documents, References, Attachments
    websiteUrl: optionalUrl,
    appUrl: optionalUrl,
    facebookUrl: optionalUrl,
    instagramUrl: optionalUrl,
    tiktokUrl: optionalUrl,
    otherLinksUrl: optionalUrl,
    pitchDeckFileName: z.string().trim().optional(),
    pitchDeckUrl: optionalUrl,
    businessModelCanvasFileName: z.string().trim().optional(),
    businessModelCanvasUrl: optionalUrl,
    demoUrl: z
      .string()
      .trim()
      .url("Please provide a valid URL for your product demo, video, or screenshots"),
    hasPastPrograms: z.enum(["Yes", "No"], {
      errorMap: () => ({ message: "Please select Yes or No" }),
    }),
    pastProgramsDetail: z.string().trim().optional(),
    hasCurrentPrograms: z.enum(["Yes", "No"], {
      errorMap: () => ({ message: "Please select Yes or No" }),
    }),
    currentProgramsDetail: z.string().trim().optional(),
    references: z
      .array(ProfessionalReferenceSchema)
      .length(3, "Contact details for three professional references are required"),

    // Section 9: Availability Commitment, Consent and Agreement
    availOrientation: z.boolean().refine((val) => val === true, {
      message: "Confirm availability for the orientation session",
    }),
    availWorkshops: z.boolean().refine((val) => val === true, {
      message: "Confirm availability for mentoring and workshop sessions",
    }),
    availDemoDay: z.boolean().refine((val) => val === true, {
      message: "Confirm availability for demo day or pitching event",
    }),

    consentFullTimeMember: z.boolean().refine((val) => val === true, {
      message: "J1 confirmation is required",
    }),
    consentProofUponRequest: z.boolean().refine((val) => val === true, {
      message: "J2 confirmation is required",
    }),
    consentTrueInfo: z.boolean().refine((val) => val === true, {
      message: "J3 confirmation is required",
    }),
    consentDisqualification: z.boolean().refine((val) => val === true, {
      message: "J4 confirmation is required",
    }),
    consentPartnersData: z.boolean().refine((val) => val === true, {
      message: "J5 confirmation is required",
    }),
    consentShareNonConfidential: z.boolean().refine((val) => val === true, {
      message: "J6 confirmation is required",
    }),

    signatureName: z.string().trim().min(2, "Full typed signature is required"),

    // Anti-spam honeypot
    website_hp: z.string().max(0, "Invalid submission").optional(),
  })
  .superRefine((data, ctx) => {
    if (data.industry === "Other" && !data.industryOther) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["industryOther"],
        message: "Please specify your industry",
      });
    }
    if (data.registrationStatus.startsWith("Registered") && !data.registrationDetail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["registrationDetail"],
        message: "Please enter your legal registration type and year",
      });
    }
    if (data.operatingLocation === "Other" && !data.operatingLocationOther) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["operatingLocationOther"],
        message: "Please specify your operating location",
      });
    }
    if (data.targetMarket === "Other" && !data.targetMarketOther) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["targetMarketOther"],
        message: "Please specify your primary target market",
      });
    }
    if (data.teamMembers.length !== data.teamSize) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["teamMembers"],
        message: `Please provide complete details for all ${data.teamSize} team members`,
      });
    }
    if (data.technologiesUsed.includes("Other") && !data.technologiesOther) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["technologiesOther"],
        message: "Please specify the other technology used",
      });
    }
    if (
      data.firstSaleStatus.startsWith("Yes") &&
      (!data.tractionDescription || data.tractionDescription.length < 15)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["tractionDescription"],
        message: "Please describe your sales, users, partnerships, or pilots so far (max 100 words)",
      });
    }
    if (data.otherFunding.includes("Other") && !data.otherFundingDetail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["otherFundingDetail"],
        message: "Please specify the other funding source",
      });
    }
    if (!data.pitchDeckFileName && !data.pitchDeckUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["pitchDeckUrl"],
        message: "Please upload your latest business pitch deck (or provide a shareable link)",
      });
    }
    if (!data.businessModelCanvasFileName && !data.businessModelCanvasUrl) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["businessModelCanvasUrl"],
        message: "Please upload your Business Model Canvas or Lean Canvas (or provide a shareable link)",
      });
    }
    if (data.hasPastPrograms === "Yes" && !data.pastProgramsDetail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["pastProgramsDetail"],
        message: "Please list past program(s) and describe your achievements or key outcomes",
      });
    }
    if (data.hasCurrentPrograms === "Yes" && !data.currentProgramsDetail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["currentProgramsDetail"],
        message: "Please list the current business-related program(s)",
      });
    }
  });

export type DigitalStartupFormData = z.infer<typeof DigitalStartupFormSchema>;
