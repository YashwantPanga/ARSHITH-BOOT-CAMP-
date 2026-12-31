// Lesson content of the Mastering AI Resume course, one entry per module, taken from the CodeLekho study
// notes PDF. build.js turns it into the course; section blocks are drawn by src/components/LessonBlocks.jsx.
export const NOTES = [
 {
  "n": 1,
  "title": "Introduction to Modern Resumes & Hiring",
  "description": "How modern hiring pipelines work, why a resume is a conversion document rather than a biography, and how automated screening has changed both sides of the table.",
  "topics": [
   "Why traditional resumes fail today",
   "The resume as a B2B conversion document",
   "The 4-stage hiring funnel (Submit to Offer)",
   "The 6-second recruiter scan vs deep technical review",
   "Common myths about AI resumes"
  ],
  "overview": "Hiring has changed more in the last three years than in the previous twenty. Companies receive hundreds or thousands of applications per opening—many generated or assisted by AI. As a result, employers rely on Applicant Tracking Systems (ATS), AI-powered relevance rankers, and fast human skimming to filter candidates. Treating your resume like a chronological autobiography guarantees invisibility. Instead, a modern resume must function as a targeted conversion document: structured for machines to parse accurately and designed for humans to grasp your value in six seconds.",
  "objectives": [
   "Shift from a 'list of job duties' mindset to an 'evidence of impact' mindset",
   "Map the 4 stages an application passes through before an interview invite",
   "Understand what recruiters look at during a 6-second initial skim",
   "Avoid the common trap of submitting unedited, generic AI-generated resumes",
   "Measure resume effectiveness using application-to-interview conversion rate"
  ],
  "terms": [
   [
    "Conversion Rate (Resume)",
    "Percentage of applications that result in a recruiter screen or interview.",
    "A 10-15% callback rate means your resume works; under 2% signals a targeting or formatting problem."
   ],
   [
    "6-Second Scan",
    "The average initial time a recruiter spends skimming a resume before deciding Yes, No, or Maybe.",
    "Your target title, top skills, and strongest metrics must sit in the top third."
   ],
   [
    "Biography vs Pitch",
    "Listing every task you ever did vs curating only relevant proof for the target role.",
    "Irrelevant details dilute your strongest qualifications."
   ],
   [
    "Signal-to-Noise Ratio",
    "How much high-value, role-relevant evidence appears per line of text.",
    "Dense filler paragraphs hide your actual achievements."
   ],
   [
    "AI Slop",
    "Generic, buzzword-heavy resume text produced by unguided LLM prompts.",
    "Recruiters spot and reject robotic phrases like 'spearheaded synergistic paradigms' immediately."
   ]
  ],
  "sections": [
   {
    "t": "Traditional Resume vs Modern AI-Ready Resume",
    "b": [
     [
      "table",
      [
       "Dimension",
       "Traditional Resume",
       "Modern AI-Ready Resume"
      ],
      [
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
     ]
    ]
   },
   {
    "t": "The 4-Stage Hiring Funnel",
    "b": [
     [
      "table",
      [
       "Stage",
       "Gatekeeper",
       "What They Check",
       "How You Win"
      ],
      [
       [
        "1. Application & Parse",
        "ATS + Knockout Rules",
        "Work auth, location, clean text fields",
        "Single-column PDF + accurate form answers"
       ],
       [
        "2. Search & Rank",
        "Recruiter Boolean + AI Ranker",
        "Exact tools, job titles, domain context",
        "Natural JD keyword mirroring"
       ],
       [
        "3. 6-Second Skim",
        "Recruiter / Talent Partner",
        "Recent title, company, scannable metrics",
        "Strong top third + bold numbers"
       ],
       [
        "4. Technical / HM Review",
        "Hiring Manager",
        "Architecture depth, ownership, problem fit",
        "Specific stack + production/eval metrics"
       ]
      ]
     ]
    ]
   },
   {
    "t": "The Resume Conversion Loop",
    "b": [
     [
      "steps",
      [
       [
        "Define Target Role:",
        "Pick 1-2 specific roles (e.g., AI Engineer, Data Analyst) rather than applying to everything."
       ],
       [
        "Build Master Resume:",
        "Capture every project, metric, and achievement in one private master document."
       ],
       [
        "Tailor to JD:",
        "Extract top JD keywords and select the most relevant bullets for a 1-2 page version."
       ],
       [
        "Audit & Submit:",
        "Run plain-text parse checks and track callback rates across batches of 15-20 applications."
       ]
      ]
     ],
     [
      "note",
      "Practical tip",
      "If you send 40 applications and get zero interviews, stop applying and fix the resume. Sending 200 more copies of a broken resume only burns through your best target companies."
     ]
    ]
   },
   {
    "t": "Practical Exercise: Baseline Audit of Your Current Resume",
    "b": [
     [
      "steps",
      [
       [
        "Open your current resume",
        "and set a 6-second timer."
       ],
       [
        "Glance only at the top third:",
        "Can a stranger immediately tell your target role, years of experience, and top 3 strengths?"
       ],
       [
        "Count your numbers:",
        "Highlight every percentage, dollar/rupee figure, latency, or user count. If fewer than half your bullets have numbers, mark them for rewriting."
       ],
       [
        "Check your callback rate:",
        "Calculate (Interviews / Applications) x 100 over the last 30 days."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Worked Example",
    "b": [
     [
      "h",
      "Turning a 2% Callback Rate into 16%"
     ],
     [
      "facts",
      [
       [
        "Situation",
        "A mid-level backend developer applied to 50 AI/Python roles with a generic 'Software Engineer' resume."
       ],
       [
        "Problem",
        "Resume led with old Java coursework, lacked LLM/RAG keywords, and listed duties without metrics."
       ],
       [
        "Fix Applied",
        "Rebuilt top third for 'Python & AI Backend Engineer', moved 2 deployed LLM projects up, added latency/cost metrics."
       ],
       [
        "Result",
        "Next 25 applications yielded 4 recruiter screens (16% callback rate) and 2 final-round offers."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Good Habits & Common Mistakes",
    "b": [
     [
      "h",
      "Good habits to follow"
     ],
     [
      "ul",
      [
       "Track every application in a simple sheet (Company, Role, Resume Version, Outcome).",
       "Treat your resume as a living product—iterate based on real callback data.",
       "Put your strongest, most relevant proof in the top 40% of Page 1.",
       "Use AI as an editor and critic, never as a ghostwriter inventing facts."
      ]
     ],
     [
      "h",
      "Common mistakes to watch out for"
     ],
     [
      "ul",
      [
       "Applying to 100+ jobs with 'Easy Apply' and an untailored resume.",
       "Writing a 5-line objective statement focused on what you want instead of what you deliver.",
       "Using decorative templates that look pretty to humans but scramble in ATS.",
       "Leaving unedited ChatGPT buzzwords ('delve', 'tapestry', 'synergistic') in your bullets."
      ]
     ]
    ]
   }
  ],
  "summary": [
   "Your resume is a conversion tool designed to win interviews, not a complete life biography.",
   "Every application passes through ATS parsing, search/AI ranking, a 6-second skim, and hiring manager review.",
   "Track your callback rate; under 5% means your targeting, keywords, or impact bullets need work.",
   "Combine clean machine-readable structure with human-readable quantified outcomes."
  ],
  "quiz": [
   [
    "What is the primary purpose of a modern job resume?",
    [
     "To list every task you ever performed since college",
     "To convert a targeted job application into an interview",
     "To showcase graphic design skills",
     "To replace your LinkedIn profile"
    ],
    1,
    "A resume is a targeted conversion document designed to prove fit for a specific role."
   ],
   [
    "How long does a recruiter typically spend on an initial resume skim?",
    [
     "5 minutes",
     "6 to 10 seconds",
     "15 minutes",
     "1 hour"
    ],
    1,
    "Recruiters scan the top third, recent titles, and bold metrics in ~6 seconds."
   ],
   [
    "If you get 0 interviews from 40 applications, what should you do first?",
    [
     "Apply to 400 more jobs immediately",
     "Pause and audit your resume's targeting, formatting, and metrics",
     "Delete your LinkedIn",
     "Switch to an image-based PDF"
    ],
    1,
    "Zero callbacks indicate a mismatch in parsing, keywords, or impact framing."
   ],
   [
    "What is 'AI slop' in resume writing?",
    [
     "Using Python in your projects",
     "Generic, buzzword-filled LLM text with no real specifics",
     "Exporting to PDF",
     "Listing GitHub links"
    ],
    1,
    "Overused AI phrases without concrete numbers signal low effort."
   ],
   [
    "Which metric best measures whether your resume is working?",
    [
     "Page count",
     "Application-to-interview callback rate",
     "Number of fonts used",
     "Word count"
    ],
    1,
    "Callback rate directly measures how effectively your resume converts applications into screens."
   ]
  ]
 },
 {
  "n": 2,
  "title": "How ATS Parsers & AI Rankers Work",
  "description": "Demystifying Applicant Tracking Systems (Greenhouse, Lever, Workday, Taleo), text extraction, Boolean search, and modern AI semantic matching.",
  "topics": [
   "What happens inside an ATS after you click Submit",
   "Rule-based parsing vs LLM/semantic ranking",
   "Knockout questions and automated disqualifiers",
   "How recruiters search ATS databases (Boolean queries)",
   "Common parsing failures and how to prevent them"
  ],
  "overview": "Many job seekers believe an 'evil ATS robot' automatically deletes resumes if they miss a single keyword. The reality is more nuanced—and more actionable. Most ATS platforms parse your document into a structured candidate profile and store it in a searchable database. Recruiters then filter by knockout questions, run Boolean keyword searches, or sort by an AI match score. If your layout breaks the parser, your skills vanish from search results.",
  "objectives": [
   "Explain how ATS software extracts Contact Info, Experience, Dates, and Skills",
   "Distinguish deterministic knockout filters from probabilistic AI ranking",
   "Understand how recruiters write Boolean search strings to find candidates",
   "Prevent parsing errors caused by tables, columns, headers, and non-standard fonts"
  ],
  "terms": [
   [
    "ATS Parser",
    "The software engine that reads your PDF/DOCX and maps text into database fields.",
    "Bad parsing drops your job titles, dates, or skills completely."
   ],
   [
    "Boolean Search",
    "Recruiter queries using AND, OR, NOT, and quotes (e.g., 'Python AND (PyTorch OR TensorFlow) AND RAG').",
    "Exact tool names must appear in plain text to match queries."
   ],
   [
    "Semantic Embedding",
    "Vector representation of your resume's meaning compared against the JD vector.",
    "Modern AI screeners reward contextual relevance, not just isolated nouns."
   ],
   [
    "Knockout Question",
    "Application form questions (e.g., 'Do you have 3+ years of SQL?').",
    "A 'No' on a mandatory rule filters you out before anyone opens your PDF."
   ],
   [
    "Text Layer",
    "Selectable character data inside a PDF.",
    "Image-only or flattened Canva PDFs have no usable text layer."
   ]
  ],
  "sections": [
   {
    "t": "Major ATS Platforms & Behavior",
    "b": [
     [
      "table",
      [
       "ATS Platform",
       "Common Users",
       "Key Quirk to Know"
      ],
      [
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
     ]
    ]
   },
   {
    "t": "How to Verify Your Resume Passes Any ATS Parser",
    "b": [
     [
      "steps",
      [
       [
        "Export as standard text PDF",
        "(from Google Docs, Word, or LaTeX—not image/print-to-image)."
       ],
       [
        "Run the Ctrl+A / Notepad Test:",
        "Copy all text from the PDF and paste into plain Notepad."
       ],
       [
        "Check reading order:",
        "Confirm your Name, Summary, Experience, and Skills appear top-to-bottom without scrambled columns."
       ],
       [
        "Test a Workday-style auto-fill:",
        "Upload your resume to a sample portal and verify dates and titles populate cleanly."
       ]
      ]
     ],
     [
      "note",
      "Practical tip",
      "Never put your email, phone, or LinkedIn exclusively inside the Word/Docs 'Header' or 'Footer' region—some legacy ATS parsers ignore header/footer blocks completely."
     ]
    ]
   },
   {
    "t": "Practical Exercise: Running the Plain-Text Parse Check",
    "b": [
     [
      "steps",
      [
       [
        "Open your current PDF",
        "in Chrome or Adobe Reader."
       ],
       [
        "Press Ctrl+A then Ctrl+C",
        ", open Notepad, and press Ctrl+V."
       ],
       [
        "Inspect the output:",
        "Look for missing letters, merged words ('PythonSQL'), or scrambled right-column text."
       ],
       [
        "Fix any layout elements",
        "(text boxes, multi-column tables, skill icons) that caused garbled text."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Worked Example",
    "b": [
     [
      "h",
      "Fixing a Workday Auto-Fill Failure"
     ],
     [
      "facts",
      [
       [
        "Issue",
        "A candidate used a 2-column LaTeX template; Workday merged 'Skills' into '2022–2024 Company Name'."
       ],
       [
        "Root Cause",
        "Two-column minipage blocks read left-to-right across column boundaries in older parsers."
       ],
       [
        "Fix",
        "Switched to a clean single-column layout with standard bold headings and hyphenated bullets."
       ],
       [
        "Outcome",
        "Workday auto-filled 100% of roles, dates, and degrees accurately on the first upload."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Good Habits & Common Mistakes",
    "b": [
     [
      "h",
      "Good habits to follow"
     ],
     [
      "ul",
      [
       "Use standard ASCII bullets (• or -) instead of custom wingding icons.",
       "Write dates in standard formats like 'Jan 2023 – Present' or '01/2023 – 08/2025'.",
       "Keep section titles predictable: Summary, Skills, Experience, Projects, Education."
      ]
     ],
     [
      "h",
      "Common mistakes to watch out for"
     ],
     [
      "ul",
      [
       "Using 'Skill Bars' (e.g., 4/5 stars) which parse as blank or random symbols.",
       "Saving a Photoshop/Canva design as a flattened PDF.",
       "Using creative headings like 'My Journey' instead of 'Work Experience'."
      ]
     ]
    ]
   }
  ],
  "summary": [
   "ATS software parses your resume into searchable fields; broken layouts hide your qualifications.",
   "Modern hiring combines Boolean keyword search, knockout rules, and AI semantic ranking.",
   "Always run the Ctrl+A plain-text test before using a resume template."
  ],
  "quiz": [
   [
    "Which ATS is notorious for auto-filling application forms from your uploaded resume?",
    [
     "Notepad",
     "Workday",
     "GitHub",
     "Figma"
    ],
    1,
    "Workday parses your resume to pre-fill form fields; messy layouts break auto-fill."
   ],
   [
    "Why should you avoid putting contact info inside a Word document Header?",
    [
     "It turns the text red",
     "Some ATS parsers skip header/footer regions",
     "It increases file size by 50MB",
     "Recruiters cannot click headers"
    ],
    1,
    "Keeping contact info in the main document body ensures every parser reads it."
   ],
   [
    "What does a Boolean search like 'Python AND (RAG OR LangChain)' require?",
    [
     "A 5-page resume",
     "Those exact terms present in selectable text",
     "A photo on the resume",
     "A .png file"
    ],
    1,
    "Boolean search matches exact indexed text terms."
   ],
   [
    "What happens if you upload a scanned image PDF to an ATS?",
    [
     "It ranks #1 automatically",
     "The parser extracts little or no searchable text",
     "It converts to DOCX",
     "It bypasses knockout questions"
    ],
    1,
    "Without a text layer, parsers cannot read your skills or experience."
   ],
   [
    "Which section heading is safest for ATS parsing?",
    [
     "Where I've Been",
     "Work Experience",
     "My Superpowers",
     "Career Story"
    ],
    1,
    "Standard headings like 'Work Experience' map cleanly to ATS database fields."
   ]
  ]
 },
 {
  "n": 3,
  "title": "Resume Architecture, Layout & Formatting",
  "description": "Designing a crisp, single-column hierarchy with optimal typography, margins, file formats, and career-stage section ordering.",
  "topics": [
   "Single-column vs two-column layouts",
   "PDF vs DOCX: choosing the right format",
   "Typography, font sizes, margins, and whitespace",
   "Optimal section ordering by career stage",
   "One page vs two pages: the real rules"
  ],
  "overview": "Good formatting is invisible—it guides the reader's eye effortlessly from your target title to your strongest metrics. Cluttered layouts, tiny 8pt fonts, or cramped margins make recruiters work too hard. This module gives you exact, battle-tested specifications for layout, typography, file naming, and section ordering.",
  "objectives": [
   "Set exact font sizes, line spacing, and margins for maximum scannability",
   "Decide when to submit PDF vs DOCX",
   "Order resume sections for students, experienced professionals, and career switchers",
   "Maintain a Master Resume alongside clean 1-2 page tailored versions"
  ],
  "terms": [
   [
    "Master Resume",
    "Your private, unlimited-length archive of every role, project, and metric.",
    "Lets you tailor a 1-page resume in minutes without forgetting past wins."
   ],
   [
    "Reverse-Chronological",
    "Ordering roles from most recent to oldest.",
    "The universal standard expected by recruiters and ATS timelines."
   ],
   [
    "Visual Hierarchy",
    "Using size, bolding, and spacing so titles, companies, and bullets stand apart instantly.",
    "Makes a 6-second skim effortless."
   ],
   [
    "Whitespace",
    "Intentional margins and padding around sections.",
    "Prevents 'wall of text' fatigue."
   ]
  ],
  "sections": [
   {
    "t": "Typography & Layout Specifications",
    "b": [
     [
      "table",
      [
       "Setting",
       "Recommended Standard",
       "Why"
      ],
      [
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
     ]
    ]
   },
   {
    "t": "Section Order by Career Stage",
    "b": [
     [
      "table",
      [
       "Profile",
       "Recommended Order"
      ],
      [
       [
        "Student / Fresher",
        "Header → Summary → Education → Projects → Internships → Skills"
       ],
       [
        "Mid-Career (2-8 yrs)",
        "Header → Summary → Core Skills → Work Experience → Projects/Certs → Education"
       ],
       [
        "Senior / Staff (8+ yrs)",
        "Header → Executive Summary → Core Competencies → Work Experience → Education/Patents"
       ],
       [
        "Career Switcher",
        "Header → Target Summary → Relevant Skills & Projects → Transferable Experience → Education"
       ]
      ]
     ]
    ]
   },
   {
    "t": "Building Your Clean Template in 5 Steps",
    "b": [
     [
      "steps",
      [
       [
        "Start in Google Docs, Word, or clean LaTeX",
        "(single-column template)."
       ],
       [
        "Set 0.55–0.65 inch margins",
        "and choose one clean sans-serif font (e.g., Inter or Calibri)."
       ],
       [
        "Build the Header:",
        "Name, City/Country, Phone, Email, LinkedIn, GitHub/Portfolio."
       ],
       [
        "Add thin horizontal dividers",
        "under each major section heading."
       ],
       [
        "Export as PDF",
        "named Firstname_Lastname_Role_Resume.pdf."
       ]
      ]
     ],
     [
      "note",
      "Practical tip",
      "If a job portal explicitly asks for '.docx', upload a clean Word file. Otherwise, always upload a text-based PDF so your formatting never shifts across different OS/Word versions."
     ]
    ]
   },
   {
    "t": "Practical Exercise: Clean-Up & Page-Length Calibration",
    "b": [
     [
      "steps",
      [
       [
        "Check your page count:",
        "Under 5 years of experience? Trim to 1 full page. Over 5–7 years? Up to 2 full pages (never 1.15 pages with 3 orphan lines on Page 2)."
       ],
       [
        "Remove filler lines:",
        "Delete 'References available upon request', full street address, and high school."
       ],
       [
        "Standardize dates:",
        "Right-align all dates consistently (e.g., 'Mar 2023 – Present')."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Worked Example",
    "b": [
     [
      "h",
      "Eliminating 'Page 2 Overflow'"
     ],
     [
      "facts",
      [
       [
        "Before",
        "1.2 pages—only Education and 2 hobby lines spilled onto Page 2, making Page 2 look empty."
       ],
       [
        "Fix",
        "Tightened 3 wordy 4-line bullets down to crisp 2-line XYZ bullets and adjusted margins from 1.0\" to 0.6\"."
       ],
       [
        "Result",
        "Fit cleanly onto 1 balanced, spacious page with zero loss of real metrics."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Good Habits & Common Mistakes",
    "b": [
     [
      "h",
      "Good habits to follow"
     ],
     [
      "ul",
      [
       "Keep hyperlinked URLs clean (e.g., 'linkedin.com/in/yourname' rather than long tracking URLs).",
       "Use bolding selectively on job titles, company names, and key metrics.",
       "Maintain consistent punctuation (either all bullets end with periods or none do)."
      ]
     ],
     [
      "h",
      "Common mistakes to watch out for"
     ],
     [
      "ul",
      [
       "Including a profile photo (unless standard in your specific local non-US/non-tech market).",
       "Using 8pt font to force 10 years of history onto 1 page.",
       "Leaving 2–3 orphan lines on a second page."
      ]
     ]
    ]
   }
  ],
  "summary": [
   "Single-column layouts with 10–10.5pt body text and 0.5–0.75\" margins maximize both ATS parsing and human readability.",
   "Order sections to lead with your strongest relevant proof (Projects for freshers; Experience for pros).",
   "Use text-based PDF by default, or DOCX when explicitly requested."
  ],
  "quiz": [
   [
    "When is a 2-page resume appropriate?",
    [
     "For a college freshman with no internships",
     "For professionals with 5-10+ years of relevant experience",
     "Whenever you want to add hobbies",
     "Never"
    ],
    1,
    "Early-career candidates should stay at 1 page; experienced pros can use 2 full pages."
   ],
   [
    "What should you do if only 3 lines spill onto Page 2?",
    [
     "Leave it as 1.1 pages",
     "Tighten wordy bullets or adjust margins slightly to fit 1 clean page",
     "Add a large photo to fill Page 2",
     "Use 6pt font"
    ],
    1,
    "A nearly empty Page 2 looks unpolished; tighten copy to 1 full page."
   ],
   [
    "Which file naming convention is most professional?",
    [
     "Resume_final_v3_NEW.pdf",
     "Priya_Sharma_AI_Engineer_Resume.pdf",
     "doc1.pdf",
     "my_cv_2026_updated.pdf"
    ],
    1,
    "Include your full name and target role so recruiters find it easily."
   ],
   [
    "Which font size is best for resume body text?",
    [
     "7pt",
     "10pt to 10.5pt",
     "15pt",
     "20pt"
    ],
    1,
    "10–10.5pt balances readability and information density."
   ],
   [
    "What is a Master Resume?",
    [
     "A 1-page summary",
     "A private complete archive of all roles and metrics used to build tailored versions",
     "A cover letter",
     "An ATS tool"
    ],
    1,
    "Keeping a Master Resume makes role-specific tailoring fast and accurate."
   ]
  ]
 },
 {
  "n": 4,
  "title": "Crafting the Top Third — Headline, Summary & Skills",
  "description": "Winning the 6-second scan by engineering your header, target-role headline, 3-line impact summary, and scannable skills matrix.",
  "topics": [
   "Contact header & clickable proof links",
   "The Target-Role Headline",
   "Writing a 3-line Impact Summary (no fluff)",
   "Organizing Technical & Domain Skills"
  ],
  "overview": "The top third of Page 1—roughly the first 3 to 4 inches—decides whether a recruiter reads the rest of your resume. If the top third is filled with vague adjectives ('Hardworking, passionate team player seeking a challenging role'), you lose attention immediately. Instead, use this prime real estate to state who you are, what you build, and your best proof.",
  "objectives": [
   "Format a clean, clickable contact header without wasted vertical space",
   "Write a target-role headline that aligns with the job title",
   "Replace generic objectives with a crisp 3-line impact summary",
   "Group skills logically so recruiters scan your stack in 2 seconds"
  ],
  "terms": [
   [
    "Target-Role Headline",
    "A 1-line title directly below your name matching the role you want (e.g., 'Senior Machine Learning Engineer | NLP & RAG Systems').",
    "Anchors the recruiter's mental model instantly."
   ],
   [
    "Impact Summary",
    "A 2-3 sentence pitch combining years of experience, core stack, and 1-2 headline metrics.",
    "Summarizes your value proposition above the fold."
   ],
   [
    "Categorized Skills",
    "Grouping skills into buckets (Languages, AI/ML, Cloud/DevOps) instead of one long comma soup.",
    "Makes technical scanning effortless."
   ]
  ],
  "sections": [
   {
    "t": "Summary Comparison: Objective Fluff vs Impact Summary",
    "b": [
     [
      "table",
      [
       "Type",
       "Example",
       "Verdict"
      ],
      [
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
     ]
    ]
   },
   {
    "t": "The 3-Line Impact Summary Formula",
    "b": [
     [
      "steps",
      [
       [
        "Line 1 (Identity + Scope):",
        "[Target Role] with [X years / background] specializing in [2-3 core domains]."
       ],
       [
        "Line 2 (Proof + Metric):",
        "Proven track record of [key achievement with a real number]."
       ],
       [
        "Line 3 (Stack / Value):",
        "Core stack includes [Top 4-5 JD tools] focused on [business/engineering outcome]."
       ]
      ]
     ],
     [
      "note",
      "Practical tip",
      "Do not put soft skills like 'Communication, Leadership, Teamwork' in your Skills section. Show those through your Experience bullets instead."
     ]
    ]
   },
   {
    "t": "Practical Exercise: Rebuilding Your Top Third",
    "b": [
     [
      "steps",
      [
       [
        "Condense your Header",
        "to 2 lines: Name on Line 1; City | Phone | Email | LinkedIn | GitHub on Line 2."
       ],
       [
        "Add a Target-Role Headline",
        "right below your contact line."
       ],
       [
        "Rewrite your Summary",
        "in 3 lines using the formula above—delete every adjective that lacks proof."
       ],
       [
        "Group your Skills",
        "into 3–4 clean rows (e.g., Languages, AI/Frameworks, Data/Cloud, Tools)."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Worked Example",
    "b": [
     [
      "h",
      "Categorizing a Messy Skills Block"
     ],
     [
      "facts",
      [
       [
        "Before (Soup)",
        "Python, SQL, Docker, Git, React, LangChain, AWS, FastAPI, Pandas, PyTorch, Jira, Linux, Pinecone."
       ],
       [
        "After (Grouped)",
        "Languages: Python, SQL | AI & ML: PyTorch, LangChain, RAG, Hugging Face | Backend & Cloud: FastAPI, Docker, AWS, Pinecone | Tools: Git, Linux, Jira"
       ]
      ]
     ]
    ]
   },
   {
    "t": "Good Habits & Common Mistakes",
    "b": [
     [
      "h",
      "Good habits to follow"
     ],
     [
      "ul",
      [
       "Keep the entire top third (Header + Summary + Skills) under 30-35% of Page 1.",
       "Match your Headline to the exact job title you are applying for."
      ]
     ],
     [
      "h",
      "Common mistakes to watch out for"
     ],
     [
      "ul",
      [
       "Using a 6-line summary paragraph.",
       "Listing Microsoft Word, Typing, or 'Internet Browsing' on a tech/professional resume.",
       "Including unclickable full URLs like https://www.linkedin.com/in/name-123456789/."
      ]
     ]
    ]
   }
  ],
  "summary": [
   "The top third wins or loses the 6-second recruiter scan.",
   "Replace generic objectives with a Target-Role Headline + 3-line metric-backed Summary.",
   "Group hard skills into 3-4 scannable categories and leave soft-skill buzzwords out."
  ],
  "quiz": [
   [
    "What should replace a traditional 'Career Objective' at the top of a resume?",
    [
     "A 10-line personal story",
     "A Target-Role Headline and 3-line Impact Summary",
     "Your hobbies",
     "References"
    ],
    1,
    "An impact summary leads with what you deliver, backed by metrics."
   ],
   [
    "How should technical skills be formatted for fast scanning?",
    [
     "In a single 4-line comma-separated paragraph",
     "Grouped into 3-4 logical categories (Languages, Frameworks, Cloud, etc.)",
     "With 5-star progress bars",
     "Hidden in the footer"
    ],
    1,
    "Categorized rows let recruiters verify your stack in 2 seconds."
   ],
   [
    "Which item does NOT belong in a modern Skills section?",
    [
     "PostgreSQL",
     "FastAPI",
     "Hardworking & Fast Learner",
     "Docker"
    ],
    2,
    "Demonstrate soft traits through achievements, not a skills list."
   ],
   [
    "How much of Page 1 should Header + Summary + Skills occupy?",
    [
     "80%",
     "Roughly 25% to 35%",
     "5%",
     "An entire page"
    ],
    1,
    "Leave 65-75% of Page 1 for your Experience and Projects."
   ],
   [
    "What should you include in your contact header?",
    [
     "Full home street address and marital status",
     "City/Country, Phone, Email, LinkedIn, and GitHub/Portfolio",
     "Date of birth and passport number",
     "Supervisor's phone number"
    ],
    1,
    "Share only professional contact and clickable proof links."
   ]
  ]
 },
 {
  "n": 5,
  "title": "Decoding Job Descriptions & Keyword Strategy",
  "description": "How to dissect any Job Description (JD) in 5 minutes, extract high-priority keywords, and mirror employer terminology truthfully.",
  "topics": [
   "The 3 keyword buckets: Hard, Domain, and Outcome",
   "Separating Must-Haves from Nice-to-Haves",
   "Strategic keyword placement across sections",
   "Natural mirroring vs keyword stuffing"
  ],
  "overview": "Two candidates can have identical experience, yet one gets 5x more interviews simply because they speak the employer's language. If a JD asks for 'CI/CD pipelines' and your resume says 'Automated deployment scripts', you may miss a Boolean search. Decoding a JD takes 5 minutes and ensures your real skills align with how the company searches.",
  "objectives": [
   "Extract the top 10-15 keywords from any JD into Hard, Domain, and Outcome buckets",
   "Prioritize 'Required' qualifications over 'Preferred' bonus items",
   "Place keywords in Summary, Skills, and Experience bullets naturally",
   "Avoid ATS spam penalties from keyword stuffing or invisible text"
  ],
  "terms": [
   [
    "Hard / Tool Keywords",
    "Specific languages, frameworks, platforms, or certifications (e.g., PyTorch, dbt, Snowflake, Kubernetes).",
    "Primary Boolean filters in recruiter searches."
   ],
   [
    "Domain / Workflow Keywords",
    "Methodologies and processes (e.g., 'A/B testing', 'RAG evaluation', 'cross-functional agile').",
    "Proves you understand how the work is actually done."
   ],
   [
    "Keyword Mirroring",
    "Adopting the exact phrasing of the JD when you genuinely have that skill.",
    "Eliminates vocabulary mismatch."
   ],
   [
    "Keyword Stuffing",
    "Repeating terms unnaturally or hiding white text in margins.",
    "Flags your application as spam in modern ATS."
   ]
  ],
  "sections": [
   {
    "t": "Where Keywords Carry the Most Weight",
    "b": [
     [
      "table",
      [
       "Section",
       "Role of Keywords",
       "Best Practice"
      ],
      [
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
     ]
    ]
   },
   {
    "t": "The 5-Minute JD Dissection Method",
    "b": [
     [
      "steps",
      [
       [
        "Scan 'Responsibilities' & 'Requirements':",
        "Ignore company boilerplate."
       ],
       [
        "Highlight repeated terms:",
        "Any skill appearing 2+ times is mandatory."
       ],
       [
        "Check your Master Resume:",
        "Identify where you have done that exact work under a different label."
       ],
       [
        "Mirror & Validate:",
        "Update your Summary, Skills, and top 3-4 bullets to use the JD's exact terms truthfully."
       ]
      ]
     ],
     [
      "note",
      "Practical tip",
      "Include both the full term and acronym once if both are searched—for example, 'Retrieval-Augmented Generation (RAG)' or 'Natural Language Processing (NLP)'."
     ]
    ]
   },
   {
    "t": "Practical Exercise: Dissecting a Live Job Description",
    "b": [
     [
      "steps",
      [
       [
        "Pick one dream job posting",
        "on LinkedIn or a company careers page."
       ],
       [
        "List 6 Hard Skills, 4 Domain Workflows, and 2 Business Outcomes",
        "mentioned in the JD."
       ],
       [
        "Audit your current resume:",
        "How many of those 12 items appear clearly on Page 1?"
       ],
       [
        "Truthfully update phrasing",
        "where you have the skill but used a different synonym."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Worked Example",
    "b": [
     [
      "h",
      "Keyword Mirroring Without Lying"
     ],
     [
      "facts",
      [
       [
        "JD Phrase",
        "'Experience building ETL pipelines and data quality checks in SQL and dbt.'"
       ],
       [
        "Original Bullet",
        "'Wrote SQL scripts to clean warehouse tables before dashboards ran.'"
       ],
       [
        "Mirrored Bullet",
        "'Built automated ETL pipelines and SQL/dbt data quality checks, cutting dashboard errors by 35%.'"
       ]
      ]
     ]
    ]
   },
   {
    "t": "Good Habits & Common Mistakes",
    "b": [
     [
      "h",
      "Good habits to follow"
     ],
     [
      "ul",
      [
       "Tailor for the top 20% of jobs you truly want instead of blasting 100 generic applications.",
       "Keep every keyword in your Skills section backed up by at least one Experience or Project bullet."
      ]
     ],
     [
      "h",
      "Common mistakes to watch out for"
     ],
     [
      "ul",
      [
       "Using white-font hidden text (ATS strips formatting and displays it as blatant spam).",
       "Adding skills you have never used just to pass a keyword check."
      ]
     ]
    ]
   }
  ],
  "summary": [
   "Group JD keywords into Hard Skills, Domain Workflows, and Outcomes.",
   "Mirror exact JD terminology truthfully across Summary, Skills, and Experience bullets.",
   "Never stuff keywords or claim tools you cannot discuss in an interview."
  ],
  "quiz": [
   [
    "Which JD keywords are highest priority?",
    [
     "Words in the 'Equal Opportunity Employer' footer",
     "Skills repeated multiple times under Requirements and Responsibilities",
     "Office perks",
     "Company founding year"
    ],
    1,
    "Repeated requirements indicate core daily expectations."
   ],
   [
    "Why should you write 'Retrieval-Augmented Generation (RAG)' once?",
    [
     "To make the page longer",
     "So both full-phrase and acronym searches match your resume",
     "Because ATS requires parentheses",
     "To look academic"
    ],
    1,
    "Covering both forms ensures neither Boolean query misses you."
   ],
   [
    "What happens when you list a skill in Skills that never appears in Experience or Projects?",
    [
     "Recruiters assume you are an expert",
     "Hiring managers question whether you ever actually used it",
     "It doubles your salary",
     "ATS deletes it"
    ],
    1,
    "Skills gain credibility only when tied to real outcomes in bullets."
   ],
   [
    "Why is white-text keyword stuffing ineffective?",
    [
     "Modern ATS renders plain text, exposing the hidden block to recruiters",
     "Printers run out of white ink",
     "PDFs cannot store white text",
     "It lowers font size"
    ],
    0,
    "Recruiters see raw extracted text in ATS previews."
   ],
   [
    "What is 'Keyword Mirroring'?",
    [
     "Copying the entire JD into your resume",
     "Using the JD's exact terminology for skills you genuinely possess",
     "Translating your resume into another language",
     "Repeating your name 5 times"
    ],
    1,
    "Mirroring aligns your real experience with the employer's vocabulary."
   ]
  ]
 },
 {
  "n": 6,
  "title": "Writing High-Impact Bullet Points (XYZ, CAR & STAR)",
  "description": "Transforming passive job descriptions into crisp, metric-driven achievement statements—while stripping out robotic AI buzzwords.",
  "topics": [
   "Duties vs Achievements",
   "Google's XYZ Formula & CAR Framework",
   "How to quantify work without revenue numbers",
   "Power verbs vs banned AI clichés"
  ],
  "overview": "Recruiters already know what a 'Software Engineer' or 'Data Analyst' is responsible for. Repeating generic duties wastes space. What gets you hired is proof of how well you did the job: what you built, what problem it solved, and how much better, faster, or cheaper things became because of your work.",
  "objectives": [
   "Rewrite any duty-based bullet into Google's XYZ format",
   "Quantify impact using time, scale, accuracy, latency, or cost",
   "Replace weak openings ('Helped with', 'Responsible for') with strong action verbs",
   "Eliminate telltale AI-generated clichés"
  ],
  "terms": [
   [
    "Google XYZ Formula",
    "'Accomplished [X] as measured by [Y], by doing [Z].'",
    "Forces outcome, evidence, and method into one tight sentence."
   ],
   [
    "CAR Framework",
    "Challenge → Action → Result.",
    "Ideal for complex engineering or turnaround stories."
   ],
   [
    "Proxy Metrics",
    "Time saved, error reduction, latency, or user volume when direct revenue isn't available.",
    "Lets every role—even interns—show concrete numbers."
   ]
  ],
  "sections": [
   {
    "t": "Ways to Quantify Any Bullet",
    "b": [
     [
      "table",
      [
       "Category",
       "Questions to Ask",
       "Example Metric"
      ],
      [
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
     ]
    ]
   },
   {
    "t": "4-Step Bullet Upgrade Process",
    "b": [
     [
      "steps",
      [
       [
        "Delete weak openers:",
        "Remove 'Responsible for', 'Worked on', 'Tasked with', 'Helped'."
       ],
       [
        "Pick a concrete verb:",
        "Built, Automated, Reduced, Designed, Migrated, Fine-tuned, Shipped."
       ],
       [
        "Add the 'So What?' number:",
        "Estimate conservatively if exact logs are gone (e.g., '~30% faster')."
       ],
       [
        "Trim to 1-2 lines:",
        "Keep each bullet between 14 and 24 words for fast skimming."
       ]
      ]
     ],
     [
      "note",
      "Practical tip",
      "If you cannot find a single number for a bullet, ask: 'What would have broken or stayed slow if I hadn't done this?' That answer is usually your metric."
     ]
    ]
   },
   {
    "t": "Practical Exercise: Rewriting 3 Bullets from Your Resume",
    "b": [
     [
      "steps",
      [
       [
        "Pick your 3 weakest bullets",
        "(any bullet starting with 'Worked on' or 'Responsible for')."
       ],
       [
        "Draft X (Outcome), Y (Metric), and Z (Method/Tools)",
        "for each."
       ],
       [
        "Combine into 1-2 lines",
        "starting with a plain, strong verb."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Worked Example",
    "b": [
     [
      "h",
      "Before vs After Bullet Transformations"
     ],
     [
      "facts",
      [
       [
        "Weak Duty",
        "'Responsible for maintaining the company database and writing queries.'"
       ],
       [
        "Strong XYZ",
        "'Optimized 15 slow PostgreSQL queries and added composite indexes, cutting dashboard load time by 65%.'"
       ],
       [
        "AI Cliché",
        "'Spearheaded the synergistic orchestration of revolutionary LLM workflows.'"
       ],
       [
        "Strong Plain",
        "'Built an automated document-triage pipeline using Python and Claude API, processing 1,200 PDFs/day at 96% accuracy.'"
       ]
      ]
     ]
    ]
   },
   {
    "t": "Good Habits & Common Mistakes",
    "b": [
     [
      "h",
      "Good habits to follow"
     ],
     [
      "ul",
      [
       "Use 3-5 bullets for your most recent role, 2-3 for older roles.",
       "Put your single strongest bullet first under each role.",
       "Bold or lead with the outcome when appropriate, keeping formatting clean."
      ]
     ],
     [
      "h",
      "Common mistakes to watch out for"
     ],
     [
      "ul",
      [
       "Making up fake numbers you cannot explain in an interview.",
       "Using over-the-top AI buzzwords ('spearheaded', 'leveraged', 'orchestrated', 'delve').",
       "Writing 4-5 line paragraph bullets that nobody reads."
      ]
     ]
    ]
   }
  ],
  "summary": [
   "Every strong bullet answers: What did you achieve (X), how was it measured (Y), and how did you do it (Z)?",
   "Use proxy metrics (time, scale, latency, accuracy, cost) when revenue data is unavailable.",
   "Plain, concrete verbs outperform inflated AI buzzwords every time."
  ],
  "quiz": [
   [
    "Which formula stands for 'Accomplished X as measured by Y, by doing Z'?",
    [
     "HTML",
     "Google XYZ",
     "CRUD",
     "SWOT"
    ],
    1,
    "Google XYZ ties outcome, metric, and method together."
   ],
   [
    "How can a junior developer quantify a project with no revenue?",
    [
     "Invent fake dollar sales",
     "Use latency, test coverage, time saved, or user count",
     "Leave out all numbers",
     "Add random percentages"
    ],
    1,
    "Technical and efficiency metrics are valid, verifiable proof."
   ],
   [
    "What is the ideal length for a single resume bullet?",
    [
     "1 to 2 lines (14-24 words)",
     "6 to 8 lines",
     "2 words",
     "Half a page"
    ],
    0,
    "Short 1-2 line bullets are effortless to skim."
   ],
   [
    "Which phrase should you avoid at the start of a bullet?",
    [
     "Automated",
     "Reduced",
     "Responsible for",
     "Designed"
    ],
    2,
    "'Responsible for' describes a duty, not an accomplishment."
   ],
   [
    "Why should you remove words like 'synergistic' and 'revolutionary'?",
    [
     "They are too short",
     "They signal unedited AI fluff and add zero factual proof",
     "ATS blocks adjectives",
     "They break PDF export"
    ],
    1,
    "Recruiters trust concrete specifics over hype."
   ]
  ]
 },
 {
  "n": 7,
  "title": "Prompt Engineering for Resume Writing & Tailoring",
  "description": "Copy-paste prompt frameworks to turn LLMs into a precise, honest resume editor—without hallucinating skills or fake metrics.",
  "topics": [
   "The Golden Rule: Grounding & zero hallucination",
   "The 4-part structured resume prompt",
   "Prompts for JD gap analysis, XYZ bullets, and summaries",
   "Iterative critique and human fact-checking"
  ],
  "overview": "Generic prompts produce generic resumes. When you type 'Write a resume for an AI Engineer', the model guesses your career and fills in cliché phrases. The secret to mastering AI for resumes is structured prompting: feed the model your real Master Resume + the target Job Description + strict constraints on length, tone, and factual grounding.",
  "objectives": [
   "Construct 4-part prompts (Role, Context, Task, Guardrails) for resume editing",
   "Run an AI JD Gap Analysis before tailoring",
   "Use [ADD METRIC] placeholders to prevent LLM fabrication",
   "Audit AI-generated drafts line by line before saving"
  ],
  "terms": [
   [
    "Grounding",
    "Restricting AI to use ONLY facts provided in your input.",
    "Eliminates fabricated job duties and fake percentages."
   ],
   [
    "Placeholder Guardrail",
    "Instructing AI to insert '[ADD METRIC]' instead of guessing numbers.",
    "Keeps your resume 100% honest and defensible."
   ],
   [
    "Negative Constraints",
    "Explicitly banning buzzwords (e.g., 'Do not use: spearheaded, leveraged, passionate').",
    "Forces crisp, natural language."
   ]
  ],
  "sections": [
   {
    "t": "Essential Prompt Library",
    "b": [
     [
      "table",
      [
       "Task",
       "Copy-Paste Prompt Template"
      ],
      [
       [
        "1. JD Gap Analysis",
        "'Act as a technical recruiter. Compare my Master Resume with this JD. Output: (1) Exact matching skills, (2) Missing required skills, (3) Terms I should rephrase to match the JD truthfully. Do not invent skills.'"
       ],
       [
        "2. XYZ Bullet Rewrite",
        "'Rewrite these bullets in Google XYZ format (Outcome + Metric + Method). Max 22 words per bullet. Use plain engineering verbs. Do NOT invent numbers—insert [ADD METRIC] where data is missing.'"
       ],
       [
        "3. Tailored Summary",
        "'Write a 3-line summary for [Role] using only facts from my resume. Highlight [2-3 JD priorities] and my strongest metric. Ban words: passionate, dynamic, results-driven, leveraged.'"
       ],
       [
        "4. Length Trimming",
        "'Condense this resume to fit 1 page without losing any core metrics or JD keywords. Cut older/irrelevant bullets first.'"
       ]
      ]
     ]
    ]
   },
   {
    "t": "10-Minute AI Tailoring Workflow",
    "b": [
     [
      "steps",
      [
       [
        "Paste Master Resume + Target JD",
        "into your AI chat."
       ],
       [
        "Run Prompt 1 (Gap Analysis)",
        "to see what to emphasize."
       ],
       [
        "Run Prompts 2 & 3",
        "to tailor your Summary and top 4-6 bullets."
       ],
       [
        "Fill in [ADD METRIC]",
        "with your real numbers."
       ],
       [
        "Read aloud & verify:",
        "Delete anything you cannot explain in detail during an interview."
       ]
      ]
     ],
     [
      "note",
      "Practical tip",
      "Save your best-performing prompts in a text file or Notion page so every new application takes 10 minutes instead of 2 hours."
     ]
    ]
   },
   {
    "t": "Practical Exercise: Testing a Grounded Prompt",
    "b": [
     [
      "steps",
      [
       [
        "Take 1 role from your resume",
        "and 1 real JD."
       ],
       [
        "Run the XYZ Bullet Rewrite prompt",
        "with the [ADD METRIC] guardrail."
       ],
       [
        "Compare the output",
        "against a raw unguided prompt—notice how much sharper and more honest the grounded version is."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Worked Example",
    "b": [
     [
      "h",
      "Unguided vs Grounded Prompting"
     ],
     [
      "facts",
      [
       [
        "Unguided Prompt",
        "'Improve my resume for this ML Engineer job.'"
       ],
       [
        "Unguided Output",
        "AI added 'Managed a $2M budget and 10 engineers'—completely false."
       ],
       [
        "Grounded Prompt",
        "'Tailor only my existing bullets to mirror this JD. Never invent numbers or team sizes; use [ADD METRIC].'"
       ],
       [
        "Grounded Output",
        "Accurate bullets aligned to JD keywords with clear spots for real numbers."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Good Habits & Common Mistakes",
    "b": [
     [
      "h",
      "Good habits to follow"
     ],
     [
      "ul",
      [
       "Always supply both your real text and the target JD in the same prompt.",
       "Explicitly list banned buzzwords in your prompt.",
       "Fact-check every single number and tool name before exporting."
      ]
     ],
     [
      "h",
      "Common mistakes to watch out for"
     ],
     [
      "ul",
      [
       "Asking AI to 'write my resume from scratch' with only a job title.",
       "Leaving '[ADD METRIC]' or '[Company Name]' placeholders in the final PDF!"
      ]
     ]
    ]
   }
  ],
  "summary": [
   "Use structured 4-part prompts: Role, Inputs (Resume + JD), Task, and Grounding Guardrails.",
   "Force [ADD METRIC] placeholders and ban generic AI clichés.",
   "Always perform a final human fact-check before submitting."
  ],
  "quiz": [
   [
    "What is the purpose of 'grounding' a resume prompt?",
    [
     "To make the font darker",
     "To restrict the AI to only facts in your input and prevent hallucinations",
     "To make the resume longer",
     "To bypass PDF export"
    ],
    1,
    "Grounding stops the LLM from inventing fake experience."
   ],
   [
    "Why use negative constraints (banned word lists) in prompts?",
    [
     "To force plain, natural, human-sounding phrasing",
     "To reduce word count to 5 words",
     "To confuse ATS",
     "To remove all verbs"
    ],
    0,
    "Banning clichés like 'synergized' produces cleaner copy."
   ],
   [
    "What should you do if AI inserts '[ADD METRIC]'?",
    [
     "Submit it as-is",
     "Replace it with your true, verifiable number (or reframe without a fake number)",
     "Delete the entire resume",
     "Change it to 100%"
    ],
    1,
    "Never leave bracketed placeholders in a submitted resume."
   ],
   [
    "Which two inputs should you always provide when tailoring?",
    [
     "Your birth certificate and photo",
     "Your Master Resume and the Target Job Description",
     "Only your name",
     "A list of hobbies"
    ],
    1,
    "Both inputs are required for accurate alignment."
   ],
   [
    "What is a JD Gap Analysis prompt best used for?",
    [
     "Finding missing required skills and phrasing mismatches before applying",
     "Writing a resignation letter",
     "Formatting margins",
     "Calculating taxes"
    ],
    0,
    "Gap analysis shows what to highlight or upskill."
   ]
  ]
 },
 {
  "n": 8,
  "title": "Resumes for AI, ML, LLM & Data Roles",
  "description": "What AI/ML and Data hiring managers actually look for: production deployment, evaluation benchmarks, latency/cost optimization, and clean data pipelines.",
  "topics": [
   "Moving beyond 'imported scikit-learn' tutorials",
   "LLM & GenAI signals: RAG, Evals, Latency, Cost",
   "Classic ML & MLOps signals",
   "Data Engineering & Analytics positioning"
  ],
  "overview": "The AI job market is flooded with resumes claiming 'Built a ChatGPT chatbot' or 'Trained a Titanic model'. Hiring managers for AI/ML and Data roles look for production thinking: how you evaluated accuracy, handled edge cases, reduced inference latency or token cost, and deployed models into real APIs or pipelines.",
  "objectives": [
   "Differentiate production AI engineering from basic notebook tutorials",
   "Include LLM-specific metrics (faithfulness, latency, token cost, eval set size)",
   "Frame MLOps, data pipelines, and analytics work around reliability and business impact"
  ],
  "terms": [
   [
    "LLM Evals",
    "Systematic testing of LLM outputs (faithfulness, relevance, hallucination rate) on a benchmark set.",
    "Proves you measure quality rather than guessing by 'vibes'."
   ],
   [
    "Inference Cost / Latency",
    "Tokens spent per query and response time (p50/p95 ms).",
    "Essential for scaling AI features in production."
   ],
   [
    "End-to-End Pipeline",
    "Data ingestion → cleaning → model/RAG → API deployment → monitoring.",
    "Shows you can ship working software, not just notebooks."
   ]
  ],
  "sections": [
   {
    "t": "High-Signal vs Low-Signal AI/Data Bullets",
    "b": [
     [
      "table",
      [
       "Role",
       "Low-Signal (Weak)",
       "High-Signal (Strong)"
      ],
      [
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
     ]
    ]
   },
   {
    "t": "Structuring an AI/ML Project Bullet",
    "b": [
     [
      "steps",
      [
       [
        "Architecture & Stack:",
        "Name the model/framework + serving layer (e.g., PyTorch, vLLM, FastAPI, Docker)."
       ],
       [
        "Data & Scale:",
        "Mention dataset size, chunking strategy, or daily request volume."
       ],
       [
        "Evaluation & Optimization:",
        "Cite eval metrics (F1, AUC, faithfulness, latency, or token cost savings)."
       ]
      ]
     ],
     [
      "note",
      "Practical tip",
      "If you built a GenAI project, mention how you evaluated it (e.g., RAGAS, golden test set of 50-100 Q&As;, or human rubric). Almost no junior candidates include evals—it makes you stand out immediately."
     ]
    ]
   },
   {
    "t": "Practical Exercise: Upgrading Your Top AI/Data Project",
    "b": [
     [
      "steps",
      [
       [
        "Pick your flagship AI or Data project.",
        ""
       ],
       [
        "Add deployment details:",
        "How is it served (FastAPI, Streamlit, Docker, cloud)?"
       ],
       [
        "Add one evaluation or performance metric:",
        "Latency, cost per 1K queries, F1/AUC, or dataset size."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Worked Example",
    "b": [
     [
      "h",
      "Transforming a Notebook Project into Production Proof"
     ],
     [
      "facts",
      [
       [
        "Before",
        "'Fine-tuned Llama-3 on medical Q&A; data in Google Colab.'"
       ],
       [
        "After",
        "'Fine-tuned Llama-3-8B with QLoRA on 15K medical Q&As; quantized to 4-bit and served via vLLM, cutting GPU memory 60% at 32 tok/s.'"
       ]
      ]
     ]
    ]
   },
   {
    "t": "Good Habits & Common Mistakes",
    "b": [
     [
      "h",
      "Good habits to follow"
     ],
     [
      "ul",
      [
       "Always specify the exact frameworks and vector/cloud databases used.",
       "Include links to GitHub repos with clean READMEs and architecture diagrams."
      ]
     ],
     [
      "h",
      "Common mistakes to watch out for"
     ],
     [
      "ul",
      [
       "Listing toy Kaggle datasets (Titanic, Iris, MNIST) on a professional AI resume.",
       "Claiming '99% accuracy' on an imbalanced dataset without mentioning precision/recall/F1."
      ]
     ]
    ]
   }
  ],
  "summary": [
   "AI/Data hiring managers value deployment, evaluation metrics, latency, and cost control over tutorial clones.",
   "Always pair model building with data scale, evaluation benchmarks, and serving infrastructure."
  ],
  "quiz": [
   [
    "What makes a GenAI/RAG project stand out most to hiring managers?",
    [
     "Using a rainbow UI",
     "Including evaluation metrics (recall, faithfulness), latency, and deployment stack",
     "Hiding the tech stack",
     "Using 10-line paragraphs"
    ],
    1,
    "Evals and production metrics separate engineers from tutorial followers."
   ],
   [
    "Which dataset should be removed from a job-ready AI Engineer resume?",
    [
     "A custom 50K-document domain corpus",
     "Titanic survival classification",
     "Production clickstream logs",
     "Customer support ticket archive"
    ],
    1,
    "Toy beginner datasets signal lack of real-world experience."
   ],
   [
    "Why is mentioning token cost or quantization valuable on an LLM resume?",
    [
     "It shows awareness of production unit economics",
     "It makes the font bigger",
     "ATS requires dollar signs",
     "It replaces Python"
    ],
    0,
    "Companies care deeply about inference cost and latency at scale."
   ],
   [
    "For an imbalanced classification problem, which metric is more credible than raw accuracy?",
    [
     "Page count",
     "Precision, Recall, F1-score, or PR-AUC",
     "Font size",
     "Number of epochs"
    ],
    1,
    "Accuracy is misleading on imbalanced classes; F1/AUC shows rigor."
   ],
   [
    "What does 'end-to-end' mean on a Data/ML resume?",
    [
     "Reading a book cover to cover",
     "Taking data from ingestion/training through API deployment and monitoring",
     "Printing both sides of the page",
     "Writing only SQL"
    ],
    1,
    "End-to-end ownership proves you can ship production systems."
   ]
  ]
 },
 {
  "n": 9,
  "title": "Resumes for Software Engineering, Product & Business Roles",
  "description": "Positioning system architecture, reliability, product launches, and AI-driven workflow automation across engineering, product, and non-tech roles.",
  "topics": [
   "Software Engineering: scale, reliability & ownership",
   "Product Management: discovery, launches & KPIs",
   "Marketing, Ops & Finance: AI automation ROI",
   "Translating technical work for business readers"
  ],
  "overview": "Whether you build distributed backends, manage product roadmaps, or run operations, AI literacy is now a major differentiator. Software engineers must show scale, reliability, and shipping velocity; Product Managers must show user and revenue impact; and business professionals stand out when they quantify hours saved or conversion lifted through AI-assisted workflows.",
  "objectives": [
   "Frame software engineering bullets around throughput, uptime, latency, and team velocity",
   "Write Product Management bullets linking user research and launches to retention or revenue",
   "Showcase practical AI workflow automation in marketing, HR, sales, or operations"
  ],
  "terms": [
   [
    "Reliability / SLA",
    "Uptime, error rate, and p95/p99 latency of production services.",
    "Proves your code holds up under real traffic."
   ],
   [
    "Product KPI",
    "Activation rate, retention, ARR, NPS, or funnel conversion.",
    "PMs are judged by business outcomes, not ticket count."
   ],
   [
    "Workflow Automation ROI",
    "Hours or cost saved by automating repetitive business tasks with AI/scripts.",
    "Makes non-tech candidates immediately valuable."
   ]
  ],
  "sections": [
   {
    "t": "High-Impact Bullets Across Non-ML Roles",
    "b": [
     [
      "table",
      [
       "Role",
       "Weak Bullet",
       "Strong Quantified Bullet"
      ],
      [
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
     ]
    ]
   },
   {
    "t": "Framing Business AI Skills Without Sounding Gimmicky",
    "b": [
     [
      "steps",
      [
       [
        "Name the business bottleneck",
        "(e.g., slow ticket triage, manual reporting, low email CTR)."
       ],
       [
        "State the tool/workflow",
        "(e.g., Zapier + Claude API, SQL + Looker, HubSpot AI)."
       ],
       [
        "Quantify the business result",
        "(hours saved/week, faster SLA, revenue or conversion lift)."
       ]
      ]
     ],
     [
      "note",
      "Practical tip",
      "Non-technical roles should never just write 'Prompt Engineering' in Skills without a bullet showing what business metric improved because of it."
     ]
    ]
   },
   {
    "t": "Practical Exercise: Adding One 'AI Workflow' Bullet to Any Role",
    "b": [
     [
      "steps",
      [
       [
        "Think of one repetitive task",
        "you automated or sped up using AI or scripts."
       ],
       [
        "Calculate weekly hours saved",
        "or quality improvement."
       ],
       [
        "Write one crisp XYZ bullet",
        "under your current role highlighting that time savings."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Worked Example",
    "b": [
     [
      "h",
      "Upgrading a Customer Success Manager Resume"
     ],
     [
      "facts",
      [
       [
        "Before",
        "'Answered client emails and prepared quarterly business review decks.'"
       ],
       [
        "After",
        "'Built an AI-assisted QBR prep workflow summarizing CRM call notes, cutting prep time 60% across 35 enterprise accounts.'"
       ]
      ]
     ]
    ]
   },
   {
    "t": "Good Habits & Common Mistakes",
    "b": [
     [
      "h",
      "Good habits to follow"
     ],
     [
      "ul",
      [
       "Show cross-functional collaboration with concrete scope ('partnered with 2 PMs and 5 engineers').",
       "Highlight Core Web Vitals, test coverage, or CI/CD speedups for SWE roles."
      ]
     ],
     [
      "h",
      "Common mistakes to watch out for"
     ],
     [
      "ul",
      [
       "PMs listing 'wrote Jira tickets' instead of product outcomes.",
       "SWEs listing 15 frameworks with no mention of scale, users, or performance."
      ]
     ]
    ]
   }
  ],
  "summary": [
   "SWEs win with scale, reliability, latency, and clean architecture.",
   "PMs win with activation, retention, revenue, and launch metrics.",
   "Business roles win by tying AI workflows directly to time saved or revenue lifted."
  ],
  "quiz": [
   [
    "Which metric is most compelling on a Backend Software Engineer resume?",
    [
     "Number of monitors used",
     "Throughput, p95 latency reduction, and uptime SLA",
     "Favorite IDE theme",
     "Lines of code typed"
    ],
    1,
    "Production reliability and performance metrics prove engineering maturity."
   ],
   [
    "What should a Product Manager emphasize most?",
    [
     "Number of meetings attended",
     "User adoption, retention, conversion, or revenue impact of launches",
     "Font choices",
     "Coding every feature alone"
    ],
    1,
    "PMs own business and user outcomes."
   ],
   [
    "How should a Marketing or Ops professional present AI skills?",
    [
     "'Knows ChatGPT'",
     "Quantify hours saved or campaign performance lifted via AI workflows",
     "Hide AI usage",
     "List Python libraries they don't use"
    ],
    1,
    "Tie AI tools to measurable business ROI."
   ],
   [
    "Which Frontend metric directly signals user-experience improvement?",
    [
     "Largest Contentful Paint (LCP) / bundle size reduction",
     "Number of CSS files",
     "Screen brightness",
     "Keyboard brand"
    ],
    0,
    "Core Web Vitals directly impact conversion and UX."
   ],
   [
    "What is a common mistake on SWE resumes?",
    [
     "Listing GitHub links",
     "Listing tools without showing scale, performance, or business context",
     "Using 1-2 line bullets",
     "Including unit test metrics"
    ],
    1,
    "Tools alone don't show engineering impact."
   ]
  ]
 },
 {
  "n": 10,
  "title": "Freshers, Students, Interns & Career Switchers",
  "description": "How to compete without years of formal job titles: positioning projects as experience, highlighting internships, hackathons, and bridging career transitions.",
  "topics": [
   "Projects as Experience: the fresher advantage",
   "Internships, hackathons, and open-source contributions",
   "Career switchers: transferable skills + bridge projects",
   "Handling career gaps or non-linear backgrounds"
  ],
  "overview": "Lacking a formal 'Senior Engineer' title does not mean lacking proof. Hiring managers hire freshers and career switchers who demonstrate initiative, real problem-solving, and deployed work. By structuring 2–3 substantial projects like real engineering deliverables—and connecting past domain expertise for switchers—you can outperform candidates with passive work history.",
  "objectives": [
   "Format a Projects section with the same rigor as Work Experience",
   "Highlight internships, open-source PRs, and hackathon wins effectively",
   "Bridge a non-tech background into AI/Tech using transferable domain skills",
   "Address employment gaps briefly and confidently without over-explaining"
  ],
  "terms": [
   [
    "Bridge Project",
    "A portfolio project combining your old domain (e.g., finance, healthcare) with your new AI/tech stack.",
    "Turns your past career into a rare unfair advantage."
   ],
   [
    "Open-Source Signal",
    "Merged Pull Requests, bug fixes, or documentation improvements on public repos.",
    "Proves you can read real codebases and collaborate via Git."
   ],
   [
    "Career Gap",
    "A period without formal employment (study, caregiving, layoff, sabbatical).",
    "Normal and manageable when framed clearly with upskilling or projects."
   ]
  ],
  "sections": [
   {
    "t": "Career Switcher Positioning Strategy",
    "b": [
     [
      "table",
      [
       "Previous Background",
       "Target AI/Tech Role",
       "Winning Bridge Strategy"
      ],
      [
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
     ]
    ]
   },
   {
    "t": "Building a Fresher / Switcher Resume That Gets Callbacks",
    "b": [
     [
      "steps",
      [
       [
        "Put Education + Relevant Coursework",
        "concisely at the top (for current students/recent grads) or bottom (for switchers with 3+ yrs prior work)."
       ],
       [
        "Feature 2-3 Deep Projects",
        "right below Skills, each with a live/GitHub link and 3 quantified bullets."
       ],
       [
        "Include Internships / Freelance / Open Source",
        "using standard Experience formatting."
       ],
       [
        "Trim unrelated part-time jobs",
        "down to 1 line—or omit if they crowd out technical proof."
       ]
      ]
     ],
     [
      "note",
      "Practical tip",
      "For career switchers, use a Target-Role Headline + Summary so recruiters immediately see where you are going, not just where you have been."
     ]
    ]
   },
   {
    "t": "Practical Exercise: Designing Your Bridge Project",
    "b": [
     [
      "steps",
      [
       [
        "Write down your prior industry or degree focus.",
        ""
       ],
       [
        "Pick one real pain point",
        "from that field that AI or data can solve."
       ],
       [
        "Build, deploy, and document it",
        "with a 50-sample eval or performance benchmark, then add it as Project #1."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Worked Example",
    "b": [
     [
      "h",
      "Career Switcher: Teacher to Data Analyst"
     ],
     [
      "facts",
      [
       [
        "Before",
        "Listed 5 years of classroom lesson planning at the top; buried SQL/Python skills at the bottom."
       ],
       [
        "After",
        "Headline: 'Data Analyst | SQL, Python, Tableau'. Led with 2 deployed analytics projects + framed 5 yrs of student assessment tracking as quantitative cohort analysis."
       ],
       [
        "Result",
        "Landed 5 interviews in 3 weeks by positioning domain + data rigor together."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Good Habits & Common Mistakes",
    "b": [
     [
      "h",
      "Good habits to follow"
     ],
     [
      "ul",
      [
       "Include GPA only if it is strong (e.g., > 8.0/10 or > 3.5/4.0).",
       "List hackathon placements (e.g., 'Top 5 out of 120 teams') with what you shipped."
      ]
     ],
     [
      "h",
      "Common mistakes to watch out for"
     ],
     [
      "ul",
      [
       "Listing 20 online course certificates without a single original project.",
       "Hiding your career pivot until the bottom of Page 1."
      ]
     ]
    ]
   }
  ],
  "summary": [
   "Treat top projects like real work experience: stack, architecture, live link, and measurable results.",
   "Career switchers win by building bridge projects that merge prior domain knowledge with new AI/tech skills.",
   "Keep education and certifications concise so proof of work takes center stage."
  ],
  "quiz": [
   [
    "What is a 'Bridge Project' for a career switcher?",
    [
     "A civil engineering drawing",
     "A project combining prior domain expertise with new technical/AI skills",
     "A 10-page essay",
     "An online quiz"
    ],
    1,
    "Bridge projects turn past experience into a unique strength."
   ],
   [
    "When should a student include their GPA on a resume?",
    [
     "Always, even if it is 2.1/4.0",
     "Only when it is strong and competitive",
     "Never",
     "In 24pt red font"
    ],
    1,
    "Highlight strong GPAs; omit weak ones and let projects speak."
   ],
   [
    "What carries more weight for a fresher: 12 certificates or 3 deployed projects?",
    [
     "12 certificates",
     "3 deployed projects with GitHub links and metrics",
     "Neither",
     "High school awards"
    ],
    1,
    "Hiring managers trust working code and measurable results over video certificates."
   ],
   [
    "How should career switchers handle unrelated prior experience?",
    [
     "Delete their entire work history",
     "Keep it concise and highlight transferable analytical, ops, or stakeholder skills",
     "Fabricate tech titles",
     "Put it above their target skills"
    ],
    1,
    "Condense unrelated duties and surface transferable impact."
   ],
   [
    "Why do open-source contributions help freshers stand out?",
    [
     "They prove ability to navigate real codebases, Git workflows, and code reviews",
     "They pay $100K automatically",
     "They replace interviews",
     "ATS gives 1000 bonus points"
    ],
    0,
    "Real PRs show collaboration beyond solo tutorials."
   ]
  ]
 },
 {
  "n": 11,
  "title": "Senior, Staff, Manager & Executive Resumes",
  "description": "Scaling to a crisp 2-page format focused on org-wide scope, architectural leadership, P&L;/budget ownership, and talent multiplication.",
  "topics": [
   "Moving from 'I built X' to 'I drove org-level Y'",
   "2-page architecture without fluff",
   "Engineering Manager vs Staff/Principal IC framing",
   "Compressing early-career roles (10+ years ago)"
  ],
  "overview": "At Senior, Staff, and Director/VP levels, writing 'Built a Python API' is no longer enough—it can actually down-level you. Executive and senior technical reviewers look for scope: team size, cross-org alignment, multi-million-dollar revenue or cost impact, platform adoption, and strategic trade-offs. A 2-page resume is standard at this level, provided every line earns its place.",
  "objectives": [
   "Shift bullet framing from individual tasks to system, team, and business-level impact",
   "Structure a clean 2-page resume without letting old roles bloat the document",
   "Differentiate Staff+ IC leadership from People Management leadership"
  ],
  "terms": [
   [
    "Force Multiplication",
    "Elevating the output of 10-100+ engineers via platforms, standards, or mentorship.",
    "Core expectation for Staff/Principal and Manager roles."
   ],
   [
    "Scope Signals",
    "Team headcount, budget/P&L;, MAU, ARR influenced, or number of dependent services.",
    "Anchors your level during compensation and leveling calibration."
   ],
   [
    "Early-Career Compression",
    "Summarizing roles from 10+ years ago into 1-line entries under 'Earlier Experience'.",
    "Keeps focus on your last 7-10 years of peak impact."
   ]
  ],
  "sections": [
   {
    "t": "Staff/Principal IC vs Engineering Manager Signals",
    "b": [
     [
      "table",
      [
       "Dimension",
       "Staff / Principal IC",
       "Engineering Manager / Director"
      ],
      [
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
     ]
    ]
   },
   {
    "t": "Structuring a High-Impact 2-Page Senior Resume",
    "b": [
     [
      "steps",
      [
       [
        "Page 1 Top:",
        "Executive Summary + Core Competencies + Most Recent 1-2 Senior Roles (5-6 bullets each)."
       ],
       [
        "Page 2 Top:",
        "Repeat small 'Name | Page 2' header, continue mid-career roles (3-4 bullets each)."
       ],
       [
        "Earlier Experience:",
        "Compress 10+ year old roles to Title, Company, Dates (1 line each)."
       ],
       [
        "Bottom of Page 2:",
        "Education, Patents, Publications, or Advisory Boards."
       ]
      ]
     ],
     [
      "note",
      "Practical tip",
      "Include context lines directly under each company/title (e.g., 'Led 18-person ML Platform org supporting 40M MAU') so the reader immediately grasps your scale."
     ]
    ]
   },
   {
    "t": "Practical Exercise: Level-Calibrating Your Recent Role",
    "b": [
     [
      "steps",
      [
       [
        "Review your top 5 bullets",
        "for your current role."
       ],
       [
        "Add scope context:",
        "How many teams, users, dollars, or services were impacted?"
       ],
       [
        "Replace any junior-sounding 'helped/assisted'",
        "verbs with strategic ownership verbs."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Worked Example",
    "b": [
     [
      "h",
      "Upgrading a Senior Engineering Manager Resume"
     ],
     [
      "facts",
      [
       [
        "Before (IC-heavy)",
        "'Wrote Python services and reviewed PRs for the search team.'"
       ],
       [
        "After (Leader-level)",
        "'Scaled Search & AI org from 6 to 22 engineers; shipped semantic search across 12M SKUs, lifting search-attributed revenue by $4.2M/yr.'"
       ]
      ]
     ]
    ]
   },
   {
    "t": "Good Habits & Common Mistakes",
    "b": [
     [
      "h",
      "Good habits to follow"
     ],
     [
      "ul",
      [
       "Put patents, conference talks (e.g., NeurIPS, KubeCon), or board roles on Page 2.",
       "Use clean 1-line company descriptors if your past employer isn't a household name."
      ]
     ],
     [
      "h",
      "Common mistakes to watch out for"
     ],
     [
      "ul",
      [
       "Writing 4-5 pages of every project since 2008.",
       "Sounding like a mid-level IC when applying for a Director/VP role."
      ]
     ]
    ]
   }
  ],
  "summary": [
   "Senior resumes sell scope, force multiplication, and business-level outcomes.",
   "Use 2 full pages cleanly and compress roles older than 10 years.",
   "Tailor leadership signals to either Staff+ technical leverage or People Management."
  ],
  "quiz": [
   [
    "What is the biggest risk when a Director-level candidate only lists coding tasks?",
    [
     "Looking too fast",
     "Getting down-leveled to a mid-level IC role",
     "Passing too many interviews",
     "Exceeding 2 pages"
    ],
    1,
    "Reviewers calibrate level based on scope, org impact, and leadership."
   ],
   [
    "How should roles from 12-15 years ago be handled on a senior resume?",
    [
     "Given 8 bullets each",
     "Compressed into 1-line entries under 'Earlier Experience'",
     "Written in 6pt font",
     "Placed at the top of Page 1"
    ],
    1,
    "Keep Page 1 and 2 focused on recent peak impact."
   ],
   [
    "What does 'Force Multiplication' mean for a Staff Engineer?",
    [
     "Working 100 hours/week",
     "Building platforms, standards, or mentoring that boost many teams' output",
     "Managing payroll",
     "Writing longer emails"
    ],
    1,
    "Staff+ engineers multiply organizational velocity."
   ],
   [
    "Why add a 1-line context note under a lesser-known startup?",
    [
     "To fill space",
     "To establish scale (e.g., Series B, $20M ARR, 5M users) immediately",
     "To list office snacks",
     "ATS requires it"
    ],
    1,
    "Scale context helps recruiters value your achievements accurately."
   ],
   [
    "What is the standard maximum length for a senior/executive resume?",
    [
     "1 paragraph",
     "2 clean, well-balanced pages",
     "8 pages",
     "12 pages"
    ],
    1,
    "2 pages is the sweet spot for 8-20+ years of experience."
   ]
  ]
 },
 {
  "n": 12,
  "title": "Portfolio, GitHub, Hugging Face & Proof of Work",
  "description": "Turning your GitHub, Hugging Face Spaces, Kaggle, and live demos into irresistible proof that validates every claim on your resume.",
  "topics": [
   "Why links on a resume must lead to polished proof",
   "The 5-minute GitHub & Hugging Face profile makeover",
   "Writing a recruiter-ready Project README",
   "Live demos, Loom walkthroughs & architecture diagrams"
  ],
  "overview": "In AI and tech hiring, a resume makes claims—your portfolio proves them. When a hiring manager clicks your GitHub link and sees empty repos, 'test123' commits, and no READMEs, trust evaporates. Conversely, 3 pinned repos with clean architecture diagrams, a 60-second demo GIF/Loom, and clear evaluation tables can win you an interview even without a big-name company on your CV.",
  "objectives": [
   "Curate your top 3-4 pinned repositories to match your target role",
   "Write a clean README with Problem, Architecture Diagram, Eval Results, and Setup",
   "Host live demos (Hugging Face Spaces, Streamlit, Vercel) so non-technical recruiters can click and see"
  ],
  "terms": [
   [
    "Proof of Work",
    "Public, verifiable artifacts (repos, live apps, blog posts, eval benchmarks) backing up resume claims.",
    "Eliminates doubt about whether you actually built what you listed."
   ],
   [
    "Pinned Repos",
    "The top 4-6 repositories showcased on your GitHub profile.",
    "Recruiters rarely scroll past your pinned section."
   ],
   [
    "Demo-First README",
    "Putting a screenshot/GIF and live link at the very top of a README.",
    "Lets busy reviewers grasp your project in 10 seconds."
   ]
  ],
  "sections": [
   {
    "t": "Anatomy of a High-Converting Project README",
    "b": [
     [
      "table",
      [
       "Section",
       "What to Include",
       "Why It Matters"
      ],
      [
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
     ]
    ]
   },
   {
    "t": "Linking Proof Directly from Your Resume",
    "b": [
     [
      "steps",
      [
       [
        "Clean up GitHub:",
        "Add a concise profile README, pin your best 3-4 projects, archive toy forks."
       ],
       [
        "Deploy 1-2 interactive demos",
        "(Hugging Face Spaces, Streamlit, or Vercel)."
       ],
       [
        "Add direct hyperlinks",
        "on project titles inside your resume (e.g., DocuRAG [GitHub | Live Demo])."
       ],
       [
        "Test every link",
        "in an incognito browser before exporting your final PDF."
       ]
      ]
     ],
     [
      "note",
      "Practical tip",
      "Never link to a repo that has hardcoded API keys, broken screenshots, or an empty README. Two polished repos beat twenty messy ones."
     ]
    ]
   },
   {
    "t": "Practical Exercise: 15-Minute README Upgrade",
    "b": [
     [
      "steps",
      [
       [
        "Open your #1 resume project on GitHub.",
        ""
       ],
       [
        "Add a 1-line summary, an architecture diagram, and a results/eval table",
        "at the top of README.md."
       ],
       [
        "Record a 30-second screen capture",
        "(GIF or Loom) showing it working."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Worked Example",
    "b": [
     [
      "h",
      "Before vs After GitHub Presentation"
     ],
     [
      "facts",
      [
       [
        "Before",
        "GitHub had 18 repos named 'assignment-1', 'test', 'ml-practice' with no descriptions."
       ],
       [
        "After",
        "Pinned 3 flagship AI projects with live Hugging Face Space demos, clean READMEs, and benchmark tables."
       ],
       [
        "Result",
        "Hiring manager specifically referenced the RAG evaluation table during the first technical screen."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Good Habits & Common Mistakes",
    "b": [
     [
      "h",
      "Good habits to follow"
     ],
     [
      "ul",
      [
       "Remove API keys and add a clean .gitignore + .env.example to every repo.",
       "Write clear commit messages—reviewers occasionally inspect commit history."
      ]
     ],
     [
      "h",
      "Common mistakes to watch out for"
     ],
     [
      "ul",
      [
       "Linking to private GitHub repos (404 error for recruiters!).",
       "Pinning forked tutorial repos with zero original commits."
      ]
     ]
    ]
   }
  ],
  "summary": [
   "Your portfolio turns resume claims into undeniable proof of work.",
   "Pin 3-4 polished projects with live demos, architecture diagrams, and evaluation tables.",
   "Test every resume hyperlink in an incognito window."
  ],
  "quiz": [
   [
    "What should sit at the very top of a strong GitHub project README?",
    [
     "200 lines of license text",
     "A 1-sentence pitch, live demo link, and screenshot/GIF",
     "Your home address",
     "Raw log files"
    ],
    1,
    "Busy reviewers need to see what the project does in 10 seconds."
   ],
   [
    "What happens if you link a private GitHub repo on your resume?",
    [
     "Recruiters get a 404 Not Found error",
     "It auto-unlocks",
     "ATS logs in for them",
     "It boosts your rank"
    ],
    0,
    "Always verify links in an incognito browser."
   ],
   [
    "Why are Hugging Face Spaces or Streamlit demos valuable for AI resumes?",
    [
     "They let non-technical recruiters test your AI app in one click",
     "They replace Python",
     "They hide your code",
     "They add 5 pages"
    ],
    0,
    "Live demos make your work tangible immediately."
   ],
   [
    "How many repositories should you pin on your GitHub profile?",
    [
     "0",
     "3 to 6 high-quality, role-relevant projects",
     "50",
     "Only forks"
    ],
    1,
    "Curated quality beats volume."
   ],
   [
    "What security mistake must you check before sharing a repo?",
    [
     "Too many comments",
     "Hardcoded API keys or secrets committed to the repo",
     "Using Markdown",
     "Having a requirements.txt"
    ],
    1,
    "Exposed secrets are a major red flag for engineering teams."
   ]
  ]
 },
 {
  "n": 13,
  "title": "Reviewing, Auditing & Testing Your Resume",
  "description": "A repeatable pre-submission QA system: plain-text ATS parsing checks, AI Red-Team critique prompts, and why you shouldn't obsess over arbitrary ATS score websites.",
  "topics": [
   "The 3-layer QA check (Machine, AI Critic, Human)",
   "AI Red-Team Audit prompts",
   "The truth about third-party 'ATS Score %' websites",
   "Final proofreading: tense, links, dates, alignment"
  ],
  "overview": "Before you send a tailored resume to a high-priority role, run a 5-minute Quality Assurance pass. Catching a broken hyperlink, an inconsistent date format, a missing metric, or a scrambled text layer takes minutes and protects months of hard work.",
  "objectives": [
   "Execute a 3-layer audit (Plain-Text Parse, AI Red-Team, 6-Second Human Scan)",
   "Use skeptical Red-Team prompts to uncover weak or vague claims",
   "Evaluate third-party ATS checker scores critically without falling for upsell traps"
  ],
  "terms": [
   [
    "Red-Team Audit",
    "Prompting AI to act as a tough, skeptical hiring manager trying to reject your resume.",
    "Reveals blind spots you miss after staring at your own draft."
   ],
   [
    "ATS Score Myth",
    "Third-party sites claiming 'Your resume is 62% ATS compatible' to sell templates.",
    "Real ATS platforms don't use a single universal % score."
   ]
  ],
  "sections": [
   {
    "t": "Pre-Submission QA Checklist",
    "b": [
     [
      "table",
      [
       "Layer",
       "Check",
       "Pass Criteria"
      ],
      [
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
     ]
    ]
   },
   {
    "t": "The AI Red-Team Critique Prompt",
    "b": [
     [
      "steps",
      [
       [
        "Paste your tailored resume + JD and run:",
        "'Act as a skeptical Senior Hiring Manager for [Role]. Be brutally honest. List: (1) Top 3 reasons you would reject this resume in 6 seconds, (2) Any bullets that sound vague or unverified, (3) Any critical JD requirements missing from Page 1.' Fix the top 2-3 valid criticisms before exporting your final PDF."
       ]
      ]
     ],
     [
      "note",
      "Practical tip",
      "Read your resume backwards (bottom bullet to top bullet) when proofreading—it forces your brain to see actual spelling typos instead of auto-correcting from memory."
     ]
    ]
   },
   {
    "t": "Practical Exercise: Running a Full 5-Minute QA Pass",
    "b": [
     [
      "steps",
      [
       [
        "Export your resume as PDF",
        "and run the Ctrl+A Notepad check."
       ],
       [
        "Click every link",
        "in the PDF."
       ],
       [
        "Run the AI Red-Team prompt",
        "and fix at least 2 weak bullets it flags."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Worked Example",
    "b": [
     [
      "h",
      "What a Red-Team Audit Caught"
     ],
     [
      "facts",
      [
       [
        "Issue 1",
        "Summary said '5+ years in AI', while Work Experience only showed 2 years of AI + 3 years of general IT."
       ],
       [
        "Issue 2",
        "Current job bullets were written in past tense, while a 2022 internship was in present tense."
       ],
       [
        "Fix",
        "Aligned summary to '5 yrs software & data engineering (2+ yrs production AI)'; fixed all verb tenses."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Good Habits & Common Mistakes",
    "b": [
     [
      "h",
      "Good habits to follow"
     ],
     [
      "ul",
      [
       "Wait 2 hours or sleep on major edits before sending to dream companies.",
       "Always inspect the exported PDF—never assume Word/Docs exported cleanly."
      ]
     ],
     [
      "h",
      "Common mistakes to watch out for"
     ],
     [
      "ul",
      [
       "Paying $49/month to 'ATS score' sites that penalize you for missing arbitrary synonyms.",
       "Leaving placeholder text like '[Company]' or 'Date - Present' on old roles."
      ]
     ]
    ]
   }
  ],
  "summary": [
   "Audit every resume across three layers: Machine parse, AI Red-Team critique, and Human 6-second skim.",
   "Ignore gimmicky third-party ATS percentage scores; focus on clean parsing and real JD alignment.",
   "Verify every link, date, and verb tense before hitting Submit."
  ],
  "quiz": [
   [
    "What is the best way to test if your PDF parses cleanly?",
    [
     "Buy a $50 ATS score report",
     "Select all text (Ctrl+A) and paste into plain Notepad to check reading order",
     "Ask a friend if the colors look nice",
     "Print it on glossy paper"
    ],
    1,
    "Plain-text extraction immediately reveals scrambled columns or missing text."
   ],
   [
    "Why should you use an AI Red-Team prompt?",
    [
     "To add buzzwords",
     "To simulate a skeptical hiring manager and expose weak or vague bullets",
     "To auto-apply to jobs",
     "To change margins"
    ],
    1,
    "Adversarial feedback uncovers blind spots quickly."
   ],
   [
    "Which verb tense is correct for your current, ongoing job?",
    [
     "Present tense (e.g., 'Build', 'Lead') for ongoing work; past tense for completed projects",
     "Future tense",
     "Only gerunds (-ing)",
     "Past perfect"
    ],
    0,
    "Consistent tense signals attention to detail."
   ],
   [
    "Why are third-party 'ATS Score 65%' websites often misleading?",
    [
     "Real ATS platforms do not share one universal scoring algorithm",
     "PDFs have no words",
     "Recruiters only use fax",
     "They are always 100% accurate"
    ],
    0,
    "Focus on clean parsing and JD relevance rather than chasing third-party scores."
   ],
   [
    "What is 'reading backwards' useful for?",
    [
     "Confusing the ATS",
     "Catching spelling typos your brain normally skips over",
     "Reducing page count",
     "Writing summaries"
    ],
    1,
    "Reading bottom-to-top isolates individual words for proofreading."
   ]
  ]
 },
 {
  "n": 14,
  "title": "LinkedIn, Cover Letters & AI Cold Outreach",
  "description": "Synchronizing your LinkedIn profile for recruiter SEO, writing crisp 150-word cover notes, and crafting value-first cold outreach to hiring managers.",
  "topics": [
   "LinkedIn SEO: Headline, About, and Experience sync",
   "Why 500-word AI cover letters get ignored",
   "The 150-word Cover Note formula",
   "Cold DMs, emails, and referral requests that get replies"
  ],
  "overview": "Submitting an online application is only half the battle—often 50%+ of interviews come from referrals, recruiter LinkedIn searches, and direct outreach to hiring managers. If your LinkedIn contradicts your resume or your cover letter reads like a 4-paragraph ChatGPT essay, you lose momentum. Keep your story aligned, concise, and value-first.",
  "objectives": [
   "Optimize your LinkedIn Headline and About section for Boolean recruiter search",
   "Ensure 100% consistency between resume and LinkedIn dates/titles",
   "Write a 120-150 word cover note or cold DM anchored on one strong metric"
  ],
  "terms": [
   [
    "LinkedIn SEO",
    "Placing searchable role titles and core skills in Headline, About, and Experience.",
    "Determines whether you appear on Page 1 of LinkedIn Recruiter searches."
   ],
   [
    "Value-First Outreach",
    "Leading a cold message with how your specific work solves the team's problem.",
    "Busy hiring managers ignore generic 'Please review my resume' messages."
   ]
  ],
  "sections": [
   {
    "t": "Resume vs LinkedIn Alignment Matrix",
    "b": [
     [
      "table",
      [
       "Section",
       "Resume",
       "LinkedIn"
      ],
      [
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
     ]
    ]
   },
   {
    "t": "150-Word Cold Outreach / Cover Note Template",
    "b": [
     [
      "steps",
      [
       [
        "Hook (1 sentence):",
        "Mention the specific role/team and a genuine detail about their product."
       ],
       [
        "Proof (2 sentences):",
        "Share 1-2 relevant metrics or a deployed project matching their JD."
       ],
       [
        "Ask (1 sentence):",
        "Polite, low-friction CTA ('Would love 10 minutes to share how this maps to your team's roadmap')."
       ]
      ]
     ],
     [
      "note",
      "Practical tip",
      "Never send a cover letter that starts with 'I am writing to express my enthusiastic interest in the esteemed position...'—get straight to the value you bring in Sentence 1."
     ]
    ]
   },
   {
    "t": "Practical Exercise: Upgrading Your LinkedIn Headline & Cold DM",
    "b": [
     [
      "steps",
      [
       [
        "Rewrite your LinkedIn Headline",
        "using: [Target Title] | [Top 3 Skills] | [Domain/Impact]."
       ],
       [
        "Verify all job titles and dates",
        "match your Master Resume."
       ],
       [
        "Draft one 120-word cold outreach template",
        "for a hiring manager using AI + your real metrics."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Worked Example",
    "b": [
     [
      "h",
      "High-Reply Hiring Manager Cold Email"
     ],
     [
      "facts",
      [
       [
        "Subject",
        "AI Engineer (RAG & FastAPI) — 40% latency cut on production search"
       ],
       [
        "Body",
        "'Hi [Name], saw [Company] is scaling its document search team. I recently built a hybrid-search RAG pipeline (Python, FAISS, FastAPI) that hit 91% eval accuracy and cut p95 latency 40%. I've applied via the portal and attached my resume—happy to share a 2-min demo if helpful.'"
       ],
       [
        "Why It Works",
        "85 words, specific proof, zero desperation, easy to read on mobile."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Good Habits & Common Mistakes",
    "b": [
     [
      "h",
      "Good habits to follow"
     ],
     [
      "ul",
      [
       "Turn on 'Open to Work (Recruiters Only)' if actively interviewing.",
       "Follow up once politely after 5-7 business days if you get no reply."
      ]
     ],
     [
      "h",
      "Common mistakes to watch out for"
     ],
     [
      "ul",
      [
       "Having different job dates on LinkedIn vs your resume.",
       "Sending 5-paragraph AI-generated cover letters full of flattery."
      ]
     ]
    ]
   }
  ],
  "summary": [
   "Align LinkedIn titles, dates, and skills with your resume to win recruiter searches and pass background checks.",
   "Keep cover notes and cold outreach under 150 words, anchored on concrete proof."
  ],
  "quiz": [
   [
    "Why must LinkedIn job dates match your resume?",
    [
     "LinkedIn deletes mismatched profiles",
     "Discrepancies trigger red flags during recruiter screens and background checks",
     "ATS requires LinkedIn passwords",
     "It changes your email"
    ],
    1,
    "Consistency builds immediate trust."
   ],
   [
    "What is the ideal length for a modern cover note or cold DM?",
    [
     "600 words",
     "100 to 150 words",
     "3 pages",
     "1 sentence only"
    ],
    1,
    "Short, high-signal messages get read on mobile."
   ],
   [
    "Which LinkedIn field most affects whether recruiters find you in search?",
    [
     "Likes on posts",
     "Headline and Experience titles/skills",
     "Banner color",
     "Connection count only"
    ],
    1,
    "LinkedIn Recruiter weights Headline and Experience heavily."
   ],
   [
    "What should you avoid in a cold outreach message?",
    [
     "Mentioning a relevant metric",
     "Generic flattery and 'Please review my resume' with zero context",
     "Linking a live demo",
     "Keeping it under 150 words"
    ],
    1,
    "Lead with value, not a generic favor request."
   ],
   [
    "What belongs in LinkedIn's 'Featured' section?",
    [
     "Blank space",
     "Your top 2-3 live demos, GitHub repos, or case studies",
     "Unrelated memes",
     "Your street address"
    ],
    1,
    "Featured links give recruiters instant proof of work."
   ]
  ]
 },
 {
  "n": 15,
  "title": "End-to-End Job Search System & Capstone Blueprint",
  "description": "Putting everything together: tracking applications, A/B testing resume variants, running a 30-day job-search sprint, and the 100-point Capstone Scorecard.",
  "topics": [
   "Building a lightweight Application & Resume Tracker",
   "A/B testing resume headlines and summaries",
   "The 30-Day AI Resume & Outreach Sprint",
   "Final 100-Point Capstone Scorecard"
  ],
  "overview": "A great resume is only part of a winning job search—consistency and feedback loops turn effort into offers. In this final module, you will assemble your complete career kit: Master Resume, Role-Tailored PDF, LinkedIn Sync, Portfolio Proof, and a 30-day tracking system that lets you A/B test and improve your callback rate scientifically.",
  "objectives": [
   "Set up a simple application tracker measuring callback rate by resume version",
   "Run controlled A/B tests on your Headline, Summary, or Project order",
   "Execute a sustainable 30-day application + outreach sprint",
   "Score your final resume against the 100-point Capstone Rubric"
  ],
  "terms": [
   [
    "Resume A/B Testing",
    "Sending Version A to 15 similar jobs and Version B to 15 similar jobs to compare callback rates.",
    "Replaces guesswork with real market data."
   ],
   [
    "Referral Pipeline",
    "Pairing online applications with 1-2 direct messages to hiring managers or alumni.",
    "Multiplies interview conversion rates 3x-5x."
   ]
  ],
  "sections": [
   {
    "t": "100-Point Capstone Self-Review Scorecard",
    "b": [
     [
      "table",
      [
       "Area",
       "Weight",
       "What 'Ready to Launch' Looks Like"
      ],
      [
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
     ]
    ]
   },
   {
    "t": "The 30-Day Job Search Execution Cadence",
    "b": [
     [
      "steps",
      [
       [
        "Week 1 (Foundation):",
        "Build Master Resume, 1-2 role templates, GitHub READMEs, and LinkedIn sync."
       ],
       [
        "Week 2 (Targeted Batch 1):",
        "Apply to 15-20 tailored roles + send 10 hiring manager/referral DMs."
       ],
       [
        "Week 3 (Review & Iterate):",
        "Check callback rate; if under 8%, Red-Team audit & A/B test top third."
       ],
       [
        "Week 4 (Scale & Interview Prep):",
        "Continue 15-20 tailored apps/week + map every resume bullet to a 2-minute interview story."
       ]
      ]
     ],
     [
      "note",
      "Practical tip",
      "Never put anything on your resume that you aren't excited to talk about for 10 minutes in an interview. Every bullet is an invitation for the interviewer to ask 'Tell me more about how you built that.'"
     ]
    ]
   },
   {
    "t": "Practical Exercise: Final Capstone Launch Check",
    "b": [
     [
      "steps",
      [
       [
        "Score your resume",
        "on the 100-point Capstone Scorecard above (aim for 85+)."
       ],
       [
        "Prepare a 2-minute STAR story",
        "for each of your top 5 bullets."
       ],
       [
        "Log your first 10 applications",
        "in a tracker with Company, Role, Date, Resume Version, and Outreach Sent."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Worked Example",
    "b": [
     [
      "h",
      "A/B Testing Two Resume Versions"
     ],
     [
      "facts",
      [
       [
        "Version A",
        "Led with 'Full-Stack Developer' headline; put AI projects at the bottom of Page 1 → 4% callback (1/25)."
       ],
       [
        "Version B",
        "Changed headline to 'AI Backend Engineer (Python, FastAPI, RAG)' and moved 2 LLM projects above older CRUD work → 16% callback (4/25)."
       ],
       [
        "Result",
        "4x lift in interviews with the exact same underlying experience—purely from better positioning."
       ]
      ]
     ]
    ]
   },
   {
    "t": "Good Habits & Common Mistakes",
    "b": [
     [
      "h",
      "Good habits to follow"
     ],
     [
      "ul",
      [
       "Review your tracker every Sunday to spot which roles and resume versions convert best.",
       "Pair every top-20 application with a polite LinkedIn DM or referral ask.",
       "Keep learning and shipping one small portfolio upgrade every month."
      ]
     ],
     [
      "h",
      "Common mistakes to watch out for"
     ],
     [
      "ul",
      [
       "Mass-applying to 50 jobs a day with zero tracking or tailoring.",
       "Forgetting to prepare deep technical explanations for your own resume bullets."
      ]
     ]
    ]
   }
  ],
  "summary": [
   "Combine a Master Resume, tailored 1-2 page PDFs, synced LinkedIn, and polished proof of work.",
   "Track applications and A/B test positioning based on real callback rates.",
   "Score 85+ on the 100-point Capstone Rubric before launching your 30-day sprint."
  ],
  "quiz": [
   [
    "How many applications per variant give a useful signal when A/B testing resumes?",
    [
     "1 application",
     "Roughly 15 to 25 similar applications per variant",
     "5000",
     "0"
    ],
    1,
    "15-25 applications per variant provides enough signal to compare callback rates."
   ],
   [
    "What should you do if a resume bullet is on Page 1?",
    [
     "Forget how it worked",
     "Be ready to explain it in a 2-minute technical/STAR story",
     "Hope nobody asks",
     "Delete it before the interview"
    ],
    1,
    "Every bullet is fair game for deep-dive interview questions."
   ],
   [
    "What is the single biggest lever when your callback rate is under 5%?",
    [
     "Changing your email address",
     "Fixing your top-third positioning, JD keyword alignment, and bullet metrics",
     "Applying faster with Easy Apply",
     "Adding more colors"
    ],
    1,
    "Positioning and quantified proof drive conversion."
   ],
   [
    "Why pair online applications with direct outreach or referrals?",
    [
     "It bypasses resume parsing entirely",
     "It significantly increases the odds a human actually reviews your profile",
     "It is required by law",
     "It shortens your resume"
    ],
    1,
    "Human referrals cut through noisy application queues."
   ],
   [
    "What score should you target on the 100-point Capstone Scorecard before a major job sprint?",
    [
     "20+",
     "85+ across formatting, keywords, metrics, proof, and LinkedIn",
     "10%",
     "Score doesn't matter"
    ],
    1,
    "Hitting 85+ ensures every major failure mode is eliminated."
   ]
  ]
 }
];
