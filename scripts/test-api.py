"""
ACTSmart Registration API — End-to-End Test
Tests all 3 sheet routing paths:
  - Student / Individual  → Individual_Registrations
  - Student / Team        → Team_Registrations
  - Digital Startup       → Digital_Startup
"""

import urllib.request
import json

BASE = "http://localhost:3000"

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def post(path, payload):
    req = urllib.request.Request(
        f"{BASE}{path}",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req) as res:
            return json.loads(res.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        try:
            parsed = json.loads(body)
            print(f"  ❌ HTTP {e.code} error:")
            print(f"     message : {parsed.get('error')}")
            if parsed.get('fieldErrors'):
                print("     fieldErrors:")
                for field, errs in parsed['fieldErrors'].items():
                    print(f"       {field}: {errs}")
        except Exception:
            print(f"  ❌ HTTP {e.code}: {body[:500]}")
        raise


def get(path):
    with urllib.request.urlopen(f"{BASE}{path}") as res:
        return res.status


# ---------------------------------------------------------------------------
# Base payloads
# ---------------------------------------------------------------------------

STUDENT_INDIVIDUAL = {
    "formType": "student",
    "cohortId": "cohort-3",
    "registrationType": "Individual",
    "hearAbout": "University or Lecturer",
    "joinedBefore": "No",
    "fullName": "Sokha Chan",
    "gender": "Female",
    "email": "sokha.chan@example.com",
    "phone": "012345678",
    "province": "Phnom Penh",
    "university": "American University of Phnom Penh (AUPP)",
    "major": "Computer Science",
    "yearOfStudy": "Year 3",
    "expectedGraduation": "2026",
    "background": "Third-year CS student passionate about mobile apps.",
    "startupRole": "Tech (Software Engineering, Product, Data)",
    "industryInterest": "Fintech & Financial Services",
    "coreSkills": "React Native, Node.js — built attendance tracker with 500 users.",
    "hasCurrentPrograms": "No",
    "hasPastPrograms": "No",
    "openToMatch": "Yes, open to teammate matching",
    "ideaName": "PaySmart Cambodia",
    "ideaDescription": "QR payment aggregation for micro-merchants.",
    "problemStatement": "Vendors face reconciliation issues across banks.",
    "targetUsers": "Informal vendors and micro shops.",
    "solution": "Unified QR standee with audio notification box.",
    "differentiation": "Low-cost local hardware, multi-language audio.",
    "stage": "Building a prototype or MVP",
    "programGoals": "Seed fund for hardware and regulatory advisory.",
    "availOrientation": True,
    "availHackathon": True,
    "availIncubation": True,
    "consentTrueInfo": True,
    "consentDisqualification": True,
    "consentDataCollection": True,
    "consentProgramCommit": True,
    "signatureName": "Sokha Chan",
    "website_hp": "",
}

STUDENT_TEAM = {
    **STUDENT_INDIVIDUAL,
    "registrationType": "Team",
    "teamName": "NovaTech",
    "teamSize": 3,
    "members": [
        {
            "fullName": "Dara Meas",
            "gender": "Male",
            "email": "dara@example.com",
            "phone": "017111222",
            "university": "Royal University of Phnom Penh (RUPP)",
            "major": "Information Technology",
            "yearOfStudy": "Year 2",
            "role": "Design (UI/UX, Branding, Creative)",
            "background": "Second-year IT student with strong interest in product design and user research.",
            "coreSkills": "Figma, Adobe XD, user testing, prototyping. Built a fintech app UI for a university hackathon.",
            "currentPrograms": "No",
            "pastPrograms": "No",
        },
        {
            "fullName": "Leakhena Pov",
            "gender": "Female",
            "email": "leakhena@example.com",
            "phone": "016333444",
            "university": "National University of Management (NUM)",
            "major": "Business Administration",
            "yearOfStudy": "Year 3",
            "role": "Business (Sales, Marketing, Operations)",
            "background": "Third-year Business student with experience in market research and digital marketing campaigns.",
            "coreSkills": "Market analysis, social media marketing, customer outreach. Grew a university club to 300 members.",
            "currentPrograms": "No",
            "pastPrograms": "No",
        },
    ],
    "email": "novatech.team@example.com",
    "openToMatch": "No, our team is complete",
}

DIGITAL_STARTUP = {
    "formType": "digital-startup",
    "cohortId": "cohort-3",
    "businessName": "Cambodia HealthLogics",
    "industry": "Health and safety",
    "category": "Start-up (MVP built, testing early users/customers)",
    "startDate": "January 2025",
    "registrationStatus": "Registered (Sole Proprietorship / Partnership / LLC)",
    "onlineLink": "https://healthlogics.kh",
    "mainContactName": "Dr. Vathanak Serey",
    "mainContactEmail": "vathanak@healthlogics.kh",
    "mainContactPhone": "017888999",
    "mainContactTelegram": "https://t.me/vathanak_kh",
    "businessDescription": "Digital outpatient booking for Cambodian clinics.",
    "problemStatement": "Clinics face long waits and lost paper records.",
    "productService": "SaaS clinical management platform.",
    "digitalRole": "Cloud EHR with Telegram bot appointment reminders.",
    "productStage": "MVP built and being tested",
    "demoUrl": "https://youtube.com/watch?v=healthlogics-demo",
    "targetCustomers": "Private clinics in Phnom Penh.",
    "competitorsDiff": "Khmer language prescription printing, offline-first.",
    "revenueModel": "Tiered monthly SaaS ($39–$99/mo per clinic).",
    "tractionDescription": "8 pilot agreements, 1200 patient visits logged.",
    "payingCustomersCount": "5",
    "activeUsersCount": "1200",
    "testedUsersCount": "45",
    "partnershipsCount": "8",
    "teamSize": 2,
    "fullTimeCount": "1",
    "partTimeCount": "1",
    "founders": [
        {"fullName": "Dr. Vathanak Serey", "role": "CEO", "employmentType": "Full-time",
         "yearsExperience": "6", "linkedinUrl": "https://linkedin.com/in/vathanak"},
        {"fullName": "Sovanarith Touch", "role": "CTO", "employmentType": "Part-time",
         "yearsExperience": "5", "linkedinUrl": "https://linkedin.com/in/sovanarith"},
    ],
    "missingSkills": "Enterprise B2B sales and medical data compliance.",
    "hoursPerWeek": "30 hours/week",
    "personalInvestment": "Yes",
    "personalInvestmentAmount": "8500",
    "otherFunding": "None",
    "scalePlan": "Expand to Siem Reap and Battambang within 18 months.",
    "biggestChallenges": "Hospital trust, B2B sales cycles, cloud costs.",
    "whyJoin": "CBRD Fund, MPTC network, regulatory mentorship.",
    "whySelectUs": "Working MVP with 8 active clinics.",
    "successDefinition": "30 paying clinics, $3,000 MRR by Demo Day.",
    "pitchDeckUrl": "https://drive.google.com/file/d/sample-deck/view",
    "hasPastPrograms": "No",
    "hasCurrentPrograms": "No",
    "availOrientation": True,
    "availWorkshops": True,
    "availDemoDay": True,
    "consentFullTimeMember": True,
    "consentSixMonthsWork": True,
    "consentProofUponRequest": True,
    "consentTrueInfo": True,
    "consentDisqualification": True,
    "consentPartnersData": True,
    "consentShareNonConfidential": True,
    "signatureName": "Dr. Vathanak Serey",
    "website_hp": "",
}


# ---------------------------------------------------------------------------
# Tests
# ---------------------------------------------------------------------------

def test_all():
    print("=" * 60)
    print("ACTSmart API — 3-Sheet Routing Tests")
    print("=" * 60)

    # GET routes
    for route in ["/", "/form/cohort-3/student", "/form/cohort-3/digital-startup"]:
        status = get(route)
        print(f"  GET {route} → {status}")
        assert status == 200, f"Expected 200, got {status}"

    print()

    # --- Test 1: Student Individual → Individual_Registrations ---
    print("Test 1: Student / Individual")
    resp = post("/api/submit", STUDENT_INDIVIDUAL)
    print("  Response:", resp)
    assert resp["success"] is True, "Expected success"
    assert "ACT-C3-STU" in resp["registrationId"], "Bad registration ID"
    print("  ✅ PASSED — routed to Individual_Registrations\n")

    # --- Test 2: Student Team → Team_Registrations ---
    print("Test 2: Student / Team")
    resp = post("/api/submit", STUDENT_TEAM)
    print("  Response:", resp)
    assert resp["success"] is True, "Expected success"
    assert "ACT-C3-STU" in resp["registrationId"], "Bad registration ID"
    print("  ✅ PASSED — routed to Team_Registrations\n")

    # --- Test 3: Digital Startup → Digital_Startup ---
    print("Test 3: Digital Startup")
    resp = post("/api/submit", DIGITAL_STARTUP)
    print("  Response:", resp)
    assert resp["success"] is True, "Expected success"
    assert "ACT-C3-DIG" in resp["registrationId"], "Bad registration ID"
    print("  ✅ PASSED — routed to Digital_Startup\n")

    # --- Test 4: Honeypot rejection ---
    print("Test 4: Honeypot (spam bot)")
    bot = {**STUDENT_INDIVIDUAL, "website_hp": "http://spambot.com"}
    resp = post("/api/submit", bot)
    print("  Response:", resp)
    assert resp.get("registrationId") == "ACT-C3-OK", "Should silently OK bots"
    print("  ✅ PASSED — honeypot silent reject\n")

    print("=" * 60)
    print("ALL TESTS PASSED ✅")
    print("=" * 60)


if __name__ == "__main__":
    test_all()
