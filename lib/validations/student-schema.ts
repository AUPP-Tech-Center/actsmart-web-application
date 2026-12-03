import { z } from "zod";
import { HEAR_CHANNELS, DISABILITY_TYPES } from "@/config/cohorts";
import { allowedStringArray, optionalHttpUrl, wordCount } from "./common";

const SHORT_MAX = 250;
const MEDIUM_MAX = 500;
const W50_CHAR_MAX = 1500;
const W75_CHAR_MAX = 2000;
const W100_CHAR_MAX = 2500;
const W200_CHAR_MAX = 4500;

export const StudentTeamMemberSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name is required").max(150),
    gender: z.string().trim().min(1, "Gender is required").max(60),
    email: z.string().trim().email("Valid email address is required").max(254),
    phone: z.string().trim().min(6, "Phone / Telegram number is required").max(60),
    university: z.string().trim().min(1, "University is required").max(SHORT_MAX),
    universityOther: z.string().trim().max(SHORT_MAX).optional(),
    major: z.string().trim().min(2, "Major is required").max(150),
    yearOfStudy: z.string().trim().min(1, "Year of study is required").max(60),
    yearOfStudyOther: z.string().trim().max(120).optional(),
    role: z.string().trim().min(1, "Role in team is required").max(150),
    roleOther: z.string().trim().max(150).optional(),
    background: z
      .string()
      .trim()
      .min(20, "Personal and professional background is required (min 20 characters)")
      .max(W200_CHAR_MAX, `Must be ${W200_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 200, "Must be 200 words or fewer"),
    coreSkills: z
      .string()
      .trim()
      .min(15, "Core role and skills are required (min 15 characters)")
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    hasCurrentPrograms: z.enum(["Yes", "No"], {
      error: "Please select Yes or No",
    }),
    currentProgramsDetail: z.string().trim().max(MEDIUM_MAX).optional(),
    hasPastPrograms: z.enum(["Yes", "No"], {
      error: "Please select Yes or No",
    }),
    pastProgramsDetail: z.string().trim().max(W200_CHAR_MAX).optional(),
    disabilityStatus: z.string().trim().max(60).optional(),
    disabilityTypes: allowedStringArray(DISABILITY_TYPES).optional(),
    disabilityTypeOther: z.string().trim().max(SHORT_MAX).optional(),
    accessibilityNeeds: z.string().trim().max(MEDIUM_MAX).optional(),
  })
  .superRefine((m, ctx) => {
    if (m.university === "Other" && !m.universityOther) {
      ctx.addIssue({
        code: "custom",
        path: ["universityOther"],
        message: "Please specify the university name",
      });
    }
    if (m.yearOfStudy === "Other" && !m.yearOfStudyOther) {
      ctx.addIssue({
        code: "custom",
        path: ["yearOfStudyOther"],
        message: "Please specify the current academic level",
      });
    }
    if (m.role === "Other" && !m.roleOther) {
      ctx.addIssue({
        code: "custom",
        path: ["roleOther"],
        message: "Please specify the team role",
      });
    }
    if (m.hasCurrentPrograms === "Yes" && !m.currentProgramsDetail) {
      ctx.addIssue({
        code: "custom",
        path: ["currentProgramsDetail"],
        message: "Please list current program(s) and role",
      });
    }
    if (m.hasPastPrograms === "Yes" && !m.pastProgramsDetail) {
      ctx.addIssue({
        code: "custom",
        path: ["pastProgramsDetail"],
        message: "Please list past program(s) and achievements",
      });
    }
  });

export const StudentFormSchema = z
  .object({
    // Section 2: Type of Registration
    registrationType: z.enum(["Individual", "Team"], {
      error: "Please select whether you are applying as an Individual or Team",
    }),
    hearAbout: allowedStringArray(HEAR_CHANNELS).optional(),
    hearAboutOther: z.string().trim().max(SHORT_MAX).optional(),
    joinedBefore: z.enum(["Yes", "No"], {
      error: "Please indicate if you have joined ACTSmart before",
    }),
    joinedBeforeDetail: z.string().trim().max(SHORT_MAX).optional(),

    // Section 3 (Individual) / Section 5 Part 2 (Team Leader) Profile
    fullName: z.string().trim().min(2, "Full name is required").max(150),
    gender: z.string().trim().min(1, "Please select your gender").max(60),
    email: z.string().trim().email("Please provide a valid email address").max(254),
    phone: z.string().trim().min(6, "Valid Telegram phone number is required").max(60),
    province: z.string().trim().min(1, "Please select your province or city").max(120),
    university: z.string().trim().min(1, "Please select your primary university").max(SHORT_MAX),
    universityOther: z.string().trim().max(SHORT_MAX).optional(),
    major: z.string().trim().min(2, "Major is required").max(150),
    yearOfStudy: z.string().trim().min(1, "Please select your year of study").max(60),
    yearOfStudyOther: z.string().trim().max(120).optional(),
    expectedGraduation: z.string().trim().min(4, "Expected graduation year is required").max(20),
    secondaryUniversity: z.string().trim().max(SHORT_MAX).optional(),
    currentJob: z.string().trim().max(SHORT_MAX).optional(),
    linkedinUrl: optionalHttpUrl,
    background: z
      .string()
      .trim()
      .min(30, "Please describe your background (min 30 characters, max 200 words)")
      .max(W200_CHAR_MAX, `Must be ${W200_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 200, "Must be 200 words or fewer"),
    startupRole: z.string().trim().min(1, "Please select your core role").max(150),
    startupRoleOther: z.string().trim().max(150).optional(),
    coreSkills: z
      .string()
      .trim()
      .min(20, "Please describe your specific skills and a concrete example (max 100 words)")
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    hasCurrentPrograms: z.enum(["Yes", "No"], {
      error: "Please select Yes or No",
    }),
    currentProgramsDetail: z.string().trim().max(MEDIUM_MAX).optional(),
    hasPastPrograms: z.enum(["Yes", "No"], {
      error: "Please select Yes or No",
    }),
    pastProgramsDetail: z.string().trim().max(W200_CHAR_MAX).optional(),

    // Individual-only matching & industry (B18–B19) / Team industry (C8)
    openToMatch: z.string().trim().max(20).optional(),
    matchSkillsNeeded: z.string().trim().max(MEDIUM_MAX).optional(),
    industryInterest: z.string().trim().min(1, "Please select the industry that best fits").max(150),
    industryInterestOther: z.string().trim().max(150).optional(),

    // Disability & Accessibility (optional, confidential)
    disabilityStatus: z.string().trim().max(60).optional(),
    disabilityTypes: allowedStringArray(DISABILITY_TYPES).optional(),
    disabilityTypeOther: z.string().trim().max(SHORT_MAX).optional(),
    accessibilityNeeds: z.string().trim().max(MEDIUM_MAX).optional(),

    // Idea / Tech Startup Questions (B20–B27 for Individual; C1–C13 for Team)
    ideaName: z.string().trim().min(2, "Startup or idea name is required").max(150),
    ideaDescription: z
      .string()
      .trim()
      .min(10, "Please describe your idea in 1–2 sentences (max 50 words)")
      .max(W50_CHAR_MAX, `Must be ${W50_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 50, "Must be 50 words or fewer"),
    problemStatement: z
      .string()
      .trim()
      .min(20, "Please describe the problem clearly (max 100 words)")
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    targetUsers: z
      .string()
      .trim()
      .min(10, "Please describe who experiences this problem (max 100 words)")
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    solution: z
      .string()
      .trim()
      .min(20, "Please describe your solution (max 100 words)")
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    differentiation: z
      .string()
      .trim()
      .min(15, "Please explain how your idea differs from alternatives (max 100 words)")
      .max(W100_CHAR_MAX, `Must be ${W100_CHAR_MAX} characters or fewer`)
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    stage: z.string().trim().min(1, "Please select the current stage of your idea").max(150),
    programGoals: z.string().trim().max(W100_CHAR_MAX).optional(),

    // Team-specific fields (C7, C10–C13, D1–D5, E1–E12)
    revenueModel: z.string().trim().max(W100_CHAR_MAX).optional(),
    teamProgress: z.string().trim().max(W100_CHAR_MAX).optional(),
    whyJoinTeam: z.string().trim().max(W100_CHAR_MAX).optional(),
    whySelectTeam: z.string().trim().max(W100_CHAR_MAX).optional(),
    businessPlanUrl: optionalHttpUrl,

    teamName: z.string().trim().max(150).optional(),
    teamSize: z.coerce.number().int().min(2).max(4).optional(),
    teamOrigin: z.string().trim().max(W75_CHAR_MAX).optional(),
    teamSkillsGaps: z.string().trim().max(W100_CHAR_MAX).optional(),
    teamCommitted: z.string().trim().max(20).optional(),
    hoursPerWeek: z.string().trim().max(150).optional(),
    members: z.array(StudentTeamMemberSchema).max(3).optional(),

    // Section 6: Availability Commitment (F1–F2)
    availOrientation: z.boolean(),
    availHackathon: z.boolean(),
    availIncubation: z.boolean(),
    attendanceExplanation: z.string().trim().max(MEDIUM_MAX).optional(),

    // Section 7: Consent & Agreement (G1–G6 unified agreement)
    consentAgreed: z.boolean().refine((val) => val === true, {
      message: "You must agree to all consent and agreement statements to submit",
    }),

    signatureName: z.string().trim().min(2, "Full typed signature is required").max(150),

    // Anti-spam honeypot
    website_hp: z.string().max(0, "Invalid submission").optional(),
  })
  .superRefine((data, ctx) => {
    if (data.joinedBefore === "Yes" && !data.joinedBeforeDetail) {
      ctx.addIssue({
        code: "custom",
        path: ["joinedBeforeDetail"],
        message: "Please specify which year and ACTSmart program you joined",
      });
    }
    if (data.university === "Other" && !data.universityOther) {
      ctx.addIssue({
        code: "custom",
        path: ["universityOther"],
        message: "Please specify your primary university",
      });
    }
    if (data.yearOfStudy === "Other" && !data.yearOfStudyOther) {
      ctx.addIssue({
        code: "custom",
        path: ["yearOfStudyOther"],
        message: "Please specify your current academic level",
      });
    }
    if (data.startupRole === "Other" && !data.startupRoleOther) {
      ctx.addIssue({
        code: "custom",
        path: ["startupRoleOther"],
        message: "Please specify your startup role",
      });
    }
    if (data.industryInterest === "Other" && !data.industryInterestOther) {
      ctx.addIssue({
        code: "custom",
        path: ["industryInterestOther"],
        message: "Please specify the industry",
      });
    }
    if (data.hasCurrentPrograms === "Yes" && !data.currentProgramsDetail) {
      ctx.addIssue({
        code: "custom",
        path: ["currentProgramsDetail"],
        message: "Please list the program(s) and your role",
      });
    }
    if (data.hasPastPrograms === "Yes" && !data.pastProgramsDetail) {
      ctx.addIssue({
        code: "custom",
        path: ["pastProgramsDetail"],
        message: "Please list past program(s) and describe your achievements",
      });
    }

    if (data.registrationType === "Individual") {
      if (!data.openToMatch) {
        ctx.addIssue({
          code: "custom",
          path: ["openToMatch"],
          message: "Please indicate whether you are open to teammate matching",
        });
      } else if (
        data.openToMatch === "Yes" &&
        (!data.matchSkillsNeeded || data.matchSkillsNeeded.length < 3)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["matchSkillsNeeded"],
          message: "Please specify what skills you are looking for in teammates",
        });
      }
      if (!data.programGoals || data.programGoals.length < 15) {
        ctx.addIssue({
          code: "custom",
          path: ["programGoals"],
          message: "Please describe what you hope to achieve through this program (max 100 words)",
        });
      } else if (wordCount(data.programGoals) > 100) {
        ctx.addIssue({
          code: "custom",
          path: ["programGoals"],
          message: "Must be 100 words or fewer",
        });
      }
    }

    if (data.registrationType === "Team") {
      if (!data.revenueModel || data.revenueModel.length < 10) {
        ctx.addIssue({
          code: "custom",
          path: ["revenueModel"],
          message: "Please describe how you plan to make money (max 100 words)",
        });
      } else if (wordCount(data.revenueModel) > 100) {
        ctx.addIssue({
          code: "custom",
          path: ["revenueModel"],
          message: "Must be 100 words or fewer",
        });
      }

      if (!data.teamProgress || data.teamProgress.length < 3) {
        ctx.addIssue({
          code: "custom",
          path: ["teamProgress"],
          message: 'Please describe your progress so far (write "None yet" if just starting)',
        });
      } else if (wordCount(data.teamProgress) > 100) {
        ctx.addIssue({
          code: "custom",
          path: ["teamProgress"],
          message: "Must be 100 words or fewer",
        });
      }

      if (!data.whyJoinTeam || data.whyJoinTeam.length < 20) {
        ctx.addIssue({
          code: "custom",
          path: ["whyJoinTeam"],
          message: "Please provide at least three specific reasons for joining (max 100 words)",
        });
      } else if (wordCount(data.whyJoinTeam) > 100) {
        ctx.addIssue({
          code: "custom",
          path: ["whyJoinTeam"],
          message: "Must be 100 words or fewer",
        });
      }

      if (!data.whySelectTeam || data.whySelectTeam.length < 20) {
        ctx.addIssue({
          code: "custom",
          path: ["whySelectTeam"],
          message: "Please provide at least three specific reasons to select your team (max 100 words)",
        });
      } else if (wordCount(data.whySelectTeam) > 100) {
        ctx.addIssue({
          code: "custom",
          path: ["whySelectTeam"],
          message: "Must be 100 words or fewer",
        });
      }

      if (!data.teamName || data.teamName.length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["teamName"],
          message: "Team name is required",
        });
      }
      if (!data.teamSize || data.teamSize < 2 || data.teamSize > 4) {
        ctx.addIssue({
          code: "custom",
          path: ["teamSize"],
          message: "Team size must be between 2 and 4 members",
        });
      }
      if (!data.teamOrigin || data.teamOrigin.length < 10) {
        ctx.addIssue({
          code: "custom",
          path: ["teamOrigin"],
          message: "Please describe how your team came together (max 75 words)",
        });
      } else if (wordCount(data.teamOrigin) > 75) {
        ctx.addIssue({
          code: "custom",
          path: ["teamOrigin"],
          message: "Must be 75 words or fewer",
        });
      }
      if (!data.teamSkillsGaps || data.teamSkillsGaps.length < 10) {
        ctx.addIssue({
          code: "custom",
          path: ["teamSkillsGaps"],
          message: "Please describe your team skills and any gaps (max 100 words)",
        });
      } else if (wordCount(data.teamSkillsGaps) > 100) {
        ctx.addIssue({
          code: "custom",
          path: ["teamSkillsGaps"],
          message: "Must be 100 words or fewer",
        });
      }
      if (!data.teamCommitted) {
        ctx.addIssue({
          code: "custom",
          path: ["teamCommitted"],
          message: "Please confirm whether every team member is committed to the full program",
        });
      }
      if (!data.hoursPerWeek) {
        ctx.addIssue({
          code: "custom",
          path: ["hoursPerWeek"],
          message: "Please specify how many hours per week each member can dedicate",
        });
      }
      if (!data.secondaryUniversity) {
        ctx.addIssue({
          code: "custom",
          path: ["secondaryUniversity"],
          message:
            'Secondary university, major and year is required for Team Leaders (enter "N/A" if not applicable)',
        });
      }
      if (!data.linkedinUrl) {
        ctx.addIssue({
          code: "custom",
          path: ["linkedinUrl"],
          message:
            "LinkedIn or portfolio link is required for Team Leaders (must start with http:// or https://)",
        });
      }
      const expectedMembers = (data.teamSize || 2) - 1;
      if (!data.members || data.members.length !== expectedMembers) {
        ctx.addIssue({
          code: "custom",
          path: ["members"],
          message: `Please provide complete details for all ${expectedMembers} additional team member(s)`,
        });
      }
    }

    const allDatesConfirmed =
      data.availOrientation && data.availHackathon && data.availIncubation;
    if (
      !allDatesConfirmed &&
      (!data.attendanceExplanation || data.attendanceExplanation.length < 10)
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["attendanceExplanation"],
        message:
          "Please explain which date(s) you cannot attend and why (or confirm availability for all dates above)",
      });
    }
  });

export type StudentFormData = z.infer<typeof StudentFormSchema>;
