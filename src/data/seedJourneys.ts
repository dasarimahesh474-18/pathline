import type { CareerJourneyData, OpportunityItem } from "../types/career";

export const SEED_OPPORTUNITIES: OpportunityItem[] = [
  {
    id: "opp-1",
    title: "Young Innovators National Buildathon 2027",
    organizer: "Atal Innovation & Tech Guild",
    type: "Buildathon",
    mode: "Remote",
    location: "India · Online",
    deadline: "2026-12-22",
    stageEligibility: ["Class 10", "Class 12 / Intermediate"],
    requiredSkills: ["Problem Framing", "HTML & CSS", "Python Basics"],
    summary:
      "Beginner-friendly 3-week buildathon for school students solving local education, climate, or civic problems with prototypes.",
    applicationStatus: "Saved",
  },
  {
    id: "opp-2",
    title: "INSPIRE Science & Engineering Fellowship Track",
    organizer: "DST Scholars Program",
    type: "Scholarship",
    mode: "Hybrid",
    location: "National",
    deadline: "2027-01-15",
    stageEligibility: ["Class 10", "Class 12 / Intermediate"],
    requiredSkills: ["Mathematics Foundations", "Scientific Writing"],
    summary:
      "Mentorship grant and summer lab immersion for Class 10–12 students exploring STEM and computational research.",
    applicationStatus: "Discovered",
  },
  {
    id: "opp-3",
    title: "Winter Student Web & AI Workshop Series",
    organizer: "Open Campus Collective",
    type: "Workshop",
    mode: "Remote",
    location: "Online Live",
    deadline: "2026-12-14",
    stageEligibility: [
      "Class 10",
      "Class 12 / Intermediate",
      "Undergraduate",
    ],
    requiredSkills: ["Git & GitHub", "JavaScript Basics"],
    summary:
      "Hands-on weekend bootcamp where high school and early college learners ship their first live web utility.",
    applicationStatus: "Discovered",
  },
  {
    id: "opp-4",
    title: "CivicPulse AI Campus Hackathon",
    organizer: "DevGuild University Network",
    type: "Hackathon",
    mode: "Hybrid",
    location: "Bengaluru / Remote",
    deadline: "2026-12-19",
    stageEligibility: ["Undergraduate", "Final Year / Grad"],
    requiredSkills: ["TypeScript", "React", "Gemini API / LLMs"],
    summary:
      "36-hour sprint building accessible public-interest tools using generative AI, structured workflows, and clean UI.",
    applicationStatus: "Saved",
  },
  {
    id: "opp-5",
    title: "Summer Product Engineering Internship",
    organizer: "Kinetix Cloud Systems",
    type: "Internship",
    mode: "Hybrid",
    location: "Hyderabad",
    deadline: "2027-01-10",
    stageEligibility: ["Undergraduate", "Final Year / Grad"],
    requiredSkills: ["TypeScript", "React", "REST APIs", "SQL / Data Modeling"],
    summary:
      "12-week paid engineering internship with mentorship on full-stack telemetry dashboards and automated test suites.",
    applicationStatus: "Discovered",
  },
  {
    id: "opp-6",
    title: "Open Source Spring Fellowship",
    organizer: "Commons Code Foundation",
    type: "Fellowship",
    mode: "Remote",
    location: "Global Remote",
    deadline: "2027-01-25",
    stageEligibility: ["Undergraduate", "Final Year / Grad"],
    requiredSkills: ["Git & GitHub", "TypeScript", "System Design Basics"],
    summary:
      "Stipend-backed 10-week open-source contribution cohort pairing students with maintainers on developer tooling.",
    applicationStatus: "Applied",
  },
  {
    id: "opp-7",
    title: "Applied AI Graduate Engineer Track",
    organizer: "VerveData Labs",
    type: "Internship",
    mode: "In-Person",
    location: "Pune",
    deadline: "2026-12-28",
    stageEligibility: ["Final Year / Grad"],
    requiredSkills: ["Python", "TypeScript", "LLM Evaluation", "System Design"],
    summary:
      "6-month internship-to-full-time track working directly with product engineers on retrieval pipelines and agent workflows.",
    applicationStatus: "Interviewing",
  },
];

