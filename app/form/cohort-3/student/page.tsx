"use client";

import React, { useMemo, useRef, useState } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Card, CardHeader, SectionGroup } from "@/components/ui/Card";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea, countWords } from "@/components/ui/Textarea";
import { RadioGroup } from "@/components/ui/RadioGroup";
import { Checkbox } from "@/components/ui/Checkbox";
import { TurnstileWidget } from "@/components/ui/TurnstileWidget";
import { SuccessScreen } from "@/components/form/SuccessScreen";
import { FormProgressBar, ProgressStep } from "@/components/form/FormProgressBar";
import {
  COHORT_3_CONFIG,
  CAMBODIA_PROVINCES,
  CAMBODIAN_UNIVERSITIES,
  STUDENT_YEAR_OF_STUDY,
  EXPECTED_GRADUATION_YEARS,
  STARTUP_INDUSTRIES,
  STARTUP_STAGES,
  TEAM_ROLES,
  HEAR_CHANNELS,
  DISABILITY_TYPES,
} from "@/config/cohorts";

interface MemberData {
  fullName: string;
  gender: string;
  email: string;
  phone: string;
  university: string;
  universityOther: string;
  major: string;
  yearOfStudy: string;
  yearOfStudyOther: string;
  role: string;
  roleOther: string;
  background: string;
  coreSkills: string;
  hasCurrentPrograms: string;
  currentProgramsDetail: string;
  hasPastPrograms: string;
  pastProgramsDetail: string;
  disabilityStatus: string;
  disabilityTypes: string[];
  disabilityTypeOther: string;
  accessibilityNeeds: string;
}

function createEmptyMember(): MemberData {
  return {
    fullName: "",
    gender: "",
    email: "",
    phone: "",
    university: "",
    universityOther: "",
    major: "",
    yearOfStudy: "",
    yearOfStudyOther: "",
    role: "",
    roleOther: "",
    background: "",
    coreSkills: "",
    hasCurrentPrograms: "",
    currentProgramsDetail: "",
    hasPastPrograms: "",
    pastProgramsDetail: "",
    disabilityStatus: "",
    disabilityTypes: [],
    disabilityTypeOther: "",
    accessibilityNeeds: "",
  };
}

