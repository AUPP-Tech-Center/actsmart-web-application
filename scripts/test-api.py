import http.client
import json
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
import uuid


BASE = os.environ.get("TEST_BASE_URL", "http://localhost:3005")
if urllib.parse.urlparse(BASE).hostname in ("localhost", "127.0.0.1", "::1"):
    urllib.request.install_opener(
        urllib.request.build_opener(urllib.request.ProxyHandler({}))
    )
_ip_counter = 10


def next_test_ip() -> str:
    global _ip_counter
    _ip_counter += 1
    return f"198.51.100.{(_ip_counter % 200) + 1}"


def post_json(path: str, payload: dict, extra_headers: dict | None = None):
    headers = {
        "Content-Type": "application/json",
        "X-Forwarded-For": next_test_ip(),
    }
    if extra_headers:
        headers.update(extra_headers)
    req = urllib.request.Request(
        f"{BASE}{path}",
        data=json.dumps(payload).encode("utf-8"),
        headers=headers,
    )
    try:
        with urllib.request.urlopen(req) as res:
            hdrs = {k.lower(): v for k, v in res.headers.items()}
            return res.status, json.loads(res.read().decode("utf-8")), hdrs
    except urllib.error.HTTPError as exc:
        hdrs = {k.lower(): v for k, v in exc.headers.items()}
        return exc.code, json.loads(exc.read().decode("utf-8")), hdrs


def post_multipart(
    path: str,
    payload: dict,
    files: dict | list[tuple[str, tuple[str, str, bytes]]],
    extra_headers: dict | None = None,
):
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

    items = files.items() if isinstance(files, dict) else files
    # binary file fields
    for field_name, (filename, content_type, data_bytes) in items:
        header = (
            f"--{boundary}\r\n"
            f'Content-Disposition: form-data; name="{field_name}"; filename="{filename}"\r\n'
            f"Content-Type: {content_type}\r\n\r\n"
        ).encode("utf-8")
        chunks.append(header + data_bytes + b"\r\n")

    chunks.append(f"--{boundary}--\r\n".encode("utf-8"))
    body = b"".join(chunks)

    headers = {
        "Content-Type": f"multipart/form-data; boundary={boundary}",
        "X-Forwarded-For": next_test_ip(),
    }
    if extra_headers:
        headers.update(extra_headers)

    req = urllib.request.Request(
        f"{BASE}{path}",
        data=body,
        headers=headers,
    )
    try:
        with urllib.request.urlopen(req) as res:
            hdrs = {k.lower(): v for k, v in res.headers.items()}
            return res.status, json.loads(res.read().decode("utf-8")), hdrs
    except urllib.error.HTTPError as exc:
        hdrs = {k.lower(): v for k, v in exc.headers.items()}
        return exc.code, json.loads(exc.read().decode("utf-8")), hdrs