export const INITIAL_JOURNEYS: CareerJourneyData[] = [
  {
    profile: {
      id: "aarav-10",
      name: "Aarav Sharma",
      avatar: "/src/assets/images/avatar_aarav_student_1796378559422.jpg",
      stage: "Class 10",
      location: "Jaipur, India",
      interests: ["Math Puzzles", "Visual Design", "How Apps Work", "Climate Tech"],
      targetCareer: "Human-Centered AI Product Engineer (Exploring)",
      streamOrDegree: "Class 11–12 MPC (Math, Physics, Computer Science)",
      confusionNote:
        "I just finished Class 10. Everyone tells me different things—engineering, commerce, or design. I don't know which stream to pick, what skills to learn first, or how projects and hackathons even work.",
      hoursPerWeek: 8,
      githubHandle: "aarav-builds",
    },
    discoverySummary:
      "You combine analytical curiosity (math puzzles) with visual taste (sketching interfaces). Choosing MPC with Computer Science keeps Software Engineering, AI Product Engineering, and Interaction Design doors wide open without locking you into rote memorization.",
    recommendedStreamOrTrack:
      "Stream: Science with Mathematics & Computer Science (MPC + CS) · Backup Elective: Design Thinking",
    discoveredPaths: [
      {
        id: "path-ai-product",
        title: "Human-Centered AI Product Engineer",
        tagline: "Build software and AI tools people genuinely enjoy using",
        fitReason:
          "Bridges your love for logical math puzzles and visual interface design.",
        streamAndDegree:
          "Class 11–12 MPC + CS -> B.Tech CSE / B.Des + Computing minor",
        dayInLife:
          "Prototype user flows, write clean React/Python code, test AI prompts, and iterate with real users.",
        emergingOutlook: "High demand across product startups and research labs through 2035",
        starterSkills: ["Python Basics", "HTML & CSS", "Problem Framing", "Git & GitHub"],
        firstProjectIdea: "Smart Study Timetable & Revision Planner for Class 11",
        firstMilestone: "Confirm Class 11 MPC + CS subject combination and build your first webpage",
      },
      {
        id: "path-ux-engineer",
        title: "Interactive Product Designer & Technologist",
        tagline: "Craft intuitive digital tools, simulations, and educational experiences",
        fitReason:
          "Ideal if you enjoy visual storytelling paired with light front-end engineering.",
        streamAndDegree:
          "Class 11–12 Any Stream with Math -> B.Des (IIT UCEED / NID) or HCI",
        dayInLife:
          "Sketch wireframes, interview learners, build interactive prototypes in Figma and code.",
        emergingOutlook: "Growing need for designers who understand AI interfaces and systems",
        starterSkills: ["UI Layout Fundamentals", "HTML & CSS", "User Interviewing"],
        firstProjectIdea: "Visual Concept Guide for Class 10 Science Formulas",
        firstMilestone: "Complete a 5-day interface teardown notebook of 3 apps you use daily",
      },
      {
        id: "path-climate-data",
        title: "Computational Climate & Data Analyst",
        tagline: "Use math, sensors, and code to solve local water and energy challenges",
        fitReason:
          "Connects your math strength with tangible real-world impact in climate tech.",
        streamAndDegree:
          "Class 11–12 MPC -> B.Tech / B.S. Data Science & Environmental Modeling",
        dayInLife:
          "Analyze local weather datasets, build clean charts, and simulate resource efficiency.",
        emergingOutlook: "Rapidly expanding across sustainability, energy grids, and civic analytics",
        starterSkills: ["Spreadsheets & Data Literacy", "Python Basics", "Statistical Thinking"],
        firstProjectIdea: "Neighborhood Rainfall & Heatwave Trend Explorer",
        firstMilestone: "Analyze one public city weather CSV dataset and plot 3 clear insights",
      },
    ],
    milestones: [
      {
        id: "ms-a1",
        phase: "01. Stream & Foundation",
        timeframe: "Months 1–2",
        title: "Lock Class 11 Stream (MPC + Computer Science)",
        description:
          "Choose Mathematics, Physics, Chemistry, and Computer Science so both engineering and design entrance pathways remain open.",
        category: "Education",
        deliverable: "Signed subject selection + balanced weekly study schedule",
        completed: true,
      },
      {
        id: "ms-a2",
        phase: "02. Core Digital Fluency",
        timeframe: "Months 2–4",
        title: "Learn Python Basics, HTML/CSS & GitHub",
        description:
          "Spend 45 minutes daily building small interactive scripts instead of only watching passive video playlists.",
        category: "Skills",
        deliverable: "3 mini exercises pushed to your GitHub profile",
        completed: false,
      },
      {
        id: "ms-a3",
        phase: "03. First Real Build",
        timeframe: "Months 4–6",
        title: "Ship Your First Student Utility Project",
        description:
          "Build a Class 11 Formula & Study Tracker web app with clean layout and clear documentation.",
        category: "Project",
        deliverable: "Live demo + README on GitHub",
        completed: false,
      },
      {
        id: "ms-a4",
        phase: "04. Community & Competition",
        timeframe: "Months 6–9",
        title: "Participate in Young Innovators Buildathon",
        description:
          "Team up with 1–2 classmates, submit a working prototype, and practice explaining your idea in 3 minutes.",
        category: "Opportunity",
        deliverable: "Buildathon submission & pitch deck",
        completed: false,
      },
      {
        id: "ms-a5",
        phase: "05. Long-Term Bridge",
        timeframe: "Class 12",
        title: "Prepare Portfolio + Entrance Tracks (JEE / UCEED / SAT)",
        description:
          "Pair academic exam preparation with 2 documented projects for early college fellowships and research programs.",
        category: "Career Readiness",
        deliverable: "Personal portfolio page + college shortlist",
        completed: false,
      },
    ],
    alternativePaths: [
      {
        title: "B.Des via UCEED + Front-End Minor",
        bridgeNote:
          "If you discover you prefer visual design 70% over pure math, keep Math in Class 12 and prepare for UCEED alongside a coding portfolio.",
      },
      {
        title: "Applied Economics & Data Analytics",
        bridgeNote:
          "Your math and logic foundation lets you pivot smoothly toward quantitative finance or product analytics after Class 12.",
      },
    ],
    skills: [
      {
        id: "sk-a1",
        name: "Problem Framing",
        category: "Thinking",
        priority: "Core",
        status: "Mastered",
        estimatedHours: 6,
        nextResource: "Break down 1 everyday student problem into inputs, rules, and outputs",
      },
      {
        id: "sk-a2",
        name: "HTML & CSS",
        category: "Web Foundations",
        priority: "Core",
        status: "Learning",
        estimatedHours: 16,
        nextResource: "Build a clean 2-column personal study page without templates",
      },
      {
        id: "sk-a3",
        name: "Python Basics",
        category: "Programming",
        priority: "Core",
        status: "Learning",
        estimatedHours: 20,
        nextResource: "Variables, loops, lists, and building a CLI quiz helper",
      },
      {
        id: "sk-a4",
        name: "Git & GitHub",
        category: "Workflow",
        priority: "Differentiator",
        status: "Gap",
        estimatedHours: 5,
        nextResource: "Create your first repository, commit daily notes, and write a README",
      },
      {
        id: "sk-a5",
        name: "UI Layout Fundamentals",
        category: "Design",
        priority: "Differentiator",
        status: "Gap",
        estimatedHours: 10,
        nextResource: "Practice typography hierarchy and spacing on 2 practice screens",
      },
    ],
    projects: [
      {
        id: "pr-a1",
        title: "Class 11 Study & Formula Companion",
        problemStatement:
          "Class 11 students lose track of physics/math formulas and weak chapters before monthly tests.",
        techStack: ["HTML", "CSS", "JavaScript"],
        status: "Building",
        githubUrl: "https://github.com/aarav-builds/study-companion",
        buildSteps: [
          "List 15 core Class 11 Math & Physics formulas in JSON",
          "Build a clean filterable card layout by subject",
          "Add a 'Needs Revision' toggle saved in localStorage",
          "Publish on GitHub Pages with screenshots in README",
        ],
        architectureSummary:
          "Single-page client app with subject filter bar, formula index, and local revision checklist.",
        readmePitch:
          "A distraction-free Class 11 revision notebook built to organize formulas and track weak topics before exams.",
        openSourceIdea: "Add NCERT chapter tags so classmates can contribute formula sheets via Pull Requests.",
      },
    ],
    opportunities: SEED_OPPORTUNITIES,
    weeklyPlan: {
      weeklyTheme: "Turn Curiosity into Your First Public Project",
      coachNote:
        "You do not need to figure out the next 10 years this week. Focus on building 1 small habit: 45 minutes of hands-on coding + locking your buildathon team.",
      tasks: [
        {
          id: "wt-1",
          dayLabel: "Mon · 45m",
          title: "Complete HTML/CSS layout block for Study Companion",
          pillar: "Learn",
          durationMinutes: 45,
          whyItMatters: "Builds muscle memory faster than watching another 2-hour video.",
        },
        {
          id: "wt-2",
          dayLabel: "Wed · 40m",
          title: "Set up GitHub repository & push first 2 commits",
          pillar: "Build",
          durationMinutes: 40,
          whyItMatters: "Starts your verifiable proof-of-work timeline early in Class 11.",
        },
        {
          id: "wt-3",
          dayLabel: "Fri · 30m",
          title: "Draft 1-paragraph problem pitch for Young Innovators Buildathon",
          pillar: "Opportunities",
          durationMinutes: 30,
          whyItMatters: "Deadline is Dec 22—drafting early removes last-minute rush.",
        },
        {
          id: "wt-4",
          dayLabel: "Sat · 45m",
          title: "Take the Python Basics skill check inside Pathline",
          pillar: "Learn",
          durationMinutes: 45,
          whyItMatters: "Identifies exact gaps in loops and lists before next week.",
        },
      ],
      proactiveAlerts: [
        {
          title: "Buildathon deadline in 18 days",
          detail:
            "Young Innovators National Buildathon closes Dec 22. Your Class 11 Study Companion fits the Education track well.",
          targetTab: "opportunities",
        },
        {
          title: "Skill gap blocking GitHub portfolio",
          detail:
            "Mastering Git & GitHub takes ~5 hours and unlocks showcasing your projects cleanly.",
          targetTab: "learn",
        },
      ],
      completedTaskIds: ["wt-1"],
    },
    agentMessages: [
      {
        id: "msg-a1",
        role: "assistant",
        content:
          "Welcome, Aarav. Finishing Class 10 and feeling unsure is completely normal—you are ahead simply because you are asking the right questions early. Based on your interest in math puzzles and visual design, MPC with Computer Science keeps engineering, AI product building, and design open. What feels most confusing right now: picking Class 11 subjects, choosing your first skill, or picking a beginner project?",
        timestamp: "Today · 09:15",
        suggestedActions: [
          {
            type: "add_skill",
            label: "Add 'Python Lists & Loops Practice' to Learn",
            payloadTitle: "Python Lists & Loops",
            payloadDetail: "Practice 10 small logic exercises in Python.",
          },
        ],
      },
    ],
  },
  {
    profile: {
      id: "diya-ug",
      name: "Diya Nair",
      avatar: "/src/assets/images/avatar_diya_student_1796378557957.jpg",
      stage: "Undergraduate",
      location: "Kochi, India",
      interests: ["Full-Stack Systems", "Applied AI", "Developer Tools", "Open Source"],
      targetCareer: "Full-Stack & AI Systems Intern",
      streamOrDegree: "B.Tech Computer Science · Semester 4",
      confusionNote:
        "I know basic React and Python from tutorials, but when I look at internship descriptions I feel underqualified. Which projects and hackathons actually make recruiters shortlist a 2nd-year student?",
      hoursPerWeek: 12,
      githubHandle: "diya-nair-dev",
    },
    discoverySummary:
      "You already have foundational syntax fluency. Your fastest leverage now is moving from tutorial clones to 2 end-to-end deployed applications with real APIs, clean data models, and one open-source PR.",
    recommendedStreamOrTrack:
      "Target Track: Full-Stack TypeScript + Applied AI Systems Engineering",
    discoveredPaths: [
      {
        id: "path-fullstack-ai",
        title: "Full-Stack AI Product Engineer",
        tagline: "Own backend APIs, clean React interfaces, and LLM workflows end to end",
        fitReason: "Directly leverages your React + Python foundation into high-demand internships.",
        streamAndDegree: "B.Tech CSE · Focus on Databases, Networks, and Distributed Systems",
        dayInLife: "Ship API endpoints, tune structured model outputs, and polish user workflows.",
        emergingOutlook: "Top internship category across SaaS and AI startups",
        starterSkills: ["TypeScript", "React", "REST APIs", "SQL / Data Modeling"],
        firstProjectIdea: "Campus Doubt-Solver with Citation Grounding",
        firstMilestone: "Ship a full-stack TypeScript app with persistent storage and deploy live",
      },
    ],
    milestones: [
      {
        id: "ms-d1",
        phase: "01. Stack Consolidation",
        timeframe: "Weeks 1–3",
        title: "Upgrade React Projects to Strict TypeScript",
        description: "Convert existing JS components to typed interfaces and clean API contracts.",
        category: "Skills",
        deliverable: "Zero-error TypeScript repo with clean types",
        completed: true,
      },
      {
        id: "ms-d2",
        phase: "02. Flagship Project",
        timeframe: "Weeks 4–7",
        title: "Build & Ship CivicPulse AI for Campus Hackathon",
        description: "Build an issue triage & citizen assistant with Express backend and Gemini structured outputs.",
        category: "Project",
        deliverable: "Deployed web app + 2-min walkthrough video",
        completed: false,
      },
      {
        id: "ms-d3",
        phase: "03. Internship Pipeline",
        timeframe: "Weeks 8–12",
        title: "Tailor Resume & Apply to 10 Targeted Summer Internships",
        description: "Focus on startups and mid-size engineering teams valuing shipped demos over GPA alone.",
        category: "Career Readiness",
        deliverable: "ATS resume + 10 tracked applications",
        completed: false,
      },
    ],
    alternativePaths: [
      {
        title: "Developer Relations & Open Source Maintainer",
        bridgeNote: "Combine your communication skills with documentation PRs and technical demos.",
      },
    ],
    skills: [
      {
        id: "sk-d1",
        name: "React",
        category: "Frontend",
        priority: "Core",
        status: "Mastered",
        estimatedHours: 24,
        nextResource: "Focus on state architecture and accessible keyboard navigation",
      },
      {
        id: "sk-d2",
        name: "TypeScript",
        category: "Language",
        priority: "Core",
        status: "Learning",
        estimatedHours: 14,
        nextResource: "Practice discriminated unions and typed Express API payloads",
      },
      {
        id: "sk-d3",
        name: "SQL / Data Modeling",
        category: "Backend",
        priority: "Core",
        status: "Gap",
        estimatedHours: 16,
        nextResource: "Design normalized 3-table schema for student projects & applications",
      },
      {
        id: "sk-d4",
        name: "Gemini API / LLMs",
        category: "AI Engineering",
        priority: "Differentiator",
        status: "Learning",
        estimatedHours: 10,
        nextResource: "Implement JSON schema validation and graceful server error handling",
      },
    ],
    projects: [
      {
        id: "pr-d1",
        title: "DocuLens — Syllabus Q&A Workspace",
        problemStatement: "College students spend hours hunting for exam dates and lab rubrics across PDFs.",
        techStack: ["React", "TypeScript", "Express", "Gemini API"],
        status: "Shipped",
        githubUrl: "https://github.com/diya-nair-dev/doculens",
        buildSteps: [
          "Create Express API endpoint for structured rubric extraction",
          "Build searchable table of assignments and deadlines",
          "Deploy and record a 90-second demo clip",
        ],
        architectureSummary: "React client talking to Express REST API with schema-validated Gemini extraction.",
        readmePitch: "Turns messy semester syllabus handouts into a clean, searchable deadline tracker.",
      },
      {
        id: "pr-d2",
        title: "CivicPulse — Ward Issue Triage",
        problemStatement: "Municipal complaints lack clear categorization and priority routing.",
        techStack: ["TypeScript", "Node.js", "Tailwind CSS"],
        status: "Building",
        githubUrl: "https://github.com/diya-nair-dev/civicpulse",
        buildSteps: [
          "Design complaint intake form with location & category",
          "Add Gemini classification endpoint for priority routing",
          "Build dispatcher queue table with filter tabs",
        ],
        architectureSummary: "Two-sided intake and triage console built for CivicPulse AI Campus Hackathon.",
        readmePitch: "Automated civic issue classifier and dispatcher built for 36-hour campus hackathon.",
      },
    ],
    opportunities: SEED_OPPORTUNITIES,
    weeklyPlan: {
      weeklyTheme: "Close SQL Gap & Prepare Hackathon Demo",
      coachNote:
        "You already shipped DocuLens—lead with it on your resume! This week, bridge your SQL data modeling gap before Kinetix internship applications open.",
      tasks: [
        {
          id: "wtd-1",
          dayLabel: "Tue · 60m",
          title: "Design database schema for CivicPulse triage queue",
          pillar: "Learn",
          durationMinutes: 60,
          whyItMatters: "Directly builds SQL / Data Modeling fluency while advancing your hackathon build.",
        },
        {
          id: "wtd-2",
          dayLabel: "Thu · 45m",
          title: "Run AI Mock Interview for Summer Engineering Intern",
          pillar: "Launchpad",
          durationMinutes: 45,
          whyItMatters: "Sharpens how you explain DocuLens architecture under 2 minutes.",
        },
      ],
      proactiveAlerts: [
        {
          title: "CivicPulse Hackathon closes Dec 19",
          detail: "Finish your API routing endpoint this week to leave time for demo polish.",
          targetTab: "projects",
        },
      ],
      completedTaskIds: [],
    },
    agentMessages: [
      {
        id: "msg-d1",
        role: "assistant",
        content:
          "Hi Diya. You have already moved past pure tutorials by shipping DocuLens. To land your first summer internship, focus on two levers: strengthening SQL/Data Modeling and turning CivicPulse into a crisp hackathon case study. Want me to review your resume bullets for Kinetix Cloud Systems?",
        timestamp: "Today · 10:05",
      },
    ],
  },
  {
    profile: {
      id: "rohan-grad",
      name: "Rohan Kulkarni",
      avatar: "/src/assets/images/avatar_rohan_grad_1796378558990.jpg",
      stage: "Final Year / Grad",
      location: "Pune, India",
      interests: ["Backend Architecture", "LLM Evaluation", "Cloud APIs", "Reliability"],
      targetCareer: "Applied AI & Backend Software Engineer",
      streamOrDegree: "B.E. Information Technology · Final Semester",
      confusionNote:
        "I have a couple of college projects and one internship interview coming up at VerveData Labs, but I keep freezing on system design and how to quantify my impact on my resume.",
      hoursPerWeek: 15,
      githubHandle: "rohan-k-systems",
    },
    discoverySummary:
      "You are in conversion mode: turning existing engineering skills into clear interview storytelling, quantified project impact, and reliable system design reasoning.",
    recommendedStreamOrTrack: "Target Track: Applied AI & Backend Engineering (New Grad)",
    discoveredPaths: [
      {
        id: "path-applied-ai",
        title: "Applied AI & Backend Engineer",
        tagline: "Build reliable APIs, evaluation harnesses, and production AI workflows",
        fitReason: "Aligns with your interest in backend reliability and VerveData Labs interview.",
        streamAndDegree: "B.E. IT -> Full-Time Backend / Applied AI Engineer",
        dayInLife: "Design API contracts, monitor latency and accuracy, and ship reliable product pipelines.",
        emergingOutlook: "High conversion rate for grads who demonstrate evaluation & system thinking",
        starterSkills: ["System Design", "LLM Evaluation", "TypeScript", "Python"],
        firstProjectIdea: "Prompt & Retrieval Regression Bench",
        firstMilestone: "Complete 3 mock system design + behavioral rounds for VerveData Labs",
      },
    ],
    milestones: [
      {
        id: "ms-r1",
        phase: "01. Resume Quantification",
        timeframe: "This Week",
        title: "Rewrite Project Bullets with Concrete Architecture & Outcomes",
        description: "Replace vague descriptions with latency, schema design, and reliability details.",
        category: "Career Readiness",
        deliverable: "1-page tailored resume for VerveData Labs",
        completed: true,
      },
      {
        id: "ms-r2",
        phase: "02. Interview Conversion",
        timeframe: "Weeks 1–2",
        title: "Master System Design & LLM Evaluation Case Studies",
        description: "Practice explaining rate limiting, retries, and structured output validation.",
        category: "Opportunity",
        deliverable: "3 mock interview rounds scored above 'Ready'",
        completed: false,
      },
    ],
    alternativePaths: [
      {
        title: "Platform & Cloud Infrastructure Engineer",
        bridgeNote: "Double down on API gateways, observability, and container deployment.",
      },
    ],
    skills: [
      {
        id: "sk-r1",
        name: "Python",
        category: "Backend",
        priority: "Core",
        status: "Mastered",
        estimatedHours: 30,
        nextResource: "Async FastAPI patterns and structured typing",
      },
      {
        id: "sk-r2",
        name: "LLM Evaluation",
        category: "AI Systems",
        priority: "Core",
        status: "Learning",
        estimatedHours: 12,
        nextResource: "Build a 25-case golden test suite for JSON extraction accuracy",
      },
      {
        id: "sk-r3",
        name: "System Design",
        category: "Architecture",
        priority: "Core",
        status: "Learning",
        estimatedHours: 18,
        nextResource: "Practice caching, queues, and idempotent API retries",
      },
    ],
    projects: [
      {
        id: "pr-r1",
        title: "EvalBench — Structured Output Verifier",
        problemStatement: "Teams ship prompt changes blindly without measuring schema regression.",
        techStack: ["Python", "TypeScript", "SQLite"],
        status: "Shipped",
        githubUrl: "https://github.com/rohan-k-systems/evalbench",
        buildSteps: [
          "Store golden test prompts & expected JSON schemas",
          "Run batch comparisons across prompt revisions",
          "Display pass/fail diff table cleanly",
        ],
        architectureSummary: "CLI runner + minimal dashboard tracking schema validity and latency.",
        readmePitch: "Lightweight regression harness for verifying structured LLM outputs before deploy.",
      },
    ],
    opportunities: SEED_OPPORTUNITIES,
    weeklyPlan: {
      weeklyTheme: "VerveData Labs Interview Readiness Sprint",
      coachNote:
        "Your EvalBench project is a major differentiator for VerveData Labs. Let's sharpen your system walkthrough and run two mock interview questions.",
      tasks: [
        {
          id: "wtr-1",
          dayLabel: "Mon · 45m",
          title: "Tailor resume summary & EvalBench bullets in Launchpad",
          pillar: "Launchpad",
          durationMinutes: 45,
          whyItMatters: "Aligns your profile directly with VerveData's Applied AI JD.",
        },
        {
          id: "wtr-2",
          dayLabel: "Wed · 45m",
          title: "Complete 2 AI Mock Interview questions on LLM Evaluation",
          pillar: "Launchpad",
          durationMinutes: 45,
          whyItMatters: "Builds calm precision before your live panel.",
        },
      ],
      proactiveAlerts: [
        {
          title: "Interview stage active: VerveData Labs",
          detail: "Focus your practice in Launchpad -> Mock Interview Coach this week.",
          targetTab: "launchpad",
        },
      ],
      completedTaskIds: [],
    },
    agentMessages: [
      {
        id: "msg-r1",
        role: "assistant",
        content:
          "Welcome back, Rohan. Your VerveData Labs track is in the Interviewing stage. Your strongest card is EvalBench—let's make sure you can walk an interviewer through how you evaluate structured outputs and handle API failures cleanly.",
        timestamp: "Today · 08:40",
      },
    ],
  },
];
