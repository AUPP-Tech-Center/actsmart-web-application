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
import { Checkbox } from "@/components/ui/Checkbox";
import { Badge } from "@/components/ui/Badge";
import { SuccessScreen } from "@/components/form/SuccessScreen";
import {
  COHORT_3_CONFIG,
  DIGITAL_STARTUP_INDUSTRIES,
  HEAR_CHANNELS,
} from "@/config/cohorts";

interface FounderData {
  fullName: string;
  role: string;
  employmentType: "Full-time" | "Part-time" | "Advisor / Co-founder";
  yearsExperience: string;
  linkedinUrl: string;
}

export default function DigitalStartupRegistrationPage() {
  const track = COHORT_3_CONFIG.tracks["digital-startup"];

  // Section 2: Business Basics
  const [businessName, setBusinessName] = useState("");
  const [industry, setIndustry] = useState("");
  const [industryOther, setIndustryOther] = useState("");
  const [category, setCategory] = useState("");
  const [startDate, setStartDate] = useState("");
  const [registrationStatus, setRegistrationStatus] = useState("");
  const [registrationDetail, setRegistrationDetail] = useState("");
  const [onlineLink, setOnlineLink] = useState("");

  // Section 3: Contact Information
  const [mainContactName, setMainContactName] = useState("");
  const [mainContactEmail, setMainContactEmail] = useState("");
  const [mainContactPhone, setMainContactPhone] = useState("");
  const [mainContactTelegram, setMainContactTelegram] = useState("");
  const [secondContactName, setSecondContactName] = useState("");
  const [secondContactEmail, setSecondContactEmail] = useState("");
  const [secondContactPhone, setSecondContactPhone] = useState("");
  const [secondContactTelegram, setSecondContactTelegram] = useState("");

  // Section 4: Your Solution
  const [businessDescription, setBusinessDescription] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [productService, setProductService] = useState("");
  const [digitalRole, setDigitalRole] = useState("");
  const [productStage, setProductStage] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [targetCustomers, setTargetCustomers] = useState("");
  const [marketSize, setMarketSize] = useState("");
  const [competitorsDiff, setCompetitorsDiff] = useState("");
  const [revenueModel, setRevenueModel] = useState("");
  const [pricingDetails, setPricingDetails] = useState("");

  // Section 5: Traction and Validation
  const [tractionDescription, setTractionDescription] = useState("");
  const [payingCustomersCount, setPayingCustomersCount] = useState("");
  const [activeUsersCount, setActiveUsersCount] = useState("");
  const [testedUsersCount, setTestedUsersCount] = useState("");
  const [partnershipsCount, setPartnershipsCount] = useState("");
  const [revenueLast12Months, setRevenueLast12Months] = useState("");

  // Section 6: Team
  const [teamSize, setTeamSize] = useState<number>(2);
  const [fullTimeCount, setFullTimeCount] = useState("1");
  const [partTimeCount, setPartTimeCount] = useState("1");
  const [founders, setFounders] = useState<FounderData[]>([
    {
      fullName: "",
      role: "CEO / Managing Founder",
      employmentType: "Full-time",
      yearsExperience: "",
      linkedinUrl: "",
    },
    {
      fullName: "",
      role: "CTO / Tech Lead",
      employmentType: "Part-time",
      yearsExperience: "",
      linkedinUrl: "",
    },
  ]);
  const [missingSkills, setMissingSkills] = useState("");
  const [hoursPerWeek, setHoursPerWeek] = useState("");

  // Section 7: Investment, Funding and Growth
  const [personalInvestment, setPersonalInvestment] = useState("");
  const [personalInvestmentAmount, setPersonalInvestmentAmount] = useState("");
  const [otherFunding, setOtherFunding] = useState("");
  const [otherFundingDetail, setOtherFundingDetail] = useState("");
  const [seekingFunding, setSeekingFunding] = useState("");
  const [scalePlan, setScalePlan] = useState("");
  const [biggestChallenges, setBiggestChallenges] = useState("");

  // Section 8: Why ACTSmart
  const [whyJoin, setWhyJoin] = useState("");
  const [whySelectUs, setWhySelectUs] = useState("");
  const [successDefinition, setSuccessDefinition] = useState("");
  const [pitchDeckUrl, setPitchDeckUrl] = useState("");
  const [hasPastPrograms, setHasPastPrograms] = useState("");
  const [pastProgramsDetail, setPastProgramsDetail] = useState("");
  const [hasCurrentPrograms, setHasCurrentPrograms] = useState("");
  const [currentProgramsDetail, setCurrentProgramsDetail] = useState("");
  const [hearAbout, setHearAbout] = useState("");

  // Section 10: Commitments
  const [availOrientation, setAvailOrientation] = useState(false);
  const [availWorkshops, setAvailWorkshops] = useState(false);
  const [availDemoDay, setAvailDemoDay] = useState(false);

  // Section 11: Consent
  const [consentFullTimeMember, setConsentFullTimeMember] = useState(false);
  const [consentSixMonthsWork, setConsentSixMonthsWork] = useState(false);
  const [consentProofUponRequest, setConsentProofUponRequest] = useState(false);
  const [consentTrueInfo, setConsentTrueInfo] = useState(false);
  const [consentDisqualification, setConsentDisqualification] = useState(false);
  const [consentPartnersData, setConsentPartnersData] = useState(false);
  const [consentShareNonConfidential, setConsentShareNonConfidential] = useState(false);
  const [signatureName, setSignatureName] = useState("");

  // Submission UI states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [successData, setSuccessData] = useState<{
    registrationId: string;
    submittedAt: string;
  } | null>(null);

  const handleTeamSizeChange = (newSize: number) => {
    setTeamSize(newSize);
    const updated = [...founders];
    if (updated.length < newSize) {
      while (updated.length < newSize) {
        updated.push({
          fullName: "",
          role: "Co-founder",
          employmentType: "Part-time",
          yearsExperience: "",
          linkedinUrl: "",
        });
      }
    } else if (updated.length > newSize) {
      updated.splice(newSize);
    }
    setFounders(updated);
  };

  const updateFounder = (idx: number, field: keyof FounderData, val: any) => {
    const updated = [...founders];
    updated[idx] = { ...updated[idx], [field]: val };
    setFounders(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    setFieldErrors({});

    const payload = {
      formType: "digital-startup",
      cohortId: "cohort-3",

      businessName,
      industry: industry === "Other" ? `Other: ${industryOther}` : industry,
      category,
      startDate,
      registrationStatus:
        registrationStatus.startsWith("Registered") && registrationDetail
          ? `${registrationStatus} (${registrationDetail})`
          : registrationStatus,
      onlineLink,

      mainContactName,
      mainContactEmail,
      mainContactPhone,
      mainContactTelegram,
      secondContactName,
      secondContactEmail,
      secondContactPhone,
      secondContactTelegram,

      businessDescription,
      problemStatement,
      productService,
      digitalRole,
      productStage,
      demoUrl,
      targetCustomers,
      marketSize,
      competitorsDiff,
      revenueModel,
      pricingDetails,

      tractionDescription,
      payingCustomersCount,
      activeUsersCount,
      testedUsersCount,
      partnershipsCount,
      revenueLast12Months,

      teamSize,
      fullTimeCount,
      partTimeCount,
      founders,
      missingSkills,
      hoursPerWeek,

      personalInvestment,
      personalInvestmentAmount,
      otherFunding: otherFunding === "Other" ? `Other: ${otherFundingDetail}` : otherFunding,
      seekingFunding,
      scalePlan,
      biggestChallenges,

      whyJoin,
      whySelectUs,
      successDefinition,
      pitchDeckUrl,
      hasPastPrograms,
      pastProgramsDetail,
      hasCurrentPrograms,
      currentProgramsDetail,
      hearAbout,

      availOrientation,
      availWorkshops,
      availDemoDay,

      consentFullTimeMember,
      consentSixMonthsWork,
      consentProofUponRequest,
      consentTrueInfo,
      consentDisqualification,
      consentPartnersData,
      consentShareNonConfidential,
      signatureName,

      website_hp: "",
    };

    try {
      const res = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json();

      if (!res.ok || !result.success) {
        setSubmitError(result.error || "Please review the highlighted fields below.");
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
      setSubmitError("Network connection error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col font-sans">
      <Header currentTrack="digital-startup" />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 sm:py-12">
        {successData ? (
          <Card className="card-success">
            <SuccessScreen
              registrationId={successData.registrationId}
              applicantName={businessName || "Startup Applicant"}
              trackName="Digital Startup &amp; MSME Track"
              submittedAt={successData.submittedAt}
              onReset={() => setSuccessData(null)}
            />
          </Card>
        ) : (
          <Card>
            {/* Header & Program Info */}
            <CardHeader>
              <div className="flex justify-center mb-6">
                <div className="h-14 w-40 relative">
                  <Image
                    src="/assets/logo/atc-logo.png"
                    alt="AUPP Technology Center"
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
                <strong>Track:</strong> Early-Stage Digital Startups &amp; MSMEs &bull;{" "}
                <strong>Endorsed by:</strong> MPTC &bull;{" "}
                <strong>Supported by:</strong> CBRD Fund
              </div>

              {/* Overview & Eligibility Guidelines */}
              <div className="text-left space-y-4 mb-6">
                <div className="border-l-4 border-brand-green pl-3.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-brand-blue mb-1">
                    Program Overview &amp; Objective
                  </h3>
                  <p className="text-sm text-brand-muted leading-relaxed">
                    The ACTSmart Incubation Program is a specialized initiative endorsed by the Ministry of Post and Telecommunications (MPTC) with support from the CBRD Fund, designed to empower early-stage digital startups and tech-enabled MSMEs with the mentorship, business architecture, proof-of-concept testing, and investor networks needed to scale sustainably.
                  </p>
                </div>

                {/* Eligibility Criteria */}
                <div className="bg-blue-50/60 border border-blue-200 rounded-xl p-4 text-xs text-brand-body">
                  <h4 className="font-bold text-brand-blue uppercase tracking-wider mb-2">
                    Eligibility Checklist
                  </h4>
                  <ul className="space-y-1.5 text-brand-muted list-disc list-inside">
                    {track.eligibility.map((item, idx) => (
                      <li key={idx}>
                        <span className="text-brand-body">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Ready to Prepare Box */}
                <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 text-xs text-amber-900">
                  <strong className="font-bold text-amber-800 block mb-1">
                    What to Have Ready Before You Begin:
                  </strong>
                  <ul className="space-y-1 text-amber-900/90 list-disc list-inside">
                    <li>Pitch deck link (Google Drive / Dropbox, under 20 slides)</li>
                    <li>Demo URL, product walkthrough video, or test screenshots</li>
                    <li>Key metrics: paying customers, active users, pilot partnerships, and revenue range</li>
                    <li>Founding team details: roles, full-time commitment, experience, and Telegram handles</li>
                  </ul>
                </div>

                {/* Contacts */}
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

            {/* Registration Form */}
            <form onSubmit={handleSubmit} noValidate>
              {submitError && (
                <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-brand-error flex items-center gap-2">
                  <svg className="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <span>{submitError}</span>
                </div>
              )}

              {/* Section 2: Business Basics & Screening */}
              <SectionGroup
                step="1"
                title="Business Basics &amp; Screening"
                subtitle="General enterprise information and maturity classification"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    label="A1. Digital Startup or MSME Name"
                    required
                    error={fieldErrors["businessName"]?.[0]}
                  >
                    <Input
                      placeholder="e.g. SmartPay Cambodia"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="A2. Primary Industry Sector"
                    required
                    error={fieldErrors["industry"]?.[0]}
                  >
                    <Select
                      options={DIGITAL_STARTUP_INDUSTRIES}
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      placeholder="Select industry..."
                    />
                    {industry === "Other" && (
                      <Input
                        className="mt-2"
                        placeholder="Please specify industry..."
                        value={industryOther}
                        onChange={(e) => setIndustryOther(e.target.value)}
                      />
                    )}
                  </FormField>
                </div>

                <FormField
                  label="A3. Which category best describes your organization?"
                  required
                  description="Note: Early ideas without an MVP are not eligible for this track (please apply to Student Startup instead)."
                  error={fieldErrors["category"]?.[0]}
                >
                  <Select
                    options={[
                      {
                        value: "Start-up (MVP built, testing early users/customers)",
                        label: "Start-up: Built a prototype or MVP, early operations & testing business model",
                      },
                      {
                        value: "Micro enterprise (1-10 employees, regular operations)",
                        label: "Micro enterprise: Registered business with 1–10 employees and regular operations",
                      },
                      {
                        value: "Small enterprise (11-50 employees)",
                        label: "Small enterprise: Registered business with 11–50 employees",
                      },
                      {
                        value: "Medium enterprise (51-100 employees)",
                        label: "Medium enterprise: Registered business with 51–100 employees",
                      },
                      {
                        value: "Ideation stage (Not eligible)",
                        label: "Ideation stage (No prototype yet - Ineligible for this track)",
                      },
                    ]}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Select category..."
                  />
                  {category.includes("Ideation stage") && (
                    <p className="text-xs text-brand-error mt-2 font-medium bg-red-50 p-2.5 rounded-lg border border-red-200">
                      Ideation stage ventures are not eligible for the Digital Startup track. You are welcome to apply to the{" "}
                      <Link href="/form/cohort-3/student" className="underline font-bold">
                        Student Startup track
                      </Link>{" "}
                      instead.
                    </p>
                  )}
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    label="A4. When did you start working on this business?"
                    required
                    description="Month and Year (eligibility requires 6 months of work or an MVP)"
                    error={fieldErrors["startDate"]?.[0]}
                  >
                    <Input
                      placeholder="e.g. March 2025"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="A5. Is your business legally registered?"
                    required
                    description="Indicates funding and partnership readiness"
                    error={fieldErrors["registrationStatus"]?.[0]}
                  >
                    <Select
                      options={[
                        "Registered (Sole Proprietorship / Partnership / LLC)",
                        "Registration in progress",
                        "Not registered yet",
                      ]}
                      value={registrationStatus}
                      onChange={(e) => setRegistrationStatus(e.target.value)}
                      placeholder="Select status..."
                    />
                    {registrationStatus.startsWith("Registered") && (
                      <Input
                        className="mt-2"
                        placeholder="Enter registration type and year (e.g. MOC LLC 2024)"
                        value={registrationDetail}
                        onChange={(e) => setRegistrationDetail(e.target.value)}
                      />
                    )}
                  </FormField>
                </div>

                <FormField
                  label="A6. Website, App, Facebook Page or Online Link"
                  required
                  error={fieldErrors["onlineLink"]?.[0]}
                >
                  <Input
                    type="url"
                    placeholder="https://..."
                    value={onlineLink}
                    onChange={(e) => setOnlineLink(e.target.value)}
                  />
                </FormField>
              </SectionGroup>

              {/* Section 3: Contact Information */}
              <SectionGroup
                step="2"
                title="Founder &amp; Contact Details"
                subtitle="Primary and secondary contact persons for program communications"
              >
                <div className="bg-brand-skyLight/30 p-4 rounded-xl border border-brand-line mb-4">
                  <span className="text-xs font-bold text-brand-blue uppercase tracking-wider block mb-3">
                    Main Contact Person
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="Full Name" required error={fieldErrors["mainContactName"]?.[0]}>
                      <Input
                        placeholder="e.g. Serey Vathanak"
                        value={mainContactName}
                        onChange={(e) => setMainContactName(e.target.value)}
                      />
                    </FormField>

                    <FormField label="Email Address" required error={fieldErrors["mainContactEmail"]?.[0]}>
                      <Input
                        type="email"
                        placeholder="vathanak@example.com"
                        value={mainContactEmail}
                        onChange={(e) => setMainContactEmail(e.target.value)}
                      />
                    </FormField>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="Phone Number" required error={fieldErrors["mainContactPhone"]?.[0]}>
                      <Input
                        placeholder="012 888 999"
                        value={mainContactPhone}
                        onChange={(e) => setMainContactPhone(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="Telegram Account Link or Username"
                      required
                      error={fieldErrors["mainContactTelegram"]?.[0]}
                    >
                      <Input
                        placeholder="https://t.me/username or @username"
                        value={mainContactTelegram}
                        onChange={(e) => setMainContactTelegram(e.target.value)}
                      />
                    </FormField>
                  </div>
                </div>

                <div className="bg-gray-50/70 p-4 rounded-xl border border-brand-line">
                  <span className="text-xs font-bold text-brand-muted uppercase tracking-wider block mb-3">
                    Secondary Contact Person (Optional)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="Full Name" optional>
                      <Input
                        placeholder="Second contact name"
                        value={secondContactName}
                        onChange={(e) => setSecondContactName(e.target.value)}
                      />
                    </FormField>

                    <FormField label="Email Address" optional>
                      <Input
                        type="email"
                        placeholder="colleague@example.com"
                        value={secondContactEmail}
                        onChange={(e) => setSecondContactEmail(e.target.value)}
                      />
                    </FormField>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField label="Phone Number" optional>
                      <Input
                        placeholder="Phone number"
                        value={secondContactPhone}
                        onChange={(e) => setSecondContactPhone(e.target.value)}
                      />
                    </FormField>

                    <FormField label="Telegram Account" optional>
                      <Input
                        placeholder="Telegram handle"
                        value={secondContactTelegram}
                        onChange={(e) => setSecondContactTelegram(e.target.value)}
                      />
                    </FormField>
                  </div>
                </div>
              </SectionGroup>

              {/* Section 4: Your Solution */}
              <SectionGroup
                step="3"
                title="Your Solution &amp; Market"
                subtitle="Explain what product/service you provide and why it is differentiated"
              >
                <FormField
                  label="C1. Describe your business in one paragraph"
                  required
                  maxWords={150}
                  currentWords={countWords(businessDescription)}
                  error={fieldErrors["businessDescription"]?.[0]}
                >
                  <Textarea
                    rows={3}
                    placeholder="Core mission, target market, and value provided..."
                    value={businessDescription}
                    onChange={(e) => setBusinessDescription(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="C2. What problems or pain points does your business address?"
                  required
                  maxWords={150}
                  currentWords={countWords(problemStatement)}
                  error={fieldErrors["problemStatement"]?.[0]}
                >
                  <Textarea
                    rows={3}
                    placeholder="Clear description of the pain point and why it matters..."
                    value={problemStatement}
                    onChange={(e) => setProblemStatement(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="C3. What product or service do you offer?"
                  required
                  maxWords={150}
                  currentWords={countWords(productService)}
                  error={fieldErrors["productService"]?.[0]}
                >
                  <Textarea
                    rows={3}
                    placeholder="Details of your core product, features, or digital offering..."
                    value={productService}
                    onChange={(e) => setProductService(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="C4. How does digital technology play a role in your product or service?"
                  required
                  description="ACTSmart focuses on digital ventures. Detail your software, digital platform, mobile app, or automation architecture."
                  maxWords={100}
                  currentWords={countWords(digitalRole)}
                  error={fieldErrors["digitalRole"]?.[0]}
                >
                  <Textarea
                    rows={2}
                    placeholder="e.g. mobile app on iOS/Android, cloud backend, AI algorithms..."
                    value={digitalRole}
                    onChange={(e) => setDigitalRole(e.target.value)}
                  />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="C5. Current Product Stage" required error={fieldErrors["productStage"]?.[0]}>
                    <Select
                      options={[
                        "Prototype in development",
                        "MVP built and being tested",
                        "Launched, with early customers",
                        "Generating regular revenue",
                      ]}
                      value={productStage}
                      onChange={(e) => setProductStage(e.target.value)}
                      placeholder="Select stage..."
                    />
                  </FormField>

                  <FormField
                    label="C6. Link to Demo, Product Video or Screenshots"
                    required
                    description="Proof of functionality (Loom video, YouTube unlisted, Figma prototype, or live app)"
                    error={fieldErrors["demoUrl"]?.[0]}
                  >
                    <Input
                      type="url"
                      placeholder="https://..."
                      value={demoUrl}
                      onChange={(e) => setDemoUrl(e.target.value)}
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    label="C7. Target Customers"
                    required
                    maxWords={100}
                    currentWords={countWords(targetCustomers)}
                    error={fieldErrors["targetCustomers"]?.[0]}
                  >
                    <Textarea
                      rows={2}
                      placeholder="Who pays for your product? (B2B, B2C, demographics)..."
                      value={targetCustomers}
                      onChange={(e) => setTargetCustomers(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="C8. Market Size &amp; Validation"
                    optional
                    maxWords={100}
                    currentWords={countWords(marketSize)}
                  >
                    <Textarea
                      rows={2}
                      placeholder="Estimated TAM / SAM / SOM in Cambodia or region..."
                      value={marketSize}
                      onChange={(e) => setMarketSize(e.target.value)}
                    />
                  </FormField>
                </div>

                <FormField
                  label="C9. Competitors &amp; Differentiation"
                  required
                  description="Who are your main alternatives, and why do customers choose you over them?"
                  maxWords={100}
                  currentWords={countWords(competitorsDiff)}
                  error={fieldErrors["competitorsDiff"]?.[0]}
                >
                  <Textarea
                    rows={2}
                    placeholder="Key competitors and your unique competitive moat..."
                    value={competitorsDiff}
                    onChange={(e) => setCompetitorsDiff(e.target.value)}
                  />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    label="C10. Revenue Model"
                    required
                    maxWords={100}
                    currentWords={countWords(revenueModel)}
                    error={fieldErrors["revenueModel"]?.[0]}
                  >
                    <Textarea
                      rows={2}
                      placeholder="Subscription, transaction fees, licensing, direct sales..."
                      value={revenueModel}
                      onChange={(e) => setRevenueModel(e.target.value)}
                    />
                  </FormField>

                  <FormField label="C11. Pricing Structure" optional>
                    <Input
                      placeholder="e.g. $10/month per user or 2% transaction fee"
                      value={pricingDetails}
                      onChange={(e) => setPricingDetails(e.target.value)}
                    />
                  </FormField>
                </div>
              </SectionGroup>

              {/* Section 5: Traction and Validation */}
              <SectionGroup
                step="4"
                title="Traction &amp; Validation"
                subtitle="Concrete milestones, user metrics, and business performance to date"
              >
                <FormField
                  label="D1. Describe your traction so far"
                  required
                  description="Include sales, active users, pilot agreements, or customer feedback."
                  maxWords={150}
                  currentWords={countWords(tractionDescription)}
                  error={fieldErrors["tractionDescription"]?.[0]}
                >
                  <Textarea
                    rows={3}
                    placeholder="Milestones achieved since inception..."
                    value={tractionDescription}
                    onChange={(e) => setTractionDescription(e.target.value)}
                  />
                </FormField>

                <div className="bg-brand-skyLight/30 p-4 rounded-xl border border-brand-line mb-4">
                  <span className="text-xs font-bold text-brand-blue uppercase tracking-wider block mb-3">
                    D2. Key Performance Metrics to Date
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <FormField label="Paying Customers" required>
                      <Input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={payingCustomersCount}
                        onChange={(e) => setPayingCustomersCount(e.target.value)}
                      />
                    </FormField>

                    <FormField label="Active Users" required>
                      <Input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={activeUsersCount}
                        onChange={(e) => setActiveUsersCount(e.target.value)}
                      />
                    </FormField>

                    <FormField label="Users Tested / Interviewed" required>
                      <Input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={testedUsersCount}
                        onChange={(e) => setTestedUsersCount(e.target.value)}
                      />
                    </FormField>

                    <FormField label="Partnerships / Pilots" required>
                      <Input
                        type="number"
                        min="0"
                        placeholder="0"
                        value={partnershipsCount}
                        onChange={(e) => setPartnershipsCount(e.target.value)}
                      />
                    </FormField>
                  </div>
                </div>

                <FormField label="D3. Revenue over the last 12 months" optional>
                  <Select
                    options={[
                      "None yet (pre-revenue)",
                      "Under $1,000",
                      "$1,000 – $5,000",
                      "$5,000 – $20,000",
                      "Above $20,000",
                    ]}
                    value={revenueLast12Months}
                    onChange={(e) => setRevenueLast12Months(e.target.value)}
                    placeholder="Select revenue tier..."
                  />
                </FormField>
              </SectionGroup>

              {/* Section 6: Team */}
              <SectionGroup
                step="5"
                title="Founding Team &amp; Execution"
                subtitle="Information about the core founders and capacity"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
                  <FormField label="E1. Core Team Size (2 to 4 members)" required>
                    <Select
                      options={[
                        { value: "2", label: "2 members" },
                        { value: "3", label: "3 members" },
                        { value: "4", label: "4 members" },
                      ]}
                      value={String(teamSize)}
                      onChange={(e) => handleTeamSizeChange(Number(e.target.value))}
                    />
                  </FormField>

                  <FormField label="Full-Time Founders" required>
                    <Input
                      type="number"
                      min="1"
                      max="4"
                      placeholder="At least 1"
                      value={fullTimeCount}
                      onChange={(e) => setFullTimeCount(e.target.value)}
                    />
                  </FormField>

                  <FormField label="Part-Time Founders" required>
                    <Input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={partTimeCount}
                      onChange={(e) => setPartTimeCount(e.target.value)}
                    />
                  </FormField>
                </div>

                {/* Founding Member List */}
                <div className="space-y-4 mb-5">
                  <span className="text-xs font-bold text-brand-blue uppercase tracking-wider block">
                    E3. Founding Team Members
                  </span>
                  {founders.map((founder, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl bg-gray-50 border border-brand-line space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-brand-blue">
                          Founder #{idx + 1}
                        </span>
                        <span className="text-[11px] text-brand-muted">Core Team</span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <FormField label="Full Name" required>
                          <Input
                            placeholder="Full Name"
                            value={founder.fullName}
                            onChange={(e) => updateFounder(idx, "fullName", e.target.value)}
                          />
                        </FormField>

                        <FormField label="Role / Title" required>
                          <Input
                            placeholder="e.g. CEO, CTO, Head of Sales"
                            value={founder.role}
                            onChange={(e) => updateFounder(idx, "role", e.target.value)}
                          />
                        </FormField>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <FormField label="Commitment" required>
                          <Select
                            options={["Full-time", "Part-time", "Advisor / Co-founder"]}
                            value={founder.employmentType}
                            onChange={(e) => updateFounder(idx, "employmentType", e.target.value)}
                          />
                        </FormField>

                        <FormField label="Years Experience" required>
                          <Input
                            placeholder="e.g. 3 years"
                            value={founder.yearsExperience}
                            onChange={(e) => updateFounder(idx, "yearsExperience", e.target.value)}
                          />
                        </FormField>

                        <FormField label="LinkedIn URL" optional>
                          <Input
                            type="url"
                            placeholder="https://linkedin.com/in/..."
                            value={founder.linkedinUrl}
                            onChange={(e) => updateFounder(idx, "linkedinUrl", e.target.value)}
                          />
                        </FormField>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    label="E4. Skills or Roles Missing"
                    required
                    description="Helps us match specialized mentors and workshops."
                    maxWords={75}
                    currentWords={countWords(missingSkills)}
                  >
                    <Textarea
                      rows={2}
                      placeholder="e.g. Need senior cloud DevOps guidance, legal advisor..."
                      value={missingSkills}
                      onChange={(e) => setMissingSkills(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="E5. Hours per week team can dedicate to ACTSmart"
                    required
                  >
                    <Input
                      placeholder="e.g. 20 hours/week"
                      value={hoursPerWeek}
                      onChange={(e) => setHoursPerWeek(e.target.value)}
                    />
                  </FormField>
                </div>
              </SectionGroup>

              {/* Section 7: Investment, Funding and Growth */}
              <SectionGroup
                step="6"
                title="Investment, Funding &amp; Growth"
                subtitle="Capital structure and expansion strategy"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="F1. Have you made personal financial investment in the business?" required>
                    <Select
                      options={["Yes", "No"]}
                      value={personalInvestment}
                      onChange={(e) => setPersonalInvestment(e.target.value)}
                      placeholder="Select..."
                    />
                    {personalInvestment === "Yes" && (
                      <Input
                        className="mt-2"
                        placeholder="Estimated amount invested ($ USD)"
                        value={personalInvestmentAmount}
                        onChange={(e) => setPersonalInvestmentAmount(e.target.value)}
                      />
                    )}
                  </FormField>

                  <FormField label="F3. Have you received any external funding?" required>
                    <Select
                      options={["None", "Grant", "Loan", "Angel or Venture Investor", "Other"]}
                      value={otherFunding}
                      onChange={(e) => setOtherFunding(e.target.value)}
                      placeholder="Select funding..."
                    />
                    {otherFunding === "Other" && (
                      <Input
                        className="mt-2"
                        placeholder="Specify funding source"
                        value={otherFundingDetail}
                        onChange={(e) => setOtherFundingDetail(e.target.value)}
                      />
                    )}
                  </FormField>
                </div>

                <FormField label="F4. Are you currently seeking funding?" optional maxWords={75}>
                  <Input
                    placeholder="If yes, how much and what for? (e.g. Seeking $50,000 for product engineering)"
                    value={seekingFunding}
                    onChange={(e) => setSeekingFunding(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="F5. How do you plan to scale in the next 1–3 years?"
                  required
                  maxWords={150}
                  currentWords={countWords(scalePlan)}
                  error={fieldErrors["scalePlan"]?.[0]}
                >
                  <Textarea
                    rows={3}
                    placeholder="Target markets, customer acquisition, product roadmap..."
                    value={scalePlan}
                    onChange={(e) => setScalePlan(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="F6. What are your three biggest challenges right now?"
                  required
                  description="Helps us tailor our curriculum and 1-on-1 advisor matching."
                  maxWords={100}
                  currentWords={countWords(biggestChallenges)}
                  error={fieldErrors["biggestChallenges"]?.[0]}
                >
                  <Textarea
                    rows={2}
                    placeholder="1. ..., 2. ..., 3. ..."
                    value={biggestChallenges}
                    onChange={(e) => setBiggestChallenges(e.target.value)}
                  />
                </FormField>
              </SectionGroup>

              {/* Section 8: Why ACTSmart */}
              <SectionGroup
                step="7"
                title="Why ACTSmart Incubation"
                subtitle="Motivations and program fit"
              >
                <FormField
                  label="H1. Why do you want to join this incubation program?"
                  required
                  description="State at least three specific reasons (mentorship, funding, partner connections, digital knowledge)."
                  maxWords={150}
                  currentWords={countWords(whyJoin)}
                  error={fieldErrors["whyJoin"]?.[0]}
                >
                  <Textarea
                    rows={3}
                    placeholder="1. ..., 2. ..., 3. ..."
                    value={whyJoin}
                    onChange={(e) => setWhyJoin(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="H2. Why should ACTSmart select your business?"
                  required
                  description="State at least three specific competitive reasons."
                  maxWords={150}
                  currentWords={countWords(whySelectUs)}
                  error={fieldErrors["whySelectUs"]?.[0]}
                >
                  <Textarea
                    rows={3}
                    placeholder="1. ..., 2. ..., 3. ..."
                    value={whySelectUs}
                    onChange={(e) => setWhySelectUs(e.target.value)}
                  />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    label="H3. What does success look like at the end of the program?"
                    required
                    maxWords={75}
                    currentWords={countWords(successDefinition)}
                  >
                    <Textarea
                      rows={2}
                      placeholder="Measurable milestones (e.g. 500 paying users, $10k ARR)..."
                      value={successDefinition}
                      onChange={(e) => setSuccessDefinition(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="H4. Link to Pitch Deck (Required)"
                    required
                    description="Under 20 slides (Problem, Solution, MVP, Business model, Market, Traction). Accessible link."
                    error={fieldErrors["pitchDeckUrl"]?.[0]}
                  >
                    <Input
                      type="url"
                      placeholder="https://drive.google.com/..."
                      value={pitchDeckUrl}
                      onChange={(e) => setPitchDeckUrl(e.target.value)}
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="H5. Participated in business programs previously?" required>
                    <Select
                      options={["No", "Yes"]}
                      value={hasPastPrograms}
                      onChange={(e) => setHasPastPrograms(e.target.value)}
                      placeholder="Select..."
                    />
                    {hasPastPrograms === "Yes" && (
                      <Input
                        className="mt-2"
                        placeholder="List programs and outcomes"
                        value={pastProgramsDetail}
                        onChange={(e) => setPastProgramsDetail(e.target.value)}
                      />
                    )}
                  </FormField>

                  <FormField label="H7. How did you hear about ACTSmart?" optional>
                    <Select
                      options={HEAR_CHANNELS}
                      value={hearAbout}
                      onChange={(e) => setHearAbout(e.target.value)}
                      placeholder="Select channel..."
                    />
                  </FormField>
                </div>
              </SectionGroup>

              {/* Section 10: Availability Commitment */}
              <SectionGroup
                step="8"
                title="Availability Commitment"
                subtitle="Please confirm availability for key milestones"
              >
                <div className="bg-brand-skyLight/50 p-4 rounded-xl border border-brand-line space-y-2 mb-4">
                  <Checkbox
                    label="Orientation Session: In-person launch at AUPP Technology Center"
                    checked={availOrientation}
                    onChange={(e) => setAvailOrientation(e.target.checked)}
                    hasError={fieldErrors["availOrientation"] !== undefined}
                  />
                  <Checkbox
                    label="Mentoring &amp; Workshop Sessions: Weekly active participation"
                    checked={availWorkshops}
                    onChange={(e) => setAvailWorkshops(e.target.checked)}
                    hasError={fieldErrors["availWorkshops"] !== undefined}
                  />
                  <Checkbox
                    label="Demo Day &amp; Pitching Event: Investor showcase presentation"
                    checked={availDemoDay}
                    onChange={(e) => setAvailDemoDay(e.target.checked)}
                    hasError={fieldErrors["availDemoDay"] !== undefined}
                  />
                </div>
              </SectionGroup>

              {/* Section 11: Consent & Agreement */}
              <SectionGroup
                step="9"
                title="Consent, Legal Agreement &amp; Signature"
                subtitle="All boxes must be checked to confirm application eligibility"
              >
                <div className="space-y-3 mb-6 bg-brand-surface p-4 rounded-xl border border-brand-line text-sm">
                  <Checkbox
                    label="J1. At least one team member is committed to working full-time on the business."
                    checked={consentFullTimeMember}
                    onChange={(e) => setConsentFullTimeMember(e.target.checked)}
                    hasError={fieldErrors["consentFullTimeMember"] !== undefined}
                  />
                  <Checkbox
                    label="J2. We have been working on the solution for at least six months, OR have an MVP to demonstrate."
                    checked={consentSixMonthsWork}
                    onChange={(e) => setConsentSixMonthsWork(e.target.checked)}
                    hasError={fieldErrors["consentSixMonthsWork"] !== undefined}
                  />
                  <Checkbox
                    label="J3. We can provide proof of sales, product testing, and personal investment upon request."
                    checked={consentProofUponRequest}
                    onChange={(e) => setConsentProofUponRequest(e.target.checked)}
                    hasError={fieldErrors["consentProofUponRequest"] !== undefined}
                  />
                  <Checkbox
                    label="J4. All information in this application is true and accurate."
                    checked={consentTrueInfo}
                    onChange={(e) => setConsentTrueInfo(e.target.checked)}
                    hasError={fieldErrors["consentTrueInfo"] !== undefined}
                  />
                  <Checkbox
                    label="J5. We understand that incomplete or false information may lead to disqualification."
                    checked={consentDisqualification}
                    onChange={(e) => setConsentDisqualification(e.target.checked)}
                    hasError={fieldErrors["consentDisqualification"] !== undefined}
                  />
                  <Checkbox
                    label="J6. We consent to the program team and partners (MPTC, CBRD Fund, CADT, Smart Axiata, AUPP Technology Center) collecting and using our information for selection, support, and reporting."
                    checked={consentPartnersData}
                    onChange={(e) => setConsentPartnersData(e.target.checked)}
                    hasError={fieldErrors["consentPartnersData"] !== undefined}
                  />
                  <Checkbox
                    label="J7. We give permission to share non-confidential business information with mentors and program partners."
                    checked={consentShareNonConfidential}
                    onChange={(e) => setConsentShareNonConfidential(e.target.checked)}
                    hasError={fieldErrors["consentShareNonConfidential"] !== undefined}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                  <FormField
                    label="Authorized Signature (Type Full Legal Name)"
                    required
                    description="Team Leader or Lead Founder legal signature"
                    error={fieldErrors["signatureName"]?.[0]}
                  >
                    <Input
                      placeholder="e.g. Serey Vathanak"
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

                {/* Submit Button */}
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
                        Submit Digital Startup Registration
                        <svg className="w-5 h-5 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </>
                    )}
                  </button>
                  <p className="text-center text-xs text-brand-muted mt-3">
                    Applications undergo formal screening. All submitted materials are stored securely in Google Sheets.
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
