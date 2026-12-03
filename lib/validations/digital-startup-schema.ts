import { z } from "zod";
import {
  HEAR_CHANNELS,
  DIGITAL_STARTUP_INDUSTRIES,
  STARTUP_DEVELOPMENT_STAGES,
  BUSINESS_DURATION_OPTIONS,
  LEGAL_REGISTRATION_OPTIONS,
  FOUNDER_STRUCTURE_OPTIONS,
  OPERATING_LOCATION_OPTIONS,
  TARGET_MARKET_OPTIONS,
  MEMBER_GENDER_OPTIONS,
  MEMBER_ROLE_STATUS_OPTIONS,
  MEMBER_AVAILABILITY_OPTIONS,
  MEMBER_WEEKLY_HOURS_OPTIONS,
  MEMBER_PAID_OPTIONS,
  MEMBER_INVESTMENT_FORM_OPTIONS,
  SOLUTION_TECHNOLOGIES,
  FIRST_SALE_OPTIONS,
  REVENUE_TIERS,
  OTHER_FUNDING_OPTIONS,
} from "@/config/cohorts";
import {
  allowedString,
  allowedStringArray,
  optionalAllowedString,
  optionalHttpUrl,
  optionalSafeText,
  requiredHttpUrl,
  safeText,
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
    fullName: safeText({ min: 2, max: 150, minMessage: "Full name is required" }),
    gender: allowedString(MEMBER_GENDER_OPTIONS, "Gender is required"),
    designation: safeText({ min: 1, max: 150, minMessage: "Designation is required" }),
    roleStatus: allowedString(MEMBER_ROLE_STATUS_OPTIONS, "Role status is required"),
    workingAvailability: allowedString(
      MEMBER_AVAILABILITY_OPTIONS,
      "Working availability is required"
    ),
    weeklyHours: allowedString(
      MEMBER_WEEKLY_HOURS_OPTIONS,
      "Weekly hours commitment is required"
    ),
    isGettingPaid: allowedString(
      MEMBER_PAID_OPTIONS,
      "Please specify whether this member is getting paid"
    ),
    email: z.string().trim().email("Valid email address is required").max(254),
    phone: safeText({ min: 6, max: 60, minMessage: "Phone number is required" }),
    telegram: safeText({
      min: 2,
      max: 200,
      minMessage: "Personal Telegram link or ID is required",
    }),
    investmentForm: allowedString(
      MEMBER_INVESTMENT_FORM_OPTIONS,
      "Please select the form of investment committed"
    ),
    ownershipPercentage: safeText({
      min: 1,
      max: 40,
      minMessage: "Enter ownership %, 0%, or N/A",
    }),
    cvFileName: optionalSafeText(150),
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
  fullName: safeText({ min: 2, max: 150, minMessage: "Reference full name is required" }),
  designation: safeText({
    min: 2,
    max: 150,
    minMessage: "Designation / position is required",
  }),
  organization: safeText({ min: 2, max: 200, minMessage: "Organization is required" }),
  email: z.string().trim().email("Valid reference email is required").max(254),
  phone: safeText({ min: 6, max: 60, minMessage: "Reference phone number is required" }),
});

