import { z } from "zod";
import {
  HEAR_CHANNELS,
  SOLUTION_TECHNOLOGIES,
  OTHER_FUNDING_OPTIONS,
} from "@/config/cohorts";
import {
  allowedStringArray,
  optionalHttpUrl,
  requiredHttpUrl,
  wordCount,
} from "./common";

const SHORT_MAX = 250;
const MEDIUM_MAX = 500;
const W50_CHAR_MAX = 1500;
const W75_CHAR_MAX = 2000;
const W100_CHAR_MAX = 2500;
const LONG_CHAR_MAX = 4000;

export const DigitalTeamMemberSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name is required").max(150),
    gender: z.string().trim().min(1, "Gender is required").max(60),
    designation: z.string().trim().min(1, "Designation is required").max(150),
    roleStatus: z.string().trim().min(1, "Role status is required").max(100),
    workingAvailability: z.string().trim().min(1, "Working availability is required").max(120),
    weeklyHours: z.string().trim().min(1, "Weekly hours commitment is required").max(80),
    isGettingPaid: z
      .string()
      .trim()
      .min(1, "Please specify whether this member is getting paid")
      .max(120),
    email: z.string().trim().email("Valid email address is required").max(254),
    phone: z.string().trim().min(6, "Phone number is required").max(60),
    telegram: z.string().trim().min(2, "Personal Telegram link or ID is required").max(200),
    investmentForm: z
      .string()
      .trim()
      .min(1, "Please select the form of investment committed")
      .max(150),
    ownershipPercentage: z.string().trim().min(1, "Enter ownership %, 0%, or N/A").max(40),
    cvFileName: z.string().trim().max(150).optional(),
    cvLink: optionalHttpUrl,
  })
  .superRefine((m, ctx) => {
    if (!m.cvFileName && !m.cvLink) {
      ctx.addIssue({
        code: "custom",
        path: ["cvLink"],
        message: "Please upload a CV or provide a shareable link",
      });
    }
  });

export const ProfessionalReferenceSchema = z.object({
  fullName: z.string().trim().min(2, "Reference full name is required").max(150),
  designation: z.string().trim().min(2, "Designation / position is required").max(150),
  organization: z.string().trim().min(2, "Organization is required").max(200),
  email: z.string().trim().email("Valid reference email is required").max(254),
  phone: z.string().trim().min(6, "Reference phone number is required").max(60),
});

