"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Card, CardHeader, SectionGroup } from "@/components/ui/Card";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea, countWords } from "@/components/ui/Textarea";
import { RadioGroup } from "@/components/ui/RadioGroup";
import { Checkbox } from "@/components/ui/Checkbox";
import { Badge } from "@/components/ui/Badge";
import { SuccessScreen } from "@/components/form/SuccessScreen";
import {
  COHORT_3_CONFIG,
  CAMBODIA_PROVINCES,
  CAMBODIAN_UNIVERSITIES,
  STARTUP_INDUSTRIES,
  STARTUP_STAGES,
  TEAM_ROLES,
  HEAR_CHANNELS,
} from "@/config/cohorts";

interface MemberData {
  fullName: string;
  gender: string;
  email: string;
  phone: string;
  university: string;
  major: string;
  yearOfStudy: string;
  role: string;
  background: string;
  coreSkills: string;
  currentPrograms: string;
  pastPrograms: string;
}

export default function StudentRegistrationPage() {
  const track = COHORT_3_CONFIG.tracks.student;

  // Form State
  const [registrationType, setRegistrationType] = useState<"Individual" | "Team">("Individual");
  const [hearAbout, setHearAbout] = useState("");
  const [hearAboutOther, setHearAboutOther] = useState("");
  const [joinedBefore, setJoinedBefore] = useState("");
  const [joinedBeforeDetail, setJoinedBeforeDetail] = useState("");

  // Applicant Profile (or Team Leader)
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [province, setProvince] = useState("");
  const [university, setUniversity] = useState("");
  const [universityOther, setUniversityOther] = useState("");
  const [major, setMajor] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState("");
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

  // Accessibility
  const [disabilityStatus, setDisabilityStatus] = useState("");
  const [disabilityTypes, setDisabilityTypes] = useState<string[]>([]);
  const [disabilityTypeOther, setDisabilityTypeOther] = useState("");
  const [accessibilityNeeds, setAccessibilityNeeds] = useState("");

  // Individual Idea
  const [ideaName, setIdeaName] = useState("");
  const [ideaDescription, setIdeaDescription] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [targetUsers, setTargetUsers] = useState("");
  const [solution, setSolution] = useState("");
  const [differentiation, setDifferentiation] = useState("");
  const [stage, setStage] = useState("");
  const [programGoals, setProgramGoals] = useState("");

  // Team Specifics
  const [teamName, setTeamName] = useState("");
  const [teamSize, setTeamSize] = useState<number>(2);
  const [teamOrigin, setTeamOrigin] = useState("");
  const [teamSkillsGaps, setTeamSkillsGaps] = useState("");
  const [hoursPerWeek, setHoursPerWeek] = useState("");
  const [revenueModel, setRevenueModel] = useState("");
  const [teamProgress, setTeamProgress] = useState("");
  const [whyJoinTeam, setWhyJoinTeam] = useState("");
  const [whySelectTeam, setWhySelectTeam] = useState("");
  const [businessPlanUrl, setBusinessPlanUrl] = useState("");

  // Team Members array (for Member 2 up to Member 5)
  const [members, setMembers] = useState<MemberData[]>([
    {
      fullName: "",
      gender: "",
      email: "",
      phone: "",
      university: "",
      major: "",
      yearOfStudy: "",
      role: "",
      background: "",
      coreSkills: "",
      currentPrograms: "",
      pastPrograms: "",
    },
  ]);

  // Commitments & Consents
  const [availOrientation, setAvailOrientation] = useState(false);
  const [availHackathon, setAvailHackathon] = useState(false);
  const [availIncubation, setAvailIncubation] = useState(false);
  const [attendanceExplanation, setAttendanceExplanation] = useState("");

  const [consentTrueInfo, setConsentTrueInfo] = useState(false);
  const [consentDisqualification, setConsentDisqualification] = useState(false);
  const [consentDataCollection, setConsentDataCollection] = useState(false);
  const [consentProgramCommit, setConsentProgramCommit] = useState(false);
  const [consentMediaPromo, setConsentMediaPromo] = useState(false);
  const [consentTeamAgreement, setConsentTeamAgreement] = useState(false);
  const [signatureName, setSignatureName] = useState("");

  // Submission UI States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [successData, setSuccessData] = useState<{
    registrationId: string;
    submittedAt: string;
  } | null>(null);

  // Update dynamic members array when teamSize changes
  const handleTeamSizeChange = (newSize: number) => {
    setTeamSize(newSize);
    const neededAdditionalMembers = newSize - 1; // Team leader is Member 1
    const current = [...members];
    if (current.length < neededAdditionalMembers) {
      while (current.length < neededAdditionalMembers) {
        current.push({
          fullName: "",
          gender: "",
          email: "",
          phone: "",
          university: "",
          major: "",
          yearOfStudy: "",
          role: "",
          background: "",
          coreSkills: "",
          currentPrograms: "",
          pastPrograms: "",
        });
      }
    } else if (current.length > neededAdditionalMembers) {
      current.splice(neededAdditionalMembers);
    }
    setMembers(current);
  };

  const updateMember = (index: number, field: keyof MemberData, val: string) => {
    const updated = [...members];
    updated[index] = { ...updated[index], [field]: val };
    setMembers(updated);
  };

  const toggleDisabilityType = (type: string) => {
    if (disabilityTypes.includes(type)) {
      setDisabilityTypes(disabilityTypes.filter((t) => t !== type));
    } else {
      setDisabilityTypes([...disabilityTypes, type]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    setFieldErrors({});

    const payload = {
      formType: "student",
      cohortId: "cohort-3",
      registrationType,
      hearAbout: hearAbout === "Other" ? `Other: ${hearAboutOther}` : hearAbout,
      joinedBefore,
      joinedBeforeDetail,

      fullName,
      gender,
      email,
      phone,
      province,
      university: university === "Other" ? `Other: ${universityOther}` : university,
      major,
      yearOfStudy,
      expectedGraduation,
      secondaryUniversity,
      currentJob,
      linkedinUrl,
      background,
      startupRole: startupRole === "Other" ? `Other: ${startupRoleOther}` : startupRole,
      coreSkills,
      hasCurrentPrograms,
      currentProgramsDetail,
      hasPastPrograms,
      pastProgramsDetail,
      openToMatch,
      matchSkillsNeeded,
      industryInterest,

      disabilityStatus,
      disabilityTypes,
      disabilityTypeOther,
      accessibilityNeeds,

      // Individual Idea
      ideaName: registrationType === "Individual" ? ideaName : teamName,
      ideaDescription: registrationType === "Individual" ? ideaDescription : teamProgress,
      problemStatement,
      targetUsers,
      solution,
      differentiation,
      stage,
      programGoals,

      // Team
      teamName,
      teamSize: registrationType === "Team" ? teamSize : undefined,
      teamOrigin,
      teamSkillsGaps,
      hoursPerWeek,
      revenueModel,
      teamProgress,
      whyJoinTeam,
      whySelectTeam,
      businessPlanUrl,
      members: registrationType === "Team" ? members : [],

      availOrientation,
      availHackathon,
      availIncubation,
      attendanceExplanation,

      consentTrueInfo,
      consentDisqualification,
      consentDataCollection,
      consentProgramCommit,
      consentMediaPromo,
      consentTeamAgreement: registrationType === "Team" ? consentTeamAgreement : true,
      signatureName,

      website_hp: "", // Honeypot
    };

    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        setSubmitError(result.error || "Please check the form for errors.");
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        window.scrollTo({ top: 400, behavior: "smooth" });
        return;
      }

      setSuccessData({
        registrationId: result.registrationId,
        submittedAt: result.submittedAt || new Date().toISOString(),
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      console.error("Submission failed:", err);
      setSubmitError("Network or server connection failed. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col font-sans">
      <Header currentTrack="student" />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 sm:py-12">
        {successData ? (
          <Card className="card-success">
            <SuccessScreen
              registrationId={successData.registrationId}
              applicantName={fullName || (registrationType === "Team" ? teamName : "Applicant")}
              trackName="Student Startup Program"
              submittedAt={successData.submittedAt}
              onReset={() => setSuccessData(null)}
            />
          </Card>
        ) : (
          <Card>
            {/* Header & Program Info (matching upskill reference pattern) */}
            <CardHeader>
              <div className="flex justify-center mb-6">
                <div className="h-14 w-40 relative">
                  <Image
                    src="/assets/logo/actsmart-logo.png"
                    alt="ActSmart Logo"
                    fill
                    className="object-contain"
                    priority
                  />
                </div>
              </div>

              <div className="flex justify-center gap-2 mb-3">
                <Badge variant="cohort">ACTSmart #Cohort3</Badge>
                <Badge variant="track">{track.badge}</Badge>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-brand-blue text-center mb-3">
                {track.name}
              </h1>

              <div className="bg-brand-skyLight text-brand-body text-xs sm:text-sm px-4 py-3 rounded-xl border border-brand-line text-center max-w-xl mx-auto mb-6">
                <strong>Program:</strong> ACTSmart Incubation &bull;{" "}
                <strong>Category:</strong> Student Startup
              </div>

              {/* Overview */}
              <div className="text-left space-y-4 mb-6">
                <div className="border-l-4 border-brand-green pl-3.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-brand-blue mb-1">
                    Program Overview
                  </h3>
                  <p className="text-sm text-brand-muted leading-relaxed">
                    ACTSmart is a flagship incubation program by AUPP Technology Center (ATC) designed to turn innovative student ideas into scalable startups. Co-organized with CADT and Smart Axiata, and supported by the Ministry of Post and Telecommunications (MPTC) through the CBRD Fund, participants receive structured mentorship, hands-on bootcamps, and up to $8,000 in seed funding opportunities.
                  </p>
                </div>

                {/* Important Preparation Notice */}
                <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 flex items-start gap-3">
                  <svg className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div>
                    <strong className="font-semibold block mb-0.5">Before You Begin</strong>
                    Please ensure you have your personal academic details, startup idea summary, and pitch or presentation deck link (if available) ready. Having these files accessible will ensure you complete and submit your application smoothly.
                  </div>
                </div>

                {/* Key Dates & Details Box */}
                <div className="bg-gray-50 border border-brand-line rounded-xl p-4 text-xs text-brand-body">
                  <h4 className="font-bold text-brand-blue uppercase tracking-wider mb-2">
                    Key Schedule &amp; Format
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-brand-muted">
                    {track.dates.map((d, i) => (
                      <div key={i} className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-green" />
                        <strong className="text-brand-body">{d.label}:</strong> {d.value}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Contact Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {track.contacts.map((c, i) => (
                    <div key={i} className="bg-white border border-brand-line rounded-xl p-3 text-xs">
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
                              href={c.telegram.startsWith("http") ? c.telegram : `https://t.me/${c.telegram.replace("@", "")}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-brand-blue hover:underline"
                            >
                              {c.telegram.startsWith("http") ? "@" + c.telegram.split("/").pop() : c.telegram}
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
              {submitError && (
                <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-brand-error flex items-center gap-2">
                  <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span>{submitError}</span>
                </div>
              )}

              {/* Section 2: Type of Registration */}
              <SectionGroup
                step="1"
                title="Registration Category"
                subtitle="Select whether you are applying as an individual applicant or with a startup team"
              >
                <FormField
                  label="A1. How are you registering?"
                  required
                  error={fieldErrors["registrationType"]?.[0]}
                >
                  <RadioGroup
                    name="registrationType"
                    layout="cards"
                    value={registrationType}
                    onChange={(val) => setRegistrationType(val as "Individual" | "Team")}
                    options={[
                      {
                        value: "Individual",
                        label: "Individual Applicant",
                        sublabel: "Apply with your startup idea. You can be matched with cross-university teammates.",
                        badge: "Solo",
                      },
                      {
                        value: "Team",
                        label: "Startup Team (2 to 4 members)",
                        sublabel: "Submit one unified application for the whole team, completed by the Team Leader.",
                        badge: "Team",
                      },
                    ]}
                  />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="A2. How did you hear about ACTSmart?" optional>
                    <Select
                      options={HEAR_CHANNELS}
                      value={hearAbout}
                      onChange={(e) => setHearAbout(e.target.value)}
                      placeholder="Select channel..."
                    />
                    {hearAbout === "Other" && (
                      <Input
                        className="mt-2"
                        placeholder="Please specify..."
                        value={hearAboutOther}
                        onChange={(e) => setHearAboutOther(e.target.value)}
                      />
                    )}
                  </FormField>

                  <FormField
                    label="A3. Have you joined an ACTSmart program before?"
                    required
                    error={fieldErrors["joinedBefore"]?.[0]}
                  >
                    <Select
                      options={["No", "Yes"]}
                      value={joinedBefore}
                      onChange={(e) => setJoinedBefore(e.target.value)}
                      placeholder="Select..."
                    />
                  </FormField>
                </div>
              </SectionGroup>

              {/* Section 3: Applicant Profile (Individual or Team Leader) */}
              <SectionGroup
                step="2"
                title={registrationType === "Individual" ? "Applicant Profile" : "Team Leader Profile"}
                subtitle={
                  registrationType === "Individual"
                    ? "Tell us about your academic, professional, and personal background"
                    : "The team leader serves as our main contact point"
                }
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Full Name" required error={fieldErrors["fullName"]?.[0]}>
                    <Input
                      placeholder="e.g. Sokha Chan"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </FormField>

                  <FormField label="Gender" required error={fieldErrors["gender"]?.[0]}>
                    <Select
                      options={["Female", "Male", "Prefer not to say", "Other"]}
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      placeholder="Select gender..."
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Email Address" required error={fieldErrors["email"]?.[0]}>
                    <Input
                      type="email"
                      placeholder="e.g. sokha@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="Phone Number (Telegram)"
                    required
                    description="Used for interview notifications and cohort announcements"
                    error={fieldErrors["phone"]?.[0]}
                  >
                    <Input
                      type="tel"
                      placeholder="e.g. 012 345 678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Province or City" required error={fieldErrors["province"]?.[0]}>
                    <Select
                      options={CAMBODIA_PROVINCES}
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      placeholder="Select province/city..."
                    />
                  </FormField>

                  <FormField label="Primary University" required error={fieldErrors["university"]?.[0]}>
                    <Select
                      options={CAMBODIAN_UNIVERSITIES}
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      placeholder="Select university..."
                    />
                    {university === "Other" && (
                      <Input
                        className="mt-2"
                        placeholder="Please specify university name"
                        value={universityOther}
                        onChange={(e) => setUniversityOther(e.target.value)}
                      />
                    )}
                  </FormField>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FormField label="Major" required error={fieldErrors["major"]?.[0]}>
                    <Input
                      placeholder="e.g. Computer Science"
                      value={major}
                      onChange={(e) => setMajor(e.target.value)}
                    />
                  </FormField>

                  <FormField label="Year of Study" required error={fieldErrors["yearOfStudy"]?.[0]}>
                    <Select
                      options={["Year 1", "Year 2", "Year 3", "Year 4", "Postgraduate / Alumni"]}
                      value={yearOfStudy}
                      onChange={(e) => setYearOfStudy(e.target.value)}
                      placeholder="Select year..."
                    />
                  </FormField>

                  <FormField label="Expected Graduation" required error={fieldErrors["expectedGraduation"]?.[0]}>
                    <Select
                      options={["2024", "2025", "2026", "2027", "2028", "2029+"]}
                      value={expectedGraduation}
                      onChange={(e) => setExpectedGraduation(e.target.value)}
                      placeholder="Year..."
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Secondary University, Major &amp; Year" optional>
                    <Input
                      placeholder="If studying dual degrees"
                      value={secondaryUniversity}
                      onChange={(e) => setSecondaryUniversity(e.target.value)}
                    />
                  </FormField>

                  <FormField label="Current Internship or Part-time Job" optional>
                    <Input
                      placeholder="Organization and position"
                      value={currentJob}
                      onChange={(e) => setCurrentJob(e.target.value)}
                    />
                  </FormField>
                </div>

                <FormField label="LinkedIn or Portfolio Link" optional>
                  <Input
                    type="url"
                    placeholder="https://linkedin.com/in/username"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="Personal &amp; Professional Background"
                  required
                  description="Describe your academic experiences, volunteer involvement, and relevant responsibilities."
                  maxWords={200}
                  currentWords={countWords(background)}
                  error={fieldErrors["background"]?.[0]}
                >
                  <Textarea
                    rows={4}
                    placeholder="Describe institution name, timeline, role, and key lessons gained..."
                    value={background}
                    onChange={(e) => setBackground(e.target.value)}
                  />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Your Core Role in a Startup Team" required error={fieldErrors["startupRole"]?.[0]}>
                    <Select
                      options={TEAM_ROLES}
                      value={startupRole}
                      onChange={(e) => setStartupRole(e.target.value)}
                      placeholder="Select your focus role..."
                    />
                    {startupRole === "Other" && (
                      <Input
                        className="mt-2"
                        placeholder="Specify role..."
                        value={startupRoleOther}
                        onChange={(e) => setStartupRoleOther(e.target.value)}
                      />
                    )}
                  </FormField>

                  <FormField label="Primary Industry Interest" required error={fieldErrors["industryInterest"]?.[0]}>
                    <Select
                      options={STARTUP_INDUSTRIES}
                      value={industryInterest}
                      onChange={(e) => setIndustryInterest(e.target.value)}
                      placeholder="Select sector..."
                    />
                  </FormField>
                </div>

                <FormField
                  label="Core Role &amp; Skills"
                  required
                  description="Based on your selected role, describe your concrete skills and at least one example where you applied them successfully."
                  maxWords={100}
                  currentWords={countWords(coreSkills)}
                  error={fieldErrors["coreSkills"]?.[0]}
                >
                  <Textarea
                    rows={3}
                    placeholder="e.g. Product design, coding prototypes, financial modeling..."
                    value={coreSkills}
                    onChange={(e) => setCoreSkills(e.target.value)}
                  />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Currently in any other business program?" required>
                    <Select
                      options={["No", "Yes"]}
                      value={hasCurrentPrograms}
                      onChange={(e) => setHasCurrentPrograms(e.target.value)}
                      placeholder="Select..."
                    />
                    {hasCurrentPrograms === "Yes" && (
                      <Input
                        className="mt-2"
                        placeholder="List program(s) and your role"
                        value={currentProgramsDetail}
                        onChange={(e) => setCurrentProgramsDetail(e.target.value)}
                      />
                    )}
                  </FormField>

                  <FormField label="Participated in business programs in the past?" required>
                    <Select
                      options={["No", "Yes"]}
                      value={hasPastPrograms}
                      onChange={(e) => setHasPastPrograms(e.target.value)}
                      placeholder="Select..."
                    />
                    {hasPastPrograms === "Yes" && (
                      <Input
                        className="mt-2"
                        placeholder="List programs and key achievements"
                        value={pastProgramsDetail}
                        onChange={(e) => setPastProgramsDetail(e.target.value)}
                      />
                    )}
                  </FormField>
                </div>

                {registrationType === "Individual" && (
                  <FormField label="Open to being matched with teammates from other universities?" required>
                    <Select
                      options={["Yes, open to teammate matching", "No, prefer working solo or with specific people"]}
                      value={openToMatch}
                      onChange={(e) => setOpenToMatch(e.target.value)}
                      placeholder="Select matching preference..."
                    />
                    {openToMatch?.startsWith("Yes") && (
                      <Input
                        className="mt-2"
                        placeholder="What complementary skills are you looking for in teammates?"
                        value={matchSkillsNeeded}
                        onChange={(e) => setMatchSkillsNeeded(e.target.value)}
                      />
                    )}
                  </FormField>
                )}

                {/* Disability & Accessibility section */}
                <div className="mt-6 pt-5 border-t border-brand-lineLight">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-brand-blue mb-1">
                    Disability &amp; Accessibility Support (Optional)
                  </h4>
                  <p className="text-xs text-brand-muted leading-relaxed mb-4">
                    We ask this to make our programs fully inclusive. Your answer is confidential, will not affect selection, and is solely used for aggregate planning and accommodation.
                  </p>

                  <div className="space-y-3">
                    <FormField label="Do you identify as a person with a disability?" optional>
                      <Select
                        options={["No", "Yes", "Prefer not to say"]}
                        value={disabilityStatus}
                        onChange={(e) => setDisabilityStatus(e.target.value)}
                        placeholder="Select..."
                      />
                    </FormField>

                    {disabilityStatus === "Yes" && (
                      <div className="space-y-3 pl-3 border-l-2 border-brand-line">
                        <label className="text-xs font-bold text-brand-blue block">
                          If yes, which best describes your accommodation needs? (Select all that apply)
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                          {["Visual", "Hearing", "Physical or Mobility", "Speech", "Learning / Neurodivergent"].map((item) => (
                            <Checkbox
                              key={item}
                              label={item}
                              checked={disabilityTypes.includes(item)}
                              onChange={() => toggleDisabilityType(item)}
                            />
                          ))}
                        </div>
                        <Input
                          placeholder="Any specific arrangement (wheelchair access, large print, quiet space, extra time)?"
                          value={accessibilityNeeds}
                          onChange={(e) => setAccessibilityNeeds(e.target.value)}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </SectionGroup>

              {/* Individual Track: About Your Idea */}
              {registrationType === "Individual" && (
                <SectionGroup
                  step="3"
                  title="About Your Startup Idea"
                  subtitle="Help us understand your innovative solution and the problem you are solving"
                >
                  <FormField
                    label="B20. Startup or Idea Name"
                    required
                    description="If you do not have a confirmed brand name yet, use a temporary working title."
                    error={fieldErrors["ideaName"]?.[0]}
                  >
                    <Input
                      placeholder="e.g. EcoSmart Solutions"
                      value={ideaName}
                      onChange={(e) => setIdeaName(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="B21. Describe your idea in 1–2 sentences"
                    required
                    description="What is it, and what does it do?"
                    maxWords={50}
                    currentWords={countWords(ideaDescription)}
                  >
                    <Textarea
                      rows={2}
                      placeholder="Concise summary of your idea..."
                      value={ideaDescription}
                      onChange={(e) => setIdeaDescription(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="B22. What problem are you trying to solve?"
                    required
                    description="Describe the problem clearly and explain why it matters."
                    maxWords={150}
                    currentWords={countWords(problemStatement)}
                  >
                    <Textarea
                      rows={3}
                      placeholder="State the core pain point..."
                      value={problemStatement}
                      onChange={(e) => setProblemStatement(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="B23. Who experiences this problem?"
                    required
                    description="Who are your target users or paying customers?"
                    maxWords={100}
                    currentWords={countWords(targetUsers)}
                  >
                    <Textarea
                      rows={2}
                      placeholder="Target demographic / customer persona..."
                      value={targetUsers}
                      onChange={(e) => setTargetUsers(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="B24. What is your solution?"
                    required
                    description="How does your idea solve the problem effectively?"
                    maxWords={150}
                    currentWords={countWords(solution)}
                  >
                    <Textarea
                      rows={3}
                      placeholder="Detail your proposed product or service..."
                      value={solution}
                      onChange={(e) => setSolution(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="B25. How is it different from existing alternatives?"
                    required
                    description="What do people use today, and why would they choose your idea instead?"
                    maxWords={100}
                    currentWords={countWords(differentiation)}
                  >
                    <Textarea
                      rows={2}
                      placeholder="Your unique value proposition and competitive edge..."
                      value={differentiation}
                      onChange={(e) => setDifferentiation(e.target.value)}
                    />
                  </FormField>

                  <FormField label="B26. What stage is your idea currently at?" required>
                    <Select
                      options={STARTUP_STAGES}
                      value={stage}
                      onChange={(e) => setStage(e.target.value)}
                      placeholder="Select current maturity stage..."
                    />
                  </FormField>

                  <FormField
                    label="B27. What do you hope to achieve through ACTSmart?"
                    required
                    description="What kind of support do you need most (mentorship, seed fund, validation)?"
                    maxWords={150}
                    currentWords={countWords(programGoals)}
                  >
                    <Textarea
                      rows={3}
                      placeholder="Your expected program outcomes..."
                      value={programGoals}
                      onChange={(e) => setProgramGoals(e.target.value)}
                    />
                  </FormField>
                </SectionGroup>
              )}

              {/* Team Track: Sections 4 & 5 */}
              {registrationType === "Team" && (
                <>
                  <SectionGroup
                    step="3"
                    title="About Your Tech Startup"
                    subtitle="Detailed proposal for your team startup venture"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField label="C1. Startup or Team Name" required>
                        <Input
                          placeholder="e.g. AgriBotics Cambodia"
                          value={teamName}
                          onChange={(e) => setTeamName(e.target.value)}
                        />
                      </FormField>

                      <FormField label="C8. Industry Sector" required>
                        <Select
                          options={STARTUP_INDUSTRIES}
                          value={industryInterest}
                          onChange={(e) => setIndustryInterest(e.target.value)}
                          placeholder="Select industry..."
                        />
                      </FormField>
                    </div>

                    <FormField
                      label="C2. Describe your startup in 1–2 sentences"
                      required
                      maxWords={50}
                      currentWords={countWords(ideaDescription)}
                    >
                      <Textarea
                        rows={2}
                        placeholder="What is your product and who is it for?"
                        value={ideaDescription}
                        onChange={(e) => setIdeaDescription(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="C3. What problem or pain point are you solving?"
                      required
                      maxWords={150}
                      currentWords={countWords(problemStatement)}
                    >
                      <Textarea
                        rows={3}
                        placeholder="Explain the problem and why it matters..."
                        value={problemStatement}
                        onChange={(e) => setProblemStatement(e.target.value)}
                      />
                    </FormField>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField
                        label="C4. Who are your target customers?"
                        required
                        maxWords={100}
                        currentWords={countWords(targetUsers)}
                      >
                        <Textarea
                          rows={2}
                          placeholder="Target market and customer profile..."
                          value={targetUsers}
                          onChange={(e) => setTargetUsers(e.target.value)}
                        />
                      </FormField>

                      <FormField
                        label="C5. What is your solution?"
                        required
                        maxWords={150}
                        currentWords={countWords(solution)}
                      >
                        <Textarea
                          rows={2}
                          placeholder="How your product solves the issue..."
                          value={solution}
                          onChange={(e) => setSolution(e.target.value)}
                        />
                      </FormField>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField
                        label="C6. Differentiation &amp; Competitor Advantage"
                        required
                        maxWords={100}
                        currentWords={countWords(differentiation)}
                      >
                        <Textarea
                          rows={2}
                          placeholder="Why choose you over alternatives..."
                          value={differentiation}
                          onChange={(e) => setDifferentiation(e.target.value)}
                        />
                      </FormField>

                      <FormField
                        label="C7. How do you plan to make money?"
                        required
                        description="Revenue model (subscriptions, commissions, direct sales, etc.)"
                        maxWords={100}
                        currentWords={countWords(revenueModel)}
                      >
                        <Textarea
                          rows={2}
                          placeholder="Revenue model description..."
                          value={revenueModel}
                          onChange={(e) => setRevenueModel(e.target.value)}
                        />
                      </FormField>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField label="C9. Startup Maturity Stage" required>
                        <Select
                          options={STARTUP_STAGES}
                          value={stage}
                          onChange={(e) => setStage(e.target.value)}
                          placeholder="Select stage..."
                        />
                      </FormField>

                      <FormField
                        label="C10. Progress Made So Far"
                        required
                        maxWords={100}
                        currentWords={countWords(teamProgress)}
                      >
                        <Input
                          placeholder="e.g. prototype, 20 interviews, early users, or 'None yet'"
                          value={teamProgress}
                          onChange={(e) => setTeamProgress(e.target.value)}
                        />
                      </FormField>
                    </div>

                    <FormField
                      label="C11. Why do you want to join the ACTSmart incubation program?"
                      required
                      description="Please state at least three specific reasons (mentorship, seed fund, facilities, network)."
                      maxWords={150}
                      currentWords={countWords(whyJoinTeam)}
                    >
                      <Textarea
                        rows={3}
                        placeholder="1. ..., 2. ..., 3. ..."
                        value={whyJoinTeam}
                        onChange={(e) => setWhyJoinTeam(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="C12. Why should ACTSmart select your team?"
                      required
                      description="Please highlight at least three unique strengths of your team."
                      maxWords={150}
                      currentWords={countWords(whySelectTeam)}
                    >
                      <Textarea
                        rows={3}
                        placeholder="1. ..., 2. ..., 3. ..."
                        value={whySelectTeam}
                        onChange={(e) => setWhySelectTeam(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="C13. Business Plan or Pitch Deck Document Link"
                      optional
                      description="Upload to Google Drive / OneDrive and share the accessible link (shared with p.proeun@aupptechcenter.com)."
                    >
                      <Input
                        type="url"
                        placeholder="https://drive.google.com/..."
                        value={businessPlanUrl}
                        onChange={(e) => setBusinessPlanUrl(e.target.value)}
                      />
                    </FormField>
                  </SectionGroup>

                  {/* Section 5: Team Overview & Members */}
                  <SectionGroup
                    step="4"
                    title="Team Overview &amp; Members"
                    subtitle="Information regarding the co-founding members"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField
                        label="D2. Total Team Size (including Team Leader)"
                        required
                        description="Eligible range: 2 to 4 members"
                      >
                        <Select
                          options={[
                            { value: "2", label: "2 members (Team Leader + 1 Member)" },
                            { value: "3", label: "3 members (Team Leader + 2 Members)" },
                            { value: "4", label: "4 members (Team Leader + 3 Members)" },
                          ]}
                          value={String(teamSize)}
                          onChange={(e) => handleTeamSizeChange(Number(e.target.value))}
                        />
                      </FormField>

                      <FormField
                        label="D5. Hours per week each member can dedicate"
                        required
                      >
                        <Input
                          placeholder="e.g. 15-20 hours/week"
                          value={hoursPerWeek}
                          onChange={(e) => setHoursPerWeek(e.target.value)}
                        />
                      </FormField>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField
                        label="D3. How did your team come together?"
                        required
                        maxWords={75}
                        currentWords={countWords(teamOrigin)}
                      >
                        <Textarea
                          rows={2}
                          placeholder="How long have you known or worked with each other?"
                          value={teamOrigin}
                          onChange={(e) => setTeamOrigin(e.target.value)}
                        />
                      </FormField>

                      <FormField
                        label="D4. What skills does your team have, and what gaps exist?"
                        required
                        maxWords={100}
                        currentWords={countWords(teamSkillsGaps)}
                      >
                        <Textarea
                          rows={2}
                          placeholder="e.g. strong tech development, need marketing guidance"
                          value={teamSkillsGaps}
                          onChange={(e) => setTeamSkillsGaps(e.target.value)}
                        />
                      </FormField>
                    </div>

                    {/* Dynamic Member Cards */}
                    <div className="mt-6 space-y-6">
                      <div className="flex items-center justify-between border-b border-brand-line pb-2">
                        <h4 className="text-sm font-bold text-brand-blue uppercase tracking-wider">
                          Co-Founding Members (Member 2 to {teamSize})
                        </h4>
                        <span className="text-xs text-brand-muted">
                          {members.length} {members.length === 1 ? "member" : "members"} to provide details for
                        </span>
                      </div>

                      {members.map((member, idx) => (
                        <div
                          key={idx}
                          className="p-5 rounded-2xl bg-brand-skyLight/30 border border-brand-line space-y-4"
                        >
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-blue text-white text-xs font-bold">
                              Member {idx + 2}
                            </span>
                            <span className="text-xs text-brand-muted">Team Member</span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <FormField label="Full Name" required>
                              <Input
                                placeholder="Member full name"
                                value={member.fullName}
                                onChange={(e) => updateMember(idx, "fullName", e.target.value)}
                              />
                            </FormField>
                            <FormField label="Gender" required>
                              <Select
                                options={["Female", "Male", "Prefer not to say", "Other"]}
                                value={member.gender}
                                onChange={(e) => updateMember(idx, "gender", e.target.value)}
                                placeholder="Select gender..."
                              />
                            </FormField>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <FormField label="Email Address" required>
                              <Input
                                type="email"
                                placeholder="member@gmail.com"
                                value={member.email}
                                onChange={(e) => updateMember(idx, "email", e.target.value)}
                              />
                            </FormField>
                            <FormField label="Phone (Telegram Number)" required>
                              <Input
                                placeholder="012 345 678"
                                value={member.phone}
                                onChange={(e) => updateMember(idx, "phone", e.target.value)}
                              />
                            </FormField>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <FormField label="University" required>
                              <Input
                                placeholder="University"
                                value={member.university}
                                onChange={(e) => updateMember(idx, "university", e.target.value)}
                              />
                            </FormField>
                            <FormField label="Major" required>
                              <Input
                                placeholder="Major"
                                value={member.major}
                                onChange={(e) => updateMember(idx, "major", e.target.value)}
                              />
                            </FormField>
                            <FormField label="Year of Study" required>
                              <Select
                                options={["Year 1", "Year 2", "Year 3", "Year 4", "Other"]}
                                value={member.yearOfStudy}
                                onChange={(e) => updateMember(idx, "yearOfStudy", e.target.value)}
                                placeholder="Year..."
                              />
                            </FormField>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <FormField label="Role in Team" required>
                              <Select
                                options={TEAM_ROLES}
                                value={member.role}
                                onChange={(e) => updateMember(idx, "role", e.target.value)}
                                placeholder="Select role..."
                              />
                            </FormField>
                            <FormField label="Core Skills &amp; Examples" required>
                              <Input
                                placeholder="Specific skills brought to team"
                                value={member.coreSkills}
                                onChange={(e) => updateMember(idx, "coreSkills", e.target.value)}
                              />
                            </FormField>
                          </div>
                        </div>
                      ))}
                    </div>
                  </SectionGroup>
                </>
              )}

              {/* Section 6: Program Schedule Availability */}
              <SectionGroup
                step={registrationType === "Individual" ? "4" : "5"}
                title="Program Availability &amp; Commitment"
                subtitle="Please confirm that you (and every team member) are available for all program sessions"
              >
                <div className="bg-brand-skyLight/50 p-4 rounded-xl border border-brand-line mb-4 space-y-2">
                  <Checkbox
                    label="Orientation Session: In-person at AUPP Technology Center"
                    checked={availOrientation}
                    onChange={(e) => setAvailOrientation(e.target.checked)}
                    hasError={fieldErrors["availOrientation"] !== undefined}
                  />
                  <Checkbox
                    label="Hackathon Event: Dedicated weekend prototyping & pitch bootcamp"
                    checked={availHackathon}
                    onChange={(e) => setAvailHackathon(e.target.checked)}
                    hasError={fieldErrors["availHackathon"] !== undefined}
                  />
                  <Checkbox
                    label="Incubation Phase: Weekly workshops, mentoring & advisory sessions"
                    checked={availIncubation}
                    onChange={(e) => setAvailIncubation(e.target.checked)}
                    hasError={fieldErrors["availIncubation"] !== undefined}
                  />
                </div>

                <FormField
                  label="F2. If there are any scheduling constraints, please explain:"
                  optional
                >
                  <Input
                    placeholder="e.g. university exam period between..."
                    value={attendanceExplanation}
                    onChange={(e) => setAttendanceExplanation(e.target.value)}
                  />
                </FormField>
              </SectionGroup>

              {/* Section 7: Consent & Agreement */}
              <SectionGroup
                step={registrationType === "Individual" ? "5" : "6"}
                title="Consent, Declaration &amp; Submission"
                subtitle="Final confirmation before submitting your official application"
              >
                <div className="space-y-3 mb-6 bg-brand-surface p-4 rounded-xl border border-brand-line text-sm">
                  <Checkbox
                    label="G1. I confirm that all information in this application is true, accurate, and complete."
                    checked={consentTrueInfo}
                    onChange={(e) => setConsentTrueInfo(e.target.checked)}
                    hasError={fieldErrors["consentTrueInfo"] !== undefined}
                  />
                  <Checkbox
                    label="G2. I understand that incomplete or false information may lead to disqualification."
                    checked={consentDisqualification}
                    onChange={(e) => setConsentDisqualification(e.target.checked)}
                    hasError={fieldErrors["consentDisqualification"] !== undefined}
                  />
                  <Checkbox
                    label="G3. I consent to ATC and AUPP collecting and using my information for selection and program support, and to being contacted via Email, Phone, or Telegram."
                    checked={consentDataCollection}
                    onChange={(e) => setConsentDataCollection(e.target.checked)}
                    hasError={fieldErrors["consentDataCollection"] !== undefined}
                  />
                  <Checkbox
                    label="G4. I agree to commit to the full program schedule and to follow the program rules."
                    checked={consentProgramCommit}
                    onChange={(e) => setConsentProgramCommit(e.target.checked)}
                    hasError={fieldErrors["consentProgramCommit"] !== undefined}
                  />
                  <Checkbox
                    label="G5. I give permission for ATC to use photos or videos taken during the program for promotional activities."
                    checked={consentMediaPromo}
                    onChange={(e) => setConsentMediaPromo(e.target.checked)}
                  />
                  {registrationType === "Team" && (
                    <Checkbox
                      label="G6. I confirm that every listed team member has consented and agreed to be included in this application."
                      checked={consentTeamAgreement}
                      onChange={(e) => setConsentTeamAgreement(e.target.checked)}
                      hasError={fieldErrors["consentTeamAgreement"] !== undefined}
                    />
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <FormField
                    label="Signature (Type Full Legal Name)"
                    required
                    description="Acts as your legal electronic signature"
                    error={fieldErrors["signatureName"]?.[0]}
                  >
                    <Input
                      placeholder="e.g. Sokha Chan"
                      value={signatureName}
                      onChange={(e) => setSignatureName(e.target.value)}
                    />
                  </FormField>

                  <div className="mb-5">
                    <label className="text-sm font-bold text-brand-blue block mb-1.5">
                      Submission Date
                    </label>
                    <div className="px-3.5 py-2.5 bg-gray-50 border border-brand-line rounded-lg text-sm text-brand-muted select-none">
                      {new Date().toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                </div>

                {/* Submit Action */}
                <div className="mt-6 pt-4 border-t border-brand-line">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-4 px-6 rounded-xl font-bold text-white text-base shadow-lg transition-all duration-200 bg-gradient-to-r from-brand-blue via-[#1b6fae] to-brand-green hover:opacity-95 hover:shadow-xl active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                        </svg>
                        Submitting Application to Google Sheets...
                      </>
                    ) : (
                      <>
                        Submit Student Registration
                        <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </>
                    )}
                  </button>
                  <p className="text-center text-xs text-brand-muted mt-3">
                    Submissions are verified and encrypted. You will receive an immediate confirmation with your Registration ID.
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
