import json
import os
import sys
import urllib.error
import urllib.request
import uuid


BASE = os.environ.get("TEST_BASE_URL", "http://localhost:3005")


def post_json(path: str, payload: dict):
    req = urllib.request.Request(
        f"{BASE}{path}",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req) as res:
            return res.status, json.loads(res.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        return exc.code, json.loads(exc.read().decode("utf-8"))


def post_multipart(path: str, payload: dict, files: dict):
    boundary = f"----ACTSmartBoundary{uuid.uuid4().hex}"
    chunks = []

    # payload JSON field
    chunks.append(
        (
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="payload"\r\n\r\n'
            f"{json.dumps(payload)}\r\n"
        ).encode("utf-8")
    )

    # binary file fields
    for field_name, (filename, content_type, data_bytes) in files.items():
        header = (
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="{field_name}"; filename="{filename}"\r\n'
            f"Content-Type: {content_type}\r\n\r\n"
        ).encode("utf-8")
        chunks.append(header + data_bytes + b"\r\n")

    chunks.append(f"--{boundary}--\r\n".encode("utf-8"))
    body = b"".join(chunks)

    req = urllib.request.Request(
        f"{BASE}{path}",
        data=body,
        headers={"Content-Type": f"multipart/form-data; boundary={boundary}"},
    )
    try:
        with urllib.request.urlopen(req) as res:
            return res.status, json.loads(res.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        return exc.code, json.loads(exc.read().decode("utf-8"))


def make_student_individual():
    return {
        "formType": "student",
        "cohortId": "cohort-3",
        "registrationType": "Individual",
        "hearAbout": ["Facebook", "Telegram", "University or educational institution"],
        "joinedBefore": "Yes",
        "joinedBeforeDetail": "2025 Student Hackathon",
        "fullName": "Sokha Chan",
        "gender": "Female",
        "email": "sokha.chan@example.com",
        "phone": "012345678",
        "province": "Phnom Penh",
        "university": "American University of Phnom Penh (AUPP)",
        "major": "Computer Science",
        "yearOfStudy": "Year 3",
        "expectedGraduation": "2027",
        "background": "Third-year Computer Science student at AUPP (2024-2027). Volunteer mentor at Cambodia Youth Tech Camp (6 months) helping 50 students prototype web apps.",
        "startupRole": "Tech (software, product, data)",
        "industryInterest": "Fintech",
        "coreSkills": "Full-stack development with TypeScript, React, and PostgreSQL. Built a campus attendance portal serving 400 students.",
        "hasCurrentPrograms": "No",
        "hasPastPrograms": "Yes",
        "pastProgramsDetail": "Completed 2025 Youth Innovation Bootcamp and won Best Prototype.",
        "openToMatch": "Yes",
        "matchSkillsNeeded": "Business strategy and UI/UX design",
        "disabilityStatus": "Prefer not to say",
        "ideaName": "PaySmart Cambodia",
        "ideaDescription": "Unified QR reconciliation tool with voice alerts for Cambodian micro-merchants.",
        "problemStatement": "Street vendors and small market stalls lose time manually matching daily bank transfer notifications across multiple payment apps.",
        "targetUsers": "Small market vendors and micro retail shop owners across Phnom Penh.",
        "solution": "A lightweight mobile app and audio speaker box that aggregates KHQR confirmations into one daily ledger.",
        "differentiation": "Works offline-first with Khmer voice announcements and zero monthly hardware rental fees.",
        "stage": "Building a prototype or MVP",
        "programGoals": "Validate pricing with 50 merchants, find a business co-founder, and prepare for seed funding.",
        "availOrientation": True,
        "availHackathon": True,
        "availIncubation": True,
        "consentAgreed": True,
        "signatureName": "Sokha Chan",
        "website_hp": "",
    }


def make_student_team():
    base = make_student_individual()
    base.update(
        {
            "registrationType": "Team",
            "secondaryUniversity": "N/A",
            "linkedinUrl": "https://linkedin.com/in/sokhachan",
            "revenueModel": "Monthly merchant subscription at $5/month plus optional hardware audio box margin.",
            "teamProgress": "Interviewed 25 market vendors and completed an interactive Figma prototype.",
            "whyJoinTeam": "1. Structured mentorship from fintech founders. 2. Access to seed funding up to $8,000. 3. Corporate testing connections through Smart and CADT.",
            "whySelectTeam": "1. Balanced tech, creative, and business team. 2. Validated local merchant pain point. 3. Full commitment to all program milestones.",
            "businessPlanUrl": "https://drive.google.com/file/d/sample-plan/view",
            "teamName": "Team PaySmart",
            "teamSize": 2,
            "teamOrigin": "Met during an AUPP software engineering course and collaborated on two hackathons over the past year.",
            "teamSkillsGaps": "Strong software engineering and product design; seeking mentorship in regulatory compliance and B2B sales.",
            "teamCommitted": "Yes",
            "hoursPerWeek": "15-20 hours/week",
            "members": [
                {
                    "fullName": "Dara Pich",
                    "gender": "Male",
                    "email": "dara.pich@example.com",
                    "phone": "0961234567",
                    "university": "Cambodia Academy of Digital Technology (CADT)",
                    "major": "Digital Business",
                    "yearOfStudy": "Year 4",
                    "role": "Business (strategy, sales, operations, finance)",
                    "background": "Fourth-year Digital Business student at CADT (2023-2027). Interned at a local retail distributor for 6 months managing merchant onboarding.",
                    "coreSkills": "B2B merchant acquisition and unit economics modeling. Signed 15 local cafes during university entrepreneurship project.",
                    "hasCurrentPrograms": "No",
                    "hasPastPrograms": "No",
                    "disabilityStatus": "No",
                    "disabilityTypes": [],
                }
            ],
        }
    )
    return base


def make_digital_startup(track="Digital Startup Track"):
    return {
        "formType": "digital-startup",
        "cohortId": "cohort-3",
        "selectedTrack": track,
        "hearAbout": ["LinkedIn", "Direct outreach from the ACTSmart team"],
        "businessName": "Cambodia HealthLogics",
        "industry": "Health and safety",
        "startupStage": "MVP",
        "businessDuration": "Between 12 months - 24 months",
        "registrationStatus": "Registered (please enter registration type and year)",
        "registrationDetail": "Ministry of Commerce LLC, 2025",
        "registrationProofLink": "https://drive.google.com/file/d/reg-proof/view",
        "founderStructure": "Two co-founders",
        "leadContactName": "Dr. Vathanak Serey",
        "leadContactDesignation": "Founder & CEO",
        "leadContactEmail": "vathanak@healthlogics.kh",
        "leadContactPhone": "017888999",
        "leadContactTelegram": "https://t.me/vathanak_kh",
        "operatingLocation": "Phnom Penh",
        "targetMarket": "Cambodia",
        "teamSize": 2,
        "teamCommitmentConfirmed": True,
        "teamMembers": [
            {
                "fullName": "Dr. Vathanak Serey",
                "gender": "Male",
                "designation": "Founder & CEO",
                "roleStatus": "Co-founder/Founder",
                "workingAvailability": "Full-Time",
                "weeklyHours": "More than 40 hours",
                "isGettingPaid": "Yes, the person gets paid monthly from the business.",
                "email": "vathanak@healthlogics.kh",
                "phone": "017888999",
                "telegram": "@vathanak_kh",
                "investmentForm": "A combination of the above",
                "ownershipPercentage": "60%",
                "cvLink": "https://drive.google.com/file/d/vathanak-cv/view",
            },
            {
                "fullName": "Sovanarith Touch",
                "gender": "Male",
                "designation": "Co-Founder & CTO",
                "roleStatus": "Co-founder/Founder",
                "workingAvailability": "Part-Time",
                "weeklyHours": "21–30 hours",
                "isGettingPaid": "No",
                "email": "sovanarith@healthlogics.kh",
                "phone": "012777888",
                "telegram": "@sovanarith_dev",
                "investmentForm": "Time and skills",
                "ownershipPercentage": "40%",
                "cvLink": "https://drive.google.com/file/d/sovanarith-cv/view",
            },
        ],
        "missingSkills": "Healthcare regulatory advisory and B2B enterprise clinic sales leadership.",
        "businessDescription": "HealthLogics builds cloud outpatient scheduling and Khmer electronic health records tailored for private clinics in Cambodia.",
        "problemStatement": "Private clinics rely on paper charts and phone bookings, causing long patient wait times, lost medical history, and missed follow-ups.",
        "productService": "A web-based clinic management dashboard paired with a Telegram patient booking and appointment reminder assistant.",
        "targetCustomers": "Private dental, pediatric, and general practice clinics in Phnom Penh and provincial capitals.",
        "digitalRole": "Cloud software automates patient intake, digital prescriptions, billing reconciliation, and automated Telegram follow-up notifications.",
        "technologiesUsed": ["Web application / Platform", "Software / SaaS", "Automation"],
        "marketSize": "Over 3,000 licensed private clinics in Cambodia with growing outpatient digitization demand.",
        "competitorsDiff": "Unlike foreign EMR tools, HealthLogics supports native Khmer prescriptions, offline resilience, and local KHQR clinic billing.",
        "revenueModel": "Monthly SaaS subscription tiers per clinic ranging from $49 to $129 per month.",
        "pricingDetails": "$49/month starter clinic plan paid by clinic owners",
        "customerNeedEvidence": "45 clinic owner interviews confirmed chart retrieval delays; 8 clinics signed paid pilot agreements after 2-week trials.",
        "firstSaleStatus": "Yes, I have made multiple sales and started generating revenue.",
        "tractionDescription": "5 paying clinics on monthly plans, 8 active pilot partners, and 1,200 patient visits processed in the last quarter.",
        "payingCustomersCount": "5",
        "activeUsersCount": "1200",
        "testedUsersCount": "45",
        "partnershipsCount": "8",
        "revenueLast12Months": "$1,000 – $5,000",
        "personalInvestment": "Yes",
        "personalInvestmentAmount": "USD 8,500",
        "investmentBreakdown": "Product development (USD 5,000), cloud & servers (USD 1,200), legal registration (USD 1,300), clinic onboarding & marketing (USD 1,000).",
        "otherFunding": ["None"],
        "seekingFunding": "Seeking USD 50,000 seed round for mobile engineering and provincial clinic expansion.",
        "scalePlan": "Grow from 5 to 40 paying clinics in Phnom Penh in year 1, expand to Siem Reap and Battambang in year 2, and add pharmacy integrations in year 3.",
        "biggestChallenges": "1. Long clinic onboarding cycles. 2. Data privacy compliance trust. 3. Limited dedicated sales staff.",
        "whyJoin": "1. Structured commercial scaling mentorship. 2. Access to MPTC and CBRD Fund ecosystem. 3. Investor readiness ahead of seed fundraising.",
        "whySelectUs": "We have paying clinics, a live digital MVP solving a critical healthcare workflow gap, and a dedicated founder team.",
        "successDefinition": "Reach 25 paying clinics, $2,000 MRR, and an investor-ready data room by Demo Day.",
        "websiteUrl": "https://healthlogics.kh",
        "facebookUrl": "https://facebook.com/healthlogicskh",
        "demoUrl": "https://youtu.be/healthlogics-demo-video",
        "hasPastPrograms": "No",
        "hasCurrentPrograms": "No",
        "references": [
            {
                "fullName": "Dr. Sophea Kim",
                "designation": "Clinic Director",
                "organization": "Phnom Penh Family Clinic",
                "email": "sophea@ppfamilyclinic.kh",
                "phone": "012111222",
            },
            {
                "fullName": "Bora Meas",
                "designation": "Startup Mentor",
                "organization": "Cambodia Tech Advisors",
                "email": "bora@techadvisors.kh",
                "phone": "017333444",
            },
            {
                "fullName": "Lina Chhay",
                "designation": "Operations Partner",
                "organization": "MedSupply Cambodia",
                "email": "lina@medsupply.kh",
                "phone": "096555666",
            },
        ],
        "availOrientation": True,
        "availWorkshops": True,
        "availDemoDay": True,
        "consentAgreed": True,
        "signatureName": "Dr. Vathanak Serey",
        "website_hp": "",
    }


def test_endpoints():
    # 1. Page routes
    for route in ["/", "/form/cohort-3/student", "/form/cohort-3/digital-startup", "/form/cohort-3/startup"]:
        with urllib.request.urlopen(f"{BASE}{route}") as res:
            print(f"GET {route} -> {res.status}")
            assert res.status == 200

    # 2. Student Individual submission
    status, data = post_json("/api/submit", make_student_individual())
    print("POST Student Individual ->", status, data)
    assert status == 200 and data["success"] is True and "ACT-C3-STU" in data["registrationId"]

    # 3. Student Team submission (with full E1–E12 member)
    status, data = post_json("/api/submit", make_student_team())
    print("POST Student Team ->", status, data)
    assert status == 200 and data["success"] is True and "ACT-C3-STU" in data["registrationId"]

    # 4. Digital Startup Track multipart submission with real PDF uploads
    dummy_pdf = b"%PDF-1.4\n1 0 obj <<>> endobj\ntrailer <<>>\n%%EOF\n"
    dig_multipart = make_digital_startup("Digital Startup Track")
    dig_multipart.pop("registrationProofLink", None)
    for m in dig_multipart["teamMembers"]:
        m.pop("cvLink", None)
    status, data = post_multipart(
        "/api/submit",
        dig_multipart,
        files={
            "registrationProof": ("moc-cert.pdf", "application/pdf", dummy_pdf),
            "memberCv_1": ("vathanak-cv.pdf", "application/pdf", dummy_pdf),
            "memberCv_2": ("sovanarith-cv.pdf", "application/pdf", dummy_pdf),
            "pitchDeck": ("healthlogics-deck.pdf", "application/pdf", dummy_pdf),
            "businessModelCanvas": ("healthlogics-bmc.pdf", "application/pdf", dummy_pdf),
        },
    )
    print("POST Digital Startup Multipart ->", status, data)
    assert status == 200 and data["success"] is True and data["uploadedFileCount"] == 5
    upload_dir = os.path.join(os.getcwd(), "data", "uploads", data["registrationId"])
    assert os.path.isdir(upload_dir), f"Expected upload dir {upload_dir}"
    saved_files = os.listdir(upload_dir)
    print("Saved upload files:", saved_files)
    assert len(saved_files) == 5

    # 5. Non-Digital-MSME Track JSON submission (using shareable URL fallback)
    msme = make_digital_startup("Non-Digital-MSME Track")
    msme["pitchDeckUrl"] = "https://drive.google.com/file/d/msme-deck/view"
    msme["businessModelCanvasUrl"] = "https://drive.google.com/file/d/msme-bmc/view"
    status, data = post_json("/api/submit", msme)
    print("POST Non-Digital-MSME JSON ->", status, data)
    assert status == 200 and data["success"] is True

    # 6. Validation failures (HTTP 422)
    ideation = make_digital_startup()
    ideation["startupStage"] = "Ideation"
    ideation["pitchDeckUrl"] = "https://drive.google.com/file/d/deck/view"
    ideation["businessModelCanvasUrl"] = "https://drive.google.com/file/d/bmc/view"
    status, data = post_json("/api/submit", ideation)
    print("POST Digital Startup Ideation (expected 422) ->", status, data.get("fieldErrors"))
    assert status == 422 and "startupStage" in data.get("fieldErrors", {})

    over_limit = make_student_individual()
    over_limit["problemStatement"] = " ".join(["word"] * 105)
    status, data = post_json("/api/submit", over_limit)
    print("POST Student >100 words (expected 422) ->", status, data.get("fieldErrors"))
    assert status == 422 and "problemStatement" in data.get("fieldErrors", {})

    missing_refs = make_digital_startup()
    missing_refs["pitchDeckUrl"] = "https://drive.google.com/file/d/deck/view"
    missing_refs["businessModelCanvasUrl"] = "https://drive.google.com/file/d/bmc/view"
    missing_refs["references"] = missing_refs["references"][:2]
    status, data = post_json("/api/submit", missing_refs)
    print("POST Digital Startup <3 refs (expected 422) ->", status, data.get("fieldErrors"))
    assert status == 422 and "references" in data.get("fieldErrors", {})

    # 6b. Student Team missing D12 / D14 (expected 422)
    missing_leader_fields = make_student_team()
    missing_leader_fields.pop("secondaryUniversity", None)
    missing_leader_fields.pop("linkedinUrl", None)
    status, data = post_json("/api/submit", missing_leader_fields)
    print("POST Student Team missing D12/D14 (expected 422) ->", status, data.get("fieldErrors"))
    assert (
        status == 422
        and "secondaryUniversity" in data.get("fieldErrors", {})
        and "linkedinUrl" in data.get("fieldErrors", {})
    )

    # 6c. Student availability unchecked without F2 (422) vs with F2 (200)
    avail_conflict_no_f2 = make_student_individual()
    avail_conflict_no_f2["availHackathon"] = False
    status, data = post_json("/api/submit", avail_conflict_no_f2)
    print("POST Student unchecked F1 without F2 (expected 422) ->", status, data.get("fieldErrors"))
    assert status == 422 and "attendanceExplanation" in data.get("fieldErrors", {})

    avail_conflict_with_f2 = make_student_individual()
    avail_conflict_with_f2["availHackathon"] = False
    avail_conflict_with_f2["attendanceExplanation"] = "Final university exam scheduled on Saturday morning."
    status, data = post_json("/api/submit", avail_conflict_with_f2)
    print("POST Student unchecked F1 with F2 (expected 200) ->", status, data)
    assert status == 200 and data["success"] is True

    # 6d. Student consentAgreed=False (expected 422)
    no_consent = make_student_individual()
    no_consent["consentAgreed"] = False
    status, data = post_json("/api/submit", no_consent)
    print("POST Student consentAgreed=False (expected 422) ->", status, data.get("fieldErrors"))
    assert status == 422 and "consentAgreed" in data.get("fieldErrors", {})

    # 6e. Digital Startup missing registrationProof, missing CV, no Full-Time member, and consentAgreed=False
    dig_missing = make_digital_startup()
    dig_missing["pitchDeckUrl"] = "https://drive.google.com/file/d/deck/view"
    dig_missing["businessModelCanvasUrl"] = "https://drive.google.com/file/d/bmc/view"
    dig_missing.pop("registrationProofLink", None)
    dig_missing["teamMembers"][0]["workingAvailability"] = "Part-Time"
    dig_missing["teamMembers"][1].pop("cvLink", None)
    dig_missing["consentAgreed"] = False
    status, data = post_json("/api/submit", dig_missing)
    print("POST Digital Startup missing proof/CV/Full-Time/consent (expected 422) ->", status, data.get("fieldErrors"))
    fe = data.get("fieldErrors", {})
    assert (
        status == 422
        and "registrationProofLink" in fe
        and "teamMembers" in fe
        and "consentAgreed" in fe
    )

    # 6f. Security: javascript: scheme rejected in demoUrl (expected 422)
    bad_url = make_digital_startup()
    bad_url["pitchDeckUrl"] = "https://drive.google.com/file/d/deck/view"
    bad_url["businessModelCanvasUrl"] = "https://drive.google.com/file/d/bmc/view"
    bad_url["demoUrl"] = "javascript:alert(1)"
    status, data = post_json("/api/submit", bad_url)
    print("POST Digital Startup javascript: demoUrl (expected 422) ->", status, data.get("fieldErrors"))
    assert status == 422 and "demoUrl" in data.get("fieldErrors", {})

    # 6g. Security: spoofed PDF magic bytes rejected (expected 400)
    spoof_dig = make_digital_startup()
    spoof_dig.pop("registrationProofLink", None)
    for m in spoof_dig["teamMembers"]:
        m.pop("cvLink", None)
    status, data = post_multipart(
        "/api/submit",
        spoof_dig,
        files={
            "registrationProof": ("fake.pdf", "application/pdf", b"<html><script>alert(1)</script></html>"),
            "memberCv_1": ("vathanak-cv.pdf", "application/pdf", dummy_pdf),
            "memberCv_2": ("sovanarith-cv.pdf", "application/pdf", dummy_pdf),
            "pitchDeck": ("deck.pdf", "application/pdf", dummy_pdf),
            "businessModelCanvas": ("bmc.pdf", "application/pdf", dummy_pdf),
        },
    )
    print("POST Digital Startup spoofed magic bytes (expected 400) ->", status, data)
    assert status == 400

    # 6h. Security: unexpected multipart field key rejected (path traversal defense, expected 400)
    status, data = post_multipart(
        "/api/submit",
        make_student_individual(),
        files={"../../evil": ("bad.pdf", "application/pdf", dummy_pdf)},
    )
    print("POST unexpected upload field key (expected 400) ->", status, data)
    assert status == 400

    # 7. Honeypot silent rejection
    bot = make_student_individual()
    bot["website_hp"] = "http://spam.example"
    status, data = post_json("/api/submit", bot)
    print("POST Honeypot ->", status, data)
    assert status == 200 and data["registrationId"] == "ACT-C3-OK"

    print("\nALL API & MULTIPART VERIFICATION TESTS PASSED!")


if __name__ == "__main__":
    try:
        test_endpoints()
    except Exception as e:
        print("TEST FAILED:", e)
        sys.exit(1)