export const DigitalStartupFormSchema = z
  .object({
    // Track selection (Track 2 vs Track 3)
    selectedTrack: z
      .enum(["Digital Startup Track", "Non-Digital-MSME Track"])
      .default("Digital Startup Track"),

    // Section 1 opening question
    hearAbout: allowedStringArray(HEAR_CHANNELS).optional(),
    hearAboutOther: z.string().trim().max(SHORT_MAX).optional(),

    // Section 2: Business Basics and Screening
    businessName: z.string().trim().min(2, "Digital startup or MSME name is required").max(200),
    industry: z.string().trim().min(1, "Please select your industry").max(150),
    industryOther: z.string().trim().max(150).optional(),
    startupStage: z
      .string()
      .trim()
      .min(1, "Please select your startup development stage")
      .max(60)
      .refine((val) => val !== "Ideation", {
        message:
          "Ideation-stage ventures are not eligible for the Digital Startup / MSME track. Please apply to the Student Track instead.",
      }),
    businessDuration: z
      .string()
      .trim()
      .min(1, "Please select when you started working on this business")
      .max(100),
    registrationStatus: z
      .string()
      .trim()
      .min(1, "Please select legal registration status")
      .max(150),
    registrationDetail: z.string().trim().max(SHORT_MAX).optional(),
    registrationProofFileName: z.string().trim().max(150).optional(),
    registrationProofLink: optionalHttpUrl,
    founderStructure: z.string().trim().min(1, "Please select the founder structure").max(100),

    // Primary person responsible for leading the business (1 main contact)
    leadContactName: z.string().trim().min(2, "Primary leader full name is required").max(150),
    leadContactDesignation: z.string().trim().min(2, "Primary leader designation is required").max(150),
    leadContactEmail: z.string().trim().email("Valid primary leader email is required").max(254),
    leadContactPhone: z.string().trim().min(6, "Primary leader phone number is required").max(60),
    leadContactTelegram: z
      .string()
      .trim()
      .min(2, "Primary leader Telegram link or ID is required")
      .max(200),

    operatingLocation: z
      .string()
      .trim()
      .min(1, "Please select where your business operates")
      .max(150),
    operatingLocationOther: z.string().trim().max(150).optional(),
    targetMarket: z.string().trim().min(1, "Please select your primary target market").max(150),
    targetMarketOther: z.string().trim().max(150).optional(),

    // Section 3: Team & Contact Information
    teamSize: z.coerce
      .number()
      .int()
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
      .max(W75_CHAR_MAX, `Must be ${W75_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 75, "Must be 75 words or fewer"),

    // Section 4: Your Solution
    businessDescription: z
      .string()
      .trim()
      .min(25, "Please describe your business in one paragraph (max 100 words)")
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    problemStatement: z
      .string()
      .trim()
      .min(25, "Please describe the problems or pain points addressed (max 100 words)")
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    productService: z
      .string()
      .trim()
      .min(25, "Please describe the product or service you offer (max 100 words)")
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    targetCustomers: z
      .string()
      .trim()
      .min(15, "Please describe your target customers (max 100 words)")
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    digitalRole: z
      .string()
      .trim()
      .min(
        20,
        "Please explain how digital technology plays a role in your product or service (max 100 words)"
      )
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    technologiesUsed: allowedStringArray(SOLUTION_TECHNOLOGIES).min(
      1,
      "Please select at least one technology your solution uses or plans to use"
    ),
    technologiesOther: z.string().trim().max(SHORT_MAX).optional(),
    marketSize: z
      .string()
      .trim()
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer")
      .optional(),
    competitorsDiff: z
      .string()
      .trim()
      .min(20, "Please describe your main competitors and differentiation (max 100 words)")
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    revenueModel: z
      .string()
      .trim()
      .min(15, "Please describe how you make money / your revenue model (max 100 words)")
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    pricingDetails: z.string().trim().max(MEDIUM_MAX).optional(),

    // Section 5: Business Traction and Validation
    customerNeedEvidence: z
      .string()
      .trim()
      .min(
        20,
        "Please describe the evidence that customers need or will pay for your solution (max 100 words)"
      )
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    firstSaleStatus: z
      .string()
      .trim()
      .min(1, "Please indicate whether you have made your first sale")
      .max(150),
    tractionDescription: z
      .string()
      .trim()
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer")
      .optional(),
    payingCustomersCount: z.string().trim().min(1, "Enter number of paying customers (or 0)").max(40),
    activeUsersCount: z.string().trim().min(1, "Enter number of active users (or 0)").max(40),
    testedUsersCount: z
      .string()
      .trim()
      .min(1, "Enter number of users interviewed or tested with (or 0)")
      .max(40),
    partnershipsCount: z.string().trim().min(1, "Enter number of partnerships or pilots (or 0)").max(40),
    revenueLast12Months: z.string().trim().max(80).optional(),

    // Section 6: Investment, Funding and Growth
    personalInvestment: z.enum(["Yes", "No"], {
      error: "Please indicate whether you have made a personal financial investment",
    }),
    personalInvestmentAmount: z.string().trim().max(120).optional(),
    investmentBreakdown: z.string().trim().max(LONG_CHAR_MAX).optional(),
    otherFunding: allowedStringArray(OTHER_FUNDING_OPTIONS).min(
      1,
      "Please select at least one option (select None if no other funding received)"
    ),
    otherFundingDetail: z.string().trim().max(SHORT_MAX).optional(),
    seekingFunding: z
      .string()
      .trim()
      .max(W75_CHAR_MAX, `Must be ${W75_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 75, "Must be 75 words or fewer")
      .optional(),
    scalePlan: z
      .string()
      .trim()
      .min(20, "Please describe your 1–3 year scaling plan (max 100 words)")
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    biggestChallenges: z
      .string()
      .trim()
      .min(20, "Please describe your three biggest challenges right now (max 100 words)")
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),

    // Section 7: Why ACTSmart
    whyJoin: z
      .string()
      .trim()
      .min(20, "Please provide your top three reasons for joining (max 100 words)")
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    whySelectUs: z
      .string()
      .trim()
      .min(
        15,
        "Please explain the one main reason ACTSmart should select your business (max 50 words)"
      )
      .max(W50_CHAR_MAX, `Must be ${W50_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 50, "Must be 50 words or fewer"),
    successDefinition: z
      .string()
      .trim()
      .min(10, "Please describe what success looks like at the end of the program (max 50 words)")
      .max(W50_CHAR_MAX, `Must be ${W50_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 50, "Must be 50 words or fewer"),

    // Section 8: Important Documents, References, Attachments
    websiteUrl: optionalHttpUrl,
    appUrl: optionalHttpUrl,
    facebookUrl: optionalHttpUrl,
    instagramUrl: optionalHttpUrl,
    tiktokUrl: optionalHttpUrl,
    otherLinksUrl: optionalHttpUrl,
    pitchDeckFileName: z.string().trim().max(150).optional(),
    pitchDeckUrl: optionalHttpUrl,
    businessModelCanvasFileName: z.string().trim().max(150).optional(),
    businessModelCanvasUrl: optionalHttpUrl,
    demoUrl: requiredHttpUrl(
      "Please provide a valid http:// or https:// URL for your product demo, video, or screenshots"
    ),
    hasPastPrograms: z.enum(["Yes", "No"], {
      error: "Please select Yes or No",
    }),
    pastProgramsDetail: z.string().trim().max(LONG_CHAR_MAX).optional(),
    hasCurrentPrograms: z.enum(["Yes", "No"], {
      error: "Please select Yes or No",
    }),
    currentProgramsDetail: z.string().trim().max(MEDIUM_MAX).optional(),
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

    consentAgreed: z.boolean().refine((val) => val === true, {
      message: "You must agree to all consent and declaration statements to submit",
    }),

    signatureName: z.string().trim().min(2, "Full typed signature is required").max(150),

    // Anti-spam honeypot
    website_hp: z.string().max(0, "Invalid submission").optional(),
  })
  .superRefine((data, ctx) => {
    if (data.industry === "Other" && !data.industryOther) {
      ctx.addIssue({
        code: "custom",
        path: ["industryOther"],
        message: "Please specify your industry",
      });
    }
    if (data.registrationStatus.startsWith("Registered") && !data.registrationDetail) {
      ctx.addIssue({
        code: "custom",
        path: ["registrationDetail"],
        message: "Please enter your legal registration type and year",
      });
    }
    if (
      data.registrationStatus !== "Not registered yet" &&
      !data.registrationProofFileName &&
      !data.registrationProofLink
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["registrationProofLink"],
        message:
          "Please upload your registration certificate / application receipt (or provide a shareable link)",
      });
    }
    if (data.operatingLocation === "Other" && !data.operatingLocationOther) {
      ctx.addIssue({
        code: "custom",
        path: ["operatingLocationOther"],
        message: "Please specify your operating location",
      });
    }
    if (data.targetMarket === "Other" && !data.targetMarketOther) {
      ctx.addIssue({
        code: "custom",
        path: ["targetMarketOther"],
        message: "Please specify your primary target market",
      });
    }
    if (data.teamMembers.length !== data.teamSize) {
      ctx.addIssue({
        code: "custom",
        path: ["teamMembers"],
        message: `Please provide complete details for all ${data.teamSize} team members`,
      });
    }
    if (
      data.teamMembers.length > 0 &&
      !data.teamMembers.some((m) => m.workingAvailability === "Full-Time")
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["teamMembers"],
        message:
          "At least one team member must have Full-Time working availability on the business",
      });
    }
    if (data.technologiesUsed.includes("Other") && !data.technologiesOther) {
      ctx.addIssue({
        code: "custom",
        path: ["technologiesOther"],
        message: "Please specify the other technology used",
      });
    }
    if (
      data.firstSaleStatus.startsWith("Yes") &&
      (!data.tractionDescription || data.tractionDescription.length < 15)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["tractionDescription"],
        message:
          "Please describe your sales, users, partnerships, or pilots so far (max 100 words)",
      });
    }
    if (data.otherFunding.includes("Other") && !data.otherFundingDetail) {
      ctx.addIssue({
        code: "custom",
        path: ["otherFundingDetail"],
        message: "Please specify the other funding source",
      });
    }
    if (!data.pitchDeckFileName && !data.pitchDeckUrl) {
      ctx.addIssue({
        code: "custom",
        path: ["pitchDeckUrl"],
        message: "Please upload your latest business pitch deck (or provide a shareable link)",
      });
    }
    if (!data.businessModelCanvasFileName && !data.businessModelCanvasUrl) {
      ctx.addIssue({
        code: "custom",
        path: ["businessModelCanvasUrl"],
        message:
          "Please upload your Business Model Canvas or Lean Canvas (or provide a shareable link)",
      });
    }
    if (data.hasPastPrograms === "Yes" && !data.pastProgramsDetail) {
      ctx.addIssue({
        code: "custom",
        path: ["pastProgramsDetail"],
        message: "Please list past program(s) and describe your achievements or key outcomes",
      });
    }
    if (data.hasCurrentPrograms === "Yes" && !data.currentProgramsDetail) {
      ctx.addIssue({
        code: "custom",
        path: ["currentProgramsDetail"],
        message: "Please list the current business-related program(s)",
      });
    }
  });

export type DigitalStartupFormData = z.infer<typeof DigitalStartupFormSchema>;
