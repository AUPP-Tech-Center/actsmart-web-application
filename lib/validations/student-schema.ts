import { z } from "zod";

export const TeamMemberSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  gender: z.string().min(1, "Gender is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(5, "Telegram number is required"),
  university: z.string().min(2, "University is required"),
  major: z.string().min(2, "Major is required"),
  yearOfStudy: z.string().min(1, "Year of study is required"),
  role: z.string().min(1, "Role is required"),
  background: z.string().min(10, "Background description is required (min 10 characters)"),
  coreSkills: z.string().min(10, "Core skills description is required"),
  currentPrograms: z.string().optional(),
  pastPrograms: z.string().optional(),
  disabilityStatus: z.string().optional(),
  disabilityDetail: z.string().optional(),
  accessibilityNeeds: z.string().optional(),
});

export const StudentFormSchema = z.object({
  // Section 2: Type of Registration
  registrationType: z.enum(["Individual", "Team"], {
    required_error: "Please select whether you are applying as an Individual or Team",
  }),
  hearAbout: z.string().optional(),
  hearAboutOther: z.string().optional(),
  joinedBefore: z.string().min(1, "Please answer if you have joined before"),
  joinedBeforeDetail: z.string().optional(),

  // Section 3: Individual Profile / Team Leader Profile
  fullName: z.string().min(2, "Full name is required"),
  gender: z.string().min(1, "Please select your gender"),
  email: z.string().email("Please provide a valid email address"),
  phone: z.string().min(6, "Valid Telegram phone number is required"),
  province: z.string().min(1, "Please select your province or city"),
  university: z.string().min(1, "Please select your primary university"),
  universityOther: z.string().optional(),
  major: z.string().min(2, "Major is required"),
  yearOfStudy: z.string().min(1, "Please select your year of study"),
  expectedGraduation: z.string().min(4, "Expected graduation year is required"),
  secondaryUniversity: z.string().optional(),
  currentJob: z.string().optional(),
  linkedinUrl: z.string().optional(),
  background: z
    .string()
    .min(30, "Please describe your background (minimum 30 characters, max 200 words)"),
  startupRole: z.string().min(1, "Please select your core role"),
  startupRoleOther: z.string().optional(),
  coreSkills: z
    .string()
    .min(20, "Please describe your specific skills and an example application"),
  hasCurrentPrograms: z.string().min(1, "Please specify current program participation"),
  currentProgramsDetail: z.string().optional(),
  hasPastPrograms: z.string().min(1, "Please specify past program participation"),
  pastProgramsDetail: z.string().optional(),

  // Individual-specific matching
  openToMatch: z.string().optional(),
  matchSkillsNeeded: z.string().optional(),
  industryInterest: z.string().min(1, "Please select your industry of interest"),

  // Disability & Accessibility (optional, confidential)
  disabilityStatus: z.string().optional(),
  disabilityTypes: z.array(z.string()).optional(),
  disabilityTypeOther: z.string().optional(),
  accessibilityNeeds: z.string().optional(),

  // Individual Idea Questions (Section 3 Part 2) - conditional
  ideaName: z.string().optional(),
  ideaDescription: z.string().optional(),
  problemStatement: z.string().optional(),
  targetUsers: z.string().optional(),
  solution: z.string().optional(),
  differentiation: z.string().optional(),
  stage: z.string().optional(),
  programGoals: z.string().optional(),

  // Team Specific Questions (Section 4 & 5) - conditional
  teamName: z.string().optional(),
  teamSize: z.coerce.number().min(2).max(4).optional(),
  teamOrigin: z.string().optional(),
  teamSkillsGaps: z.string().optional(),
  hoursPerWeek: z.string().optional(),
  revenueModel: z.string().optional(),
  teamProgress: z.string().optional(),
  whyJoinTeam: z.string().optional(),
  whySelectTeam: z.string().optional(),
  businessPlanUrl: z.string().optional(),
  members: z.array(TeamMemberSchema).optional(),

  // Section 6: Commitments
  availOrientation: z.boolean().refine((val) => val === true, {
    message: "You must confirm availability for the orientation",
  }),
  availHackathon: z.boolean().refine((val) => val === true, {
    message: "You must confirm availability for the hackathon",
  }),
  availIncubation: z.boolean().refine((val) => val === true, {
    message: "You must confirm availability for the incubation phase",
  }),
  attendanceExplanation: z.string().optional(),

  // Section 7: Consent & Agreements
  consentTrueInfo: z.boolean().refine((val) => val === true, {
    message: "You must confirm that all information is true",
  }),
  consentDisqualification: z.boolean().refine((val) => val === true, {
    message: "You must acknowledge the disqualification terms",
  }),
  consentDataCollection: z.boolean().refine((val) => val === true, {
    message: "Consent to data collection is required",
  }),
  consentProgramCommit: z.boolean().refine((val) => val === true, {
    message: "Commitment to the program schedule is required",
  }),
  consentMediaPromo: z.boolean().optional(),
  consentTeamAgreement: z.boolean().optional(),

  signatureName: z.string().min(2, "Full typed signature is required"),

  // Anti-spam honeypot
  website_hp: z.string().max(0, "Invalid submission").optional(),
});

export type StudentFormData = z.infer<typeof StudentFormSchema>;
