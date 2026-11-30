import urllib.request
import json

def test_endpoints():
    base = "http://localhost:3005"
    
    # 1. Test GET /
    req = urllib.request.Request(f"{base}/")
    with urllib.request.urlopen(req) as res:
        print("GET / status:", res.status)

    # 2. Test GET /form/cohort-3/student
    req = urllib.request.Request(f"{base}/form/cohort-3/student")
    with urllib.request.urlopen(req) as res:
        print("GET /form/cohort-3/student status:", res.status)

    # 3. Test GET /form/cohort-3/digital-startup
    req = urllib.request.Request(f"{base}/form/cohort-3/digital-startup")
    with urllib.request.urlopen(req) as res:
        print("GET /form/cohort-3/digital-startup status:", res.status)

    # 4. Test POST /api/submit with valid Student registration
    student_payload = {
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
        "background": "Third-year Computer Science student passionate about building scalable mobile apps. Led volunteer tech training for 50 high school students.",
        "startupRole": "Tech (Software Engineering, Product, Data)",
        "industryInterest": "Fintech & Financial Services",
        "coreSkills": "Full-stack mobile app development using React Native and Node.js. Built an automated attendance tracker with 500 active users.",
        "hasCurrentPrograms": "No",
        "hasPastPrograms": "No",
        "openToMatch": "Yes, open to teammate matching",
        "ideaName": "PaySmart Cambodia",
        "ideaDescription": "QR payment aggregation system for micro-merchants.",
        "problemStatement": "Small street vendors face reconciliation issues across multiple banks.",
        "targetUsers": "Informal vendors and micro retail shops.",
        "solution": "All-in-one unified QR standee connected to an audio notification box.",
        "differentiation": "Low-cost local hardware and multi-language audio prompts.",
        "stage": "Building a prototype or MVP",
        "programGoals": "Seed fund for hardware prototyping and regulatory advisory.",
        "availOrientation": True,
        "availHackathon": True,
        "availIncubation": True,
        "consentTrueInfo": True,
        "consentDisqualification": True,
        "consentDataCollection": True,
        "consentProgramCommit": True,
        "signatureName": "Sokha Chan",
        "website_hp": ""
    }

    req = urllib.request.Request(
        f"{base}/api/submit",
        data=json.dumps(student_payload).encode("utf-8"),
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as res:
        data = json.loads(res.read().decode("utf-8"))
        print("POST /api/submit (Student) response:", data)
        assert data["success"] is True
        assert "ACT-C3-STU" in data["registrationId"]

    # 5. Test POST /api/submit with valid Digital Startup registration
    startup_payload = {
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
        "businessDescription": "Digital outpatient booking and electronic medical record management for Cambodian clinics.",
        "problemStatement": "Private clinics face long wait times and lost physical paper records.",
        "productService": "SaaS clinical management platform and patient mobile check-in app.",
        "digitalRole": "Cloud electronic health records with Telegram bot appointment reminders.",
        "productStage": "MVP built and being tested",
        "demoUrl": "https://youtube.com/watch?v=healthlogics-demo",
        "targetCustomers": "Private dental, pediatrics, and general practice clinics in Phnom Penh.",
        "competitorsDiff": "Tailored for local Khmer language prescription printing and offline-first cache.",
        "revenueModel": "Tiered monthly software subscription ($39/mo to $99/mo per clinic).",
        "tractionDescription": "Signed 8 private clinic pilot agreements with 1,200 patient visits logged.",
        "payingCustomersCount": "5",
        "activeUsersCount": "1200",
        "testedUsersCount": "45",
        "partnershipsCount": "8",
        "teamSize": 2,
        "fullTimeCount": "1",
        "partTimeCount": "1",
        "founders": [
            {
                "fullName": "Dr. Vathanak Serey",
                "role": "CEO & Medical Director",
                "employmentType": "Full-time",
                "yearsExperience": "6 years clinical practice",
                "linkedinUrl": "https://linkedin.com/in/vathanak"
            },
            {
                "fullName": "Sovanarith Touch",
                "role": "CTO & Lead Engineer",
                "employmentType": "Part-time",
                "yearsExperience": "5 years cloud architecture",
                "linkedinUrl": "https://linkedin.com/in/sovanarith"
            }
        ],
        "missingSkills": "Enterprise B2B hospital sales and legal compliance for medical data storage.",
        "hoursPerWeek": "30 hours/week",
        "personalInvestment": "Yes",
        "personalInvestmentAmount": "8500",
        "otherFunding": "None",
        "scalePlan": "Expand from Phnom Penh to Siem Reap and Battambang clinics within 18 months.",
        "biggestChallenges": "1. Hospital compliance trust, 2. B2B sales cycles, 3. Cloud infrastructure costs.",
        "whyJoin": "1. CBRD Fund and MPTC network, 2. Structured healthcare regulatory mentorship, 3. Investor pitch preparation.",
        "whySelectUs": "1. Working MVP with 8 active clinics, 2. Complementary clinical and technical founders, 3. Solves critical local health bottleneck.",
        "successDefinition": "30 paying clinics and $3,000 monthly recurring revenue by Demo Day.",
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
        "website_hp": ""
    }

    req = urllib.request.Request(
        f"{base}/api/submit",
        data=json.dumps(startup_payload).encode("utf-8"),
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as res:
        data = json.loads(res.read().decode("utf-8"))
        print("POST /api/submit (Digital Startup) response:", data)
        assert data["success"] is True
        assert "ACT-C3-DIG" in data["registrationId"]

    # 6. Test Honeypot rejection
    bot_payload = {**student_payload, "website_hp": "http://spambot.com"}
    req = urllib.request.Request(
        f"{base}/api/submit",
        data=json.dumps(bot_payload).encode("utf-8"),
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as res:
        data = json.loads(res.read().decode("utf-8"))
        print("POST /api/submit (Honeypot) response:", data)
        assert data["registrationId"] == "ACT-C3-OK"

    print("\nALL VERIFICATION TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    test_endpoints()
