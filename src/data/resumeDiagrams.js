// Presentation-style diagrams for the 15 Mastering AI Resume modules, drawn by components/diagrams/SlideDiagram.jsx.
export const RESUME_DIAGRAMS = {
 "cv-mod-1": {
  "title": "Introduction to Modern Resumes & Hiring",
  "subtitle": "How modern hiring pipelines work, why a resume is a conversion document rather than a biography, and how automated screening has changed both sides of the table.",
  "slides": [
   {
    "type": "steps",
    "title": "Topics in this module",
    "steps": [
     {
      "title": "Why traditional resumes fail today",
      "text": ""
     },
     {
      "title": "The resume as a B2B conversion document",
      "text": ""
     },
     {
      "title": "The 4-stage hiring funnel (Submit to Offer)",
      "text": ""
     },
     {
      "title": "The 6-second recruiter scan vs deep technical review",
      "text": ""
     },
     {
      "title": "Common myths about AI resumes",
      "text": ""
     }
    ]
   },
   {
    "type": "table",
    "title": "Traditional Resume vs Modern AI-Ready Resume",
    "head": [
     "Dimension",
     "Traditional Resume",
     "Modern AI-Ready Resume"
    ],
    "rows": [
     [
      "Primary Goal",
      "Document entire work history",
      "Convert a specific target role into an interview"
     ],
     [
      "Bullet Style",
      "Job duties ('Responsible for...')",
      "Quantified outcomes (Google XYZ / CAR)"
     ],
     [
      "Formatting",
      "Decorative templates, sidebars, icons",
      "Clean single-column, ATS-parseable text"
     ],
     [
      "Customization",
      "One static PDF for every job",
      "Master Resume tailored per JD in 10 minutes"
     ],
     [
      "AI Usage",
      "None or raw copy-paste from ChatGPT",
      "AI-assisted editing grounded in real metrics"
     ]
    ]
   }
  ]
 },
 "cv-mod-2": {
  "title": "How ATS Parsers & AI Rankers Work",
  "subtitle": "Demystifying Applicant Tracking Systems (Greenhouse, Lever, Workday, Taleo), text extraction, Boolean search, and modern AI semantic matching.",
  "slides": [
   {
    "type": "steps",
    "title": "Topics in this module",
    "steps": [
     {
      "title": "What happens inside an ATS after you click Submit",
      "text": ""
     },
     {
      "title": "Rule-based parsing vs LLM/semantic ranking",
      "text": ""
     },
     {
      "title": "Knockout questions and automated disqualifiers",
      "text": ""
     },
     {
      "title": "How recruiters search ATS databases (Boolean queries)",
      "text": ""
     },
     {
      "title": "Common parsing failures and how to prevent them",
      "text": ""
     }
    ]
   },
   {
    "type": "table",
    "title": "Major ATS Platforms & Behavior",
    "head": [
     "ATS Platform",
     "Common Users",
     "Key Quirk to Know"
    ],
    "rows": [
     [
      "Greenhouse",
      "Tech startups, mid-size & public tech",
      "Shows your actual PDF to recruiters, but parses fields for search/filters"
     ],
     [
      "Lever",
      "Growth-stage tech companies",
      "Clean parsing; relies heavily on recruiter keyword search and tags"
     ],
     [
      "Workday",
      "Fortune 500, large enterprises",
      "Strict field parsing; auto-fills form from your resume—bad layouts break it"
     ],
     [
      "Taleo / iCIMS",
      "Legacy enterprises, banking, retail",
      "Older parsers; sensitive to columns, tables, and special characters"
     ]
    ]
   }
  ]
 },
 "cv-mod-3": {
  "title": "Resume Architecture, Layout & Formatting",
  "subtitle": "Designing a crisp, single-column hierarchy with optimal typography, margins, file formats, and career-stage section ordering.",
  "slides": [
   {
    "type": "steps",
    "title": "Topics in this module",
    "steps": [
     {
      "title": "Single-column vs two-column layouts",
      "text": ""
     },
     {
      "title": "PDF vs DOCX: choosing the right format",
      "text": ""
     },
     {
      "title": "Typography, font sizes, margins, and whitespace",
      "text": ""
     },
     {
      "title": "Optimal section ordering by career stage",
      "text": ""
     },
     {
      "title": "One page vs two pages: the real rules",
      "text": ""
     }
    ]
   },
   {
    "type": "table",
    "title": "Typography & Layout Specifications",
    "head": [
     "Setting",
     "Recommended Standard",
     "Why"
    ],
    "rows": [
     [
      "Layout",
      "Single-column top-to-bottom",
      "100% ATS parse accuracy + natural eye flow"
     ],
     [
      "Fonts",
      "Inter, Calibri, Arial, Roboto, Georgia, Helvetica",
      "Clean rendering on Windows, Mac, and web viewers"
     ],
     [
      "Name Size",
      "18pt to 22pt Bold",
      "Immediate identity anchor at top"
     ],
     [
      "Section Headings",
      "11pt to 12pt Bold + thin bottom rule",
      "Clear visual breaks between sections"
     ],
     [
      "Body Text",
      "10pt to 10.5pt Regular (line height 1.15–1.2)",
      "Readable without cramming"
     ],
     [
      "Margins",
      "0.5 to 0.75 inches all around",
      "Balanced whitespace; fits 450-650 words per page"
     ]
    ]
   }
  ]
 },
 "cv-mod-4": {
  "title": "Crafting the Top Third — Headline, Summary & Skills",
  "subtitle": "Winning the 6-second scan by engineering your header, target-role headline, 3-line impact summary, and scannable skills matrix.",
  "slides": [
   {
    "type": "steps",
    "title": "Topics in this module",
    "steps": [
     {
      "title": "Contact header & clickable proof links",
      "text": ""
     },
     {
      "title": "The Target-Role Headline",
      "text": ""
     },
     {
      "title": "Writing a 3-line Impact Summary (no fluff)",
      "text": ""
     },
     {
      "title": "Organizing Technical & Domain Skills",
      "text": ""
     }
    ]
   },
   {
    "type": "table",
    "title": "Summary Comparison: Objective Fluff vs Impact Summary",
    "head": [
     "Type",
     "Example",
     "Verdict"
    ],
    "rows": [
     [
      "Old Objective",
      "'Passionate graduate seeking a growth-oriented role in a dynamic organization to utilize my skills.'",
      "Zero proof, self-focused, ignored"
     ],
     [
      "Impact Summary",
      "'AI Engineer with 3+ years building production Python & LLM services. Deployed RAG pipelines serving 50K+ users, cutting inference latency by 38% and AWS costs by 25%.'",
      "Specific, metric-backed, role-aligned"
     ]
    ]
   }
  ]
 },
 "cv-mod-5": {
  "title": "Decoding Job Descriptions & Keyword Strategy",
  "subtitle": "How to dissect any Job Description (JD) in 5 minutes, extract high-priority keywords, and mirror employer terminology truthfully.",
  "slides": [
   {
    "type": "steps",
    "title": "Topics in this module",
    "steps": [
     {
      "title": "The 3 keyword buckets: Hard, Domain, and Outcome",
      "text": ""
     },
     {
      "title": "Separating Must-Haves from Nice-to-Haves",
      "text": ""
     },
     {
      "title": "Strategic keyword placement across sections",
      "text": ""
     },
     {
      "title": "Natural mirroring vs keyword stuffing",
      "text": ""
     }
    ]
   },
   {
    "type": "table",
    "title": "Where Keywords Carry the Most Weight",
    "head": [
     "Section",
     "Role of Keywords",
     "Best Practice"
    ],
    "rows": [
     [
      "Headline & Summary",
      "Signals immediate role fit",
      "Include target title + 3-4 core JD pillars"
     ],
     [
      "Skills Matrix",
      "Passes Boolean tool filters",
      "Use exact JD spelling (e.g., 'Next.js' not 'NextJS')"
     ],
     [
      "Experience / Projects",
      "Proves real-world application",
      "Embed tools inside quantified XYZ bullets"
     ]
    ]
   }
  ]
 },
 "cv-mod-6": {
  "title": "Writing High-Impact Bullet Points (XYZ, CAR & STAR)",
  "subtitle": "Transforming passive job descriptions into crisp, metric-driven achievement statements—while stripping out robotic AI buzzwords.",
  "slides": [
   {
    "type": "steps",
    "title": "Topics in this module",
    "steps": [
     {
      "title": "Duties vs Achievements",
      "text": ""
     },
     {
      "title": "Google's XYZ Formula & CAR Framework",
      "text": ""
     },
     {
      "title": "How to quantify work without revenue numbers",
      "text": ""
     },
     {
      "title": "Power verbs vs banned AI clichés",
      "text": ""
     }
    ]
   },
   {
    "type": "table",
    "title": "Ways to Quantify Any Bullet",
    "head": [
     "Category",
     "Questions to Ask",
     "Example Metric"
    ],
    "rows": [
     [
      "Speed / Latency",
      "How much faster did it run?",
      "Reduced API p95 latency from 900ms to 180ms"
     ],
     [
      "Time Saved",
      "How many manual hours disappeared?",
      "Saved 12 hours/week of manual QA via Playwright scripts"
     ],
     [
      "Scale / Volume",
      "How many users, rows, or requests?",
      "Processed 2M+ daily events across 14 microservices"
     ],
     [
      "Model / Quality",
      "Did accuracy, F1, or CSAT improve?",
      "Lifted RAG retrieval precision@5 from 0.68 to 0.89"
     ],
     [
      "Cost / Infra",
      "Did cloud or LLM token spend drop?",
      "Cut OpenAI API spend by 42% via prompt caching & routing"
     ]
    ]
   }
  ]
 },
 "cv-mod-7": {
  "title": "Prompt Engineering for Resume Writing & Tailoring",
  "subtitle": "Copy-paste prompt frameworks to turn LLMs into a precise, honest resume editor—without hallucinating skills or fake metrics.",
  "slides": [
   {
    "type": "steps",
    "title": "Topics in this module",
    "steps": [
     {
      "title": "The Golden Rule: Grounding & zero hallucination",
      "text": ""
     },
     {
      "title": "The 4-part structured resume prompt",
      "text": ""
     },
     {
      "title": "Prompts for JD gap analysis, XYZ bullets, and summaries",
      "text": ""
     },
     {
      "title": "Iterative critique and human fact-checking",
      "text": ""
     }
    ]
   }
  ]
 },
 "cv-mod-8": {
  "title": "Resumes for AI, ML, LLM & Data Roles",
  "subtitle": "What AI/ML and Data hiring managers actually look for: production deployment, evaluation benchmarks, latency/cost optimization, and clean data pipelines.",
  "slides": [
   {
    "type": "steps",
    "title": "Topics in this module",
    "steps": [
     {
      "title": "Moving beyond 'imported scikit-learn' tutorials",
      "text": ""
     },
     {
      "title": "LLM & GenAI signals: RAG, Evals, Latency, Cost",
      "text": ""
     },
     {
      "title": "Classic ML & MLOps signals",
      "text": ""
     },
     {
      "title": "Data Engineering & Analytics positioning",
      "text": ""
     }
    ]
   },
   {
    "type": "table",
    "title": "High-Signal vs Low-Signal AI/Data Bullets",
    "head": [
     "Role",
     "Low-Signal (Weak)",
     "High-Signal (Strong)"
    ],
    "rows": [
     [
      "GenAI / LLM",
      "'Built a RAG chatbot using LangChain and OpenAI.'",
      "'Built a hybrid-search RAG API (FAISS + BM25, FastAPI); boosted retrieval recall@5 to 89% on 200 eval queries.'"
     ],
     [
      "ML / MLOps",
      "'Trained a fraud detection model in Python.'",
      "'Trained XGBoost fraud classifier (0.94 AUC) and deployed via Docker/FastAPI, cutting false positives by 22%.'"
     ],
     [
      "Data Engineer",
      "'Used SQL and Airflow for data pipelines.'",
      "'Orchestrated 12 dbt/Airflow pipelines ingesting 5M rows/day into Snowflake with 99.9% SLA.'"
     ],
     [
      "Data Analyst",
      "'Created PowerBI dashboards for sales.'",
      "'Built executive cohort & churn dashboards in SQL/PowerBI, identifying $180K in annual retention opportunities.'"
     ]
    ]
   }
  ]
 },
 "cv-mod-9": {
  "title": "Resumes for Software Engineering, Product & Business Roles",
  "subtitle": "Positioning system architecture, reliability, product launches, and AI-driven workflow automation across engineering, product, and non-tech roles.",
  "slides": [
   {
    "type": "steps",
    "title": "Topics in this module",
    "steps": [
     {
      "title": "Software Engineering: scale, reliability & ownership",
      "text": ""
     },
     {
      "title": "Product Management: discovery, launches & KPIs",
      "text": ""
     },
     {
      "title": "Marketing, Ops & Finance: AI automation ROI",
      "text": ""
     },
     {
      "title": "Translating technical work for business readers",
      "text": ""
     }
    ]
   },
   {
    "type": "table",
    "title": "High-Impact Bullets Across Non-ML Roles",
    "head": [
     "Role",
     "Weak Bullet",
     "Strong Quantified Bullet"
    ],
    "rows": [
     [
      "Backend SWE",
      "'Built REST APIs in Node.js and Postgres.'",
      "'Architected Node.js/Postgres billing APIs handling 40K req/min at 99.98% uptime, cutting p95 latency 45%.'"
     ],
     [
      "Frontend SWE",
      "'Created React pages for the dashboard.'",
      "'Rebuilt analytics UI in React/TypeScript with code-splitting, improving LCP from 4.1s to 1.6s.'"
     ],
     [
      "Product Manager",
      "'Managed roadmap and worked with engineers.'",
      "'Launched AI-assisted onboarding flow across 3 squads, lifting Day-7 activation from 34% to 49%.'"
     ],
     [
      "Marketing / Ops",
      "'Used ChatGPT to write social posts and emails.'",
      "'Automated weekly campaign reporting and copy variants via GPT/Zapier, saving 10 hrs/week and lifting CTR 18%.'"
     ]
    ]
   }
  ]
 },
 "cv-mod-10": {
  "title": "Freshers, Students, Interns & Career Switchers",
  "subtitle": "How to compete without years of formal job titles: positioning projects as experience, highlighting internships, hackathons, and bridging career transitions.",
  "slides": [
   {
    "type": "steps",
    "title": "Topics in this module",
    "steps": [
     {
      "title": "Projects as Experience: the fresher advantage",
      "text": ""
     },
     {
      "title": "Internships, hackathons, and open-source contributions",
      "text": ""
     },
     {
      "title": "Career switchers: transferable skills + bridge projects",
      "text": ""
     },
     {
      "title": "Handling career gaps or non-linear backgrounds",
      "text": ""
     }
    ]
   },
   {
    "type": "table",
    "title": "Career Switcher Positioning Strategy",
    "head": [
     "Previous Background",
     "Target AI/Tech Role",
     "Winning Bridge Strategy"
    ],
    "rows": [
     [
      "Finance / Accounting",
      "Data Analyst / FinTech AI",
      "Build an automated invoice-extraction or fraud-scoring pipeline; highlight SQL + domain compliance"
     ],
     [
      "Mechanical / Ops",
      "Supply Chain Data / ML",
      "Build demand-forecasting or predictive-maintenance models; emphasize process optimization"
     ],
     [
      "Customer Support / Sales",
      "Product / AI Ops / Solutions",
      "Build a CRM ticket-triage bot; highlight customer empathy + automation ROI"
     ]
    ]
   }
  ]
 },
 "cv-mod-11": {
  "title": "Senior, Staff, Manager & Executive Resumes",
  "subtitle": "Scaling to a crisp 2-page format focused on org-wide scope, architectural leadership, P&L;/budget ownership, and talent multiplication.",
  "slides": [
   {
    "type": "steps",
    "title": "Topics in this module",
    "steps": [
     {
      "title": "Moving from 'I built X' to 'I drove org-level Y'",
      "text": ""
     },
     {
      "title": "2-page architecture without fluff",
      "text": ""
     },
     {
      "title": "Engineering Manager vs Staff/Principal IC framing",
      "text": ""
     },
     {
      "title": "Compressing early-career roles (10+ years ago)",
      "text": ""
     }
    ]
   },
   {
    "type": "table",
    "title": "Staff/Principal IC vs Engineering Manager Signals",
    "head": [
     "Dimension",
     "Staff / Principal IC",
     "Engineering Manager / Director"
    ],
    "rows": [
     [
      "Primary Leverage",
      "Cross-team architecture, technical strategy, RFCs, platform reliability",
      "Hiring, coaching, delivery predictability, org design, P&L;"
     ],
     [
      "Key Metrics",
      "Latency/cost at scale, developer velocity, adoption across squads",
      "Retention, promotion rate, roadmap delivery, ARR/budget efficiency"
     ],
     [
      "Sample Verb",
      "Architected, Standardized, Unblocked, Mentored",
      "Scaled, Built (team), Aligned, Delivered, Retained"
     ]
    ]
   }
  ]
 },
 "cv-mod-12": {
  "title": "Portfolio, GitHub, Hugging Face & Proof of Work",
  "subtitle": "Turning your GitHub, Hugging Face Spaces, Kaggle, and live demos into irresistible proof that validates every claim on your resume.",
  "slides": [
   {
    "type": "steps",
    "title": "Topics in this module",
    "steps": [
     {
      "title": "Why links on a resume must lead to polished proof",
      "text": ""
     },
     {
      "title": "The 5-minute GitHub & Hugging Face profile makeover",
      "text": ""
     },
     {
      "title": "Writing a recruiter-ready Project README",
      "text": ""
     },
     {
      "title": "Live demos, Loom walkthroughs & architecture diagrams",
      "text": ""
     }
    ]
   },
   {
    "type": "table",
    "title": "Anatomy of a High-Converting Project README",
    "head": [
     "Section",
     "What to Include",
     "Why It Matters"
    ],
    "rows": [
     [
      "1. Title + Live Link + GIF",
      "1-sentence pitch + hosted Space/Vercel URL + 10s demo GIF",
      "Instant visual proof without cloning code"
     ],
     [
      "2. Architecture Diagram",
      "Simple Mermaid or Excalidraw flow (Input → Pipeline → Output)",
      "Shows systems thinking"
     ],
     [
      "3. Benchmarks / Evals",
      "Table of accuracy, latency, or cost before/after your optimizations",
      "Validates engineering rigor"
     ],
     [
      "4. Tech Stack & Quickstart",
      "Clean requirements, .env.example, and docker-compose / run steps",
      "Proves reproducibility"
     ]
    ]
   }
  ]
 },
 "cv-mod-13": {
  "title": "Reviewing, Auditing & Testing Your Resume",
  "subtitle": "A repeatable pre-submission QA system: plain-text ATS parsing checks, AI Red-Team critique prompts, and why you shouldn't obsess over arbitrary ATS score websites.",
  "slides": [
   {
    "type": "steps",
    "title": "Topics in this module",
    "steps": [
     {
      "title": "The 3-layer QA check (Machine, AI Critic, Human)",
      "text": ""
     },
     {
      "title": "AI Red-Team Audit prompts",
      "text": ""
     },
     {
      "title": "The truth about third-party 'ATS Score %' websites",
      "text": ""
     },
     {
      "title": "Final proofreading: tense, links, dates, alignment",
      "text": ""
     }
    ]
   },
   {
    "type": "table",
    "title": "Pre-Submission QA Checklist",
    "head": [
     "Layer",
     "Check",
     "Pass Criteria"
    ],
    "rows": [
     [
      "Machine",
      "Ctrl+A → Notepad paste",
      "Clean top-to-bottom text, no garbled columns"
     ],
     [
      "Links",
      "Click every URL in incognito",
      "Email, LinkedIn, GitHub, Demos all load (no 404s)"
     ],
     [
      "Grammar & Tense",
      "Verb tense & spelling",
      "Present tense for current role; past tense for past roles; 0 typos"
     ],
     [
      "Formatting",
      "100% zoom visual scan",
      "Consistent margins, aligned dates, no orphan Page 2 lines"
     ],
     [
      "Impact",
      "Metric audit",
      "60%+ of bullets include concrete numbers, scale, or outcomes"
     ]
    ]
   }
  ]
 },
 "cv-mod-14": {
  "title": "LinkedIn, Cover Letters & AI Cold Outreach",
  "subtitle": "Synchronizing your LinkedIn profile for recruiter SEO, writing crisp 150-word cover notes, and crafting value-first cold outreach to hiring managers.",
  "slides": [
   {
    "type": "steps",
    "title": "Topics in this module",
    "steps": [
     {
      "title": "LinkedIn SEO: Headline, About, and Experience sync",
      "text": ""
     },
     {
      "title": "Why 500-word AI cover letters get ignored",
      "text": ""
     },
     {
      "title": "The 150-word Cover Note formula",
      "text": ""
     },
     {
      "title": "Cold DMs, emails, and referral requests that get replies",
      "text": ""
     }
    ]
   },
   {
    "type": "table",
    "title": "Resume vs LinkedIn Alignment Matrix",
    "head": [
     "Section",
     "Resume",
     "LinkedIn"
    ],
    "rows": [
     [
      "Headline",
      "Tailored to specific JD",
      "Target Role | Core Stack | Key Domain (searchable)"
     ],
     [
      "About / Summary",
      "3-line impact pitch",
      "Short 1st-person narrative + top 3 metrics + contact"
     ],
     [
      "Dates & Titles",
      "Exact employment history",
      "Must match resume 100% (background check safety)"
     ],
     [
      "Featured",
      "Hyperlinks on projects",
      "Pinned live demos, GitHub repos, articles"
     ]
    ]
   }
  ]
 },
 "cv-mod-15": {
  "title": "End-to-End Job Search System & Capstone Blueprint",
  "subtitle": "Putting everything together: tracking applications, A/B testing resume variants, running a 30-day job-search sprint, and the 100-point Capstone Scorecard.",
  "slides": [
   {
    "type": "steps",
    "title": "Topics in this module",
    "steps": [
     {
      "title": "Building a lightweight Application & Resume Tracker",
      "text": ""
     },
     {
      "title": "A/B testing resume headlines and summaries",
      "text": ""
     },
     {
      "title": "The 30-Day AI Resume & Outreach Sprint",
      "text": ""
     },
     {
      "title": "Final 100-Point Capstone Scorecard",
      "text": ""
     }
    ]
   },
   {
    "type": "table",
    "title": "100-Point Capstone Self-Review Scorecard",
    "head": [
     "Area",
     "Weight",
     "What 'Ready to Launch' Looks Like"
    ],
    "rows": [
     [
      "ATS & Formatting",
      "20%",
      "Single-column text PDF, clean Ctrl+A parse, 10-10.5pt font, 0 orphan lines"
     ],
     [
      "Top Third & Keywords",
      "20%",
      "Target headline, 3-line impact summary, categorized skills, natural JD mirroring"
     ],
     [
      "Quantified Bullets",
      "25%",
      "60%+ bullets in XYZ/CAR format with real metrics, 0 AI clichés, 1-2 lines max"
     ],
     [
      "Proof & Projects",
      "20%",
      "Clickable GitHub/live demos, evaluation/scale metrics, 0 broken 404 links"
     ],
     [
      "LinkedIn & Outreach",
      "15%",
      "100% title/date sync, SEO headline, 150-word cold outreach template ready"
     ]
    ]
   }
  ]
 }
};