export default function StudentRegistrationPage() {
  const track = COHORT_3_CONFIG.tracks.student;
  const errorBannerRef = useRef<HTMLDivElement>(null);

  // Section 2: Type of Registration
  const [registrationType, setRegistrationType] = useState<"Individual" | "Team">("Individual");
  const [hearAbout, setHearAbout] = useState<string[]>([]);
  const [hearAboutOther, setHearAboutOther] = useState("");
  const [joinedBefore, setJoinedBefore] = useState("");
  const [joinedBeforeDetail, setJoinedBeforeDetail] = useState("");

  // Applicant Profile (Individual B1–B19 / Team Leader D6–D19)
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [province, setProvince] = useState("");
  const [university, setUniversity] = useState("");
  const [universityOther, setUniversityOther] = useState("");
  const [major, setMajor] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState("");
  const [yearOfStudyOther, setYearOfStudyOther] = useState("");
  const [expectedGraduation, setExpectedGraduation] = useState("");
  const [secondaryUniversity, setSecondaryUniversity] = useState("");
  const [currentJob, setCurrentJob] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [background, setBackground] = useState("");
  const [startupRole, setStartupRole] = useState("");
  const [startupRoleOther, setStartupRoleOther] = useState("");
  const [coreSkills, setCoreSkills] = useState("");
  const [hasCurrentPrograms, setHasCurrentPrograms] = useState("");
  const [currentProgramsDetail, setCurrentProgramsDetail] = useState("");
  const [hasPastPrograms, setHasPastPrograms] = useState("");
  const [pastProgramsDetail, setPastProgramsDetail] = useState("");
  const [openToMatch, setOpenToMatch] = useState("");
  const [matchSkillsNeeded, setMatchSkillsNeeded] = useState("");
  const [industryInterest, setIndustryInterest] = useState("");
  const [industryInterestOther, setIndustryInterestOther] = useState("");

  // Disability & Accessibility (Applicant / Leader)
  const [disabilityStatus, setDisabilityStatus] = useState("");
  const [disabilityTypes, setDisabilityTypes] = useState<string[]>([]);
  const [disabilityTypeOther, setDisabilityTypeOther] = useState("");
  const [accessibilityNeeds, setAccessibilityNeeds] = useState("");

  // Idea / Tech Startup (B20–B27 for Individual; C1–C13 for Team)
  const [ideaName, setIdeaName] = useState("");
  const [ideaDescription, setIdeaDescription] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [targetUsers, setTargetUsers] = useState("");
  const [solution, setSolution] = useState("");
  const [differentiation, setDifferentiation] = useState("");
  const [stage, setStage] = useState("");
  const [programGoals, setProgramGoals] = useState("");

  // Team Specifics (C7, C10–C13, D1–D5, E1–E12)
  const [revenueModel, setRevenueModel] = useState("");
  const [teamProgress, setTeamProgress] = useState("");
  const [whyJoinTeam, setWhyJoinTeam] = useState("");
  const [whySelectTeam, setWhySelectTeam] = useState("");
  const [businessPlanUrl, setBusinessPlanUrl] = useState("");

  const [teamName, setTeamName] = useState("");
  const [teamSize, setTeamSize] = useState<number>(2);
  const [teamOrigin, setTeamOrigin] = useState("");
  const [teamSkillsGaps, setTeamSkillsGaps] = useState("");
  const [teamCommitted, setTeamCommitted] = useState("");
  const [hoursPerWeek, setHoursPerWeek] = useState("");
  const [members, setMembers] = useState<MemberData[]>([createEmptyMember()]);

  // Section 6: Availability Commitment
  const [availOrientation, setAvailOrientation] = useState(false);
  const [availHackathon, setAvailHackathon] = useState(false);
  const [availIncubation, setAvailIncubation] = useState(false);
  const [attendanceExplanation, setAttendanceExplanation] = useState("");

  // Section 7: Consent & Agreement
  const [consentAgreed, setConsentAgreed] = useState(false);
  const [signatureName, setSignatureName] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  // Submission UI States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [successData, setSuccessData] = useState<{
    registrationId: string;
    submittedAt: string;
  } | null>(null);

  const toggleHearChannel = (channel: string) => {
    setHearAbout((prev) =>
      prev.includes(channel) ? prev.filter((c) => c !== channel) : [...prev, channel]
    );
  };

  const toggleDisabilityType = (type: string) => {
    setDisabilityTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  const handleTeamSizeChange = (newSize: number) => {
    setTeamSize(newSize);
    const neededAdditional = newSize - 1; // Team leader is Member 1
    setMembers((prev) => {
      const next = [...prev];
      while (next.length < neededAdditional) {
        next.push(createEmptyMember());
      }
      if (next.length > neededAdditional) {
        next.splice(neededAdditional);
      }
      return next;
    });
  };

  const updateMember = <K extends keyof MemberData>(
    index: number,
    field: K,
    val: MemberData[K]
  ) => {
    setMembers((prev) => {
      const updated = [...prev];
      const nextMember = { ...updated[index], [field]: val };
      if (field === "disabilityStatus" && val !== "Yes") {
        nextMember.disabilityTypes = [];
        nextMember.disabilityTypeOther = "";
      }
      updated[index] = nextMember;
      return updated;
    });
  };

  const toggleMemberDisability = (index: number, type: string) => {
    setMembers((prev) => {
      const updated = [...prev];
      const current = updated[index].disabilityTypes;
      updated[index] = {
        ...updated[index],
        disabilityTypes: current.includes(type)
          ? current.filter((t) => t !== type)
          : [...current, type],
      };
      return updated;
    });
  };

  const getError = (key: string) => fieldErrors[key]?.[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    setFieldErrors({});

    const payload = {
      formType: "student",
      cohortId: "cohort-3",
      registrationType,
      hearAbout,
      hearAboutOther,
      joinedBefore,
      joinedBeforeDetail,

      fullName,
      gender,
      email,
      phone,
      province,
      university,
      universityOther,
      major,
      yearOfStudy,
      yearOfStudyOther,
      expectedGraduation,
      secondaryUniversity,
      currentJob,
      linkedinUrl,
      background,
      startupRole,
      startupRoleOther,
      coreSkills,
      hasCurrentPrograms,
      currentProgramsDetail,
      hasPastPrograms,
      pastProgramsDetail,
      openToMatch: registrationType === "Individual" ? openToMatch : undefined,
      matchSkillsNeeded: registrationType === "Individual" ? matchSkillsNeeded : undefined,
      industryInterest,
      industryInterestOther,

      disabilityStatus,
      disabilityTypes: disabilityStatus === "Yes" ? disabilityTypes : [],
      disabilityTypeOther: disabilityStatus === "Yes" ? disabilityTypeOther : "",
      accessibilityNeeds,

      ideaName,
      ideaDescription,
      problemStatement,
      targetUsers,
      solution,
      differentiation,
      stage,
      programGoals: registrationType === "Individual" ? programGoals : undefined,

      revenueModel: registrationType === "Team" ? revenueModel : undefined,
      teamProgress: registrationType === "Team" ? teamProgress : undefined,
      whyJoinTeam: registrationType === "Team" ? whyJoinTeam : undefined,
      whySelectTeam: registrationType === "Team" ? whySelectTeam : undefined,
      businessPlanUrl: registrationType === "Team" ? businessPlanUrl : undefined,

      teamName: registrationType === "Team" ? teamName : undefined,
      teamSize: registrationType === "Team" ? teamSize : undefined,
      teamOrigin: registrationType === "Team" ? teamOrigin : undefined,
      teamSkillsGaps: registrationType === "Team" ? teamSkillsGaps : undefined,
      teamCommitted: registrationType === "Team" ? teamCommitted : undefined,
      hoursPerWeek: registrationType === "Team" ? hoursPerWeek : undefined,
      members: registrationType === "Team" ? members : undefined,

      availOrientation,
      availHackathon,
      availIncubation,
      attendanceExplanation,

      consentAgreed,
      signatureName,

      turnstileToken,
      website_hp: honeypot,
    };

    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let result: {
        success?: boolean;
        error?: string;
        fieldErrors?: Record<string, string[]>;
        registrationId?: string;
        submittedAt?: string;
      } | null = null;
      try {
        result = await res.json();
      } catch {
        result = null;
      }

      if (!res.ok || !result?.success || !result.registrationId) {
        setSubmitError(
          result?.error ||
            (res.status >= 500
              ? "Server error while submitting your application. Please try again shortly."
              : "Please review the highlighted fields below.")
        );
        if (result?.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        setTurnstileToken("");
        setTurnstileResetKey((k) => k + 1);
        requestAnimationFrame(() => {
          errorBannerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
          errorBannerRef.current?.focus();
        });
        return;
      }

      setSuccessData({
        registrationId: result.registrationId,
        submittedAt: result.submittedAt || new Date().toISOString(),
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Submission failed:", err);
      setTurnstileToken("");
      setTurnstileResetKey((k) => k + 1);
      setSubmitError("Network or server connection failed. Please try again.");
      requestAnimationFrame(() => {
        errorBannerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        errorBannerRef.current?.focus();
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reusable Profile Fields Block (used as Section 3 for Individuals, Section 4 Part 2 for Team Leaders)
  const renderApplicantProfileFields = (isLeader: boolean) => {
    const q = (indNum: number, leaderNum: number) =>
      isLeader ? `4.${leaderNum}` : `3.${indNum}`;
    return (
      <>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
          <FormField
            label={`${q(1, 7)} Full Name`}
            htmlFor="student-fullName"
            required
            error={getError("fullName")}
          >
            <Input
              id="student-fullName"
              name="fullName"
              autoComplete="name"
              placeholder="e.g. Sokha Chan"
              value={fullName}
              hasError={Boolean(getError("fullName"))}
              onChange={(e) => setFullName(e.target.value)}
            />
          </FormField>

          <FormField
            label={`${q(2, 8)} Gender`}
            htmlFor="student-gender"
            required
            error={getError("gender")}
          >
            <Select
              id="student-gender"
              name="gender"
              options={["Female", "Male", "Prefer not to say", "Other"]}
              value={gender}
              hasError={Boolean(getError("gender"))}
              onChange={(e) => setGender(e.target.value)}
              placeholder="Select gender..."
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
          <FormField
            label={`${q(3, 9)} Email Address`}
            htmlFor="student-email"
            required
            error={getError("email")}
          >
            <Input
              id="student-email"
              name="email"
              type="email"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="e.g. sokha@gmail.com"
              value={email}
              hasError={Boolean(getError("email"))}
              onChange={(e) => setEmail(e.target.value)}
            />
          </FormField>

          <FormField
            label={`${q(4, 10)} Phone Number (Telegram Number)`}
            htmlFor="student-phone"
            required
            description="Used for interview notifications and cohort updates."
            error={getError("phone")}
          >
            <Input
              id="student-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="e.g. 012 345 678"
              value={phone}
              hasError={Boolean(getError("phone"))}
              onChange={(e) => setPhone(e.target.value)}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
          <FormField
            label={`${q(5, 11)} Province or City You Are From`}
            htmlFor="student-province"
            required
            error={getError("province")}
          >
            <Select
              id="student-province"
              name="province"
              options={CAMBODIA_PROVINCES}
              value={province}
              hasError={Boolean(getError("province"))}
              onChange={(e) => setProvince(e.target.value)}
              placeholder="Select province or city..."
            />
          </FormField>

          <FormField
            label={`${q(6, 12)} Primary University`}
            htmlFor="student-university"
            required
            error={getError("university") || getError("universityOther")}
          >
            <Select
              id="student-university"
              name="university"
              options={CAMBODIAN_UNIVERSITIES}
              value={university}
              hasError={Boolean(getError("university"))}
              onChange={(e) => setUniversity(e.target.value)}
              placeholder="Select university..."
            />
            {university === "Other" && (
              <Input
                className="mt-2"
                placeholder="Please specify university name"
                value={universityOther}
                hasError={Boolean(getError("universityOther"))}
                onChange={(e) => setUniversityOther(e.target.value)}
              />
            )}
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4">
          <FormField
            label={`${q(7, 13)} Major`}
            htmlFor="student-major"
            required
            error={getError("major")}
          >
            <Input
              id="student-major"
              name="major"
              placeholder="e.g. Computer Science"
              value={major}
              hasError={Boolean(getError("major"))}
              onChange={(e) => setMajor(e.target.value)}
            />
          </FormField>

          <FormField
            label={`${q(8, 14)} Year of Study`}
            htmlFor="student-year"
            required
            error={getError("yearOfStudy") || getError("yearOfStudyOther")}
          >
            <Select
              id="student-year"
              name="yearOfStudy"
              options={STUDENT_YEAR_OF_STUDY}
              value={yearOfStudy}
              hasError={Boolean(getError("yearOfStudy"))}
              onChange={(e) => setYearOfStudy(e.target.value)}
              placeholder="Select year..."
            />
            {yearOfStudy === "Other" && (
              <Input
                className="mt-2"
                placeholder="Specify current academic level"
                value={yearOfStudyOther}
                hasError={Boolean(getError("yearOfStudyOther"))}
                onChange={(e) => setYearOfStudyOther(e.target.value)}
              />
            )}
            {(yearOfStudy === "Year 1" || yearOfStudy === "Year 2") && (
              <p className="text-[11px] text-brand-muted mt-1.5 bg-brand-skyLight/60 border border-brand-line rounded-md px-2.5 py-1.5">
                Note: Cohort 3 eligibility prioritizes university students in 3rd year or above.
              </p>
            )}
          </FormField>

          <FormField
            label={`${q(9, 15)} Expected Graduation Year`}
            htmlFor="student-grad"
            required
            error={getError("expectedGraduation")}
          >
            <Select
              id="student-grad"
              name="expectedGraduation"
              options={EXPECTED_GRADUATION_YEARS}
              value={expectedGraduation}
              hasError={Boolean(getError("expectedGraduation"))}
              onChange={(e) => setExpectedGraduation(e.target.value)}
              placeholder="Select year..."
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
          <FormField
            label={`${q(10, 16)} Secondary University, Major and Year`}
            htmlFor="student-secondaryUniv"
            required={isLeader}
            optional={!isLeader}
            description={
              isLeader
                ? 'Required for Team Leaders. Enter "N/A" if you are not pursuing a second degree.'
                : undefined
            }
            error={getError("secondaryUniversity")}
          >
            <Input
              id="student-secondaryUniv"
              name="secondaryUniversity"
              placeholder={
                isLeader
                  ? 'Second degree details, or "N/A"'
                  : "If pursuing a second degree"
              }
              value={secondaryUniversity}
              hasError={Boolean(getError("secondaryUniversity"))}
              onChange={(e) => setSecondaryUniversity(e.target.value)}
            />
          </FormField>

          <FormField
            label={`${q(11, 17)} Current Internship or Part-Time Job`}
            htmlFor="student-currentJob"
            optional
            description="Organization and position."
          >
            <Input
              id="student-currentJob"
              name="currentJob"
              placeholder="e.g. Junior Analyst at XYZ"
              value={currentJob}
              onChange={(e) => setCurrentJob(e.target.value)}
            />
          </FormField>
        </div>

        <FormField
          label={`${q(12, 18)} LinkedIn or Portfolio Link`}
          htmlFor="student-linkedin"
          required={isLeader}
          optional={!isLeader}
          error={getError("linkedinUrl")}
        >
          <Input
            id="student-linkedin"
            name="linkedinUrl"
            type="url"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="https://linkedin.com/in/username"
            value={linkedinUrl}
            hasError={Boolean(getError("linkedinUrl"))}
            onChange={(e) => setLinkedinUrl(e.target.value)}
          />
        </FormField>

        <FormField
          label={`${q(13, 19)} Personal and Professional Background`}
          htmlFor="student-background"
          required
          description={
            <span>
              Describe your academic background, professional experience, and volunteer involvement. For each experience, include: <strong>organization/institution name</strong>, <strong>timeline/duration</strong> (e.g. 2023–2025 or 6 months), <strong>role and responsibilities</strong>, and <strong>key lessons learned or skills gained</strong>.
            </span>
          }
          maxWords={200}
          currentWords={countWords(background)}
          error={getError("background")}
        >
          <Textarea
            id="student-background"
            name="background"
            rows={4}
            placeholder="Organization, timeline, responsibilities, and key skills gained..."
            value={background}
            hasError={Boolean(getError("background"))}
            onChange={(e) => setBackground(e.target.value)}
          />
        </FormField>

        <FormField
          label={`${q(14, 20)} Your Role in a Startup Team`}
          htmlFor="student-role"
          required
          error={getError("startupRole") || getError("startupRoleOther")}
        >
          <Select
            id="student-role"
            name="startupRole"
            options={TEAM_ROLES}
            value={startupRole}
            hasError={Boolean(getError("startupRole"))}
            onChange={(e) => setStartupRole(e.target.value)}
            placeholder="Select your role..."
          />
          {startupRole === "Other" && (
            <Input
              className="mt-2"
              placeholder="Please specify your role..."
              value={startupRoleOther}
              hasError={Boolean(getError("startupRoleOther"))}
              onChange={(e) => setStartupRoleOther(e.target.value)}
            />
          )}
        </FormField>

        <FormField
          label={`${q(15, 21)} Your Core Role and Skills`}
          htmlFor="student-skills"
          required
          description={`Based on the role you selected in ${q(14, 20)}, describe your specific skills in that area. Give at least one concrete example of when you applied them successfully.`}
          maxWords={100}
          currentWords={countWords(coreSkills)}
          error={getError("coreSkills")}
        >
          <Textarea
            id="student-skills"
            name="coreSkills"
            rows={3}
            placeholder="Describe your concrete skills and at least one successful example..."
            value={coreSkills}
            hasError={Boolean(getError("coreSkills"))}
            onChange={(e) => setCoreSkills(e.target.value)}
          />
        </FormField>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
          <FormField
            label={`${q(16, 22)} Are you currently participating in any business-related program?`}
            htmlFor="student-currProg"
            required
            error={getError("hasCurrentPrograms") || getError("currentProgramsDetail")}
          >
            <Select
              id="student-currProg"
              name="hasCurrentPrograms"
              options={["No", "Yes"]}
              value={hasCurrentPrograms}
              hasError={Boolean(getError("hasCurrentPrograms"))}
              onChange={(e) => setHasCurrentPrograms(e.target.value)}
              placeholder="Select Yes or No..."
            />
            {hasCurrentPrograms === "Yes" && (
              <Input
                className="mt-2"
                placeholder="List the program(s) and your role"
                value={currentProgramsDetail}
                hasError={Boolean(getError("currentProgramsDetail"))}
                onChange={(e) => setCurrentProgramsDetail(e.target.value)}
              />
            )}
          </FormField>

          <FormField
            label={`${q(17, 23)} Have you participated in any business-related program in the past?`}
            htmlFor="student-pastProg"
            required
            error={getError("hasPastPrograms") || getError("pastProgramsDetail")}
          >
            <Select
              id="student-pastProg"
              name="hasPastPrograms"
              options={["No", "Yes"]}
              value={hasPastPrograms}
              hasError={Boolean(getError("hasPastPrograms"))}
              onChange={(e) => setHasPastPrograms(e.target.value)}
              placeholder="Select Yes or No..."
            />
            {hasPastPrograms === "Yes" && (
              <Textarea
                className="mt-2"
                rows={2}
                placeholder="List the program(s) and describe your achievements or key outcomes"
                value={pastProgramsDetail}
                hasError={Boolean(getError("pastProgramsDetail"))}
                onChange={(e) => setPastProgramsDetail(e.target.value)}
              />
            )}
          </FormField>
        </div>

        {!isLeader && (
          <>
            <FormField
              label="3.18 Are you open to being matched with teammates from other universities?"
              htmlFor="student-match"
              required
              error={getError("openToMatch") || getError("matchSkillsNeeded")}
            >
              <Select
                id="student-match"
                name="openToMatch"
                options={["Yes", "No"]}
                value={openToMatch}
                hasError={Boolean(getError("openToMatch"))}
                onChange={(e) => setOpenToMatch(e.target.value)}
                placeholder="Select Yes or No..."
              />
              {openToMatch === "Yes" && (
                <Input
                  className="mt-2"
                  placeholder="If yes, what skills are you looking for in teammates?"
                  value={matchSkillsNeeded}
                  hasError={Boolean(getError("matchSkillsNeeded"))}
                  onChange={(e) => setMatchSkillsNeeded(e.target.value)}
                />
              )}
            </FormField>

            <FormField
              label="3.19 Which digital topic or industry are you most interested in?"
              htmlFor="student-industry"
              required
              error={getError("industryInterest") || getError("industryInterestOther")}
            >
              <Select
                id="student-industry"
                name="industryInterest"
                options={STARTUP_INDUSTRIES}
                value={industryInterest}
                hasError={Boolean(getError("industryInterest"))}
                onChange={(e) => setIndustryInterest(e.target.value)}
                placeholder="Select industry..."
              />
              {industryInterest === "Other" && (
                <Input
                  className="mt-2"
                  placeholder="Please specify industry..."
                  value={industryInterestOther}
                  hasError={Boolean(getError("industryInterestOther"))}
                  onChange={(e) => setIndustryInterestOther(e.target.value)}
                />
              )}
            </FormField>
          </>
        )}

        {/* Disability & Accessibility (Optional — PDF p. 6 / p. 10) */}
        <div className="mt-6 pt-5 border-t border-brand-lineLight">
          <h4 className="text-xs font-bold uppercase tracking-wider text-brand-blue mb-1">
            Disability and Accessibility (Optional)
          </h4>
          <p className="text-xs text-brand-muted leading-relaxed mb-4">
            We ask this to understand who we&apos;re reaching and to make our programs more inclusive. Your answer is confidential, won&apos;t affect your selection, and is only used for planning and reporting in aggregate.
          </p>

          <div className="space-y-3">
            <FormField
              label={`${q(20, 24)} Do you identify as a person with a disability?`}
              htmlFor="student-disabilityStatus"
              optional
            >
              <Select
                id="student-disabilityStatus"
                options={["Yes", "No", "Prefer not to say"]}
                value={disabilityStatus}
                onChange={(e) => {
                  const val = e.target.value;
                  setDisabilityStatus(val);
                  if (val !== "Yes") {
                    setDisabilityTypes([]);
                    setDisabilityTypeOther("");
                  }
                }}
                placeholder="Select..."
              />
            </FormField>

            {disabilityStatus === "Yes" && (
              <FormField
                asFieldset
                label="If yes, which best describes your disability? (Select all that apply)"
                optional
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-3 border-l-2 border-brand-line">
                  {DISABILITY_TYPES.map((item) => (
                    <Checkbox
                      key={item}
                      label={item}
                      checked={disabilityTypes.includes(item)}
                      onChange={() => toggleDisabilityType(item)}
                    />
                  ))}
                </div>
                {disabilityTypes.includes("Other") && (
                  <Input
                    className="mt-2"
                    placeholder="Please specify..."
                    value={disabilityTypeOther}
                    onChange={(e) => setDisabilityTypeOther(e.target.value)}
                  />
                )}
              </FormField>
            )}

            <FormField
              label={`${q(21, 25)} Is there anything we should arrange so you can fully take part?`}
              htmlFor="student-accessibilityNeeds"
              optional
              description="Examples: wheelchair access, sign language interpreter, materials in large print, a quiet space, extra time."
            >
              <Input
                id="student-accessibilityNeeds"
                placeholder="Optional accommodation arrangements..."
                value={accessibilityNeeds}
                onChange={(e) => setAccessibilityNeeds(e.target.value)}
              />
            </FormField>
          </div>
        </div>
      </>
    );
  };

  const progressSteps = useMemo<ProgressStep[]>(
    () =>
      registrationType === "Team"
        ? [
            { id: "section-1", number: 1, shortLabel: "About", title: "About ACTSmart" },
            { id: "section-2", number: 2, shortLabel: "Register", title: "Type of Registration" },
            { id: "section-3", number: 3, shortLabel: "Startup", title: "About Your Tech Startup" },
            { id: "section-4", number: 4, shortLabel: "Team", title: "Team Information" },
            { id: "section-5", number: 5, shortLabel: "Schedule", title: "Availability Commitment" },
            { id: "section-6", number: 6, shortLabel: "Consent", title: "Consent and Agreement" },
          ]
        : [
            { id: "section-1", number: 1, shortLabel: "About", title: "About ACTSmart" },
            { id: "section-2", number: 2, shortLabel: "Register", title: "Type of Registration" },
            { id: "section-3", number: 3, shortLabel: "Profile", title: "Individual Applicant Profile" },
            { id: "section-4", number: 4, shortLabel: "Idea", title: "About Your Idea" },
            { id: "section-5", number: 5, shortLabel: "Schedule", title: "Availability Commitment" },
            { id: "section-6", number: 6, shortLabel: "Consent", title: "Consent and Agreement" },
          ],
    [registrationType]
  );

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col font-sans">
      <Header
        currentTrack="student"
        bottomBar={!successData ? <FormProgressBar steps={progressSteps} accent="blue" /> : undefined}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 sm:py-12">
        {successData ? (
          <Card className="card-success">
            <SuccessScreen
              registrationId={successData.registrationId}
              applicantName={fullName || (registrationType === "Team" ? teamName : "Applicant")}
              trackName="Student Startup Program"
              submittedAt={successData.submittedAt}
              onReset={() => {
                setSuccessData(null);
                setTurnstileToken("");
                setTurnstileResetKey((k) => k + 1);
              }}
            />
          </Card>
        ) : (
          <Card>
            {/* Section 1: About ACTSmart */}
            <CardHeader id="section-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-brand-blue text-center mb-6">
                {track.name}
              </h1>

              <div className="text-left space-y-4 mb-2">
                <div className="border-l-4 border-brand-green pl-3.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-brand-blue mb-1">
                    About the ACTSmart Incubation Program
                  </h3>
                  <p className="text-sm text-brand-muted leading-relaxed">
                    {COHORT_3_CONFIG.description} Through expert guidance, hands-on support, and a strong entrepreneurial network, participants will refine their business models, enhance their market strategies, and access key funding opportunities.
                  </p>
                </div>

                {/* Eligibility Criteria */}
                <div className="bg-brand-skyLight/50 border border-brand-line rounded-xl p-4 text-xs text-brand-body">
                  <h4 className="font-bold text-brand-blue uppercase tracking-wider mb-2">
                    Eligibility Criteria
                  </h4>
                  <ul className="space-y-1.5 text-brand-muted list-disc list-inside">
                    {track.eligibility.map((item, idx) => (
                      <li key={idx}>
                        <span className="text-brand-body">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* How to Apply */}
                <div className="bg-gray-50 border border-brand-line rounded-xl p-4 text-xs text-brand-body space-y-1.5">
                  <h4 className="font-bold text-brand-blue uppercase tracking-wider mb-1">
                    How to Apply
                  </h4>
                  <p className="text-brand-muted leading-relaxed">
                    <strong className="text-brand-blue">Individual:</strong> You must apply with your idea. Complete Section 3 (Individual Applicant Profile), Section 4 (About Your Idea), Section 5 (Availability Commitment), and Section 6 (Consent and Agreement).
                  </p>
                  <p className="text-brand-muted leading-relaxed">
                    <strong className="text-brand-blue">Team:</strong> You must apply with an idea. Only one application form is submitted for the whole team, completed by the team leader. Complete Section 3 (About Your Tech Startup), Section 4 (Team Information), Section 5 (Availability Commitment), and Section 6 (Consent and Agreement).
                  </p>
                </div>

                {/* Key Dates */}
                <div className="bg-gray-50 border border-brand-line rounded-xl p-4 text-xs text-brand-body">
                  <h4 className="font-bold text-brand-blue uppercase tracking-wider mb-2">
                    Key Dates
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-brand-muted">
                    {track.dates.map((d, i) => (
                      <div key={i} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-green mt-1.5 shrink-0" aria-hidden="true" />
                        <span>
                          <strong className="text-brand-body">{d.label}:</strong> {d.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Contact Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {track.contacts.map((c, i) => (
                    <div key={i} className="bg-brand-surface border border-brand-line rounded-xl p-3.5 text-xs">
                      <div className="font-bold text-brand-blue">{c.name}</div>
                      <div className="text-brand-muted mb-1">{c.role}</div>
                      <div className="text-brand-body space-y-0.5">
                        <div>
                          Email:{" "}
                          <a href={`mailto:${c.email}`} className="text-brand-blue hover:underline">
                            {c.email}
                          </a>
                        </div>
                        <div>
                          Phone:{" "}
                          <a href={`tel:${c.phone}`} className="text-brand-blue hover:underline">
                            {c.phone}
                          </a>
                        </div>
                        {c.telegram && (
                          <div>
                            Telegram:{" "}
                            <a
                              href={
                                c.telegram.startsWith("https://")
                                  ? c.telegram
                                  : `https://t.me/${c.telegram.replace("@", "")}`
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-brand-blue hover:underline"
                            >
                              {c.telegram}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardHeader>

            {/* Application Form */}
            <form onSubmit={handleSubmit} noValidate>
              {/* Accessible Honeypot */}
              <div className="visually-hidden" aria-hidden="true">
                <label htmlFor="student-website-hp">Leave this field empty</label>
                <input
                  id="student-website-hp"
                  name="website_hp"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              {submitError && (
                <div
                  ref={errorBannerRef}
                  tabIndex={-1}
                  role="alert"
                  className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-brand-error focus:outline-none focus:ring-2 focus:ring-brand-error/30"
                >
                  <div className="flex items-center gap-2 font-semibold">
                    <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <span>{submitError}</span>
                  </div>
                  {Object.keys(fieldErrors).length > 0 && (
                    <ul className="mt-2 ml-7 list-disc text-xs space-y-0.5">
                      {Object.entries(fieldErrors)
                        .slice(0, 6)
                        .map(([field, msgs]) => (
                          <li key={field}>{msgs[0]}</li>
                        ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Section 2: Type of Registration */}
              <SectionGroup
                id="section-2"
                step="2"
                title="Type of Registration"
                subtitle="Choose whether you are applying individually or as a startup team"
              >
                <FormField
                  asFieldset
                  label="2.1 How are you registering?"
                  required
                  error={getError("registrationType")}
                >
                  <RadioGroup
                    name="registrationType"
                    layout="cards"
                    value={registrationType}
                    onChange={(val) => setRegistrationType(val as "Individual" | "Team")}
                    options={[
                      {
                        value: "Individual",
                        label: "Individual",
                        badge: "Solo",
                      },
                      {
                        value: "Team",
                        label: "Team (2 to 4 members)",
                        badge: "Team",
                      },
                    ]}
                  />
                </FormField>

                <FormField
                  asFieldset
                  label="2.2 Before we kick things off, how did you hear about ACTSmart?"
                  optional
                  description="Select all that apply."
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 bg-gray-50/70 border border-brand-line rounded-xl p-3.5">
                    {HEAR_CHANNELS.map((channel) => (
                      <Checkbox
                        key={channel}
                        label={channel === "Other" ? "Other (please specify)" : channel}
                        checked={hearAbout.includes(channel)}
                        onChange={() => toggleHearChannel(channel)}
                      />
                    ))}
                  </div>
                  {hearAbout.includes("Other") && (
                    <Input
                      className="mt-2"
                      placeholder="Please specify how you heard about ACTSmart..."
                      value={hearAboutOther}
                      onChange={(e) => setHearAboutOther(e.target.value)}
                    />
                  )}
                </FormField>

                <FormField
                  label="2.3 Have you joined an ACTSmart program before?"
                  htmlFor="student-joinedBefore"
                  required
                  error={getError("joinedBefore") || getError("joinedBeforeDetail")}
                >
                  <Select
                    id="student-joinedBefore"
                    name="joinedBefore"
                    options={["No", "Yes"]}
                    value={joinedBefore}
                    hasError={Boolean(getError("joinedBefore"))}
                    onChange={(e) => setJoinedBefore(e.target.value)}
                    placeholder="Select Yes or No..."
                  />
                  {joinedBefore === "Yes" && (
                    <Input
                      className="mt-2"
                      placeholder="If yes, which year and program?"
                      value={joinedBeforeDetail}
                      hasError={Boolean(getError("joinedBeforeDetail"))}
                      onChange={(e) => setJoinedBeforeDetail(e.target.value)}
                    />
                  )}
                </FormField>
              </SectionGroup>

              {/* INDIVIDUAL FLOW: Section 3 (Applicant Profile) & Section 4 (About Your Idea) */}
              {registrationType === "Individual" && (
                <>
                  <SectionGroup
                    id="section-3"
                    step="3"
                    title="Individual Applicant Profile"
                  >
                    {renderApplicantProfileFields(false)}
                  </SectionGroup>

                  <SectionGroup
                    id="section-4"
                    step="4"
                    title="About Your Idea"
                    subtitle="Required for individuals. Tell us about your idea so we can understand it."
                  >
                    <FormField
                      label="4.1 Startup or idea name"
                      htmlFor="ind-ideaName"
                      required
                      description="If you do not have a name yet, write a temporary name."
                      error={getError("ideaName")}
                    >
                      <Input
                        id="ind-ideaName"
                        placeholder="e.g. EcoSmart Solutions"
                        value={ideaName}
                        hasError={Boolean(getError("ideaName"))}
                        onChange={(e) => setIdeaName(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="4.2 Describe your idea in 1–2 sentences"
                      htmlFor="ind-ideaDesc"
                      required
                      description="What is it, and what does it do?"
                      maxWords={50}
                      currentWords={countWords(ideaDescription)}
                      error={getError("ideaDescription")}
                    >
                      <Textarea
                        id="ind-ideaDesc"
                        rows={2}
                        placeholder="Concise summary of your idea..."
                        value={ideaDescription}
                        hasError={Boolean(getError("ideaDescription"))}
                        onChange={(e) => setIdeaDescription(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="4.3 What problem are you trying to solve?"
                      htmlFor="ind-problem"
                      required
                      description="Describe the problem clearly and explain why it matters."
                      maxWords={100}
                      currentWords={countWords(problemStatement)}
                      error={getError("problemStatement")}
                    >
                      <Textarea
                        id="ind-problem"
                        rows={3}
                        placeholder="State the core problem and why it matters..."
                        value={problemStatement}
                        hasError={Boolean(getError("problemStatement"))}
                        onChange={(e) => setProblemStatement(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="4.4 Who experiences this problem?"
                      htmlFor="ind-targetUsers"
                      required
                      description="Who are your target users or customers?"
                      maxWords={100}
                      currentWords={countWords(targetUsers)}
                      error={getError("targetUsers")}
                    >
                      <Textarea
                        id="ind-targetUsers"
                        rows={2}
                        placeholder="Target users or customers..."
                        value={targetUsers}
                        hasError={Boolean(getError("targetUsers"))}
                        onChange={(e) => setTargetUsers(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="4.5 What is your solution?"
                      htmlFor="ind-solution"
                      required
                      description="How does your idea solve the problem?"
                      maxWords={100}
                      currentWords={countWords(solution)}
                      error={getError("solution")}
                    >
                      <Textarea
                        id="ind-solution"
                        rows={3}
                        placeholder="Detail how your idea solves the problem..."
                        value={solution}
                        hasError={Boolean(getError("solution"))}
                        onChange={(e) => setSolution(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="4.6 How is it different from what already exists?"
                      htmlFor="ind-diff"
                      required
                      description="What do people use today, and why would they choose your idea instead?"
                      maxWords={100}
                      currentWords={countWords(differentiation)}
                      error={getError("differentiation")}
                    >
                      <Textarea
                        id="ind-diff"
                        rows={2}
                        placeholder="Existing alternatives and your key difference..."
                        value={differentiation}
                        hasError={Boolean(getError("differentiation"))}
                        onChange={(e) => setDifferentiation(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      asFieldset
                      label="4.7 What stage is your idea at?"
                      required
                      error={getError("stage")}
                    >
                      <RadioGroup
                        name="ind-stage"
                        options={STARTUP_STAGES}
                        value={stage}
                        hasError={Boolean(getError("stage"))}
                        onChange={setStage}
                      />
                    </FormField>

                    <FormField
                      label="4.8 What do you hope to achieve through this program?"
                      htmlFor="ind-goals"
                      required
                      description="What kind of support do you need most?"
                      maxWords={100}
                      currentWords={countWords(programGoals)}
                      error={getError("programGoals")}
                    >
                      <Textarea
                        id="ind-goals"
                        rows={3}
                        placeholder="Your expected outcomes and support needs..."
                        value={programGoals}
                        hasError={Boolean(getError("programGoals"))}
                        onChange={(e) => setProgramGoals(e.target.value)}
                      />
                    </FormField>
                  </SectionGroup>
                </>
              )}

              {/* TEAM FLOW: Section 3 (About Your Tech Startup) & Section 4 (Team Info) */}
              {registrationType === "Team" && (
                <>
                  <SectionGroup
                    id="section-3"
                    step="3"
                    title="About Your Tech Startup"
                    subtitle="Required for teams. Provide clear details about your startup idea and progress."
                  >
                    <FormField
                      label="3.1 Startup or idea name"
                      htmlFor="team-ideaName"
                      required
                      description="If you do not have a name yet, write a temporary name."
                      error={getError("ideaName")}
                    >
                      <Input
                        id="team-ideaName"
                        placeholder="e.g. AgriBotics Cambodia"
                        value={ideaName}
                        hasError={Boolean(getError("ideaName"))}
                        onChange={(e) => setIdeaName(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="3.2 Describe your idea in 1–2 sentences"
                      htmlFor="team-ideaDesc"
                      required
                      description="What is it, and what does it do?"
                      maxWords={50}
                      currentWords={countWords(ideaDescription)}
                      error={getError("ideaDescription")}
                    >
                      <Textarea
                        id="team-ideaDesc"
                        rows={2}
                        placeholder="What is your startup idea and what does it do?"
                        value={ideaDescription}
                        hasError={Boolean(getError("ideaDescription"))}
                        onChange={(e) => setIdeaDescription(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="3.3 What problem or pain point are you trying to solve?"
                      htmlFor="team-problem"
                      required
                      description="Describe the problem clearly and explain why it matters."
                      maxWords={100}
                      currentWords={countWords(problemStatement)}
                      error={getError("problemStatement")}
                    >
                      <Textarea
                        id="team-problem"
                        rows={3}
                        placeholder="Describe the problem and why it matters..."
                        value={problemStatement}
                        hasError={Boolean(getError("problemStatement"))}
                        onChange={(e) => setProblemStatement(e.target.value)}
                      />
                    </FormField>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                      <FormField
                        label="3.4 Who experiences this problem? Who are your target customers or users?"
                        htmlFor="team-targetUsers"
                        required
                        maxWords={100}
                        currentWords={countWords(targetUsers)}
                        error={getError("targetUsers")}
                      >
                        <Textarea
                          id="team-targetUsers"
                          rows={3}
                          placeholder="Target customers or user profile..."
                          value={targetUsers}
                          hasError={Boolean(getError("targetUsers"))}
                          onChange={(e) => setTargetUsers(e.target.value)}
                        />
                      </FormField>

                      <FormField
                        label="3.5 What is your solution?"
                        htmlFor="team-solution"
                        required
                        description="How does your idea solve the problem?"
                        maxWords={100}
                        currentWords={countWords(solution)}
                        error={getError("solution")}
                      >
                        <Textarea
                          id="team-solution"
                          rows={3}
                          placeholder="Explain how your product or service solves the problem..."
                          value={solution}
                          hasError={Boolean(getError("solution"))}
                          onChange={(e) => setSolution(e.target.value)}
                        />
                      </FormField>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                      <FormField
                        label="3.6 How is your idea different from what already exists?"
                        htmlFor="team-diff"
                        required
                        description="What do people use today, and why would they choose your idea instead?"
                        maxWords={100}
                        currentWords={countWords(differentiation)}
                        error={getError("differentiation")}
                      >
                        <Textarea
                          id="team-diff"
                          rows={3}
                          placeholder="Alternatives and why customers would choose yours..."
                          value={differentiation}
                          hasError={Boolean(getError("differentiation"))}
                          onChange={(e) => setDifferentiation(e.target.value)}
                        />
                      </FormField>

                      <FormField
                        label="3.7 How do you plan to make money?"
                        htmlFor="team-revenue"
                        required
                        description="Describe your revenue model, even if it is an early guess."
                        maxWords={100}
                        currentWords={countWords(revenueModel)}
                        error={getError("revenueModel")}
                      >
                        <Textarea
                          id="team-revenue"
                          rows={3}
                          placeholder="Subscriptions, commissions, direct sales, freemium..."
                          value={revenueModel}
                          hasError={Boolean(getError("revenueModel"))}
                          onChange={(e) => setRevenueModel(e.target.value)}
                        />
                      </FormField>
                    </div>

                    <FormField
                      label="3.8 Which industry best describes your idea?"
                      htmlFor="team-industry"
                      required
                      error={getError("industryInterest") || getError("industryInterestOther")}
                    >
                      <Select
                        id="team-industry"
                        options={STARTUP_INDUSTRIES}
                        value={industryInterest}
                        hasError={Boolean(getError("industryInterest"))}
                        onChange={(e) => setIndustryInterest(e.target.value)}
                        placeholder="Select industry..."
                      />
                      {industryInterest === "Other" && (
                        <Input
                          className="mt-2"
                          placeholder="Please specify industry..."
                          value={industryInterestOther}
                          hasError={Boolean(getError("industryInterestOther"))}
                          onChange={(e) => setIndustryInterestOther(e.target.value)}
                        />
                      )}
                    </FormField>

                    <FormField
                      asFieldset
                      label="3.9 What stage is your idea at?"
                      required
                      error={getError("stage")}
                    >
                      <RadioGroup
                        name="team-stage"
                        options={STARTUP_STAGES}
                        value={stage}
                        hasError={Boolean(getError("stage"))}
                        onChange={setStage}
                      />
                    </FormField>

                    <FormField
                      label="3.10 What progress have you made so far?"
                      htmlFor="team-progress"
                      required
                      description='For example: customer interviews, a prototype, pilot users or early revenue. Write "none yet" if you are just starting.'
                      maxWords={100}
                      currentWords={countWords(teamProgress)}
                      error={getError("teamProgress")}
                    >
                      <Textarea
                        id="team-progress"
                        rows={2}
                        placeholder='e.g. 20 customer interviews, clickable prototype, or "None yet"'
                        value={teamProgress}
                        hasError={Boolean(getError("teamProgress"))}
                        onChange={(e) => setTeamProgress(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="3.11 Why do you want to join the ACTSmart incubation program?"
                      htmlFor="team-whyJoin"
                      required
                      description="What kind of support are you seeking (mentorship, funding, connections, knowledge)? Please give at least three specific reasons."
                      maxWords={100}
                      currentWords={countWords(whyJoinTeam)}
                      error={getError("whyJoinTeam")}
                    >
                      <Textarea
                        id="team-whyJoin"
                        rows={3}
                        placeholder="1. ..., 2. ..., 3. ..."
                        value={whyJoinTeam}
                        hasError={Boolean(getError("whyJoinTeam"))}
                        onChange={(e) => setWhyJoinTeam(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="3.12 Why should ACTSmart select you or your team?"
                      htmlFor="team-whySelect"
                      required
                      description="Please give at least three specific reasons."
                      maxWords={100}
                      currentWords={countWords(whySelectTeam)}
                      error={getError("whySelectTeam")}
                    >
                      <Textarea
                        id="team-whySelect"
                        rows={3}
                        placeholder="1. ..., 2. ..., 3. ..."
                        value={whySelectTeam}
                        hasError={Boolean(getError("whySelectTeam"))}
                        onChange={(e) => setWhySelectTeam(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="3.13 Business plan or pitch document"
                      htmlFor="team-pitchUrl"
                      optional
                      description="Upload to Google Drive and share the link. Make sure it is accessible to p.proeun@aupptechcenter.com. If you have trouble uploading, contact Telegram 096 369 9669."
                      error={getError("businessPlanUrl")}
                    >
                      <Input
                        id="team-pitchUrl"
                        type="url"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="https://drive.google.com/..."
                        value={businessPlanUrl}
                        hasError={Boolean(getError("businessPlanUrl"))}
                        onChange={(e) => setBusinessPlanUrl(e.target.value)}
                      />
                    </FormField>
                  </SectionGroup>

                  {/* Section 4: Team Information */}
                  <SectionGroup
                    id="section-4"
                    step="4"
                    title="Team Information"
                    subtitle="The team leader completes this section for the whole team."
                  >
                    {/* Part 1: Team Overview */}
                    <div className="mb-8">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-brand-blue mb-4 pb-2 border-b border-brand-lineLight">
                        Part 1: Team Overview
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                        <FormField
                          label="4.1 Team name"
                          htmlFor="team-name"
                          required
                          description="Use a temporary name if you do not have one yet."
                          error={getError("teamName")}
                        >
                          <Input
                            id="team-name"
                            placeholder="e.g. Team Nova"
                            value={teamName}
                            hasError={Boolean(getError("teamName"))}
                            onChange={(e) => setTeamName(e.target.value)}
                          />
                        </FormField>

                        <FormField
                          label="4.2 Current team size, including the team leader"
                          htmlFor="team-size"
                          required
                          description="Teams must have 2–4 members."
                          error={getError("teamSize")}
                        >
                          <Select
                            id="team-size"
                            options={[
                              { value: "2", label: "2 members (Team Leader + 1 Member)" },
                              { value: "3", label: "3 members (Team Leader + 2 Members)" },
                              { value: "4", label: "4 members (Team Leader + 3 Members)" },
                            ]}
                            value={String(teamSize)}
                            onChange={(e) => handleTeamSizeChange(Number(e.target.value))}
                          />
                        </FormField>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                        <FormField
                          label="4.3 How did your team come together?"
                          htmlFor="team-origin"
                          required
                          description="How long have you known or worked with each other?"
                          maxWords={75}
                          currentWords={countWords(teamOrigin)}
                          error={getError("teamOrigin")}
                        >
                          <Textarea
                            id="team-origin"
                            rows={2}
                            placeholder="How you met and how long you have worked together..."
                            value={teamOrigin}
                            hasError={Boolean(getError("teamOrigin"))}
                            onChange={(e) => setTeamOrigin(e.target.value)}
                          />
                        </FormField>

                        <FormField
                          label="4.4 What skills does your team have, and are there any gaps?"
                          htmlFor="team-gaps"
                          required
                          description="For example, do you have someone who can build the product?"
                          maxWords={100}
                          currentWords={countWords(teamSkillsGaps)}
                          error={getError("teamSkillsGaps")}
                        >
                          <Textarea
                            id="team-gaps"
                            rows={2}
                            placeholder="Existing team strengths and missing skills..."
                            value={teamSkillsGaps}
                            hasError={Boolean(getError("teamSkillsGaps"))}
                            onChange={(e) => setTeamSkillsGaps(e.target.value)}
                          />
                        </FormField>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                        <FormField
                          label="4.5 Is every team member committed to the full program?"
                          htmlFor="team-committed"
                          required
                          error={getError("teamCommitted")}
                        >
                          <Select
                            id="team-committed"
                            options={["Yes", "No"]}
                            value={teamCommitted}
                            hasError={Boolean(getError("teamCommitted"))}
                            onChange={(e) => setTeamCommitted(e.target.value)}
                            placeholder="Select Yes or No..."
                          />
                        </FormField>

                        <FormField
                          label="4.6 How many hours per week can each member dedicate?"
                          htmlFor="team-hours"
                          required
                          error={getError("hoursPerWeek")}
                        >
                          <Input
                            id="team-hours"
                            placeholder="e.g. 15–20 hours/week per member"
                            value={hoursPerWeek}
                            hasError={Boolean(getError("hoursPerWeek"))}
                            onChange={(e) => setHoursPerWeek(e.target.value)}
                          />
                        </FormField>
                      </div>
                    </div>

                    {/* Part 2: Team Leader */}
                    <div className="mb-8 pt-6 border-t border-brand-line">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-brand-blue mb-1">
                        Part 2: Team Leader
                      </h3>
                      <p className="text-xs text-brand-muted mb-5">
                        The team leader is our main contact. Complete the profile fields below.
                      </p>

                      {renderApplicantProfileFields(true)}
                    </div>

                    {/* Part 3: Team Members */}
                    <div className="pt-6 border-t border-brand-line space-y-6">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-brand-lineLight">
                        <div>
                          <h3 className="text-sm font-bold uppercase tracking-wider text-brand-blue">
                            Part 3: Team Members
                          </h3>
                          <p className="text-xs text-brand-muted mt-0.5">
                            Provide complete information for each additional member ({members.length} {members.length === 1 ? "member" : "members"}).
                          </p>
                        </div>
                      </div>

                      {getError("members") && (
                        <p role="alert" className="text-xs font-medium text-brand-error">
                          {getError("members")}
                        </p>
                      )}

                      {members.map((member, idx) => (
                        <div
                          key={idx}
                          className="p-5 rounded-xl bg-brand-skyLight/25 border border-brand-line space-y-2"
                        >
                          <div className="flex items-center justify-between border-b border-brand-lineLight pb-2.5 mb-3">
                            <span className="inline-flex items-center px-3 py-1 rounded-full bg-brand-blue text-white text-xs font-bold">
                              Member {idx + 1} (Team Member {idx + 2} of {teamSize})
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                            <FormField label="4.26 Full name" required>
                              <Input
                                placeholder="Member full name"
                                value={member.fullName}
                                onChange={(e) => updateMember(idx, "fullName", e.target.value)}
                              />
                            </FormField>
                            <FormField label="4.27 Gender" required>
                              <Select
                                options={["Female", "Male", "Prefer not to say", "Other"]}
                                value={member.gender}
                                onChange={(e) => updateMember(idx, "gender", e.target.value)}
                                placeholder="Select gender..."
                              />
                            </FormField>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                            <FormField label="4.28 Email address" required>
                              <Input
                                type="email"
                                autoCorrect="off"
                                autoCapitalize="none"
                                spellCheck={false}
                                placeholder="name@gmail.com"
                                value={member.email}
                                onChange={(e) => updateMember(idx, "email", e.target.value)}
                              />
                            </FormField>
                            <FormField label="4.29 Phone number (Telegram number)" required>
                              <Input
                                type="tel"
                                placeholder="e.g. 012 345 678"
                                value={member.phone}
                                onChange={(e) => updateMember(idx, "phone", e.target.value)}
                              />
                            </FormField>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-3">
                            <FormField label="4.30 University" required>
                              <Select
                                options={CAMBODIAN_UNIVERSITIES}
                                value={member.university}
                                onChange={(e) => updateMember(idx, "university", e.target.value)}
                                placeholder="Select university..."
                              />
                              {member.university === "Other" && (
                                <Input
                                  className="mt-2"
                                  placeholder="Specify university..."
                                  value={member.universityOther}
                                  onChange={(e) => updateMember(idx, "universityOther", e.target.value)}
                                />
                              )}
                            </FormField>
                            <FormField label="4.31 Major" required>
                              <Input
                                placeholder="Major"
                                value={member.major}
                                onChange={(e) => updateMember(idx, "major", e.target.value)}
                              />
                            </FormField>
                            <FormField label="4.32 Year of study" required>
                              <Select
                                options={STUDENT_YEAR_OF_STUDY}
                                value={member.yearOfStudy}
                                onChange={(e) => updateMember(idx, "yearOfStudy", e.target.value)}
                                placeholder="Select year..."
                              />
                              {member.yearOfStudy === "Other" && (
                                <Input
                                  className="mt-2"
                                  placeholder="Specify level..."
                                  value={member.yearOfStudyOther}
                                  onChange={(e) => updateMember(idx, "yearOfStudyOther", e.target.value)}
                                />
                              )}
                            </FormField>
                          </div>

                          <FormField label="4.33 Role in the team" required>
                            <Select
                              options={TEAM_ROLES}
                              value={member.role}
                              onChange={(e) => updateMember(idx, "role", e.target.value)}
                              placeholder="Select role..."
                            />
                            {member.role === "Other" && (
                              <Input
                                className="mt-2"
                                placeholder="Specify role..."
                                value={member.roleOther}
                                onChange={(e) => updateMember(idx, "roleOther", e.target.value)}
                              />
                            )}
                          </FormField>

                          <FormField
                            label="4.34 Personal and professional background"
                            required
                            description="Academic background, professional experience, and volunteer involvement (organization, timeline, role, key skills gained)."
                            maxWords={200}
                            currentWords={countWords(member.background)}
                          >
                            <Textarea
                              rows={3}
                              placeholder="Describe academic, work, and volunteer experiences..."
                              value={member.background}
                              onChange={(e) => updateMember(idx, "background", e.target.value)}
                            />
                          </FormField>

                          <FormField
                            label="4.35 Core role and skills"
                            required
                            description="Based on the role selected in 4.33, describe specific skills and at least one concrete example."
                            maxWords={100}
                            currentWords={countWords(member.coreSkills)}
                          >
                            <Textarea
                              rows={2}
                              placeholder="Describe concrete skills and a successful application..."
                              value={member.coreSkills}
                              onChange={(e) => updateMember(idx, "coreSkills", e.target.value)}
                            />
                          </FormField>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                            <FormField label="4.36 Current business-related programs" required>
                              <Select
                                options={["No", "Yes"]}
                                value={member.hasCurrentPrograms}
                                onChange={(e) => updateMember(idx, "hasCurrentPrograms", e.target.value)}
                                placeholder="Select Yes or No..."
                              />
                              {member.hasCurrentPrograms === "Yes" && (
                                <Input
                                  className="mt-2"
                                  placeholder="List program(s) and role"
                                  value={member.currentProgramsDetail}
                                  onChange={(e) => updateMember(idx, "currentProgramsDetail", e.target.value)}
                                />
                              )}
                            </FormField>

                            <FormField label="4.37 Past business-related programs & achievements" required>
                              <Select
                                options={["No", "Yes"]}
                                value={member.hasPastPrograms}
                                onChange={(e) => updateMember(idx, "hasPastPrograms", e.target.value)}
                                placeholder="Select Yes or No..."
                              />
                              {member.hasPastPrograms === "Yes" && (
                                <Textarea
                                  className="mt-2"
                                  rows={2}
                                  placeholder="List program(s) and key achievements"
                                  value={member.pastProgramsDetail}
                                  onChange={(e) => updateMember(idx, "pastProgramsDetail", e.target.value)}
                                />
                              )}
                            </FormField>
                          </div>

                          {/* Optional Member Disability & Accessibility (PDF p. 10) */}
                          <div className="pt-3 border-t border-brand-lineLight space-y-2">
                            <p className="text-xs font-bold text-brand-blue mb-2">
                              Member {idx + 1} — Disability and Accessibility (Optional &amp; Confidential)
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                              <FormField label="4.38 Do you identify as a person with a disability?" optional>
                                <Select
                                  options={["Yes", "No", "Prefer not to say"]}
                                  value={member.disabilityStatus}
                                  onChange={(e) => updateMember(idx, "disabilityStatus", e.target.value)}
                                  placeholder="Select..."
                                />
                              </FormField>
                              <FormField label="4.39 Arrangements needed to fully take part?" optional>
                                <Input
                                  placeholder="e.g. wheelchair access, large print, quiet space"
                                  value={member.accessibilityNeeds}
                                  onChange={(e) => updateMember(idx, "accessibilityNeeds", e.target.value)}
                                />
                              </FormField>
                            </div>
                            {member.disabilityStatus === "Yes" && (
                              <FormField asFieldset label="If yes, which best describes your disability? (Select all that apply)" optional>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 pl-3 border-l-2 border-brand-line">
                                  {DISABILITY_TYPES.map((item) => (
                                    <Checkbox
                                      key={item}
                                      label={item}
                                      checked={member.disabilityTypes.includes(item)}
                                      onChange={() => toggleMemberDisability(idx, item)}
                                    />
                                  ))}
                                </div>
                                {member.disabilityTypes.includes("Other") && (
                                  <Input
                                    className="mt-2"
                                    placeholder="Please specify..."
                                    value={member.disabilityTypeOther}
                                    onChange={(e) => updateMember(idx, "disabilityTypeOther", e.target.value)}
                                  />
                                )}
                              </FormField>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </SectionGroup>
                </>
              )}

              {/* Section 5: Availability Commitment */}
              <SectionGroup
                id="section-5"
                step="5"
                title="Availability Commitment"
                subtitle="Please confirm that you (and every team member, for teams) are available for the dates below, or explain any conflicts in 5.2."
              >
                <FormField
                  asFieldset
                  label="5.1 Program Schedule Availability"
                  required
                  description="Check each program milestone you are able to attend."
                >
                  <div className="bg-brand-skyLight/40 p-4 rounded-xl border border-brand-line space-y-1.5">
                    <Checkbox
                      label="Orientation session: TBC"
                      checked={availOrientation}
                      onChange={(e) => setAvailOrientation(e.target.checked)}
                      hasError={Boolean(getError("attendanceExplanation"))}
                    />
                    <Checkbox
                      label="Hackathon event: In-person weekend prototyping & pitch event"
                      checked={availHackathon}
                      onChange={(e) => setAvailHackathon(e.target.checked)}
                      hasError={Boolean(getError("attendanceExplanation"))}
                    />
                    <Checkbox
                      label="Incubation phase: Full schedule and expected weekly time commitment"
                      checked={availIncubation}
                      onChange={(e) => setAvailIncubation(e.target.checked)}
                      hasError={Boolean(getError("attendanceExplanation"))}
                    />
                  </div>
                </FormField>

                <FormField
                  label="5.2 If you cannot attend any of these, please explain."
                  htmlFor="student-attendanceNote"
                  required={!(availOrientation && availHackathon && availIncubation)}
                  optional={availOrientation && availHackathon && availIncubation}
                  description="Required if any date above is left unchecked."
                  error={getError("attendanceExplanation")}
                >
                  <Input
                    id="student-attendanceNote"
                    placeholder="e.g. university exam period dates..."
                    value={attendanceExplanation}
                    hasError={Boolean(getError("attendanceExplanation"))}
                    onChange={(e) => setAttendanceExplanation(e.target.value)}
                  />
                </FormField>
              </SectionGroup>

              {/* Section 6: Consent and Agreement */}
              <SectionGroup
                id="section-6"
                step="6"
                title="Consent and Agreement"
                subtitle="Review and confirm all statements below to submit your application."
              >
                <div className="mb-6 bg-brand-surface p-4 rounded-xl border border-brand-line text-sm">
                  <ul className="space-y-2.5 text-xs sm:text-sm text-brand-body mb-4">
                    <li>
                      <strong>6.1</strong> I confirm that all information in this application is true and accurate.
                    </li>
                    <li>
                      <strong>6.2</strong> I understand that incomplete or false information may lead to disqualification.
                    </li>
                    <li>
                      <strong>6.3</strong> I consent to ATC and AUPP collecting and using my information for the purpose of selecting and supporting ACTSmart participants, and to being contacted by email, phone or Telegram.{" "}
                      <details className="mt-1.5">
                        <summary className="text-xs font-semibold text-brand-blue underline underline-offset-2 cursor-pointer select-none">
                          View Privacy Statement
                        </summary>
                        <p className="mt-1.5 p-3 rounded-lg bg-brand-skyLight/40 border border-brand-lineLight text-xs text-brand-muted leading-relaxed">
                          Application data (including contact details, academic background, startup pitch materials, and optional aggregate accessibility notes) is collected by AUPP Technology Center (ATC) and AUPP solely to evaluate applications, administer Cohort 3 mentorship and seed-funding selection, contact applicants, and report anonymized/program metrics to official partners. Information is never sold to third parties. For access or deletion requests, contact{" "}
                          <a href="mailto:r.lun@aupptechcenter.com" className="text-brand-blue font-semibold hover:underline">
                            r.lun@aupptechcenter.com
                          </a>.
                        </p>
                      </details>
                    </li>
                    <li>
                      <strong>6.4</strong> I agree to commit to the full program schedule and to follow the program rules.
                    </li>
                    <li>
                      <strong>6.5</strong> We consent to the program team and its partners (MPTC, CBRD Fund, Smart Startup Space, AUPP Technology Center) collecting and using our information for selection, support and reporting.
                    </li>
                    {registrationType === "Team" && (
                      <li>
                        <strong>6.6</strong> For teams: I confirm that every team member has agreed to be included in this application.
                      </li>
                    )}
                  </ul>

                  <div className="pt-3 border-t border-brand-lineLight">
                    <Checkbox
                      label="I have read and agree to all of the consent and agreement statements above."
                      checked={consentAgreed}
                      onChange={(e) => setConsentAgreed(e.target.checked)}
                      hasError={Boolean(getError("consentAgreed"))}
                    />
                    {getError("consentAgreed") && (
                      <p role="alert" className="text-xs font-medium text-brand-error mt-1">
                        {getError("consentAgreed")}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                  <FormField
                    label="Signature or typed full name"
                    htmlFor="student-signature"
                    required
                    description="Acts as your electronic signature."
                    error={getError("signatureName")}
                  >
                    <Input
                      id="student-signature"
                      name="signatureName"
                      placeholder="e.g. Sokha Chan"
                      value={signatureName}
                      hasError={Boolean(getError("signatureName"))}
                      onChange={(e) => setSignatureName(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="Date (Auto-filled)"
                    description="Automatically recorded upon submission."
                  >
                    <div className="px-3.5 py-2.5 bg-gray-50 border border-brand-line rounded-lg text-sm text-brand-muted select-none">
                      {new Date().toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </div>
                  </FormField>
                </div>

                {/* Submit Action (Solid Brand Navy — No Gradients) */}
                <div className="mt-6 pt-4 border-t border-brand-line">
                  <TurnstileWidget
                    onVerify={setTurnstileToken}
                    onExpire={() => setTurnstileToken("")}
                    resetKey={turnstileResetKey}
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-6 rounded-xl font-bold text-white text-sm sm:text-base transition-colors bg-brand-blue hover:bg-brand-blueHover disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24" aria-hidden="true">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        <span>Submitting Application...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Student Startup Application</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </>
                    )}
                  </button>
                  <p className="text-center text-xs text-brand-muted mt-3">
                    You will receive an immediate confirmation with your Registration ID upon submission.
                  </p>
                </div>
              </SectionGroup>
            </form>
          </Card>
        )}
      </main>

      <Footer />
    </div>
  );
}