export const DigitalStartupFormSchema = z
  .object({
    // Track selection (Track 2 vs Track 3)
    selectedTrack: z
      .enum(["Digital Startup Track", "Non-Digital-MSME Track"])
      .default("Digital Startup Track"),

    // Section 1 opening question
    hearAbout: allowedStringArray(HEAR_CHANNELS).optional(),
    hearAboutOther: optionalSafeText(SHORT_MAX),

    // Section 2: Business Basics and Screening
    businessName: safeText({
      min: 2,
      max: 200,
      minMessage: "Digital startup or MSME name is required",
    }),
    industry: allowedString(DIGITAL_STARTUP_INDUSTRIES, "Please select your industry"),
    industryOther: optionalSafeText(150),
    startupStage: allowedString(
      STARTUP_DEVELOPMENT_STAGES,
      "Please select your startup development stage"
    ).refine((val) => val !== "Ideation", {
      message:
        "Ideation-stage ventures are not eligible for the Digital Startup / MSME track. Please apply to the Student Track instead.",
    }),
    businessDuration: allowedString(
      BUSINESS_DURATION_OPTIONS,
      "Please select when you started working on this business"
    ),
    registrationStatus: allowedString(
      LEGAL_REGISTRATION_OPTIONS,
      "Please select legal registration status"
    ),
    registrationDetail: optionalSafeText(SHORT_MAX),
    registrationProofFileName: optionalSafeText(150),
    registrationProofLink: optionalHttpUrl,
    founderStructure: allowedString(
      FOUNDER_STRUCTURE_OPTIONS,
      "Please select the founder structure"
    ),

    // Primary person responsible for leading the business (1 main contact)
    leadContactName: safeText({
      min: 2,
      max: 150,
      minMessage: "Primary leader full name is required",
    }),
    leadContactDesignation: safeText({
      min: 2,
      max: 150,
      minMessage: "Primary leader designation is required",
    }),
    leadContactEmail: z.string().trim().email("Valid primary leader email is required").max(254),
    leadContactPhone: safeText({
      min: 6,
      max: 60,
      minMessage: "Primary leader phone number is required",
    }),
    leadContactTelegram: safeText({
      min: 2,
      max: 200,
      minMessage: "Primary leader Telegram link or ID is required",
    }),

    operatingLocation: allowedString(
      OPERATING_LOCATION_OPTIONS,
      "Please select where your business operates"
    ),
    operatingLocationOther: optionalSafeText(150),
    targetMarket: allowedString(
      TARGET_MARKET_OPTIONS,
      "Please select your primary target market"
    ),
    targetMarketOther: optionalSafeText(150),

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
    missingSkills: safeText({
      min: 10,
      max: W75_CHAR_MAX,
      minMessage: "Please describe what skills or roles your team is missing (max 75 words)",
    }).refine((v) => wordCount(v) <= 75, "Must be 75 words or fewer"),

    // Section 4: Your Solution
    businessDescription: safeText({
      min: 25,
      max: W100_CHAR_MAX,
      minMessage: "Please describe your business in one paragraph (max 100 words)",
    }).refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    problemStatement: safeText({
      min: 25,
      max: W100_CHAR_MAX,
      minMessage: "Please describe the problems or pain points addressed (max 100 words)",
    }).refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    productService: safeText({
      min: 25,
      max: W100_CHAR_MAX,
      minMessage: "Please describe the product or service you offer (max 100 words)",
    }).refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    targetCustomers: safeText({
      min: 15,
      max: W100_CHAR_MAX,
      minMessage: "Please describe your target customers (max 100 words)",
    }).refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    digitalRole: safeText({
      min: 20,
      max: W100_CHAR_MAX,
      minMessage:
        "Please explain how digital technology plays a role in your product or service (max 100 words)",
    }).refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    technologiesUsed: allowedStringArray(SOLUTION_TECHNOLOGIES).min(
      1,
      "Please select at least one technology your solution uses or plans to use"
    ),
    technologiesOther: optionalSafeText(SHORT_MAX),
    marketSize: optionalSafeText(W100_CHAR_MAX).refine(
      (v) => !v || wordCount(v) <= 100,
      "Must be 100 words or fewer"
    ),
    competitorsDiff: safeText({
      min: 20,
      max: W100_CHAR_MAX,
      minMessage: "Please describe your main competitors and differentiation (max 100 words)",
    }).refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    revenueModel: safeText({
      min: 15,
      max: W100_CHAR_MAX,
      minMessage: "Please describe how you make money / your revenue model (max 100 words)",
    }).refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    pricingDetails: optionalSafeText(MEDIUM_MAX),

    // Section 5: Business Traction and Validation
    customerNeedEvidence: safeText({
      min: 20,
      max: W100_CHAR_MAX,
      minMessage:
        "Please describe the evidence that customers need or will pay for your solution (max 100 words)",
    }).refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    firstSaleStatus: allowedString(
      FIRST_SALE_OPTIONS,
      "Please indicate whether you have made your first sale"
    ),
    tractionDescription: optionalSafeText(W100_CHAR_MAX).refine(
      (v) => !v || wordCount(v) <= 100,
      "Must be 100 words or fewer"
    ),
    payingCustomersCount: safeText({
      min: 1,
      max: 40,
      minMessage: "Enter number of paying customers (or 0)",
    }),
    activeUsersCount: safeText({
      min: 1,
      max: 40,
      minMessage: "Enter number of active users (or 0)",
    }),
    testedUsersCount: safeText({
      min: 1,
      max: 40,
      minMessage: "Enter number of users interviewed or tested with (or 0)",
    }),
    partnershipsCount: safeText({
      min: 1,
      max: 40,
      minMessage: "Enter number of partnerships or pilots (or 0)",
    }),
    revenueLast12Months: optionalAllowedString(REVENUE_TIERS),

    // Section 6: Investment, Funding and Growth
    personalInvestment: z.enum(["Yes", "No"], {
      error: "Please indicate whether you have made a personal financial investment",
    }),
    personalInvestmentAmount: optionalSafeText(120),
    investmentBreakdown: optionalSafeText(LONG_CHAR_MAX),
    otherFunding: allowedStringArray(OTHER_FUNDING_OPTIONS).min(
      1,
      "Please select at least one option (select None if no other funding received)"
    ),
    otherFundingDetail: optionalSafeText(SHORT_MAX),
    seekingFunding: optionalSafeText(W75_CHAR_MAX).refine(
      (v) => !v || wordCount(v) <= 75,
      "Must be 75 words or fewer"
    ),
    scalePlan: safeText({
      min: 20,
      max: W100_CHAR_MAX,
      minMessage: "Please describe your 1–3 year scaling plan (max 100 words)",
    }).refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    biggestChallenges: safeText({
      min: 20,
      max: W100_CHAR_MAX,
      minMessage: "Please describe your three biggest challenges right now (max 100 words)",
    }).refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),

    // Section 7: Why ACTSmart
    whyJoin: safeText({
      min: 20,
      max: W100_CHAR_MAX,
      minMessage: "Please provide your top three reasons for joining (max 100 words)",
    }).refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    whySelectUs: safeText({
      min: 15,
      max: W50_CHAR_MAX,
      minMessage:
        "Please explain the one main reason ACTSmart should select your business (max 50 words)",
    }).refine((v) => wordCount(v) <= 50, "Must be 50 words or fewer"),
    successDefinition: safeText({
      min: 10,
      max: W50_CHAR_MAX,
      minMessage:
        "Please describe what success looks like at the end of the program (max 50 words)",
    }).refine((v) => wordCount(v) <= 50, "Must be 50 words or fewer"),

    // Section 8: Important Documents, References, Attachments
    websiteUrl: optionalHttpUrl,
    appUrl: optionalHttpUrl,
    facebookUrl: optionalHttpUrl,
    instagramUrl: optionalHttpUrl,
    tiktokUrl: optionalHttpUrl,
    otherLinksUrl: optionalHttpUrl,
    pitchDeckFileName: optionalSafeText(150),
    pitchDeckUrl: optionalHttpUrl,
    businessModelCanvasFileName: optionalSafeText(150),
    businessModelCanvasUrl: optionalHttpUrl,
    demoUrl: requiredHttpUrl(
      "Please provide a valid http:// or https:// URL for your product demo, video, or screenshots"
    ),
    hasPastPrograms: z.enum(["Yes", "No"], {
      error: "Please select Yes or No",
    }),
    pastProgramsDetail: optionalSafeText(LONG_CHAR_MAX),
    hasCurrentPrograms: z.enum(["Yes", "No"], {
      error: "Please select Yes or No",
    }),
    currentProgramsDetail: optionalSafeText(MEDIUM_MAX),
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

    signatureName: safeText({ min: 2, max: 150, minMessage: "Full typed signature is required" }),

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
