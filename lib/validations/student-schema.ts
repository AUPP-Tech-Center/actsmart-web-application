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

export const StudentTeamMemberSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name is required"),
    gender: z.string().trim().min(1, "Gender is required"),
    email: z.string().trim().email("Valid email address is required"),
    phone: z.string().trim().min(6, "Phone / Telegram number is required"),
    university: z.string().trim().min(1, "University is required"),
    universityOther: z.string().trim().optional(),
    major: z.string().trim().min(2, "Major is required"),
    yearOfStudy: z.string().trim().min(1, "Year of study is required"),
    yearOfStudyOther: z.string().trim().optional(),
    role: z.string().trim().min(1, "Role in team is required"),
    roleOther: z.string().trim().optional(),
    background: z
      .string()
      .trim()
      .min(20, "Personal and professional background is required (min 20 characters)")
      .refine((v) => wordCount(v) <= 200, "Must be 200 words or fewer"),
    coreSkills: z
      .string()
      .trim()
      .min(15, "Core role and skills are required (min 15 characters)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    hasCurrentPrograms: z.string().trim().min(1, "Please select Yes or No"),
    currentProgramsDetail: z.string().trim().optional(),
    hasPastPrograms: z.string().trim().min(1, "Please select Yes or No"),
    pastProgramsDetail: z.string().trim().optional(),
    disabilityStatus: z.string().trim().optional(),
    disabilityTypes: z.array(z.string()).optional(),
    disabilityTypeOther: z.string().trim().optional(),
    accessibilityNeeds: z.string().trim().optional(),
  })
  .superRefine((m, ctx) => {
    if (m.university === "Other" && !m.universityOther) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["universityOther"],
        message: "Please specify the university name",
      });
    }
    if (m.role === "Other" && !m.roleOther) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["roleOther"],
        message: "Please specify the team role",
      });
    }
    if (m.hasCurrentPrograms === "Yes" && !m.currentProgramsDetail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["currentProgramsDetail"],
        message: "Please list current program(s) and role",
      });
    }
    if (m.hasPastPrograms === "Yes" && !m.pastProgramsDetail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["pastProgramsDetail"],
        message: "Please list past program(s) and achievements",
      });
    }
  });

