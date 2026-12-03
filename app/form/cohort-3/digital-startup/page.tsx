"use client";

import React, { useEffect, useRef, useState } from "react";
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
import { FileUpload } from "@/components/ui/FileUpload";
import { TurnstileWidget } from "@/components/ui/TurnstileWidget";
import { SuccessScreen } from "@/components/form/SuccessScreen";
import { StartupStageReference } from "@/components/form/StartupStageReference";
import { FormProgressBar, ProgressStep } from "@/components/form/FormProgressBar";
import {
  COHORT_3_CONFIG,
  DIGITAL_STARTUP_INDUSTRIES,
  DIGITAL_TRACK_CHOICES,
  HEAR_CHANNELS,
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

interface TeamMemberState {
  fullName: string;
  gender: string;
  designation: string;
  roleStatus: string;
  workingAvailability: string;
  weeklyHours: string;
  isGettingPaid: string;
  email: string;
  phone: string;
  telegram: string;
  investmentForm: string;
  ownershipPercentage: string;
  cvFile: File | null;
  cvLink: string;
}

interface ReferenceState {
  fullName: string;
  designation: string;
  organization: string;
  email: string;
  phone: string;
}

function createEmptyTeamMember(isFirst = false): TeamMemberState {
  return {
    fullName: "",
    gender: "",
    designation: "",
    roleStatus: isFirst ? "Co-founder/Founder" : "",
    workingAvailability: isFirst ? "Full-Time" : "",
    weeklyHours: "",
    isGettingPaid: "",
    email: "",
    phone: "",
    telegram: "",
    investmentForm: "",
    ownershipPercentage: "",
    cvFile: null,
    cvLink: "",
  };
}

function createEmptyReference(): ReferenceState {
  return {
    fullName: "",
    designation: "",
    organization: "",
    email: "",
    phone: "",
  };
}

const DIGITAL_PROGRESS_STEPS: ProgressStep[] = [
  { id: "section-1", number: 1, shortLabel: "Track", title: "Track Confirmation & Discovery" },
  { id: "section-2", number: 2, shortLabel: "Basics", title: "Business Basics and Screening" },
  { id: "section-3", number: 3, shortLabel: "Team", title: "Team & Contact Information" },
  { id: "section-4", number: 4, shortLabel: "Solution", title: "Your Solution" },
  { id: "section-5", number: 5, shortLabel: "Traction", title: "Business Traction and Validation" },
  { id: "section-6", number: 6, shortLabel: "Funding", title: "Investment, Funding and Growth" },
  { id: "section-7", number: 7, shortLabel: "Why Us", title: "Why ACTSmart" },
  { id: "section-8", number: 8, shortLabel: "Docs", title: "Important Documents, References & Attachments" },
  { id: "section-9", number: 9, shortLabel: "Consent", title: "Availability Commitment, Consent and Agreement" },
];

export default function DigitalStartupRegistrationPage() {
  const track = COHORT_3_CONFIG.tracks["digital-startup"];
  const errorBannerRef = useRef<HTMLDivElement>(null);

  // Track sub-selection (Track 2 vs Track 3)
  const [selectedTrack, setSelectedTrack] = useState<"Digital Startup Track" | "Non-Digital-MSME Track">(
    "Digital Startup Track"
  );

  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("track");
    if (param === "non-digital-msme") {
      setSelectedTrack("Non-Digital-MSME Track");
    } else if (param === "digital-startup") {
      setSelectedTrack("Digital Startup Track");
    }
  }, []);

  // Section 1 opening question
  const [hearAbout, setHearAbout] = useState<string[]>([]);
  const [hearAboutOther, setHearAboutOther] = useState("");

  // Section 2: Business Basics and Screening
  const [businessName, setBusinessName] = useState("");
  const [industry, setIndustry] = useState("");
  const [industryOther, setIndustryOther] = useState("");
  const [startupStage, setStartupStage] = useState("");
  const [businessDuration, setBusinessDuration] = useState("");
  const [registrationStatus, setRegistrationStatus] = useState("");
  const [registrationDetail, setRegistrationDetail] = useState("");
  const [registrationProofFile, setRegistrationProofFile] = useState<File | null>(null);
  const [registrationProofLink, setRegistrationProofLink] = useState("");
  const [founderStructure, setFounderStructure] = useState("");

  const [leadContactName, setLeadContactName] = useState("");
  const [leadContactDesignation, setLeadContactDesignation] = useState("");
  const [leadContactEmail, setLeadContactEmail] = useState("");
  const [leadContactPhone, setLeadContactPhone] = useState("");
  const [leadContactTelegram, setLeadContactTelegram] = useState("");

  const [operatingLocation, setOperatingLocation] = useState("");
  const [operatingLocationOther, setOperatingLocationOther] = useState("");
  const [targetMarket, setTargetMarket] = useState("");
  const [targetMarketOther, setTargetMarketOther] = useState("");

  // Section 3: Team & Contact Information
  const [teamSize, setTeamSize] = useState<number>(2);
  const [teamCommitmentConfirmed, setTeamCommitmentConfirmed] = useState(false);
  const [teamMembers, setTeamMembers] = useState<TeamMemberState[]>([
    createEmptyTeamMember(true),
    createEmptyTeamMember(false),
  ]);
  const [missingSkills, setMissingSkills] = useState("");

  // Section 4: Your Solution
  const [businessDescription, setBusinessDescription] = useState("");
  const [problemStatement, setProblemStatement] = useState("");
  const [productService, setProductService] = useState("");
  const [targetCustomers, setTargetCustomers] = useState("");
  const [digitalRole, setDigitalRole] = useState("");
  const [technologiesUsed, setTechnologiesUsed] = useState<string[]>([]);
  const [technologiesOther, setTechnologiesOther] = useState("");
  const [marketSize, setMarketSize] = useState("");
  const [competitorsDiff, setCompetitorsDiff] = useState("");
  const [revenueModel, setRevenueModel] = useState("");
  const [pricingDetails, setPricingDetails] = useState("");

  // Section 5: Business Traction and Validation
  const [customerNeedEvidence, setCustomerNeedEvidence] = useState("");
  const [firstSaleStatus, setFirstSaleStatus] = useState("");
  const [tractionDescription, setTractionDescription] = useState("");
  const [payingCustomersCount, setPayingCustomersCount] = useState("");
  const [activeUsersCount, setActiveUsersCount] = useState("");
  const [testedUsersCount, setTestedUsersCount] = useState("");
  const [partnershipsCount, setPartnershipsCount] = useState("");
  const [revenueLast12Months, setRevenueLast12Months] = useState("");

  // Section 6: Investment, Funding and Growth
  const [personalInvestment, setPersonalInvestment] = useState("");
  const [personalInvestmentAmount, setPersonalInvestmentAmount] = useState("");
  const [investmentBreakdown, setInvestmentBreakdown] = useState("");
  const [otherFunding, setOtherFunding] = useState<string[]>([]);
  const [otherFundingDetail, setOtherFundingDetail] = useState("");
  const [seekingFunding, setSeekingFunding] = useState("");
  const [scalePlan, setScalePlan] = useState("");
  const [biggestChallenges, setBiggestChallenges] = useState("");

  // Section 7: Why ACTSmart
  const [whyJoin, setWhyJoin] = useState("");
  const [whySelectUs, setWhySelectUs] = useState("");
  const [successDefinition, setSuccessDefinition] = useState("");

  // Section 8: Important Documents, References, Attachments
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [appUrl, setAppUrl] = useState("");
  const [facebookUrl, setFacebookUrl] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [tiktokUrl, setTiktokUrl] = useState("");
  const [otherLinksUrl, setOtherLinksUrl] = useState("");
  const [pitchDeckFile, setPitchDeckFile] = useState<File | null>(null);
  const [pitchDeckUrl, setPitchDeckUrl] = useState("");
  const [bmcFile, setBmcFile] = useState<File | null>(null);
  const [bmcUrl, setBmcUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [hasPastPrograms, setHasPastPrograms] = useState("");
  const [pastProgramsDetail, setPastProgramsDetail] = useState("");
  const [hasCurrentPrograms, setHasCurrentPrograms] = useState("");
  const [currentProgramsDetail, setCurrentProgramsDetail] = useState("");
  const [references, setReferences] = useState<ReferenceState[]>([
    createEmptyReference(),
    createEmptyReference(),
    createEmptyReference(),
  ]);

  // Section 9: Availability Commitment, Consent and Agreement
  const [availOrientation, setAvailOrientation] = useState(false);
  const [availWorkshops, setAvailWorkshops] = useState(false);
  const [availDemoDay, setAvailDemoDay] = useState(false);

  const [consentAgreed, setConsentAgreed] = useState(false);
  const [signatureName, setSignatureName] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  // Submission UI states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [successData, setSuccessData] = useState<{
    registrationId: string;
    submittedAt: string;
  } | null>(null);

  const getError = (key: string) => fieldErrors[key]?.[0];

  const toggleHearChannel = (channel: string) => {
    setHearAbout((prev) =>
      prev.includes(channel) ? prev.filter((c) => c !== channel) : [...prev, channel]
    );
  };

  const toggleTechnology = (tech: string) => {
    setTechnologiesUsed((prev) =>
      prev.includes(tech) ? prev.filter((t) => t !== tech) : [...prev, tech]
    );
  };

  const toggleOtherFunding = (opt: string) => {
    setOtherFunding((prev) => {
      if (opt === "None") {
        return prev.includes("None") ? [] : ["None"];
      }
      const withoutNone = prev.filter((item) => item !== "None");
      return withoutNone.includes(opt)
        ? withoutNone.filter((item) => item !== opt)
        : [...withoutNone, opt];
    });
  };

  const handleTeamSizeChange = (newSize: number) => {
    setTeamSize(newSize);
    setTeamMembers((prev) => {
      const updated = [...prev];
      while (updated.length < newSize) {
        updated.push(createEmptyTeamMember(false));
      }
      if (updated.length > newSize) {
        updated.splice(newSize);
      }
      return updated;
    });
  };

  const updateTeamMember = <K extends keyof TeamMemberState>(
    idx: number,
    field: K,
    val: TeamMemberState[K]
  ) => {
    setTeamMembers((prev) => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], [field]: val };
      return updated;
    });
  };

  const updateReference = <K extends keyof ReferenceState>(
    idx: number,
    field: K,
    val: ReferenceState[K]
  ) => {
    setReferences((prev) => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], [field]: val };
      return updated;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError(null);
    setFieldErrors({});

    const payload = {
      formType: "digital-startup",
      cohortId: "cohort-3",
      selectedTrack,

      hearAbout,
      hearAboutOther,

      businessName,
      industry,
      industryOther,
      startupStage,
      businessDuration,
      registrationStatus,
      registrationDetail,
      registrationProofFileName: registrationProofFile?.name || "",
      registrationProofLink,
      founderStructure,

      leadContactName,
      leadContactDesignation,
      leadContactEmail,
      leadContactPhone,
      leadContactTelegram,

      operatingLocation,
      operatingLocationOther,
      targetMarket,
      targetMarketOther,

      teamSize,
      teamCommitmentConfirmed,
      teamMembers: teamMembers.map((m) => ({
        fullName: m.fullName,
        gender: m.gender,
        designation: m.designation,
        roleStatus: m.roleStatus,
        workingAvailability: m.workingAvailability,
        weeklyHours: m.weeklyHours,
        isGettingPaid: m.isGettingPaid,
        email: m.email,
        phone: m.phone,
        telegram: m.telegram,
        investmentForm: m.investmentForm,
        ownershipPercentage: m.ownershipPercentage,
        cvFileName: m.cvFile?.name || "",
        cvLink: m.cvLink,
      })),
      missingSkills,

      businessDescription,
      problemStatement,
      productService,
      targetCustomers,
      digitalRole,
      technologiesUsed,
      technologiesOther,
      marketSize,
      competitorsDiff,
      revenueModel,
      pricingDetails,

      customerNeedEvidence,
      firstSaleStatus,
      tractionDescription,
      payingCustomersCount,
      activeUsersCount,
      testedUsersCount,
      partnershipsCount,
      revenueLast12Months,

      personalInvestment,
      personalInvestmentAmount,
      investmentBreakdown,
      otherFunding,
      otherFundingDetail,
      seekingFunding,
      scalePlan,
      biggestChallenges,

      whyJoin,
      whySelectUs,
      successDefinition,

      websiteUrl,
      appUrl,
      facebookUrl,
      instagramUrl,
      tiktokUrl,
      otherLinksUrl,
      pitchDeckFileName: pitchDeckFile?.name || "",
      pitchDeckUrl,
      businessModelCanvasFileName: bmcFile?.name || "",
      businessModelCanvasUrl: bmcUrl,
      demoUrl,
      hasPastPrograms,
      pastProgramsDetail,
      hasCurrentPrograms,
      currentProgramsDetail,
      references,

      availOrientation,
      availWorkshops,
      availDemoDay,

      consentAgreed,
      signatureName,

      turnstileToken,
      website_hp: honeypot,
    };

    const allSelectedFiles = [
      registrationProofFile,
      pitchDeckFile,
      bmcFile,
      ...teamMembers.map((m) => m.cvFile),
    ].filter((f): f is File => Boolean(f));
    const totalUploadBytes = allSelectedFiles.reduce((sum, f) => sum + f.size, 0);
    if (totalUploadBytes > 4 * 1024 * 1024) {
      setIsSubmitting(false);
      setTurnstileToken("");
      setTurnstileResetKey((k) => k + 1);
      setSubmitError(
        "Total uploaded files exceed the 4 MB limit. Please compress your files or switch one or more attachments to a shareable Google Drive link."
      );
      requestAnimationFrame(() => {
        errorBannerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        errorBannerRef.current?.focus();
      });
      return;
    }

    try {
      const formData = new FormData();
      formData.append("payload", JSON.stringify(payload));

      if (registrationProofFile && registrationStatus !== "Not registered yet") {
        formData.append("registrationProof", registrationProofFile);
      }
      teamMembers.forEach((m, idx) => {
        if (m.cvFile) {
          formData.append(`memberCv_${idx + 1}`, m.cvFile);
        }
      });
      if (pitchDeckFile) {
        formData.append("pitchDeck", pitchDeckFile);
      }
      if (bmcFile) {
        formData.append("businessModelCanvas", bmcFile);
      }

      const res = await fetch("/api/submit", {
        method: "POST",
        body: formData,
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
      setSubmitError("Network connection error. Please try again.");
      requestAnimationFrame(() => {
        errorBannerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
        errorBannerRef.current?.focus();
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-bg flex flex-col font-sans">
      <Header
        currentTrack="digital-startup"
        bottomBar={!successData ? <FormProgressBar steps={DIGITAL_PROGRESS_STEPS} accent="green" /> : undefined}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 sm:py-12">
        {successData ? (
          <Card className="card-success">
            <SuccessScreen
              registrationId={successData.registrationId}
              applicantName={businessName || "Startup Applicant"}
              trackName={selectedTrack}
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
            {/* Section 1: About the Program and Eligibility */}
            <CardHeader>
              <h1 className="text-2xl sm:text-3xl font-bold text-brand-blue text-center mb-6">
                {track.name}
              </h1>

              <div className="text-left space-y-4 mb-2">
                {/* Application Sections Overview (Table of Contents) */}
                <nav
                  aria-label="Application sections overview"
                  className="bg-brand-surface border border-brand-line rounded-xl p-4 text-xs text-brand-body"
                >
                  <h3 className="font-bold text-brand-blue uppercase tracking-wider mb-2">
                    Application Sections Overview
                  </h3>
                  <p className="text-brand-muted mb-2.5">
                    This application has 9 sections. Click any section below to jump directly to it:
                  </p>
                  <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-1.5 text-brand-muted">
                    {[
                      { num: 1, title: "Track Confirmation & Discovery" },
                      { num: 2, title: "Business Basics and Screening" },
                      { num: 3, title: "Team & Contact Information" },
                      { num: 4, title: "Your Solution" },
                      { num: 5, title: "Business Traction and Validation" },
                      { num: 6, title: "Investment, Funding and Growth" },
                      { num: 7, title: "Why ACTSmart" },
                      { num: 8, title: "Important Documents, References & Attachments" },
                      { num: 9, title: "Availability Commitment, Consent and Agreement" },
                    ].map((sec) => (
                      <li key={sec.num}>
                        <a
                          href={`#section-${sec.num}`}
                          className="inline-flex items-baseline gap-1.5 hover:text-brand-blue hover:underline transition-colors"
                        >
                          <span className="font-bold text-brand-blue shrink-0">
                            Section {sec.num}:
                          </span>
                          <span>{sec.title}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>

                {/* Preparation Checklist (PDF p. 12) */}
                <div className="bg-gray-50 border border-brand-line rounded-xl p-4 text-xs text-brand-body">
                  <h3 className="font-bold text-brand-blue uppercase tracking-wider mb-1.5">
                    Here Is What to Have Ready Before You Start
                  </h3>
                  <p className="text-brand-muted mb-2 leading-relaxed">
                    Gather your business details, team information, and the files or links you will need to share. Having these close by will make the form quicker and easier to finish:
                  </p>
                  <ul className="space-y-1 text-brand-muted list-disc list-inside">
                    <li>
                      <strong className="text-brand-body">Files &amp; Links:</strong> Latest business pitch deck, Business Model / Lean Canvas, product demo/video/screenshots, and website/app/social pages.
                    </li>
                    <li>
                      <strong className="text-brand-body">Team Details:</strong> Name, designation, working availability, weekly hours, ownership %, Telegram link/ID, and CV for each member (2–4 members).
                    </li>
                    <li>
                      <strong className="text-brand-body">Key Numbers:</strong> Paying customers, active users, tested users, partnerships/pilots, revenue, and funding received.
                    </li>
                    <li>
                      <strong className="text-brand-body">Business Details &amp; References:</strong> Start duration, registration proof (if registered), and contact details for 3 professional references.
                    </li>
                  </ul>
                </div>

                {/* About ACTSmart */}
                <div className="border-l-4 border-brand-green pl-3.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-brand-blue mb-1">
                    About the ACTSmart Incubation Program
                  </h3>
                  <p className="text-sm text-brand-muted leading-relaxed">
                    The ACTSmart Incubation Program is a specialized initiative, endorsed by the Ministry of Post and Telecommunications (MPTC) with support from the CBRD Fund designed to empower early-stage digital startups and MSMEs with the resources, mentorship, and funding opportunities needed to scale. Through expert guidance, hands-on support, and a strong entrepreneurial network, participants will refine their business models, enhance their market strategies, and access key funding opportunities.
                  </p>
                </div>

                {/* Eligibility Criteria (PDF pp. 13–14) */}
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
                  <p className="text-[11px] text-brand-muted mt-3 pt-2 border-t border-brand-lineLight">
                    Applying as a university student with an early business idea?{" "}
                    <Link href="/form/cohort-3/student" className="text-brand-blue font-semibold hover:underline">
                      Switch to the Student Startup Form &rarr;
                    </Link>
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

                {/* Contacts */}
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

            {/* Registration Form */}
            <form onSubmit={handleSubmit} noValidate>
              {/* Accessible Honeypot */}
              <div className="visually-hidden" aria-hidden="true">
                <label htmlFor="digital-website-hp">Leave this field empty</label>
                <input
                  id="digital-website-hp"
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
                        .slice(0, 8)
                        .map(([field, msgs]) => (
                          <li key={field}>{msgs[0]}</li>
                        ))}
                    </ul>
                  )}
                </div>
              )}

              {/* Section 1 Opening: Track Confirmation & How did you hear about ACTSmart? */}
              <SectionGroup
                id="section-1"
                step="1"
                title="Track Confirmation & Discovery"
                subtitle="Confirm your track and tell us how you heard about ACTSmart"
              >
                <FormField asFieldset label="1.1 Which track are you applying for?" required>
                  <RadioGroup
                    name="selectedTrack"
                    layout="cards"
                    value={selectedTrack}
                    onChange={(val) =>
                      setSelectedTrack(val as "Digital Startup Track" | "Non-Digital-MSME Track")
                    }
                    options={DIGITAL_TRACK_CHOICES}
                  />
                </FormField>

                <FormField
                  asFieldset
                  label="1.2 Before we kick things off, how did you hear about ACTSmart?"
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
              </SectionGroup>

              {/* Section 2: Business Basics and Screening (PDF pp. 15–17) */}
              <SectionGroup
                id="section-2"
                step="2"
                title="Business Basics and Screening"
                subtitle="Business identity, development stage, legal registration, leadership, and target market"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                  <FormField
                    label="2.1 Digital startup or MSME name"
                    htmlFor="dig-businessName"
                    required
                    error={getError("businessName")}
                  >
                    <Input
                      id="dig-businessName"
                      placeholder="e.g. SmartPay Cambodia"
                      value={businessName}
                      hasError={Boolean(getError("businessName"))}
                      onChange={(e) => setBusinessName(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="2.2 Which industry best describes your business?"
                    htmlFor="dig-industry"
                    required
                    error={getError("industry") || getError("industryOther")}
                  >
                    <Select
                      id="dig-industry"
                      options={DIGITAL_STARTUP_INDUSTRIES}
                      value={industry}
                      hasError={Boolean(getError("industry"))}
                      onChange={(e) => setIndustry(e.target.value)}
                      placeholder="Select industry..."
                    />
                    {industry === "Other" && (
                      <Input
                        className="mt-2"
                        placeholder="Please specify industry..."
                        value={industryOther}
                        hasError={Boolean(getError("industryOther"))}
                        onChange={(e) => setIndustryOther(e.target.value)}
                      />
                    )}
                  </FormField>
                </div>

                {/* Startup Development Stages Reference */}
                <FormField
                  asFieldset
                  label="2.3 Based on the Startup Development Stages, which stage best describes your business?"
                  required
                  description="Please refer to the Startup Development Stages guide below, then select the stage that best fits your business."
                  error={getError("startupStage")}
                >
                  <RadioGroup
                    name="startupStage"
                    layout="horizontal"
                    options={[...STARTUP_DEVELOPMENT_STAGES]}
                    value={startupStage}
                    hasError={Boolean(getError("startupStage"))}
                    onChange={setStartupStage}
                  />

                  {startupStage === "Ideation" && (
                    <div className="mt-2.5 text-xs text-brand-error bg-red-50 border border-red-200 rounded-lg p-3">
                      Ideation-stage ventures are not eligible for the Digital Startup / MSME track. If you are a university student with an idea, please apply through the{" "}
                      <Link href="/form/cohort-3/student" className="underline font-bold">
                        Student Startup Track
                      </Link>{" "}
                      instead.
                    </div>
                  )}

                  <StartupStageReference
                    selectedStage={startupStage}
                    onSelectStage={(stage) => setStartupStage(stage)}
                  />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                  <FormField
                    label="2.4 When did you start working on this business?"
                    htmlFor="dig-duration"
                    required
                    error={getError("businessDuration")}
                  >
                    <Select
                      id="dig-duration"
                      options={BUSINESS_DURATION_OPTIONS}
                      value={businessDuration}
                      hasError={Boolean(getError("businessDuration"))}
                      onChange={(e) => setBusinessDuration(e.target.value)}
                      placeholder="Select duration..."
                    />
                  </FormField>

                  <FormField
                    label="2.5 Is your business legally registered?"
                    htmlFor="dig-regStatus"
                    required
                    error={getError("registrationStatus") || getError("registrationDetail")}
                  >
                    <Select
                      id="dig-regStatus"
                      options={LEGAL_REGISTRATION_OPTIONS}
                      value={registrationStatus}
                      hasError={Boolean(getError("registrationStatus"))}
                      onChange={(e) => {
                        const val = e.target.value;
                        setRegistrationStatus(val);
                        if (val === "Not registered yet") {
                          setRegistrationDetail("");
                          setRegistrationProofFile(null);
                          setRegistrationProofLink("");
                        } else if (!val.startsWith("Registered")) {
                          setRegistrationDetail("");
                        }
                      }}
                      placeholder="Select status..."
                    />
                    {registrationStatus.startsWith("Registered") && (
                      <Input
                        className="mt-2"
                        placeholder="Enter registration type and year (e.g. MOC LLC, 2024)"
                        value={registrationDetail}
                        hasError={Boolean(getError("registrationDetail"))}
                        onChange={(e) => setRegistrationDetail(e.target.value)}
                      />
                    )}
                  </FormField>
                </div>

                {registrationStatus && registrationStatus !== "Not registered yet" && (
                  <FormField
                    label="Registration Proof"
                    required
                    description="If your business is legally registered, upload a copy of your business registration certificate. If your registration is still being processed, upload the application receipt or supporting document as proof."
                    error={getError("registrationProofLink")}
                  >
                    <FileUpload
                      name="registrationProof"
                      file={registrationProofFile}
                      onFileChange={setRegistrationProofFile}
                      fallbackUrl={registrationProofLink}
                      onFallbackUrlChange={setRegistrationProofLink}
                      accept=".pdf,.png,.jpg,.jpeg"
                      acceptHint="PDF, PNG, or JPG (max 2 MB; use a Google Drive link for larger files)"
                      maxSizeMB={2}
                      hasError={Boolean(getError("registrationProofLink"))}
                    />
                  </FormField>
                )}

                <FormField
                  asFieldset
                  label="2.6 Who is the founder(s) of this business?"
                  required
                  error={getError("founderStructure")}
                >
                  <RadioGroup
                    name="founderStructure"
                    layout="horizontal"
                    options={FOUNDER_STRUCTURE_OPTIONS}
                    value={founderStructure}
                    hasError={Boolean(getError("founderStructure"))}
                    onChange={setFounderStructure}
                  />
                </FormField>

                {/* Primary Business Leader (1 main contact) */}
                <div className="bg-brand-skyLight/30 p-4 rounded-xl border border-brand-line mb-5">
                  <div className="mb-3">
                    <span className="text-sm font-bold text-brand-blue block">
                      2.7 Who is the primary person responsible for leading the business?{" "}
                      <span className="text-brand-error" aria-hidden="true">*</span>
                    </span>
                    <p className="text-xs text-brand-muted mt-0.5">
                      1 assigned person only as the main contact person. Please provide full name, designation, email, phone number, and Telegram.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                    <FormField
                      label="Full Name"
                      htmlFor="dig-leadName"
                      required
                      error={getError("leadContactName")}
                      className="mb-3"
                    >
                      <Input
                        id="dig-leadName"
                        autoComplete="name"
                        placeholder="e.g. Serey Vathanak"
                        value={leadContactName}
                        hasError={Boolean(getError("leadContactName"))}
                        onChange={(e) => setLeadContactName(e.target.value)}
                      />
                    </FormField>
                    <FormField
                      label="Designation"
                      htmlFor="dig-leadDesignation"
                      required
                      error={getError("leadContactDesignation")}
                      className="mb-3"
                    >
                      <Input
                        id="dig-leadDesignation"
                        placeholder="e.g. Founder & CEO"
                        value={leadContactDesignation}
                        hasError={Boolean(getError("leadContactDesignation"))}
                        onChange={(e) => setLeadContactDesignation(e.target.value)}
                      />
                    </FormField>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-3">
                    <FormField
                      label="Email"
                      htmlFor="dig-leadEmail"
                      required
                      error={getError("leadContactEmail")}
                      className="mb-1"
                    >
                      <Input
                        id="dig-leadEmail"
                        type="email"
                        autoComplete="email"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="founder@company.com"
                        value={leadContactEmail}
                        hasError={Boolean(getError("leadContactEmail"))}
                        onChange={(e) => setLeadContactEmail(e.target.value)}
                      />
                    </FormField>
                    <FormField
                      label="Phone Number"
                      htmlFor="dig-leadPhone"
                      required
                      error={getError("leadContactPhone")}
                      className="mb-1"
                    >
                      <Input
                        id="dig-leadPhone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="e.g. 012 888 999"
                        value={leadContactPhone}
                        hasError={Boolean(getError("leadContactPhone"))}
                        onChange={(e) => setLeadContactPhone(e.target.value)}
                      />
                    </FormField>
                    <FormField
                      label="Telegram"
                      htmlFor="dig-leadTelegram"
                      required
                      error={getError("leadContactTelegram")}
                      className="mb-1"
                    >
                      <Input
                        id="dig-leadTelegram"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="https://t.me/username or @handle"
                        value={leadContactTelegram}
                        hasError={Boolean(getError("leadContactTelegram"))}
                        onChange={(e) => setLeadContactTelegram(e.target.value)}
                      />
                    </FormField>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                  <FormField
                    label="2.8 Where is your business currently operating or planning to operate?"
                    htmlFor="dig-opLocation"
                    required
                    error={getError("operatingLocation") || getError("operatingLocationOther")}
                  >
                    <Select
                      id="dig-opLocation"
                      options={OPERATING_LOCATION_OPTIONS}
                      value={operatingLocation}
                      hasError={Boolean(getError("operatingLocation"))}
                      onChange={(e) => setOperatingLocation(e.target.value)}
                      placeholder="Select location..."
                    />
                    {operatingLocation === "Other" && (
                      <Input
                        className="mt-2"
                        placeholder="Please specify location..."
                        value={operatingLocationOther}
                        hasError={Boolean(getError("operatingLocationOther"))}
                        onChange={(e) => setOperatingLocationOther(e.target.value)}
                      />
                    )}
                  </FormField>

                  <FormField
                    label="2.9 Which market are you primarily targeting?"
                    htmlFor="dig-targetMarket"
                    required
                    error={getError("targetMarket") || getError("targetMarketOther")}
                  >
                    <Select
                      id="dig-targetMarket"
                      options={TARGET_MARKET_OPTIONS}
                      value={targetMarket}
                      hasError={Boolean(getError("targetMarket"))}
                      onChange={(e) => setTargetMarket(e.target.value)}
                      placeholder="Select target market..."
                    />
                    {targetMarket === "Other" && (
                      <Input
                        className="mt-2"
                        placeholder="Please specify target market..."
                        value={targetMarketOther}
                        hasError={Boolean(getError("targetMarketOther"))}
                        onChange={(e) => setTargetMarketOther(e.target.value)}
                      />
                    )}
                  </FormField>
                </div>
              </SectionGroup>

              {/* Section 3: Team & Contact Information (PDF pp. 17–23) */}
              <SectionGroup
                id="section-3"
                step="3"
                title="Team & Contact Information"
                subtitle="Registered team members (2 to 4 members), working availability, ownership, and CVs"
              >
                <FormField
                  label="3.1 Current team size, including founders"
                  htmlFor="dig-teamSize"
                  required
                  description="Each team must consist of a minimum of 2 and a maximum of 4 registered members."
                  error={getError("teamSize")}
                >
                  <Select
                    id="dig-teamSize"
                    options={[
                      { value: "2", label: "2 members" },
                      { value: "3", label: "3 members" },
                      { value: "4", label: "4 members" },
                    ]}
                    value={String(teamSize)}
                    onChange={(e) => handleTeamSizeChange(Number(e.target.value))}
                  />
                </FormField>

                <div className="bg-brand-skyLight/40 border border-brand-line rounded-xl p-4 mb-6">
                  <span className="text-sm font-bold text-brand-blue block mb-1">
                    3.2 Team Participation Commitment &amp; Member Details{" "}
                    <span className="text-brand-error" aria-hidden="true">*</span>
                  </span>
                  <p className="text-xs text-brand-body leading-relaxed mb-2 font-medium">
                    By applying to this program, my team members and I commit to fully participating in the program according to the proposed timeline. I understand that each team must consist of a minimum of two and a maximum of four registered members.
                  </p>
                  <Checkbox
                    label="Yes, I understand. And I will provide the details of the team members information."
                    checked={teamCommitmentConfirmed}
                    onChange={(e) => setTeamCommitmentConfirmed(e.target.checked)}
                    hasError={Boolean(getError("teamCommitmentConfirmed"))}
                  />
                  {getError("teamCommitmentConfirmed") && (
                    <p role="alert" className="text-xs font-medium text-brand-error mt-1">
                      {getError("teamCommitmentConfirmed")}
                    </p>
                  )}
                </div>

                {getError("teamMembers") && (
                  <p role="alert" className="text-xs font-medium text-brand-error mb-4">
                    {getError("teamMembers")}
                  </p>
                )}

                {/* Dynamic Team Member Cards (Team Member 1 to teamSize) */}
                <div className="space-y-6 mb-6">
                  {teamMembers.map((member, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-xl bg-gray-50/80 border border-brand-line space-y-2"
                    >
                      <div className="flex items-center justify-between border-b border-brand-lineLight pb-2.5 mb-2">
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-brand-blue text-white text-xs font-bold">
                          Team Member {idx + 1}
                        </span>
                        <span className="text-xs text-brand-muted">
                          {idx === 0 ? "Primary Member / Founder" : `Member ${idx + 1} of ${teamSize}`}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                        <FormField label={`Team Member ${idx + 1}: Full Name`} required className="mb-3">
                          <Input
                            placeholder="Full Name"
                            value={member.fullName}
                            onChange={(e) => updateTeamMember(idx, "fullName", e.target.value)}
                          />
                        </FormField>
                        <FormField label={`Team Member ${idx + 1}: Gender`} required className="mb-3">
                          <Select
                            options={MEMBER_GENDER_OPTIONS}
                            value={member.gender}
                            onChange={(e) => updateTeamMember(idx, "gender", e.target.value)}
                            placeholder="Select gender..."
                          />
                        </FormField>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                        <FormField label={`Team Member ${idx + 1}: Designation`} required className="mb-3">
                          <Input
                            placeholder="e.g. CEO, CTO, Product Manager"
                            value={member.designation}
                            onChange={(e) => updateTeamMember(idx, "designation", e.target.value)}
                          />
                        </FormField>
                        <FormField label={`Team Member ${idx + 1}: Role Status`} required className="mb-3">
                          <Select
                            options={MEMBER_ROLE_STATUS_OPTIONS}
                            value={member.roleStatus}
                            onChange={(e) => updateTeamMember(idx, "roleStatus", e.target.value)}
                            placeholder="Select role status..."
                          />
                        </FormField>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                        <FormField label={`Team Member ${idx + 1}: Working Availability`} required className="mb-3">
                          <Select
                            options={MEMBER_AVAILABILITY_OPTIONS}
                            value={member.workingAvailability}
                            onChange={(e) =>
                              updateTeamMember(idx, "workingAvailability", e.target.value)
                            }
                            placeholder="Select availability..."
                          />
                        </FormField>
                        <FormField
                          label={`Team Member ${idx + 1}: Hours per week dedicated to the business`}
                          required
                          className="mb-3"
                        >
                          <Select
                            options={MEMBER_WEEKLY_HOURS_OPTIONS}
                            value={member.weeklyHours}
                            onChange={(e) => updateTeamMember(idx, "weeklyHours", e.target.value)}
                            placeholder="Select hours per week..."
                          />
                        </FormField>
                      </div>

                      <FormField
                        label={`Team Member ${idx + 1}: Is the person getting paid?`}
                        required
                        className="mb-3"
                      >
                        <Select
                          options={MEMBER_PAID_OPTIONS}
                          value={member.isGettingPaid}
                          onChange={(e) => updateTeamMember(idx, "isGettingPaid", e.target.value)}
                          placeholder="Select..."
                        />
                      </FormField>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-3">
                        <FormField label={`Team Member ${idx + 1}: Email`} required className="mb-3">
                          <Input
                            type="email"
                            autoCorrect="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            placeholder="member@company.com"
                            value={member.email}
                            onChange={(e) => updateTeamMember(idx, "email", e.target.value)}
                          />
                        </FormField>
                        <FormField label={`Team Member ${idx + 1}: Phone Number`} required className="mb-3">
                          <Input
                            type="tel"
                            placeholder="e.g. 012 345 678"
                            value={member.phone}
                            onChange={(e) => updateTeamMember(idx, "phone", e.target.value)}
                          />
                        </FormField>
                        <FormField
                          label={`Team Member ${idx + 1}: Personal Telegram Link or ID`}
                          required
                          className="mb-3"
                        >
                          <Input
                            autoCorrect="off"
                            autoCapitalize="none"
                            spellCheck={false}
                            placeholder="https://t.me/username or @handle"
                            value={member.telegram}
                            onChange={(e) => updateTeamMember(idx, "telegram", e.target.value)}
                          />
                        </FormField>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                        <FormField
                          label={`Team Member ${idx + 1}: Form of investment committed so far`}
                          required
                          className="mb-3"
                        >
                          <Select
                            options={MEMBER_INVESTMENT_FORM_OPTIONS}
                            value={member.investmentForm}
                            onChange={(e) => updateTeamMember(idx, "investmentForm", e.target.value)}
                            placeholder="Select investment form..."
                          />
                        </FormField>

                        <FormField
                          label={`Team Member ${idx + 1}: Percentage of business owned`}
                          required
                          description="If ownership is not yet determined, enter N/A. If not a founder/shareholder, enter 0%."
                          className="mb-3"
                        >
                          <Input
                            placeholder="e.g. 50%, 0%, or N/A"
                            value={member.ownershipPercentage}
                            onChange={(e) =>
                              updateTeamMember(idx, "ownershipPercentage", e.target.value)
                            }
                          />
                        </FormField>
                      </div>

                      <FormField
                        label={`Team Member ${idx + 1}: CV Upload`}
                        required
                        description="Upload CV / resume in PDF format (max 2 MB) or paste a shareable Google Drive link."
                        className="mb-0"
                      >
                        <FileUpload
                          name={`memberCv_${idx + 1}`}
                          file={member.cvFile}
                          onFileChange={(f) => updateTeamMember(idx, "cvFile", f)}
                          fallbackUrl={member.cvLink}
                          onFallbackUrlChange={(url) => updateTeamMember(idx, "cvLink", url)}
                          accept=".pdf"
                          acceptHint="PDF (max 2 MB; use a Google Drive link for DOC/DOCX or larger files)"
                          maxSizeMB={2}
                          hasError={Boolean(
                            getError("teamMembers") && !member.cvFile && !member.cvLink
                          )}
                        />
                      </FormField>
                    </div>
                  ))}
                </div>

                <FormField
                  label="3.3 What skills or roles is your team missing?"
                  htmlFor="dig-missingSkills"
                  required
                  description="Helps us match mentors and workshops to your real gaps."
                  maxWords={75}
                  currentWords={countWords(missingSkills)}
                  error={getError("missingSkills")}
                >
                  <Textarea
                    id="dig-missingSkills"
                    rows={2}
                    placeholder="e.g. B2B enterprise sales, mobile backend architecture, legal compliance..."
                    value={missingSkills}
                    hasError={Boolean(getError("missingSkills"))}
                    onChange={(e) => setMissingSkills(e.target.value)}
                  />
                </FormField>
              </SectionGroup>

              {/* Section 4: Your Solution (PDF pp. 23–25) */}
              <SectionGroup
                id="section-4"
                step="4"
                title="Your Solution"
                subtitle="Tell us about your solution, the problem it solves, and your proof that it works. Include research or statistics where possible."
              >
                <FormField
                  label="4.1 Describe your business in one paragraph"
                  htmlFor="dig-bizDesc"
                  required
                  maxWords={100}
                  currentWords={countWords(businessDescription)}
                  error={getError("businessDescription")}
                >
                  <Textarea
                    id="dig-bizDesc"
                    rows={3}
                    placeholder="Concise overview of your business, mission, and value..."
                    value={businessDescription}
                    hasError={Boolean(getError("businessDescription"))}
                    onChange={(e) => setBusinessDescription(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="4.2 What problems or pain points does your business address?"
                  htmlFor="dig-problem"
                  required
                  maxWords={100}
                  currentWords={countWords(problemStatement)}
                  error={getError("problemStatement")}
                >
                  <Textarea
                    id="dig-problem"
                    rows={3}
                    placeholder="Specific customer pain points and why they matter..."
                    value={problemStatement}
                    hasError={Boolean(getError("problemStatement"))}
                    onChange={(e) => setProblemStatement(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="4.3 What product or service do you offer?"
                  htmlFor="dig-product"
                  required
                  maxWords={100}
                  currentWords={countWords(productService)}
                  error={getError("productService")}
                >
                  <Textarea
                    id="dig-product"
                    rows={3}
                    placeholder="Core features and how customers use your product or service..."
                    value={productService}
                    hasError={Boolean(getError("productService"))}
                    onChange={(e) => setProductService(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="4.4 Who are your target customers?"
                  htmlFor="dig-targetCustomers"
                  required
                  maxWords={100}
                  currentWords={countWords(targetCustomers)}
                  error={getError("targetCustomers")}
                >
                  <Textarea
                    id="dig-targetCustomers"
                    rows={2}
                    placeholder="Customer segments, demographics, or business verticals..."
                    value={targetCustomers}
                    hasError={Boolean(getError("targetCustomers"))}
                    onChange={(e) => setTargetCustomers(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="4.5 How does digital technology play a role in your product or service?"
                  htmlFor="dig-digitalRole"
                  required
                  maxWords={100}
                  currentWords={countWords(digitalRole)}
                  error={getError("digitalRole")}
                >
                  <Textarea
                    id="dig-digitalRole"
                    rows={2}
                    placeholder="How technology powers delivery, operations, or customer experience..."
                    value={digitalRole}
                    hasError={Boolean(getError("digitalRole"))}
                    onChange={(e) => setDigitalRole(e.target.value)}
                  />
                </FormField>

                <FormField
                  asFieldset
                  label="4.6 What technology does your solution currently use or plan to use?"
                  required
                  description="Select all that apply."
                  error={getError("technologiesUsed") || getError("technologiesOther")}
                >
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1 bg-gray-50/70 border border-brand-line rounded-xl p-3.5">
                    {SOLUTION_TECHNOLOGIES.map((tech) => (
                      <Checkbox
                        key={tech}
                        label={tech}
                        checked={technologiesUsed.includes(tech)}
                        onChange={() => toggleTechnology(tech)}
                      />
                    ))}
                  </div>
                  {technologiesUsed.includes("Other") && (
                    <Input
                      className="mt-2"
                      placeholder="Please specify other technology..."
                      value={technologiesOther}
                      hasError={Boolean(getError("technologiesOther"))}
                      onChange={(e) => setTechnologiesOther(e.target.value)}
                    />
                  )}
                </FormField>

                <FormField
                  label="4.7 How big is your market, and how do you know?"
                  htmlFor="dig-marketSize"
                  optional
                  description="Include supporting research, statistics, or market estimates where possible."
                  maxWords={100}
                  currentWords={countWords(marketSize)}
                  error={getError("marketSize")}
                >
                  <Textarea
                    id="dig-marketSize"
                    rows={2}
                    placeholder="Market sizing and research sources..."
                    value={marketSize}
                    hasError={Boolean(getError("marketSize"))}
                    onChange={(e) => setMarketSize(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="4.8 Who are your main competitors or alternatives, and how are you different?"
                  htmlFor="dig-competitors"
                  required
                  maxWords={100}
                  currentWords={countWords(competitorsDiff)}
                  error={getError("competitorsDiff")}
                >
                  <Textarea
                    id="dig-competitors"
                    rows={2}
                    placeholder="Named competitors/alternatives and your clear differentiation..."
                    value={competitorsDiff}
                    hasError={Boolean(getError("competitorsDiff"))}
                    onChange={(e) => setCompetitorsDiff(e.target.value)}
                  />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                  <FormField
                    label="4.9 How do you make money? What is your revenue model?"
                    htmlFor="dig-revenueModel"
                    required
                    maxWords={100}
                    currentWords={countWords(revenueModel)}
                    error={getError("revenueModel")}
                  >
                    <Textarea
                      id="dig-revenueModel"
                      rows={2}
                      placeholder="Subscriptions, transaction fees, licensing, direct sales..."
                      value={revenueModel}
                      hasError={Boolean(getError("revenueModel"))}
                      onChange={(e) => setRevenueModel(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="4.10 What do you charge, and who pays?"
                    htmlFor="dig-pricing"
                    optional
                  >
                    <Input
                      id="dig-pricing"
                      placeholder="e.g. $29/month paid by SMEs, or 3% commission per order"
                      value={pricingDetails}
                      onChange={(e) => setPricingDetails(e.target.value)}
                    />
                  </FormField>
                </div>
              </SectionGroup>

              {/* Section 5: Business Traction and Validation (PDF p. 25) */}
              <SectionGroup
                id="section-5"
                step="5"
                title="Business Traction and Validation"
                subtitle="Customer evidence, sales milestones, and measurable metrics to date"
              >
                <FormField
                  label="5.1 What evidence do you have that customers need or are willing to pay for your solution?"
                  htmlFor="dig-customerEvidence"
                  required
                  maxWords={100}
                  currentWords={countWords(customerNeedEvidence)}
                  error={getError("customerNeedEvidence")}
                >
                  <Textarea
                    id="dig-customerEvidence"
                    rows={3}
                    placeholder="Customer interviews, letters of intent, pilot feedback, repeat orders..."
                    value={customerNeedEvidence}
                    hasError={Boolean(getError("customerNeedEvidence"))}
                    onChange={(e) => setCustomerNeedEvidence(e.target.value)}
                  />
                </FormField>

                <FormField
                  asFieldset
                  label="5.2 Have you made your first sale?"
                  required
                  error={getError("firstSaleStatus")}
                >
                  <RadioGroup
                    name="firstSaleStatus"
                    options={FIRST_SALE_OPTIONS}
                    value={firstSaleStatus}
                    hasError={Boolean(getError("firstSaleStatus"))}
                    onChange={setFirstSaleStatus}
                  />
                </FormField>

                <FormField
                  label="5.3 If you have made the first sale or more, please describe your traction so far"
                  htmlFor="dig-tractionDesc"
                  required={firstSaleStatus.startsWith("Yes")}
                  optional={!firstSaleStatus.startsWith("Yes")}
                  description="Include sales, users, partnerships or pilots, in detail."
                  maxWords={100}
                  currentWords={countWords(tractionDescription)}
                  error={getError("tractionDescription")}
                >
                  <Textarea
                    id="dig-tractionDesc"
                    rows={3}
                    placeholder="Detail your sales milestones, active users, pilots, and growth..."
                    value={tractionDescription}
                    hasError={Boolean(getError("tractionDescription"))}
                    onChange={(e) => setTractionDescription(e.target.value)}
                  />
                </FormField>

                <div className="bg-brand-skyLight/30 p-4 rounded-xl border border-brand-line mb-5">
                  <span className="text-xs font-bold text-brand-blue uppercase tracking-wider block mb-3">
                    5.4 Key Numbers to Date (Required)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-3">
                    <FormField
                      label="Number of paying customers"
                      htmlFor="dig-payingCount"
                      required
                      error={getError("payingCustomersCount")}
                      className="mb-2 lg:mb-1"
                    >
                      <Input
                        id="dig-payingCount"
                        inputMode="numeric"
                        placeholder="e.g. 15"
                        value={payingCustomersCount}
                        hasError={Boolean(getError("payingCustomersCount"))}
                        onChange={(e) => setPayingCustomersCount(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="Number of active users"
                      htmlFor="dig-activeCount"
                      required
                      error={getError("activeUsersCount")}
                      className="mb-2 lg:mb-1"
                    >
                      <Input
                        id="dig-activeCount"
                        inputMode="numeric"
                        placeholder="e.g. 250"
                        value={activeUsersCount}
                        hasError={Boolean(getError("activeUsersCount"))}
                        onChange={(e) => setActiveUsersCount(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="Users interviewed or tested with"
                      htmlFor="dig-testedCount"
                      required
                      error={getError("testedUsersCount")}
                      className="mb-2 lg:mb-1"
                    >
                      <Input
                        id="dig-testedCount"
                        inputMode="numeric"
                        placeholder="e.g. 40"
                        value={testedUsersCount}
                        hasError={Boolean(getError("testedUsersCount"))}
                        onChange={(e) => setTestedUsersCount(e.target.value)}
                      />
                    </FormField>

                    <FormField
                      label="Number of partnerships or pilots"
                      htmlFor="dig-partnerCount"
                      required
                      error={getError("partnershipsCount")}
                      className="mb-2 lg:mb-1"
                    >
                      <Input
                        id="dig-partnerCount"
                        inputMode="numeric"
                        placeholder="e.g. 3"
                        value={partnershipsCount}
                        hasError={Boolean(getError("partnershipsCount"))}
                        onChange={(e) => setPartnershipsCount(e.target.value)}
                      />
                    </FormField>
                  </div>
                </div>

                <FormField
                  label="5.5 Revenue over the last 12 months"
                  htmlFor="dig-revenue12m"
                  optional
                >
                  <Select
                    id="dig-revenue12m"
                    options={REVENUE_TIERS}
                    value={revenueLast12Months}
                    onChange={(e) => setRevenueLast12Months(e.target.value)}
                    placeholder="Select revenue range..."
                  />
                </FormField>
              </SectionGroup>

              {/* Section 6: Investment, Funding and Growth (PDF p. 26) */}
              <SectionGroup
                id="section-6"
                step="6"
                title="Investment, Funding and Growth"
                subtitle="Personal investment, external funding history, scaling roadmap, and current challenges"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                  <FormField
                    label="6.1 Have you made a personal financial investment in the business?"
                    htmlFor="dig-personalInv"
                    required
                    error={getError("personalInvestment")}
                  >
                    <Select
                      id="dig-personalInv"
                      options={["Yes", "No"]}
                      value={personalInvestment}
                      hasError={Boolean(getError("personalInvestment"))}
                      onChange={(e) => setPersonalInvestment(e.target.value)}
                      placeholder="Select Yes or No..."
                    />
                  </FormField>

                  <FormField
                    label="6.2 Approximately how much have you invested so far?"
                    htmlFor="dig-invAmount"
                    optional
                  >
                    <Input
                      id="dig-invAmount"
                      placeholder="e.g. USD 5,000"
                      value={personalInvestmentAmount}
                      onChange={(e) => setPersonalInvestmentAmount(e.target.value)}
                    />
                  </FormField>
                </div>

                <FormField
                  label="6.3 Based on the total investment amount you indicated above, please provide a breakdown of how the funds have been spent so far."
                  htmlFor="dig-invBreakdown"
                  optional
                  description="For example, specify the amount allocated to each expense category, such as product development (USD 500), equipment (USD 300), technology (USD 200), marketing (USD 150), operations, staff, or other business-related expenses."
                >
                  <Textarea
                    id="dig-invBreakdown"
                    rows={3}
                    placeholder="e.g. Product development: USD 2,000; Equipment: USD 1,000; Marketing: USD 800..."
                    value={investmentBreakdown}
                    onChange={(e) => setInvestmentBreakdown(e.target.value)}
                  />
                </FormField>

                <FormField
                  asFieldset
                  label="6.4 Have you received any other funding?"
                  required
                  description="Select all that apply."
                  error={getError("otherFunding") || getError("otherFundingDetail")}
                >
                  <div className="flex flex-wrap gap-x-6 gap-y-1 bg-gray-50/70 border border-brand-line rounded-xl p-3.5">
                    {OTHER_FUNDING_OPTIONS.map((opt) => (
                      <Checkbox
                        key={opt}
                        label={opt}
                        checked={otherFunding.includes(opt)}
                        onChange={() => toggleOtherFunding(opt)}
                      />
                    ))}
                  </div>
                  {otherFunding.includes("Other") && (
                    <Input
                      className="mt-2"
                      placeholder="Please specify other funding source..."
                      value={otherFundingDetail}
                      hasError={Boolean(getError("otherFundingDetail"))}
                      onChange={(e) => setOtherFundingDetail(e.target.value)}
                    />
                  )}
                </FormField>

                <FormField
                  label="6.5 Are you currently looking for funding? If yes, how much and what for?"
                  htmlFor="dig-seekingFunding"
                  optional
                  description="Why: helps us plan investor connections and pitch preparation."
                  maxWords={75}
                  currentWords={countWords(seekingFunding)}
                  error={getError("seekingFunding")}
                >
                  <Textarea
                    id="dig-seekingFunding"
                    rows={2}
                    placeholder="e.g. Seeking USD 30,000 for product engineering and customer acquisition..."
                    value={seekingFunding}
                    hasError={Boolean(getError("seekingFunding"))}
                    onChange={(e) => setSeekingFunding(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="6.6 How do you plan to scale your business in the next 1–3 years?"
                  htmlFor="dig-scalePlan"
                  required
                  maxWords={100}
                  currentWords={countWords(scalePlan)}
                  error={getError("scalePlan")}
                >
                  <Textarea
                    id="dig-scalePlan"
                    rows={3}
                    placeholder="Expansion markets, product roadmap, customer growth strategy..."
                    value={scalePlan}
                    hasError={Boolean(getError("scalePlan"))}
                    onChange={(e) => setScalePlan(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="6.7 What are your three biggest challenges right now?"
                  htmlFor="dig-challenges"
                  required
                  description="Why: lets us design the curriculum and match mentors around real needs."
                  maxWords={100}
                  currentWords={countWords(biggestChallenges)}
                  error={getError("biggestChallenges")}
                >
                  <Textarea
                    id="dig-challenges"
                    rows={3}
                    placeholder="1. ..., 2. ..., 3. ..."
                    value={biggestChallenges}
                    hasError={Boolean(getError("biggestChallenges"))}
                    onChange={(e) => setBiggestChallenges(e.target.value)}
                  />
                </FormField>
              </SectionGroup>

              {/* Section 7: Why ACTSmart (PDF pp. 26–27) */}
              <SectionGroup
                id="section-7"
                step="7"
                title="Why ACTSmart"
                subtitle="Your goals, expectations, and fit with the incubation program"
              >
                <FormField
                  label="7.1 What are the top three reasons you want to join this incubation program?"
                  htmlFor="dig-whyJoin"
                  required
                  maxWords={100}
                  currentWords={countWords(whyJoin)}
                  error={getError("whyJoin")}
                >
                  <Textarea
                    id="dig-whyJoin"
                    rows={3}
                    placeholder="1. ..., 2. ..., 3. ..."
                    value={whyJoin}
                    hasError={Boolean(getError("whyJoin"))}
                    onChange={(e) => setWhyJoin(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="7.2 In your opinion, what is the one main reason ACTSmart should select your business for this incubation program?"
                  htmlFor="dig-whySelect"
                  required
                  maxWords={50}
                  currentWords={countWords(whySelectUs)}
                  error={getError("whySelectUs")}
                >
                  <Textarea
                    id="dig-whySelect"
                    rows={2}
                    placeholder="Your single strongest reason for selection..."
                    value={whySelectUs}
                    hasError={Boolean(getError("whySelectUs"))}
                    onChange={(e) => setWhySelectUs(e.target.value)}
                  />
                </FormField>

                <FormField
                  label="7.3 What does success look like for you at the end of the program?"
                  htmlFor="dig-successDef"
                  required
                  maxWords={50}
                  currentWords={countWords(successDefinition)}
                  error={getError("successDefinition")}
                >
                  <Textarea
                    id="dig-successDef"
                    rows={2}
                    placeholder="Measurable milestones by the end of Cohort 3..."
                    value={successDefinition}
                    hasError={Boolean(getError("successDefinition"))}
                    onChange={(e) => setSuccessDefinition(e.target.value)}
                  />
                </FormField>
              </SectionGroup>

              {/* Section 8: Important Documents, References, Attachments (PDF pp. 27–28) */}
              <SectionGroup
                id="section-8"
                step="8"
                title="Important Documents, References & Attachments"
                subtitle="Online presence links, required pitch deck & canvas uploads, demo link, program history, and three professional references"
              >
                {/* Online Presence Links */}
                <div className="bg-gray-50/70 border border-brand-line rounded-xl p-4 mb-5">
                  <span className="text-xs font-bold text-brand-blue uppercase tracking-wider block mb-3">
                    8.1 Online Presence Links (Optional)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                    <FormField label="Website (if any)" htmlFor="dig-website" optional error={getError("websiteUrl")} className="mb-3">
                      <Input
                        id="dig-website"
                        type="url"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="https://yourbusiness.com"
                        value={websiteUrl}
                        hasError={Boolean(getError("websiteUrl"))}
                        onChange={(e) => setWebsiteUrl(e.target.value)}
                      />
                    </FormField>
                    <FormField label="App (if any)" htmlFor="dig-app" optional error={getError("appUrl")} className="mb-3">
                      <Input
                        id="dig-app"
                        type="url"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="https://play.google.com/... or App Store link"
                        value={appUrl}
                        hasError={Boolean(getError("appUrl"))}
                        onChange={(e) => setAppUrl(e.target.value)}
                      />
                    </FormField>
                    <FormField label="Facebook Page (if any)" htmlFor="dig-fb" optional error={getError("facebookUrl")} className="mb-3">
                      <Input
                        id="dig-fb"
                        type="url"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="https://facebook.com/..."
                        value={facebookUrl}
                        hasError={Boolean(getError("facebookUrl"))}
                        onChange={(e) => setFacebookUrl(e.target.value)}
                      />
                    </FormField>
                    <FormField label="Instagram Page (if any)" htmlFor="dig-ig" optional error={getError("instagramUrl")} className="mb-3">
                      <Input
                        id="dig-ig"
                        type="url"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="https://instagram.com/..."
                        value={instagramUrl}
                        hasError={Boolean(getError("instagramUrl"))}
                        onChange={(e) => setInstagramUrl(e.target.value)}
                      />
                    </FormField>
                    <FormField label="TikTok Page (if any)" htmlFor="dig-tiktok" optional error={getError("tiktokUrl")} className="mb-1">
                      <Input
                        id="dig-tiktok"
                        type="url"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="https://tiktok.com/@..."
                        value={tiktokUrl}
                        hasError={Boolean(getError("tiktokUrl"))}
                        onChange={(e) => setTiktokUrl(e.target.value)}
                      />
                    </FormField>
                    <FormField label="Other links (if any)" htmlFor="dig-otherLink" optional error={getError("otherLinksUrl")} className="mb-1">
                      <Input
                        id="dig-otherLink"
                        type="url"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        placeholder="https://..."
                        value={otherLinksUrl}
                        hasError={Boolean(getError("otherLinksUrl"))}
                        onChange={(e) => setOtherLinksUrl(e.target.value)}
                      />
                    </FormField>
                  </div>
                </div>

                {/* Required Pitch Deck Upload + Khmer Video Guides */}
                <FormField
                  label="8.2 Please upload your latest business pitch deck (Required — File Upload)"
                  required
                  description={
                    <div className="space-y-1">
                      <p>
                        Not sure how to create a business pitch deck? Check out our step-by-step video guides in Khmer (if pasting a Drive link instead of uploading, ensure access is shared with{" "}
                        <strong className="text-brand-body">p.proeun@aupptechcenter.com</strong> or Anyone with the link):
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        <a
                          href="https://youtu.be/ob1sw6Xl0qU?si=cKJJ6lnnK3JtgaXk"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-blue font-semibold underline underline-offset-2"
                        >
                          Pitch Deck Guide — Part 1
                        </a>
                        <a
                          href="https://youtu.be/0dsuiKwHfBw?si=YrtATFGqBkH7sEtm"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-blue font-semibold underline underline-offset-2"
                        >
                          Pitch Deck Guide — Part 2
                        </a>
                      </div>
                    </div>
                  }
                  error={getError("pitchDeckUrl")}
                >
                  <FileUpload
                    name="pitchDeck"
                    file={pitchDeckFile}
                    onFileChange={setPitchDeckFile}
                    fallbackUrl={pitchDeckUrl}
                    onFallbackUrlChange={setPitchDeckUrl}
                    accept=".pdf"
                    acceptHint="PDF (max 2 MB; use a Google Drive link for PPT/PPTX or larger decks)"
                    maxSizeMB={2}
                    hasError={Boolean(getError("pitchDeckUrl"))}
                  />
                </FormField>

                {/* Required Business Model Canvas / Lean Canvas Upload + Canva/YouTube links */}
                <FormField
                  label="8.3 Please upload your Business Model Canvas or Lean Canvas (Required — File Upload)"
                  required
                  description={
                    <div className="space-y-1">
                      <p>
                        Please complete a one-page Business Model Canvas or Lean Canvas before uploading (if pasting a Drive link instead, ensure access is shared with{" "}
                        <strong className="text-brand-body">p.proeun@aupptechcenter.com</strong> or Anyone with the link). Simple way to create one is on Canva:
                      </p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1">
                        <a
                          href="https://www.canva.com/graphs/business-model-canvas/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-blue font-semibold underline underline-offset-2"
                        >
                          Canva Business Model Canvas
                        </a>
                        <a
                          href="https://www.youtube.com/watch?v=IP0cUBWTgpY"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-blue font-semibold underline underline-offset-2"
                        >
                          Quick Fill Tutorial Video
                        </a>
                      </div>
                    </div>
                  }
                  error={getError("businessModelCanvasUrl")}
                >
                  <FileUpload
                    name="businessModelCanvas"
                    file={bmcFile}
                    onFileChange={setBmcFile}
                    fallbackUrl={bmcUrl}
                    onFallbackUrlChange={setBmcUrl}
                    accept=".pdf,.png,.jpg,.jpeg"
                    acceptHint="PDF, PNG, or JPG (max 2 MB; use a Google Drive link for PPT/DOC or larger files)"
                    maxSizeMB={2}
                    hasError={Boolean(getError("businessModelCanvasUrl"))}
                  />
                </FormField>

                {/* Required Product Demo URL */}
                <FormField
                  label="8.4 Product Demo, Video or Screenshots (Required — URL)"
                  htmlFor="dig-demoUrl"
                  required
                  description="Please provide a link to your product demo, demonstration video, or screenshots showing how your product or service works."
                  error={getError("demoUrl")}
                >
                  <Input
                    id="dig-demoUrl"
                    type="url"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder="https://..."
                    value={demoUrl}
                    hasError={Boolean(getError("demoUrl"))}
                    onChange={(e) => setDemoUrl(e.target.value)}
                  />
                </FormField>

                {/* Past & Current Business Programs */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                  <FormField
                    label="8.5 Have you participated in any business-related program in the past?"
                    htmlFor="dig-pastProg"
                    required
                    error={getError("hasPastPrograms") || getError("pastProgramsDetail")}
                  >
                    <Select
                      id="dig-pastProg"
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
                        placeholder="List the programs and describe your achievements or key outcomes"
                        value={pastProgramsDetail}
                        hasError={Boolean(getError("pastProgramsDetail"))}
                        onChange={(e) => setPastProgramsDetail(e.target.value)}
                      />
                    )}
                  </FormField>

                  <FormField
                    label="8.6 Are you currently participating in any business-related program?"
                    htmlFor="dig-currProg"
                    required
                    error={getError("hasCurrentPrograms") || getError("currentProgramsDetail")}
                  >
                    <Select
                      id="dig-currProg"
                      options={["No", "Yes"]}
                      value={hasCurrentPrograms}
                      hasError={Boolean(getError("hasCurrentPrograms"))}
                      onChange={(e) => setHasCurrentPrograms(e.target.value)}
                      placeholder="Select Yes or No..."
                    />
                    {hasCurrentPrograms === "Yes" && (
                      <Input
                        className="mt-2"
                        placeholder="List the program(s)"
                        value={currentProgramsDetail}
                        hasError={Boolean(getError("currentProgramsDetail"))}
                        onChange={(e) => setCurrentProgramsDetail(e.target.value)}
                      />
                    )}
                  </FormField>
                </div>

                {/* Three Professional References (Required — PDF p. 28) */}
                <div className="mt-6 pt-5 border-t border-brand-line">
                  <div className="mb-4">
                    <h3 className="text-sm font-bold text-brand-blue">
                      8.7 Please provide contact details for three professional references{" "}
                      <span className="text-brand-error" aria-hidden="true">*</span>
                    </h3>
                    <p className="text-xs text-brand-muted mt-0.5 leading-relaxed">
                      These references should be individuals who are familiar with your business, entrepreneurial journey, or professional capabilities, such as former mentors, business partners, clients, or previous program coordinators.
                    </p>
                  </div>

                  {getError("references") && (
                    <p role="alert" className="text-xs font-medium text-brand-error mb-3">
                      {getError("references")}
                    </p>
                  )}

                  <div className="space-y-4">
                    {references.map((refItem, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-xl bg-gray-50/80 border border-brand-line space-y-2"
                      >
                        <span className="text-xs font-bold text-brand-blue uppercase tracking-wider block mb-2">
                          Professional Reference {idx + 1}
                        </span>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-3">
                          <FormField label="Full Name" required className="mb-3">
                            <Input
                              placeholder="Reference full name"
                              value={refItem.fullName}
                              onChange={(e) => updateReference(idx, "fullName", e.target.value)}
                            />
                          </FormField>
                          <FormField label="Designation / Position" required className="mb-3">
                            <Input
                              placeholder="e.g. Program Mentor / Partner"
                              value={refItem.designation}
                              onChange={(e) => updateReference(idx, "designation", e.target.value)}
                            />
                          </FormField>
                          <FormField label="Organization" required className="mb-3">
                            <Input
                              placeholder="Company or institution"
                              value={refItem.organization}
                              onChange={(e) => updateReference(idx, "organization", e.target.value)}
                            />
                          </FormField>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3">
                          <FormField label="Email Address" required className="mb-0">
                            <Input
                              type="email"
                              autoCorrect="off"
                              autoCapitalize="none"
                              spellCheck={false}
                              placeholder="reference@organization.com"
                              value={refItem.email}
                              onChange={(e) => updateReference(idx, "email", e.target.value)}
                            />
                          </FormField>
                          <FormField label="Phone Number" required className="mb-0">
                            <Input
                              type="tel"
                              placeholder="e.g. 012 345 678"
                              value={refItem.phone}
                              onChange={(e) => updateReference(idx, "phone", e.target.value)}
                            />
                          </FormField>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </SectionGroup>

              {/* Section 9: Availability Commitment, Consent and Agreement (PDF pp. 28–29) */}
              <SectionGroup
                id="section-9"
                step="9"
                title="Availability Commitment, Consent and Agreement"
                subtitle="Confirm your team's schedule availability and required declarations"
              >
                <div className="bg-brand-skyLight/40 p-4 rounded-xl border border-brand-line space-y-1.5 mb-6">
                  <span className="text-xs font-bold text-brand-blue uppercase tracking-wider block mb-1">
                    9.1 Please confirm that the team is available for the following dates (All required)
                  </span>
                  <Checkbox
                    label="Orientation session: TBC"
                    checked={availOrientation}
                    onChange={(e) => setAvailOrientation(e.target.checked)}
                    hasError={Boolean(getError("availOrientation"))}
                  />
                  <Checkbox
                    label="Mentoring and workshop sessions: Full schedule and weekly time commitment"
                    checked={availWorkshops}
                    onChange={(e) => setAvailWorkshops(e.target.checked)}
                    hasError={Boolean(getError("availWorkshops"))}
                  />
                  <Checkbox
                    label="Demo day or pitching event: Official investor showcase presentation"
                    checked={availDemoDay}
                    onChange={(e) => setAvailDemoDay(e.target.checked)}
                    hasError={Boolean(getError("availDemoDay"))}
                  />
                </div>

                <div className="mb-6 bg-brand-surface p-4 rounded-xl border border-brand-line text-sm">
                  <span className="text-xs font-bold text-brand-blue uppercase tracking-wider block mb-1.5">
                    9.2 Declarations and Consent
                  </span>
                  <p className="text-xs text-brand-muted mb-3">
                    By submitting this application, I agree to allow the ACTSmart Program team to contact me about the next steps in the selection process. I also confirm all statements below:
                  </p>
                  <ul className="space-y-2 text-xs sm:text-sm text-brand-body mb-4">
                    <li>
                      <strong>1.</strong> At least one team member is committed to working full-time on the business.
                    </li>
                    <li>
                      <strong>2.</strong> We can provide proof of sales, product testing and personal investment upon request.
                    </li>
                    <li>
                      <strong>3.</strong> All information in this application is true and accurate.
                    </li>
                    <li>
                      <strong>4.</strong> We understand that incomplete or false information may lead to disqualification.
                    </li>
                    <li>
                      <strong>5.</strong> We consent to the program team and its partners (MPTC, CBRD Fund, Smart Startup Space, AUPP Technology Center) collecting and using our information for selection, support and reporting.
                    </li>
                    <li>
                      <strong>6.</strong> We give permission to share non-confidential business information with mentors and program partners.
                    </li>
                  </ul>

                  <div className="pt-3 border-t border-brand-lineLight">
                    <Checkbox
                      label="I have read and agree to all of the consent and declaration statements above."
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
                    label="Authorized Signature (Type Full Legal Name)"
                    htmlFor="dig-signature"
                    required
                    description="Primary business leader or founder electronic signature."
                    error={getError("signatureName")}
                  >
                    <Input
                      id="dig-signature"
                      name="signatureName"
                      placeholder="e.g. Serey Vathanak"
                      value={signatureName}
                      hasError={Boolean(getError("signatureName"))}
                      onChange={(e) => setSignatureName(e.target.value)}
                    />
                  </FormField>

                  <FormField
                    label="Submission Date (Auto-filled)"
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

                {/* Solid Minimalist Submit Action (No Gradients) */}
                <div className="mt-6 pt-4 border-t border-brand-line">
                  <TurnstileWidget
                    onVerify={setTurnstileToken}
                    onExpire={() => setTurnstileToken("")}
                    resetKey={turnstileResetKey}
                  />
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3.5 px-6 rounded-xl font-bold text-white text-sm sm:text-base transition-colors bg-brand-green hover:bg-brand-greenHover disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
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
                        <span>Submit {selectedTrack} Application</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                      </>
                    )}
                  </button>
                  <p className="text-center text-xs text-brand-muted mt-3">
                    Applications undergo formal screening. You will receive an immediate confirmation with your Registration ID.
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