def post_chunked_oversized(path: str, total_bytes: int):
    parsed = urllib.parse.urlparse(BASE)
    conn_cls = (
        http.client.HTTPSConnection
        if parsed.scheme == "https"
        else http.client.HTTPConnection
    )
    conn = conn_cls(parsed.hostname, parsed.port)
    conn.putrequest("POST", path)
    conn.putheader("Content-Type", "application/json")
    conn.putheader("Transfer-Encoding", "chunked")
    conn.putheader("X-Forwarded-For", next_test_ip())
    conn.endheaders()

    chunk = (b'{"pad":"' + b"A" * 16384 + b'"}')
    sent = 0
    try:
        while sent < total_bytes:
            conn.send(f"{len(chunk):x}\r\n".encode("ascii"))
            conn.send(chunk + b"\r\n")
            sent += len(chunk)
        conn.send(b"0\r\n\r\n")
    except (BrokenPipeError, ConnectionResetError):
        pass

    res = conn.getresponse()
    raw = res.read().decode("utf-8", errors="replace")
    conn.close()
    try:
        return res.status, json.loads(raw)
    except Exception:
        return res.status, {"raw": raw}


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
    # 1. Page routes & security headers
    for route in ["/", "/form/cohort-3/student", "/form/cohort-3/digital-startup", "/form/cohort-3/startup"]:
        with urllib.request.urlopen(f"{BASE}{route}") as res:
            print(f"GET {route} -> {res.status}")
            assert res.status == 200
            if route == "/":
                csp = res.headers.get("Content-Security-Policy", "")
                assert "script-src-attr 'none'" in csp, f"Missing script-src-attr in CSP: {csp}"
                assert res.headers.get("Cross-Origin-Opener-Policy") == "same-origin"
                assert res.headers.get("Cross-Origin-Resource-Policy") == "same-origin"
                assert res.headers.get("X-Permitted-Cross-Domain-Policies") == "none"

    # 2. Student Individual submission
    status, data, headers = post_json("/api/submit", make_student_individual())
    print("POST Student Individual ->", status, data)
    assert status == 200 and data["success"] is True and "ACT-C3-STU" in data["registrationId"]
    assert "no-store" in headers.get("cache-control", "").lower()

    # 3. Student Team submission (with full E1–E12 member)
    status, data, _ = post_json("/api/submit", make_student_team())
    print("POST Student Team ->", status, data)
    assert status == 200 and data["success"] is True and "ACT-C3-STU" in data["registrationId"]

    # 4. Digital Startup Track multipart submission with real PDF uploads
    dummy_pdf = b"%PDF-1.4\n1 0 obj <<>> endobj\ntrailer <<>>\n%%EOF\n"
    dummy_png = b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR"
    dig_multipart = make_digital_startup("Digital Startup Track")
    dig_multipart.pop("registrationProofLink", None)
    for m in dig_multipart["teamMembers"]:
        m.pop("cvLink", None)
    status, data, _ = post_multipart(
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
    status, data, _ = post_json("/api/submit", msme)
    print("POST Non-Digital-MSME JSON ->", status, data)
    assert status == 200 and data["success"] is True

    # 6. Validation failures (HTTP 422)
    ideation = make_digital_startup()
    ideation["startupStage"] = "Ideation"
    ideation["pitchDeckUrl"] = "https://drive.google.com/file/d/deck/view"
    ideation["businessModelCanvasUrl"] = "https://drive.google.com/file/d/bmc/view"
    status, data, _ = post_json("/api/submit", ideation)
    print("POST Digital Startup Ideation (expected 422) ->", status, data.get("fieldErrors"))
    assert status == 422 and "startupStage" in data.get("fieldErrors", {})

    over_limit = make_student_individual()
    over_limit["problemStatement"] = " ".join(["word"] * 105)
    status, data, _ = post_json("/api/submit", over_limit)
    print("POST Student >100 words (expected 422) ->", status, data.get("fieldErrors"))
    assert status == 422 and "problemStatement" in data.get("fieldErrors", {})

    missing_refs = make_digital_startup()
    missing_refs["pitchDeckUrl"] = "https://drive.google.com/file/d/deck/view"
    missing_refs["businessModelCanvasUrl"] = "https://drive.google.com/file/d/bmc/view"
    missing_refs["references"] = missing_refs["references"][:2]
    status, data, _ = post_json("/api/submit", missing_refs)
    print("POST Digital Startup <3 refs (expected 422) ->", status, data.get("fieldErrors"))
    assert status == 422 and "references" in data.get("fieldErrors", {})

    # 6b. Student Team missing D12 / D14 (expected 422)
    missing_leader_fields = make_student_team()
    missing_leader_fields.pop("secondaryUniversity", None)
    missing_leader_fields.pop("linkedinUrl", None)
    status, data, _ = post_json("/api/submit", missing_leader_fields)
    print("POST Student Team missing D12/D14 (expected 422) ->", status, data.get("fieldErrors"))
    assert (
        status == 422
        and "secondaryUniversity" in data.get("fieldErrors", {})
        and "linkedinUrl" in data.get("fieldErrors", {})
    )

    # 6c. Student availability unchecked without F2 (422) vs with F2 (200)
    avail_conflict_no_f2 = make_student_individual()
    avail_conflict_no_f2["availHackathon"] = False
    status, data, _ = post_json("/api/submit", avail_conflict_no_f2)
    print("POST Student unchecked F1 without F2 (expected 422) ->", status, data.get("fieldErrors"))
    assert status == 422 and "attendanceExplanation" in data.get("fieldErrors", {})

    avail_conflict_with_f2 = make_student_individual()
    avail_conflict_with_f2["availHackathon"] = False
    avail_conflict_with_f2["attendanceExplanation"] = "Final university exam scheduled on Saturday morning."
    status, data, _ = post_json("/api/submit", avail_conflict_with_f2)
    print("POST Student unchecked F1 with F2 (expected 200) ->", status, data)
    assert status == 200 and data["success"] is True

    # 6d. Student consentAgreed=False (expected 422)
    no_consent = make_student_individual()
    no_consent["consentAgreed"] = False
    status, data, _ = post_json("/api/submit", no_consent)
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
    status, data, _ = post_json("/api/submit", dig_missing)
    print("POST Digital Startup missing proof/CV/Full-Time/consent (expected 422) ->", status, data.get("fieldErrors"))
    fe = data.get("fieldErrors", {})
    assert (
        status == 422
        and "registrationProofLink" in fe
        and "teamMembers" in fe
        and "consentAgreed" in fe
    )

    # 6f. Security: javascript: and internal/private IP URLs rejected (expected 422)
    for bad_target in [
        "javascript:alert(1)",
        "http://127.0.0.1/test",
        "http://169.254.169.254/latest/meta-data/",
        "https://192.168.1.1/admin",
    ]:
        bad_url = make_digital_startup()
        bad_url["pitchDeckUrl"] = "https://drive.google.com/file/d/deck/view"
        bad_url["businessModelCanvasUrl"] = "https://drive.google.com/file/d/bmc/view"
        bad_url["demoUrl"] = bad_target
        status, data, _ = post_json("/api/submit", bad_url)
        print(f"POST Digital Startup bad demoUrl {bad_target} (expected 422) ->", status)
        assert status == 422 and "demoUrl" in data.get("fieldErrors", {})

    # 6g. Security: spoofed PDF magic bytes rejected AND atomic cleanup (no orphan dir)
    uploads_root = os.path.join(os.getcwd(), "data", "uploads")
    before_dirs = set(os.listdir(uploads_root)) if os.path.isdir(uploads_root) else set()
    spoof_dig = make_digital_startup()
    spoof_dig.pop("registrationProofLink", None)
    for m in spoof_dig["teamMembers"]:
        m.pop("cvLink", None)
    status, data, _ = post_multipart(
        "/api/submit",
        spoof_dig,
        files={
            "memberCv_1": ("vathanak-cv.pdf", "application/pdf", dummy_pdf),
            "registrationProof": ("fake.pdf", "application/pdf", b"<html><script>alert(1)</script></html>"),
            "memberCv_2": ("sovanarith-cv.pdf", "application/pdf", dummy_pdf),
            "pitchDeck": ("deck.pdf", "application/pdf", dummy_pdf),
            "businessModelCanvas": ("bmc.pdf", "application/pdf", dummy_pdf),
        },
    )
    after_dirs = set(os.listdir(uploads_root)) if os.path.isdir(uploads_root) else set()
    print("POST Digital Startup spoofed magic bytes (expected 400) ->", status, data)
    assert status == 400
    assert before_dirs == after_dirs, f"Orphan upload directory created: {after_dirs - before_dirs}"

    # 6h. Security: unexpected multipart field key rejected (path traversal defense, expected 400)
    status, data, _ = post_multipart(
        "/api/submit",
        make_student_individual(),
        files={"../../evil": ("bad.pdf", "application/pdf", dummy_pdf)},
    )
    print("POST unexpected upload field key (expected 400) ->", status, data)
    assert status == 400

    # 6i. Security: Origin / Sec-Fetch-Site / Referer CSRF defenses (expected 403)
    status, _, _ = post_json(
        "/api/submit",
        make_student_individual(),
        extra_headers={"Origin": "https://evil.example"},
    )
    print("POST cross-origin Origin (expected 403) ->", status)
    assert status == 403

    status, _, _ = post_json(
        "/api/submit",
        make_student_individual(),
        extra_headers={"Sec-Fetch-Site": "cross-site"},
    )
    print("POST Sec-Fetch-Site: cross-site (expected 403) ->", status)
    assert status == 403

    status, _, _ = post_json(
        "/api/submit",
        make_student_individual(),
        extra_headers={"Referer": "https://evil.example/form"},
    )
    print("POST cross-origin Referer (expected 403) ->", status)
    assert status == 403

    # 6j. Security: Unsupported Content-Type (expected 415)
    req_415 = urllib.request.Request(
        f"{BASE}/api/submit",
        data=b"hello",
        headers={"Content-Type": "text/plain", "X-Forwarded-For": next_test_ip()},
    )
    try:
        urllib.request.urlopen(req_415)
        assert False, "Expected HTTP 415"
    except urllib.error.HTTPError as exc:
        print("POST text/plain (expected 415) ->", exc.code)
        assert exc.code == 415

    # 6k. Security: Oversized JSON with Content-Length AND chunked encoding (expected 413)
    huge_payload = {"pad": "A" * (520 * 1024)}
    status, _, _ = post_json("/api/submit", huge_payload)
    print("POST oversized JSON Content-Length (expected 413) ->", status)
    assert status == 413

    status, _ = post_chunked_oversized("/api/submit", 600 * 1024)
    print("POST oversized JSON chunked (expected 413) ->", status)
    assert status == 413

    # 6l. Security: Student upload rejected, PDF-only PNG rejected, memberCv_3 > teamSize rejected, duplicate key rejected
    status, _, _ = post_multipart(
        "/api/submit",
        make_student_individual(),
        files={"pitchDeck": ("deck.pdf", "application/pdf", dummy_pdf)},
    )
    print("POST student with file upload (expected 400) ->", status)
    assert status == 400

    png_pitch = make_digital_startup()
    png_pitch.pop("registrationProofLink", None)
    for m in png_pitch["teamMembers"]:
        m.pop("cvLink", None)
    status, _, _ = post_multipart(
        "/api/submit",
        png_pitch,
        files={
            "registrationProof": ("moc.png", "image/png", dummy_png),
            "memberCv_1": ("cv1.pdf", "application/pdf", dummy_pdf),
            "memberCv_2": ("cv2.pdf", "application/pdf", dummy_pdf),
            "pitchDeck": ("deck.png", "image/png", dummy_png),
            "businessModelCanvas": ("bmc.pdf", "application/pdf", dummy_pdf),
        },
    )
    print("POST PNG in PDF-only pitchDeck (expected 400) ->", status)
    assert status == 400

    extra_cv = make_digital_startup()
    extra_cv["pitchDeckUrl"] = "https://drive.google.com/file/d/deck/view"
    extra_cv["businessModelCanvasUrl"] = "https://drive.google.com/file/d/bmc/view"
    status, _, _ = post_multipart(
        "/api/submit",
        extra_cv,
        files={"memberCv_3": ("cv3.pdf", "application/pdf", dummy_pdf)},
    )
    print("POST memberCv_3 when teamSize=2 (expected 400) ->", status)
    assert status == 400

    dup_key = make_digital_startup()
    dup_key["businessModelCanvasUrl"] = "https://drive.google.com/file/d/bmc/view"
    status, _, _ = post_multipart(
        "/api/submit",
        dup_key,
        files=[
            ("pitchDeck", ("deck1.pdf", "application/pdf", dummy_pdf)),
            ("pitchDeck", ("deck2.pdf", "application/pdf", dummy_pdf)),
        ],
    )
    print("POST duplicate multipart key (expected 400) ->", status)
    assert status == 400

    # 6m. Security: Disallowed enum values & control characters (expected 422)
    bad_enum = make_digital_startup()
    bad_enum["pitchDeckUrl"] = "https://drive.google.com/file/d/deck/view"
    bad_enum["businessModelCanvasUrl"] = "https://drive.google.com/file/d/bmc/view"
    bad_enum["registrationStatus"] = "registered"
    status, data, _ = post_json("/api/submit", bad_enum)
    print("POST disallowed registrationStatus enum (expected 422) ->", status)
    assert status == 422 and "registrationStatus" in data.get("fieldErrors", {})

    bad_ctrl = make_student_individual()
    bad_ctrl["fullName"] = "Sokha\x00Chan"
    status, data, _ = post_json("/api/submit", bad_ctrl)
    print("POST control char in fullName (expected 422) ->", status)
    assert status == 422 and "fullName" in data.get("fieldErrors", {})

    # 6n. Security: Formula injection neutralization + disability data minimization in JSONL
    inj_student = make_student_individual()
    inj_student["ideaName"] = "=CMD|' /C calc'!A0"
    inj_student["currentJob"] = "|calc"
    inj_student["disabilityStatus"] = "No"
    inj_student["disabilityTypes"] = ["Visual"]
    inj_student["disabilityTypeOther"] = "ShouldBeCleared"
    status, data, _ = post_json("/api/submit", inj_student)
    print("POST formula injection + disability minimization ->", status, data)
    assert status == 200 and data["success"] is True

    reg_id = data["registrationId"]
    jsonl_path = os.path.join(os.getcwd(), "data", "submissions.jsonl")
    stored_entry = None
    with open(jsonl_path, "r", encoding="utf-8") as fh:
        for line in fh:
            if reg_id in line:
                stored_entry = json.loads(line)
                break
    assert stored_entry is not None, "Expected stored JSONL entry"
    rec = stored_entry["record"]
    assert rec["ideaName"].startswith("'="), f"Formula not neutralized: {rec['ideaName']}"
    assert rec["currentJob"].startswith("'|"), f"Pipe formula not neutralized: {rec['currentJob']}"
    assert "disabilityTypes" not in rec, "Sensitive disabilityTypes should be stripped when disabilityStatus=No"
    assert "disabilityTypeOther" not in rec, "Sensitive disabilityTypeOther should be stripped"

    # 7. Honeypot silent rejection
    bot = make_student_individual()
    bot["website_hp"] = "http://spam.example"
    status, data, _ = post_json("/api/submit", bot)
    print("POST Honeypot ->", status, data)
    assert status == 200 and data["registrationId"] == "ACT-C3-OK"

    # 8. Rate limiter enforcement (11th request from same IP -> 429 + Retry-After)
    rate_ip = "198.51.100.250"
    last_status = 0
    last_headers = {}
    for attempt in range(11):
        last_status, _, last_headers = post_json(
            "/api/submit",
            bot,
            extra_headers={"X-Forwarded-For": rate_ip},
        )
    print("POST 11th request from same IP (expected 429) ->", last_status, last_headers.get("retry-after"))
    assert last_status == 429 and last_headers.get("retry-after")

    print("\nALL API, MULTIPART & SECURITY VERIFICATION TESTS PASSED!")


if __name__ == "__main__":
    try:
        test_endpoints()
    except Exception as e:
        print("TEST FAILED:", e)
        sys.exit(1)