export const StudentFormSchema = z
  .object({
    // Section 2: Type of Registration
    registrationType: z.enum(["Individual", "Team"], {
      required_error: "Please select whether you are applying as an Individual or Team",
    }),
    hearAbout: z.array(z.string()).optional(),
    hearAboutOther: z.string().trim().optional(),
    joinedBefore: z.enum(["Yes", "No"], {
      errorMap: () => ({ message: "Please indicate if you have joined ACTSmart before" }),
    }),
    joinedBeforeDetail: z.string().trim().optional(),

    // Section 3 (Individual) / Section 5 Part 2 (Team Leader) Profile
    fullName: z.string().trim().min(2, "Full name is required"),
    gender: z.string().trim().min(1, "Please select your gender"),
    email: z.string().trim().email("Please provide a valid email address"),
    phone: z.string().trim().min(6, "Valid Telegram phone number is required"),
    province: z.string().trim().min(1, "Please select your province or city"),
    university: z.string().trim().min(1, "Please select your primary university"),
    universityOther: z.string().trim().optional(),
    major: z.string().trim().min(2, "Major is required"),
    yearOfStudy: z.string().trim().min(1, "Please select your year of study"),
    yearOfStudyOther: z.string().trim().optional(),
    expectedGraduation: z.string().trim().min(4, "Expected graduation year is required"),
    secondaryUniversity: z.string().trim().optional(),
    currentJob: z.string().trim().optional(),
    linkedinUrl: optionalUrl,
    background: z
      .string()
      .trim()
      .min(30, "Please describe your background (min 30 characters, max 200 words)")
      .refine((v) => wordCount(v) <= 200, "Must be 200 words or fewer"),
    startupRole: z.string().trim().min(1, "Please select your core role"),
    startupRoleOther: z.string().trim().optional(),
    coreSkills: z
      .string()
      .trim()
      .min(20, "Please describe your specific skills and a concrete example (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    hasCurrentPrograms: z.enum(["Yes", "No"], {
      errorMap: () => ({ message: "Please select Yes or No" }),
    }),
    currentProgramsDetail: z.string().trim().optional(),
    hasPastPrograms: z.enum(["Yes", "No"], {
      errorMap: () => ({ message: "Please select Yes or No" }),
    }),
    pastProgramsDetail: z.string().trim().optional(),

    // Individual-only matching & industry (B18–B19) / Team industry (C8)
    openToMatch: z.string().trim().optional(),
    matchSkillsNeeded: z.string().trim().optional(),
    industryInterest: z.string().trim().min(1, "Please select the industry that best fits"),
    industryInterestOther: z.string().trim().optional(),

    // Disability & Accessibility (optional, confidential)
    disabilityStatus: z.string().trim().optional(),
    disabilityTypes: z.array(z.string()).optional(),
    disabilityTypeOther: z.string().trim().optional(),
    accessibilityNeeds: z.string().trim().optional(),

    // Idea / Tech Startup Questions (B20–B27 for Individual; C1–C13 for Team)
    ideaName: z.string().trim().min(2, "Startup or idea name is required"),
    ideaDescription: z
      .string()
      .trim()
      .min(10, "Please describe your idea in 1–2 sentences (max 50 words)")
      .refine((v) => wordCount(v) <= 50, "Must be 50 words or fewer"),
    problemStatement: z
      .string()
      .trim()
      .min(20, "Please describe the problem clearly (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    targetUsers: z
      .string()
      .trim()
      .min(10, "Please describe who experiences this problem (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    solution: z
      .string()
      .trim()
      .min(20, "Please describe your solution (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    differentiation: z
      .string()
      .trim()
      .min(15, "Please explain how your idea differs from alternatives (max 100 words)")
      .refine((v) => wordCount(v) <= 100, "Must be 100 words or fewer"),
    stage: z.string().trim().min(1, "Please select the current stage of your idea"),
    programGoals: z.string().trim().optional(),

    // Team-specific fields (C7, C10–C13, D1–D5, E1–E12)
    revenueModel: z.string().trim().optional(),
    teamProgress: z.string().trim().optional(),
    whyJoinTeam: z.string().trim().optional(),
    whySelectTeam: z.string().trim().optional(),
    businessPlanUrl: optionalUrl,

    teamName: z.string().trim().optional(),
    teamSize: z.coerce.number().min(2).max(4).optional(),
    teamOrigin: z.string().trim().optional(),
    teamSkillsGaps: z.string().trim().optional(),
    teamCommitted: z.string().trim().optional(),
    hoursPerWeek: z.string().trim().optional(),
    members: z.array(StudentTeamMemberSchema).optional(),

    // Section 6: Availability Commitment (F1–F2)
    availOrientation: z.boolean().refine((val) => val === true, {
      message: "You must confirm availability for the orientation session",
    }),
    availHackathon: z.boolean().refine((val) => val === true, {
      message: "You must confirm availability for the hackathon event",
    }),
    availIncubation: z.boolean().refine((val) => val === true, {
      message: "You must confirm availability for the incubation phase",
    }),
    attendanceExplanation: z.string().trim().optional(),

    // Section 7: Consent & Agreement (G1–G6)
    consentTrueInfo: z.boolean().refine((val) => val === true, {
      message: "You must confirm that all information is true and accurate",
    }),
    consentDisqualification: z.boolean().refine((val) => val === true, {
      message: "You must acknowledge the disqualification terms",
    }),
    consentDataCollection: z.boolean().refine((val) => val === true, {
      message: "Consent to data collection and contact is required",
    }),
    consentProgramCommit: z.boolean().refine((val) => val === true, {
      message: "Commitment to the full program schedule is required",
    }),
    consentMediaPromo: z.boolean().optional(),
    consentTeamAgreement: z.boolean().optional(),

    signatureName: z.string().trim().min(2, "Full typed signature is required"),

    // Anti-spam honeypot
    website_hp: z.string().max(0, "Invalid submission").optional(),
  })
  .superRefine((data, ctx) => {
    if (data.joinedBefore === "Yes" && !data.joinedBeforeDetail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["joinedBeforeDetail"],
        message: "Please specify which year and ACTSmart program you joined",
      });
    }
    if (data.university === "Other" && !data.universityOther) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["universityOther"],
        message: "Please specify your primary university",
      });
    }
    if (data.startupRole === "Other" && !data.startupRoleOther) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["startupRoleOther"],
        message: "Please specify your startup role",
      });
    }
    if (data.industryInterest === "Other" && !data.industryInterestOther) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["industryInterestOther"],
        message: "Please specify the industry",
      });
    }
    if (data.hasCurrentPrograms === "Yes" && !data.currentProgramsDetail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["currentProgramsDetail"],
        message: "Please list the program(s) and your role",
      });
    }
    if (data.hasPastPrograms === "Yes" && !data.pastProgramsDetail) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["pastProgramsDetail"],
        message: "Please list past program(s) and describe your achievements",
      });
    }

    if (data.registrationType === "Individual") {
      if (!data.openToMatch) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["openToMatch"],
          message: "Please indicate whether you are open to teammate matching",
        });
      }
      if (!data.programGoals || data.programGoals.length < 15) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["programGoals"],
          message: "Please describe what you hope to achieve through this program (max 100 words)",
        });
      } else if (wordCount(data.programGoals) > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["programGoals"],
          message: "Must be 100 words or fewer",
        });
      }
    }

    if (data.registrationType === "Team") {
      if (!data.revenueModel || data.revenueModel.length < 10) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["revenueModel"],
          message: "Please describe how you plan to make money (max 100 words)",
        });
      } else if (wordCount(data.revenueModel) > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["revenueModel"],
          message: "Must be 100 words or fewer",
        });
      }

      if (!data.teamProgress || data.teamProgress.length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["teamProgress"],
          message: 'Please describe your progress so far (write "None yet" if just starting)',
        });
      } else if (wordCount(data.teamProgress) > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["teamProgress"],
          message: "Must be 100 words or fewer",
        });
      }

      if (!data.whyJoinTeam || data.whyJoinTeam.length < 20) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["whyJoinTeam"],
          message: "Please provide at least three specific reasons for joining (max 100 words)",
        });
      } else if (wordCount(data.whyJoinTeam) > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["whyJoinTeam"],
          message: "Must be 100 words or fewer",
        });
      }

      if (!data.whySelectTeam || data.whySelectTeam.length < 20) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["whySelectTeam"],
          message: "Please provide at least three specific reasons to select your team (max 100 words)",
        });
      } else if (wordCount(data.whySelectTeam) > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["whySelectTeam"],
          message: "Must be 100 words or fewer",
        });
      }

      if (!data.teamName || data.teamName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["teamName"],
          message: "Team name is required",
        });
      }
      if (!data.teamSize || data.teamSize < 2 || data.teamSize > 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["teamSize"],
          message: "Team size must be between 2 and 4 members",
        });
      }
      if (!data.teamOrigin || data.teamOrigin.length < 10) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["teamOrigin"],
          message: "Please describe how your team came together (max 75 words)",
        });
      } else if (wordCount(data.teamOrigin) > 75) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["teamOrigin"],
          message: "Must be 75 words or fewer",
        });
      }
      if (!data.teamSkillsGaps || data.teamSkillsGaps.length < 10) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["teamSkillsGaps"],
          message: "Please describe your team skills and any gaps (max 100 words)",
        });
      } else if (wordCount(data.teamSkillsGaps) > 100) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["teamSkillsGaps"],
          message: "Must be 100 words or fewer",
        });
      }
      if (!data.teamCommitted) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["teamCommitted"],
          message: "Please confirm whether every team member is committed to the full program",
        });
      }
      if (!data.hoursPerWeek) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["hoursPerWeek"],
          message: "Please specify how many hours per week each member can dedicate",
        });
      }
      const expectedMembers = (data.teamSize || 2) - 1;
      if (!data.members || data.members.length !== expectedMembers) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["members"],
          message: `Please provide complete details for all ${expectedMembers} additional team member(s)`,
        });
      }
      if (!data.consentTeamAgreement) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["consentTeamAgreement"],
          message: "You must confirm every team member has agreed to be included",
        });
      }
    }
  });

export type StudentFormData = z.infer<typeof StudentFormSchema>;
