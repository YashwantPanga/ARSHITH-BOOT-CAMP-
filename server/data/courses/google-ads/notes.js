// Lesson content of the Google Ads course, one entry per module, taken word for word from the
// "Google Ads Complete Course Notes" PDF (public/course-pdfs/google-ads). build.js turns it into the course.
export const NOTES = [
  {
    "n": 1,
    "intro": [
      "Google Ads is Google's online advertising platform. It lets a business show ads to people on Google Search, YouTube, Maps, Shopping, Gmail, and partner websites or mobile apps at the moment they look for a product, service, or answer.",
      "Traditional advertising such as TV spots or billboards interrupts a wide audience hoping a small share of viewers are interested. Search advertising works the other way around: people tell Google what they want by typing a query, and advertisers bid to appear in front of them. In most cases, you pay only when someone clicks, calls, or watches enough of a video to count as a view.",
      "This module walks through the main parts of the platform, explains how paid search sits alongside SEO, and introduces the handful of numbers you will check in almost every campaign you run."
    ],
    "objectives": [
      "Explain what Google Ads is and how pay-per-click billing works.",
      "Name the main networks and placements inside a Google Ads account.",
      "Weigh SEO against Google Ads in terms of timing, cost, and control.",
      "Tell the difference between intent-based Search ads and interest-based Display or Video ads.",
      "Compare CPC, CPM, CPV, and CPA billing models.",
      "Calculate CTR, CPC, conversion rate, and ROAS from sample campaign numbers."
    ],
    "terms": [
      [
        "PPC (Pay-Per-Click)",
        "A billing model where you pay when someone clicks your ad, not just because the ad appeared on screen.",
        "Your spend is tied directly to people visiting your site or calling your business."
      ],
      [
        "SERP (Search Engine Results Page)",
        "The results page Google shows after a query, containing both Sponsored ads and regular organic listings.",
        "Paid ads sit at the top and bottom of this page, where buyers with clear intent look first."
      ],
      [
        "CTR (Click-Through Rate)",
        "The percentage of people who click your ad after seeing it. Formula: (Clicks / Impressions) x 100.",
        "A quick sign of whether your headline matches what the searcher was looking for."
      ],
      [
        "Impression",
        "One single time your ad is shown on a results page, website, or app.",
        "Tracks reach and visibility before any click happens."
      ],
      [
        "Conversion",
        "A useful action a visitor completes after clicking an ad, such as buying a product, filling out a form, or making a phone call.",
        "Clicks alone do not pay the bills. Conversions tie ad spend to real business outcomes."
      ],
      [
        "ROAS (Return on Ad Spend)",
        "Revenue generated divided by ad spend. For example, Rs. 40,000 in sales from Rs. 10,000 in spend is a 4.0x (400%) ROAS.",
        "The standard profitability check for e-commerce and sales-focused campaigns."
      ]
    ],
    "concepts": [
      {
        "h": "1.1 What Google Ads does for a business",
        "t": [
          "Google launched AdWords in 2000 and renamed it Google Ads in 2018. Today it is the largest paid search platform in the world. Both a local bakery spending Rs. 500 a day and a national brand running large budgets use the same core system to reach people who are actively looking for something."
        ],
        "b": [
          "Fast launch: Once your campaign is approved, ads can appear at the top of search results within hours.",
          "Clear intent: You can show an ad specifically to someone typing a problem or product name right now.",
          "Flexible budget: You choose an average daily budget and can pause, edit, or stop campaigns whenever needed.",
          "Trackable results: With proper tracking, you can see which search terms, ads, and locations produced calls, leads, or sales."
        ]
      },
      {
        "h": "1.2 The Google advertising network",
        "t": [
          "Many beginners assume Google Ads only means short text ads on Google.com. In practice, one account gives access to several different channels:"
        ],
        "table": [
          [
            "Network / Channel",
            "Where ads appear",
            "Main format",
            "Common use"
          ],
          [
            "Google Search Network",
            "Google Search, Maps, Search Partners",
            "Responsive Search Ads (text and assets)",
            "High-intent leads and direct sales"
          ],
          [
            "Google Display Network (GDN)",
            "Millions of partner websites, blogs, and apps",
            "Responsive Display Ads (image and text)",
            "Awareness and website remarketing"
          ],
          [
            "YouTube and Video Partners",
            "YouTube search, watch pages, Shorts, TV",
            "Skippable, non-skippable, and Bumper video",
            "Product demos, brand recall, retargeting"
          ],
          [
            "Google Shopping",
            "Shopping tab, Search product carousel, Images",
            "Product photo, price, store name, ratings",
            "E-commerce stores with a product catalog"
          ],
          [
            "Discover and Gmail",
            "Google Discover feed, Gmail Promotions/Social",
            "Visual Demand Gen cards and carousels",
            "Mid-funnel reach and lookalike audiences"
          ],
          [
            "Google Play and Apps",
            "Search, Play Store, YouTube, AdMob apps",
            "Automated App install and engagement ads",
            "Growing mobile app installs and usage"
          ]
        ]
      },
      {
        "h": "1.3 Common pricing models",
        "t": [
          "Not every campaign bills the same way. Picking the right model keeps your spend aligned with the goal of the campaign."
        ],
        "table": [
          [
            "Model",
            "Full name",
            "When you are charged",
            "Typical campaigns"
          ],
          [
            "CPC",
            "Cost Per Click",
            "When a user clicks your ad or call button",
            "Search, Shopping, Display traffic"
          ],
          [
            "CPM / vCPM",
            "Cost Per 1,000 Impressions",
            "When your ad is shown (or viewable) 1,000 times",
            "Display awareness, YouTube reach"
          ],
          [
            "CPV",
            "Cost Per View",
            "When a viewer watches 30 seconds (or full length if shorter) or interacts",
            "YouTube Video views"
          ],
          [
            "CPA",
            "Cost Per Acquisition",
            "Optimized for conversions; billed via clicks or impressions",
            "Lead generation, sales, app installs"
          ]
        ]
      },
      {
        "h": "1.4 SEO and Google Ads side by side",
        "t": [
          "SEO and Google Ads are not enemies. Most healthy businesses use paid ads for immediate traffic and fast testing while building steady organic rankings through SEO over time."
        ],
        "table": [
          [
            "Factor",
            "SEO (Organic)",
            "Google Ads (Paid)"
          ],
          [
            "Time to see results",
            "Slow (often 3 to 12 months)",
            "Fast (hours after approval)"
          ],
          [
            "Page position",
            "Below Sponsored ads and local map pack",
            "Top and bottom slots marked Sponsored"
          ],
          [
            "How you pay",
            "Time, content, and technical site work",
            "Direct media spend (CPC, CPM, CPA)"
          ],
          [
            "Message control",
            "Driven by Google's ranking system",
            "Direct control over keywords, copy, and landing pages"
          ],
          [
            "If you stop paying",
            "Rankings usually stay for a while",
            "Traffic stops as soon as campaigns pause"
          ],
          [
            "Testing speed",
            "Slow to test title or offer changes",
            "Easy to test multiple headlines and pages"
          ]
        ]
      }
    ],
    "flow": {
      "h": "How a Search Query Turns into Revenue",
      "t": [
        "Every profitable search campaign follows the same six-step sequence from the moment a customer types a query to the final recorded sale."
      ],
      "steps": [
        [
          "User searches",
          "Someone types a query such as 'emergency plumber near me' into Google."
        ],
        [
          "Real-time auction",
          "Within milliseconds, Google compares eligible ads using bid, ad quality, expected assets, and search context."
        ],
        [
          "Impression",
          "The winning ads appear above or below organic results with a Sponsored label."
        ],
        [
          "Click",
          "A user clicks the headline or taps the call button. On CPC bidding, the advertiser is charged for that click."
        ],
        [
          "Landing page",
          "The visitor lands on a relevant, fast mobile page with a clear offer and easy contact form or checkout."
        ],
        [
          "Conversion tracking",
          "The visitor books or buys. Google Ads and GA4 record the event so future bidding can improve."
        ]
      ],
      "tip": "All six steps have to line up. Good keywords cannot rescue a slow, confusing landing page."
    },
    "lab": {
      "h": "Reading a Live Google Search Results Page",
      "steps": [
        [
          "Open an incognito browser window and go to google.com.",
          "Incognito stops your own past searches from skewing what you see."
        ],
        [
          "Search a buying query such as 'best CRM software for small business' or 'buy running shoes online'.",
          "Note how commercial queries trigger Shopping carousels and several Sponsored text ads."
        ],
        [
          "Look closely at the top Sponsored ad.",
          "Identify the Sponsored label, display URL, headline, description, sitelinks, and any callouts or ratings."
        ],
        [
          "Now search an informational query like 'how to tie a necktie'.",
          "Compare the ad count. When commercial intent is low, Google shows far fewer ads."
        ]
      ]
    },
    "example": {
      "title": "Is Google Ads profitable for a local dental clinic?",
      "scenario": "A dental clinic runs Search ads for 'teeth whitening near me' with a monthly budget of Rs. 30,000.",
      "result": "Even at Rs. 60 per click, a solid landing page and timely phone follow-up produce a 4x return on ad spend.",
      "rows": [
        [
          "Average CPC",
          "Rs. 60 per click → 500 clicks (30,000 / 60)"
        ],
        [
          "Landing page conversion rate",
          "8% book a consultation → 40 leads"
        ],
        [
          "Cost per lead (CPL)",
          "Rs. 30,000 / 40 leads = Rs. 750 per lead"
        ],
        [
          "Lead-to-patient close rate",
          "25% become paying patients → 10 patients"
        ],
        [
          "Revenue",
          "10 patients x Rs. 12,000 treatment value = Rs. 1,20,000"
        ],
        [
          "ROAS",
          "Rs. 1,20,000 / Rs. 30,000 = 4.0x (400%)"
        ],
        [
          "Net profit before clinic ops",
          "Rs. 1,20,000 - Rs. 30,000 = Rs. 90,000"
        ]
      ]
    },
    "best": [
      "Start with a clear business goal: Decide whether you need calls, qualified leads, online orders, or brand awareness before opening the campaign builder.",
      "Think beyond a single click: High-intent Search ads capture demand, while Display or YouTube remarketing brings back visitors who needed more time.",
      "Share paid search data with SEO: Export search terms that actually convert in Google Ads and use them to plan organic content.",
      "Judge campaigns on conversions: Clicks and impressions tell you about traffic, not profit. Track leads, sales, and cost per conversion."
    ],
    "mistakes": [
      "Sending ads to a weak offer or generic page: Leads to quick bounces and wasted budget. Always link to a mobile-friendly page that matches the query.",
      "Writing vague social-style headlines for Search: People searching Google want specific answers, pricing, or clear next steps.",
      "Chasing cheap clicks: Low CPC means little if visitors never buy. Watch CPA and ROAS instead.",
      "Pausing a new campaign after two days: Automated bidding and ad delivery need at least a week or two of real data before you draw firm conclusions."
    ],
    "takeaways": [
      "Google Ads is an intent-driven advertising platform spanning Search, Display, YouTube, Shopping, Discover, Gmail, and Apps.",
      "The four core billing models are CPC (clicks), CPM (1,000 impressions), CPV (video views), and CPA optimization (conversions).",
      "Paid Search brings immediate reach and testing speed; SEO builds lasting organic traffic over time.",
      "Always tie CTR, CPC, conversion rate, and customer value together before increasing spend."
    ],
    "quiz": [
      [
        "In standard Google Search Ads using Pay-Per-Click (PPC), when are you charged?",
        [
          "Every time someone searches a related word",
          "When a user clicks your ad",
          "Once per day regardless of traffic",
          "Only after a customer completes a purchase"
        ],
        1,
        "Under PPC (CPC) billing, you pay when someone clicks your ad."
      ],
      [
        "Which Google Ads network shows visual image ads across third-party websites, blogs, and mobile apps?",
        [
          "Google Search Network",
          "Google Display Network (GDN)",
          "Google Business Profile",
          "Google Merchant Center"
        ],
        1,
        "The Google Display Network covers partner websites and mobile apps."
      ],
      [
        "An ad receives 40 clicks from 1,000 impressions. What is its Click-Through Rate (CTR)?",
        [
          "0.4%",
          "2.5%",
          "4.0%",
          "40%"
        ],
        2,
        "CTR = (40 / 1,000) x 100 = 4.0%."
      ],
      [
        "You spend Rs. 20,000 on Google Ads and generate Rs. 1,00,000 in tracked revenue. What is your ROAS?",
        [
          "2.0x",
          "4.0x",
          "5.0x",
          "20%"
        ],
        2,
        "ROAS = 1,00,000 / 20,000 = 5.0x (500%)."
      ],
      [
        "Which statement best compares SEO and Google Ads?",
        [
          "SEO gives instant top placement overnight",
          "Google Ads traffic continues forever after pausing",
          "Google Ads gives fast, controllable visibility while SEO builds long-term organic traffic",
          "You cannot run SEO and Google Ads on the same domain"
        ],
        2,
        "Paid ads work immediately while you pay; SEO compounds gradually over time."
      ]
    ],
    "refs": [
      [
        "Google Ads Help: Your Guide to Google Ads",
        "https://support.google.com/google-ads/answer/6146252?hl=en"
      ],
      [
        "Google Skillshop: Google Ads Certifications",
        "https://skillshop.withgoogle.com/"
      ]
    ],
    "title": "Introduction to Google Ads",
    "description": "A practical starting point covering how pay-per-click (PPC) advertising works, where Google Ads appear, common billing models, how paid search differs from SEO, and the basic math used to judge whether a campaign is profitable.",
    "topics": [
      "What Google Ads and PPC marketing are",
      "Search intent vs interruptive advertising",
      "The Google advertising network",
      "Pricing models (CPC, CPM, CPV, CPA)",
      "SEO compared with Google Ads",
      "Basic campaign math and careers"
    ]
  },
  {
    "n": 2,
    "intro": [
      "Rushing through account setup leads to two mistakes that are hard or impossible to undo later. First, billing country, time zone, and currency are permanently locked once submitted on an account. Second, new signups often land in Smart Mode, which hides keyword match types, negative keywords, and full bidding controls.",
      "Follow the sequence below to set up a clean, properly owned account with 2-Step Verification, accurate tax details, and full Expert Mode access before spending any money."
    ],
    "objectives": [
      "Create a dedicated business Google Account with 2-Step Verification turned on.",
      "Verify billing country, time zone, and currency correctly the first time.",
      "Tell the difference between Automatic payments, Manual payments, and Monthly invoicing.",
      "Sign up for Google Ads without publishing a rushed starter campaign.",
      "Enter accurate business details, tax ID (such as GSTIN in India), and Payments Profile info.",
      "Switch from Smart Mode to Expert Mode and confirm your 10-digit Customer ID."
    ],
    "terms": [
      [
        "Google Account",
        "Your main Google login used across Google Ads, GA4, Tag Manager, and Merchant Center.",
        "Keeping it on a company-owned email prevents losing access when staff or agencies change."
      ],
      [
        "Customer ID (CID)",
        "A unique 10-digit ID shown in XXX-XXX-XXXX format in the top-right corner of Google Ads.",
        "Needed for support requests, Manager Account linking, and billing checks."
      ],
      [
        "Payments Profile",
        "A legal billing record (12-digit ID) storing business name, address, tax ID, and payment methods.",
        "Controls how invoices are issued and what tax details appear on them."
      ],
      [
        "Smart Mode",
        "A simplified signup interface built mostly around automated Smart Campaigns.",
        "Hides keyword controls, manual bidding, and detailed reports."
      ],
      [
        "Expert Mode",
        "The full Google Ads interface with all campaign types, targeting, scripts, and reports.",
        "Required for proper day-to-day campaign management."
      ],
      [
        "2-Step Verification (2SV)",
        "An extra sign-in check using a phone prompt or authenticator app in addition to your password.",
        "Protects ad spend and account data from unauthorized access."
      ]
    ],
    "concepts": [
      {
        "h": "2.1 Billing options: Automatic, Manual, and Monthly Invoicing",
        "table": [
          [
            "Billing option",
            "How charges work",
            "Best suited for",
            "Watch out for"
          ],
          [
            "Automatic payments (postpay)",
            "Google charges your card when you hit a payment threshold or after 30 days",
            "Most small and mid-sized businesses",
            "Keep enough card limit so ads do not pause"
          ],
          [
            "Manual payments (prepay)",
            "You add funds in advance (card, UPI, net banking where available); spend deducts from balance",
            "Beginners, tight budgets, many local Indian accounts",
            "Ads stop immediately when balance reaches zero"
          ],
          [
            "Monthly invoicing",
            "Google gives a credit line and sends a monthly invoice (often net-30)",
            "Larger advertisers spending consistently at scale",
            "Requires credit review and approval"
          ]
        ]
      },
      {
        "h": "2.2 Account type: Organization vs Individual",
        "t": [
          "During Payments Profile setup, you choose either Organization (registered company, LLP, partnership, or GST-registered sole proprietor) or Individual. This choice affects which verification documents Google asks for and how tax invoices are generated."
        ],
        "b": [
          "Organization: Recommended for registered businesses and agencies that claim GST or VAT invoices.",
          "Individual: Useful for freelancers, personal sites, or students practicing without a registered business.",
          "Document match: Make sure your legal name matches your PAN, GSTIN, EIN, or bank statement so Advertiser Verification passes smoothly."
        ]
      },
      {
        "h": "2.3 Smart Mode compared with Expert Mode",
        "table": [
          [
            "Feature",
            "Smart Mode",
            "Expert Mode"
          ],
          [
            "Campaign types",
            "Smart Campaigns only",
            "Search, Display, Video, Shopping, PMax, Demand Gen, App"
          ],
          [
            "Keywords and negatives",
            "Basic keyword themes",
            "Exact, Phrase, Broad, plus campaign and shared negative lists"
          ],
          [
            "Bidding control",
            "Mostly automated",
            "Manual CPC, Max Clicks, tCPA, tROAS, portfolio strategies"
          ],
          [
            "Audiences and placements",
            "Minimal",
            "Full segments, remarketing, placements, demographics"
          ],
          [
            "Reporting",
            "Simple overview cards",
            "Report Editor, Search Terms, Auction Insights, Experiments"
          ]
        ]
      },
      {
        "h": "2.4 First-login verification checklist",
        "table": [
          [
            "Check",
            "Where to look",
            "Expected state before launch"
          ],
          [
            "10-digit Customer ID",
            "Top-right header (XXX-XXX-XXXX)",
            "Saved in your onboarding notes"
          ],
          [
            "Country, time zone, currency",
            "Admin > Account settings",
            "Matches local hours and billing currency"
          ],
          [
            "Payments Profile info",
            "Billing > Settings",
            "Legal name, address, and tax ID match official records"
          ],
          [
            "Payment method",
            "Billing > Summary / Settings",
            "Primary card, UPI mandate, or prepaid funds active"
          ],
          [
            "Advertiser Verification",
            "Billing > Advertiser verification",
            "Documents submitted early to avoid sudden pauses"
          ],
          [
            "Auto-tagging (GCLID)",
            "Admin > Account settings",
            "Turned ON for GA4 and conversion tracking"
          ]
        ]
      }
    ],
    "flow": {
      "h": "Eight-Stage Account Setup Order",
      "t": [
        "Work through these eight steps in sequence so you avoid locked billing mistakes and accidental ad spend."
      ],
      "steps": [
        [
          "Google Account",
          "Go to accounts.google.com/signup, create a dedicated business email, verify your phone, and enable 2-Step Verification."
        ],
        [
          "Start Google Ads signup",
          "Open ads.google.com, click Start now, and sign in with that business Google Account."
        ],
        [
          "Skip premature campaign creation",
          "Choose 'Skip campaign creation' or 'Create an account without a campaign' so nothing goes live before tracking is ready."
        ],
        [
          "Set permanent account details",
          "Confirm Billing Country, Time Zone, and Currency carefully. These three cannot be changed later on this account."
        ],
        [
          "Choose billing method",
          "Pick Automatic payments or Manual payments (prepay) and add your payment method."
        ],
        [
          "Complete Payments Profile",
          "Select Organization or Individual, enter your legal business name, address, and Tax ID (such as GSTIN), and submit."
        ],
        [
          "Switch to Expert Mode",
          "If the interface opens in Smart Mode, go to Settings or Tools and choose 'Switch to Expert Mode'."
        ],
        [
          "Check your full dashboard",
          "Confirm your 10-digit Customer ID, left-hand navigation menu, and ensure no unwanted campaign is active."
        ]
      ],
      "tip": "If your region forces you to draft a starter Smart Campaign during signup, enter a tiny daily budget, finish setup, pause that campaign right away, and then switch to Expert Mode."
    },
    "lab": {
      "h": "Setting Up a Clean Account from Scratch",
      "steps": [
        [
          "Create a business Google Account at accounts.google.com/signup.",
          "Choose 'For work or my business', add a recovery email, and verify your phone number."
        ],
        [
          "Turn on 2-Step Verification at myaccount.google.com/security.",
          "Add Google Authenticator or phone prompts before linking billing."
        ],
        [
          "Open ads.google.com in an incognito window and click Start now.",
          "Incognito avoids accidentally registering under a personal Gmail account."
        ],
        [
          "Select 'Create an account without a campaign' when prompted.",
          "Look below the main button for the smaller link to skip setup or switch to Expert Mode."
        ],
        [
          "Confirm Country, Time Zone, and Currency.",
          "For India: India, (GMT+05:30) India Standard Time, and INR. Double-check before submitting."
        ],
        [
          "Fill in your Payments Profile and Tax details.",
          "Choose Organization or Individual, add your legal name, address, and GSTIN if applicable."
        ],
        [
          "Confirm Expert Mode navigation.",
          "Make sure Campaigns, Goals, Tools, Billing, and Admin all appear in the left rail."
        ],
        [
          "Record your Customer ID.",
          "Save the XXX-XXX-XXXX number and check that zero campaigns are currently spending."
        ]
      ]
    },
    "example": {
      "title": "Onboarding a new gym chain (NovaFit Studio, Hyderabad)",
      "scenario": "An agency prepares a new Google Ads account for NovaFit Studio so the client keeps full ownership.",
      "result": "No accidental spend at launch, proper GST invoices from month one, and a full Expert Mode workspace ready for Module 6.",
      "rows": [
        [
          "Login email",
          "marketing@novafitstudio.in (client-owned, 2SV enabled)"
        ],
        [
          "Country / Time zone / Currency",
          "India / GMT+05:30 IST / INR"
        ],
        [
          "Payments Profile",
          "Organization: NovaFit Fitness Pvt. Ltd. with GSTIN"
        ],
        [
          "First campaign rule",
          "Kept paused until GA4 and conversion tracking are verified"
        ]
      ]
    },
    "best": [
      "Keep ownership with the business: Register the account under the company's own email and payment method, not a freelancer's personal Gmail.",
      "Turn on Auto-tagging early: Check Admin > Account settings to confirm Auto-tagging (GCLID) is enabled for accurate attribution.",
      "Add a second Admin user: Invite a trusted backup company email with Admin access to prevent lockouts.",
      "Submit Advertiser Verification promptly: Completing identity checks early avoids sudden pauses when deadlines arrive."
    ],
    "mistakes": [
      "Choosing the wrong currency or time zone: Causes extra currency conversion fees and confusing hourly reports. Always double-check before clicking Submit.",
      "Staying in Smart Mode: Hides negative keywords, exact match controls, and real reporting. Switch to Expert Mode right away.",
      "Publishing a draft campaign during signup: Wastes budget on broad queries before tracking is installed. Skip setup or pause immediately.",
      "Name mismatch in Payments Profile: A legal name that differs from tax records delays Advertiser Verification."
    ],
    "takeaways": [
      "Follow the safe order: Google Account, 2SV, Ads signup, skip starter campaign, business info, billing, Expert Mode, dashboard check.",
      "Billing country, time zone, and currency are permanent once submitted.",
      "Always keep primary ownership and billing under the business's own account.",
      "Switch to Expert Mode before building real campaigns."
    ],
    "quiz": [
      [
        "Which three settings cannot be changed after creating a Google Ads account?",
        [
          "Campaign name, ad text, daily budget",
          "Billing country, time zone, and currency",
          "Account email, password, phone number",
          "Sitelinks, callouts, structured snippets"
        ],
        1,
        "Billing country, time zone, and currency are locked permanently after setup."
      ],
      [
        "Why should advertisers switch from Smart Mode to Expert Mode?",
        [
          "Expert Mode costs less per click automatically",
          "Expert Mode gives access to all campaign types, match types, negative keywords, and full reports",
          "Smart Mode cannot accept credit cards",
          "Expert Mode skips policy review"
        ],
        1,
        "Expert Mode exposes full campaign, targeting, bidding, and reporting tools."
      ],
      [
        "What does a Google Payments Profile store?",
        [
          "Only ad headlines and descriptions",
          "Legal name, address, tax details, payment methods, and 12-digit profile ID",
          "Your GA4 event list",
          "Your negative keyword lists"
        ],
        1,
        "It holds the legal, tax, and payment details used for Google Ads billing."
      ],
      [
        "How is a Google Ads Customer ID (CID) formatted?",
        [
          "8 letters",
          "10 digits (XXX-XXX-XXXX)",
          "16 credit card digits",
          "Email address"
        ],
        1,
        "Every Google Ads account has a 10-digit CID displayed as XXX-XXX-XXXX."
      ],
      [
        "Who should hold primary Admin and billing ownership of a business Google Ads account?",
        [
          "An external freelancer's personal Gmail",
          "The business itself via a dedicated company email with 2-Step Verification",
          "Any shared public email without 2SV",
          "A competitor's Manager Account"
        ],
        1,
        "The business should always control its own account and historical data."
      ]
    ],
    "refs": [
      [
        "Google Account Help: Create a Google Account",
        "https://support.google.com/accounts/answer/27441?hl=en"
      ],
      [
        "Google Ads Help: Create a Google Ads Account",
        "https://support.google.com/google-ads/answer/6366720?hl=en"
      ],
      [
        "Google Ads Help: Add a Payment Method",
        "https://support.google.com/google-ads/answer/2375375?hl=en"
      ]
    ],
    "title": "Google Account Registration and Ads Account Creation",
    "description": "A step-by-step setup guide covering business Google Account creation, 2-Step Verification, skipping forced starter campaigns, locking in the right country, time zone, and currency, configuring billing, and switching to Expert Mode.",
    "topics": [
      "Creating a Google Account and 2-Step Verification",
      "Signing up at ads.google.com",
      "Creating an account without launching a campaign",
      "Permanent settings: country, time zone, and currency",
      "Billing options and Payments Profile",
      "Smart Mode vs Expert Mode",
      "Checking your dashboard on first login"
    ]
  },
  {
    "n": 3,
    "intro": [
      "When you first open Expert Mode, the dashboard can feel crowded with tabs, columns, and filters. It gets much easier once you see that everything fits under five main menus on the left side: Campaigns, Goals, Tools, Billing, and Admin.",
      "Underneath those menus sits a straightforward hierarchy: Account > Campaign > Ad Group > Keywords/Audiences and Ads. Good structure is not just about neat folders. It decides where budgets go, how closely your ads match user queries, and how cleanly Google's bidding system learns."
    ],
    "objectives": [
      "Find common settings quickly across the five left-hand menus.",
      "Know when to create a separate campaign versus a separate ad group.",
      "Group related keywords into focused Single-Theme Ad Groups (STAGs).",
      "Describe the roles of Account, Campaign, Ad Group, and Keyword/Ad levels.",
      "Use consistent naming conventions that stay readable as accounts grow."
    ],
    "terms": [
      [
        "Campaign",
        "The top operational container holding daily budget, location, language, network, bidding strategy, and campaign type.",
        "Controls where, when, and how much you spend."
      ],
      [
        "Ad Group",
        "A focused sub-folder inside a campaign holding closely related keywords or audiences and matching ads.",
        "Keeps headlines aligned with the specific keywords inside that group."
      ],
      [
        "Shared Library",
        "Reusable lists stored under Tools, including negative keywords, placement exclusions, shared budgets, and brand lists.",
        "Lets you update multiple campaigns from one place."
      ],
      [
        "STAG (Single-Theme Ad Group)",
        "A group of roughly 5 to 15 related keywords sharing one clear buyer intent and landing page.",
        "Keeps ad copy sharp while giving Smart Bidding enough data."
      ],
      [
        "Date Range Selector",
        "The top-right control deciding which time window every table and chart shows.",
        "Prevents reading outdated numbers or making decisions off a single slow morning."
      ],
      [
        "Columns and Segments",
        "Table controls that let you add metrics (like Search Impression Share) and split rows by device, day, or network.",
        "Helps spot weak segments or wasted spend quickly."
      ]
    ],
    "concepts": [
      {
        "h": "3.1 The five left-hand navigation menus",
        "table": [
          [
            "Menu",
            "Main pages inside",
            "When you use it"
          ],
          [
            "Campaigns",
            "Overview, Recommendations, Insights and Reports, Campaigns, Ad Groups, Ads, Assets, Keywords",
            "Daily monitoring, editing ads, adjusting bids and budgets"
          ],
          [
            "Goals",
            "Conversions Summary, Value Rules, Custom Variables, Attribution",
            "Checking tracking health and setting primary conversion goals"
          ],
          [
            "Tools",
            "Keyword Planner, Reach Planner, Shared Library, Asset Studio, Bulk Actions, Scripts, Data Manager",
            "Research, negative lists, bulk changes, automation"
          ],
          [
            "Billing",
            "Summary, Billing Activity, Documents/Invoices, Promotions, Advertiser Verification, Settings",
            "Adding funds, downloading tax invoices, checking alerts"
          ],
          [
            "Admin",
            "Account Settings, Access and Security, Linked Accounts (GA4, Merchant, YouTube), Notifications",
            "User permissions, auto-tagging, product links"
          ]
        ]
      },
      {
        "h": "3.2 Practical naming conventions",
        "t": [
          "Avoid names like 'Campaign 1' or 'New Test'. Simple prefixes make filtering and team handoffs much faster."
        ],
        "b": [
          "Campaign: [Channel] | [Region] | [Product/Service] | [Goal/Bid]. Example: SRCH | IN-HYD | Dental-Implants | tCPA",
          "Ad Group: [Theme] | [Match]. Example: Implants-Cost | Exact+Phrase",
          "Video / Display: VID | IN | Brand-Awareness | YouTube-InStream"
        ]
      },
      {
        "h": "3.3 When to split into separate campaigns",
        "t": [
          "Create a new campaign whenever you need separate control over any of these campaign-level settings:"
        ],
        "b": [
          "Daily budget: To guarantee spend for a higher-margin service without cheaper terms absorbing it.",
          "Location or language: For example, Hindi ads in Delhi versus English ads in Bengaluru.",
          "Network or campaign type: Keep Search and Display in separate campaigns rather than mixing them.",
          "Bidding target: Brand terms convert cheaply and should have different targets than non-brand campaigns."
        ]
      }
    ],
    "flow": {
      "h": "Three-Layer Account Hierarchy",
      "t": [
        "Settings cascade cleanly from the account level down to individual ads and keywords."
      ],
      "steps": [
        [
          "Account layer",
          "Holds email access, billing profile, time zone, currency, 10-digit Customer ID, and links to GA4 or Merchant Center."
        ],
        [
          "Campaign layer",
          "Controls budget, location, language, network, bidding strategy, and campaign type (such as Search or PMax)."
        ],
        [
          "Ad Group layer",
          "Clusters keywords with one clear intent. Example under Dental Implants: 'Implants Cost', 'Best Implant Dentist', 'Same-Day Implants'."
        ],
        [
          "Keywords, audiences, and ads",
          "Keywords trigger Responsive Search Ads (up to 15 headlines, 4 descriptions) with assets leading to a matching landing page."
        ]
      ],
      "tip": "Simple rule: if a keyword needs a different daily budget, city, or language, give it a new campaign. If it needs a different headline or landing page, give it a new ad group."
    },
    "lab": {
      "h": "Five-Minute Dashboard Orientation",
      "steps": [
        [
          "Check the Date Range selector first.",
          "Switch to 'Last 30 days' so you do not overreact to one slow morning."
        ],
        [
          "Go to Campaigns > Campaigns and open Columns > Modify columns.",
          "Add Conversions, Cost/conv., Conv. rate, Search impr. share, and Search lost IS (budget)."
        ],
        [
          "Open Admin > Account settings and check Auto-tagging.",
          "Confirm 'Tag the URL that people click through from my ad' is enabled."
        ],
        [
          "Bookmark Tools > Shared library > Exclusion lists > Negative keyword lists.",
          "Keep at least one universal negative list ready (such as free, jobs, salary, pdf)."
        ]
      ]
    },
    "example": {
      "title": "Structuring an e-commerce footwear store",
      "scenario": "A sneaker store in India sells Running Shoes, Formal Shoes, and Kids Shoes in Mumbai and Bengaluru.",
      "result": "Each product category gets its own budget, relevant ad copy, and matching landing page, improving both Quality Score and ROAS.",
      "rows": [
        [
          "Campaign 1 (Search - Brand)",
          "Keywords: [brand name], [brand shoes] to protect branded searches cheaply."
        ],
        [
          "Campaign 2 (Search - Running)",
          "Ad Groups: Trail Running, Marathon Shoes, Women Running."
        ],
        [
          "Campaign 3 (Search - Formal)",
          "Ad Groups: Leather Oxford, Derby Shoes, Loafers."
        ],
        [
          "Campaign 4 (PMax / Shopping)",
          "Merchant Center feed covering the full catalog, including Kids Shoes."
        ]
      ]
    },
    "best": [
      "Separate Brand and Non-Brand: Branded searches convert at much lower CPAs and make non-brand performance look artificially strong if combined.",
      "Use Single-Theme Ad Groups: Cluster keywords around one tight intent so headlines match what users type.",
      "Save custom column presets: A saved 'Weekly Review' column layout saves repetitive clicks during audits.",
      "Avoid extreme fragmentation: Creating hundreds of one-keyword ad groups (SKAGs) splits conversion data too thinly for modern Smart Bidding."
    ],
    "mistakes": [
      "Putting every product into one ad group: Produces generic ads, mismatched landing pages, and higher CPCs.",
      "Mixing Search and Display in one campaign: Display clicks dilute Search reporting and eat high-intent budget.",
      "Ignoring the Date Range picker: Checking 'Today' ignores conversion lag and leads to poor bid changes.",
      "Inconsistent campaign naming: Makes reporting slow and confusing for anyone else reading the account."
    ],
    "takeaways": [
      "Five menus run the workspace: Campaigns, Goals, Tools, Billing, and Admin.",
      "The standard hierarchy is Account > Campaign > Ad Group > Keywords/Ads.",
      "Split campaigns for budgets, regions, languages, or networks; split ad groups for themes and landing pages.",
      "Clean naming conventions and saved columns keep weekly audits simple."
    ],
    "quiz": [
      [
        "At which level do you set average daily budget and geographic targeting?",
        [
          "Ad level",
          "Keyword level",
          "Campaign level",
          "Billing document level"
        ],
        2,
        "Daily budgets, locations, languages, bidding, and networks sit at the Campaign level."
      ],
      [
        "Under which main menu do you find Keyword Planner and Shared Library?",
        [
          "Billing",
          "Tools",
          "Admin",
          "Overview"
        ],
        1,
        "Keyword Planner, Shared Library, and Bulk Actions live inside Tools."
      ],
      [
        "Why should branded keywords be kept in a separate campaign from non-branded keywords?",
        [
          "Google bans brand keywords in generic campaigns",
          "Brand searches convert cheaply and distort non-brand CPA/ROAS if blended",
          "Brand keywords cost 10x more",
          "Negative keywords only work on brand campaigns"
        ],
        1,
        "Separating them gives an honest picture of non-brand acquisition performance."
      ],
      [
        "What is a Single-Theme Ad Group (STAG)?",
        [
          "Putting your whole website into one ad group",
          "Grouping closely related keywords sharing one clear buyer intent and landing page",
          "Only running Display ads",
          "Using only one headline per ad"
        ],
        1,
        "STAGs balance sharp ad relevance with enough conversion data for Smart Bidding."
      ],
      [
        "Where do you manage user access permissions and linked GA4 or Merchant Center accounts?",
        [
          "Campaigns",
          "Billing",
          "Admin",
          "Asset Studio"
        ],
        2,
        "Access and Security, Account Settings, and Linked Accounts live in Admin."
      ]
    ],
    "refs": [
      [
        "Google Ads Help: About Your Account Organization",
        "https://support.google.com/google-ads/answer/1704396?hl=en"
      ],
      [
        "Google Ads Help: Your Guide to Google Ads",
        "https://support.google.com/google-ads/answer/6146252?hl=en"
      ]
    ],
    "title": "Google Ads Dashboard and Campaign Structure",
    "description": "A clear walkthrough of the five left-hand navigation menus (Campaigns, Goals, Tools, Billing, Admin) and the three-layer hierarchy (Account, Campaign, Ad Group) that keeps budgets organized and ads relevant.",
    "topics": [
      "The left-hand navigation rail",
      "Campaigns, Goals, Tools, Billing, and Admin",
      "Three-layer account hierarchy",
      "What settings live at each level",
      "Practical naming conventions",
      "Single-Theme Ad Groups (STAGs)"
    ]
  },
  {
    "n": 4,
    "intro": [
      "Every time you click '+ New campaign', Google Ads asks for two choices: a campaign objective and a campaign type. Picking the wrong pair sets defaults that work against your goal. For instance, selecting Awareness for a local dentist who needs phone calls steers bidding toward impressions instead of booked visits.",
      "This module compares the main campaign objectives and all seven campaign types so you can match budget to buyer intent rather than turning on channels blindly."
    ],
    "objectives": [
      "List all 8 Google Ads campaign objectives and what they influence.",
      "Compare Search, Performance Max, Shopping, Demand Gen, Display, Video, and App campaigns.",
      "Build a realistic campaign mix for a local, SaaS, or e-commerce business.",
      "Know when to pick 'Create a campaign without a goal's guidance'.",
      "Match top-, middle-, and bottom-funnel goals to suitable campaign types."
    ],
    "terms": [
      [
        "Campaign Objective",
        "The main outcome you choose at setup (Sales, Leads, Traffic, and so on) that filters suggested settings and bidding options.",
        "Points campaign defaults toward the outcome you care about."
      ],
      [
        "Performance Max (PMax)",
        "A goal-based automated campaign covering Search, Shopping, YouTube, Display, Discover, Gmail, and Maps from one budget.",
        "Scales well once you have solid conversion tracking and strong creative assets."
      ],
      [
        "Demand Gen",
        "A visual campaign running on YouTube (including Shorts), Discover, and Gmail to reach mid-funnel buyers.",
        "Replaced Discovery campaigns and supports lookalike segments."
      ],
      [
        "App Campaign",
        "An automated campaign promoting iOS or Android installs and in-app events across Search, Play, YouTube, and Display.",
        "Simplifies mobile app acquisition using store listings and simple asset sets."
      ],
      [
        "Local Store Visits",
        "An objective optimizing for physical visits, direction clicks, and calls through a linked Google Business Profile.",
        "Connects online spend to offline walk-in traffic."
      ]
    ],
    "concepts": [
      {
        "h": "4.1 Comparing the 7 core campaign types",
        "table": [
          [
            "Campaign type",
            "Main channels",
            "Targeting signal",
            "Funnel stage",
            "Main strength"
          ],
          [
            "Search",
            "Google Search and Partners",
            "Keywords and intent",
            "Bottom (high intent)",
            "Strongest conversion rate for active demand"
          ],
          [
            "Performance Max",
            "All 6 Google channels",
            "Conversion goals and signals",
            "Full-funnel",
            "Cross-channel reach from one campaign"
          ],
          [
            "Shopping (Standard)",
            "Shopping tab and Search",
            "Merchant Center feed",
            "Bottom (e-commerce)",
            "Shows photo and price before the click"
          ],
          [
            "Demand Gen",
            "YouTube, Shorts, Discover, Gmail",
            "Audiences and lookalikes",
            "Middle",
            "Visual creative built for social-style feeds"
          ],
          [
            "Display",
            "Partner websites and apps",
            "Audiences, topics, placements",
            "Top / Remarketing",
            "Low-CPM reach and simple remarketing"
          ],
          [
            "Video",
            "YouTube and Video Partners",
            "Demographics, interests, topics",
            "Top / Middle / Action",
            "Product demos and storytelling"
          ],
          [
            "App",
            "Search, Play, YouTube, GDN",
            "Automated app signals",
            "Install / Engagement",
            "Pulls listings automatically from app stores"
          ]
        ]
      },
      {
        "h": "4.2 The 8 campaign objectives in Google Ads",
        "t": [
          "When creating a new campaign, Google offers eight starting objectives:"
        ],
        "b": [
          "Sales: Online orders, phone sales, or checkout completions.",
          "Leads: Form submissions, demo bookings, calls, or qualified CRM leads.",
          "Website traffic: Sending visitors to product, pricing, or article pages.",
          "Product and brand consideration: Encouraging people to explore options on Display or YouTube.",
          "Brand awareness and reach: Broad exposure and recall across visual placements.",
          "App promotion: Installs, pre-registrations, and in-app actions.",
          "Local store visits and promotions: Walk-ins, directions, and local calls via Google Maps.",
          "Create a campaign without a goal's guidance: Shows all campaign types and advanced settings with no hidden defaults."
        ]
      }
    ],
    "flow": {
      "h": "Quick Decision Flow: Choosing a Campaign Type",
      "t": [
        "Start from how your customers already shop before assigning budget."
      ],
      "steps": [
        [
          "Active search demand?",
          "If people already search Google for your product or service, start with Search."
        ],
        [
          "Physical e-commerce catalog?",
          "If you sell products with prices and stock in Merchant Center, add Shopping or Performance Max."
        ],
        [
          "Need visual storytelling?",
          "To introduce a product people are not searching for yet, use Demand Gen or Video."
        ],
        [
          "Bringing back past visitors?",
          "Use Display or Demand Gen remarketing to re-engage warm site visitors."
        ],
        [
          "Promoting a mobile app?",
          "Use an App campaign linked to Google Play or the App Store."
        ]
      ],
      "tip": "Many experienced buyers choose 'Create a campaign without a goal's guidance' so every toggle and bidding option stays visible."
    },
    "lab": {
      "h": "Allocating a Balanced Budget Across Channels",
      "steps": [
        [
          "Put 70% to 80% into high-intent bottom-funnel campaigns first.",
          "Use Search, Standard Shopping, or PMax to capture profitable baseline conversions."
        ],
        [
          "Reserve 10% to 15% for remarketing.",
          "Re-engage past visitors and cart abandoners through Display or Demand Gen."
        ],
        [
          "Add 10% to 15% for prospecting once core CPA/ROAS works.",
          "YouTube and Demand Gen help grow awareness and future branded searches."
        ]
      ]
    },
    "example": {
      "title": "Three ways to spend Rs. 1,00,000 per month",
      "scenario": "How three different business types allocate the exact same monthly budget.",
      "result": "Every rupee matches buyer intent and sales cycle instead of spreading thinly across all seven campaign types.",
      "rows": [
        [
          "B2B SaaS startup",
          "Rs. 75k Search (software terms) + Rs. 15k Remarketing (Display/Demand Gen) + Rs. 10k Brand Search"
        ],
        [
          "Local dental clinic",
          "Rs. 80k Local Search (Call and Lead Form assets) + Rs. 20k PMax Local Store Visits / Maps"
        ],
        [
          "D2C skincare brand",
          "Rs. 55k Performance Max (with feed) + Rs. 20k Standard Shopping + Rs. 15k Brand Search + Rs. 10k YouTube Shorts"
        ]
      ]
    },
    "best": [
      "Pick Sales or Leads for revenue goals: Avoid picking 'Website traffic' when you actually need buyers; traffic bidding looks for cheap clickers, not customers.",
      "Get one channel profitable first: Dial in Search and conversion tracking before expanding into Video, Display, and Demand Gen.",
      "Use 'no goal guidance' during audits: It keeps every advanced setting visible without forced defaults."
    ],
    "mistakes": [
      "Splitting Rs. 15,000 across five campaign types: Every campaign starves for data. Consolidate small budgets into one or two focused campaigns.",
      "Using Display for urgent services: People reading news sites rarely need an emergency plumber right then. Use Search with call assets.",
      "Launching PMax without conversion tracking: Automation optimizes toward low-quality clicks or page views when no real conversion events exist."
    ],
    "takeaways": [
      "Objectives steer setup defaults; campaign types decide where ads actually show.",
      "Search and Shopping capture existing demand; Demand Gen, Display, and Video build and recapture demand.",
      "Performance Max combines all Google inventory under one goal-based campaign.",
      "Put small budgets into bottom-funnel high intent first, then expand upward."
    ],
    "quiz": [
      [
        "Which single campaign type covers Search, YouTube, Display, Discover, Gmail, and Maps?",
        [
          "Standard Search",
          "Performance Max",
          "Standard Shopping",
          "Call-Only"
        ],
        1,
        "Performance Max runs across all Google Ads inventory using your conversion goals."
      ],
      [
        "Which objective gives full manual access to campaign settings without hidden options?",
        [
          "Brand Awareness",
          "Website Traffic",
          "Create a campaign without a goal's guidance",
          "Local Store Visits"
        ],
        2,
        "No goal guidance exposes all campaign types and advanced configuration options."
      ],
      [
        "Where do Demand Gen campaigns primarily appear?",
        [
          "Only Google Maps pins",
          "YouTube (including Shorts), Discover, and Gmail",
          "Only Google Search SERP",
          "Only Google Play Store"
        ],
        1,
        "Demand Gen runs visual creatives on YouTube, Discover, and Gmail."
      ],
      [
        "Which campaign types pull product photos, prices, and ratings from Merchant Center?",
        [
          "Search only",
          "Shopping and Performance Max",
          "Video Reach only",
          "App Pre-registration"
        ],
        1,
        "Both Standard Shopping and Performance Max use Merchant Center feeds."
      ],
      [
        "For a local plumber with Rs. 20,000/month, which campaign type should come first?",
        [
          "YouTube Masthead",
          "Search campaign (high-intent local keywords)",
          "Broad Display banners",
          "App Install campaign"
        ],
        1,
        "Search captures people actively looking for urgent plumbing help right now."
      ]
    ],
    "refs": [
      [
        "Google Ads Help: Choose the Right Campaign Type",
        "https://support.google.com/google-ads/answer/2567043?hl=en"
      ],
      [
        "Google Ads Help: About Performance Max",
        "https://support.google.com/google-ads/answer/10724817?hl=en"
      ]
    ],
    "title": "Campaign Objectives and Types",
    "description": "How to pick the right Google Ads campaign objective and match real business goals (Sales, Leads, Traffic, Awareness, App installs, or Store visits) to the most practical campaign type.",
    "topics": [
      "The 8 campaign objectives in Google Ads",
      "Guided goals vs no goal guidance",
      "Comparing all 7 core campaign types",
      "Mapping funnel stages to channels",
      "Demand Gen vs Display vs Video",
      "Planning a simple multi-campaign mix"
    ]
  },
  {
    "n": 5,
    "intro": [
      "Keywords connect what people type into Google with the ads your business shows. Bidding on vague terms like 'marketing' pulls in students doing homework and wastes money. Bidding on specific commercial phrases like 'b2b saas marketing agency pricing' puts your budget in front of buyers.",
      "This module shows how to use Google's free Keyword Planner tool, evaluate search intent, control reach with match types, and filter out unwanted searches with negative keyword lists."
    ],
    "objectives": [
      "Sort keywords into Informational, Navigational, Commercial, or Transactional intent.",
      "Read Average Monthly Searches, Competition, and Top-of-page bid ranges.",
      "Build campaign-level and shared negative keyword lists.",
      "Use Keyword Planner inside Tools > Planning > Keyword Planner.",
      "Apply Exact [keyword], Phrase \"keyword\", and Broad match types carefully."
    ],
    "terms": [
      [
        "Keyword vs Search Term",
        "A keyword is what you target in Google Ads. A search term is the exact query a user typed into Google.",
        "One loose keyword can match hundreds of unrelated search terms."
      ],
      [
        "Exact Match [keyword]",
        "Matches searches with the same meaning or exact intent as your keyword.",
        "Tightest control and usually the highest conversion rate."
      ],
      [
        "Phrase Match \"keyword\"",
        "Matches searches that include the meaning of your keyword.",
        "A practical middle ground between precision and reach."
      ],
      [
        "Broad Match keyword",
        "Uses Google's AI to match related intent based on query context, user signals, and landing page content.",
        "Works best only alongside Smart Bidding and reliable conversion tracking."
      ],
      [
        "Negative Keyword",
        "A word or phrase that prevents your ad from showing on irrelevant queries (such as free, jobs, pdf, or course).",
        "Protects budget and improves CTR by cutting bad traffic."
      ],
      [
        "Long-Tail Keyword",
        "Specific phrases of three to six words (such as 'ergonomic mesh office chair under 10000').",
        "Lower search volume, often lower CPC, and clearer buying intent."
      ]
    ],
    "concepts": [
      {
        "h": "5.1 Search intent matters more than search volume",
        "table": [
          [
            "Intent type",
            "Example query",
            "Typical CPC",
            "Usually bid on Search?"
          ],
          [
            "Informational",
            "what is digital marketing, python tutorial pdf",
            "Low",
            "Usually no (better for blog/SEO)"
          ],
          [
            "Navigational",
            "amazon login, gmail sign in",
            "Low to Med",
            "Only for your own brand name"
          ],
          [
            "Commercial",
            "best crm for startups, hubspot vs zoho",
            "Med to High",
            "Yes, strong comparison intent"
          ],
          [
            "Transactional",
            "buy iphone 16 pro online, emergency dentist price",
            "High",
            "Yes, highest ready-to-buy intent"
          ]
        ]
      },
      {
        "h": "5.2 Keyword match types compared",
        "table": [
          [
            "Match type",
            "Syntax",
            "Example",
            "Matches",
            "Does not match"
          ],
          [
            "Exact",
            "[brackets]",
            "[running shoes for men]",
            "men running shoes, shoes for running men",
            "running socks, shoes for women"
          ],
          [
            "Phrase",
            "\"quotes\"",
            "\"running shoes\"",
            "best running shoes online, blue running shoes",
            "running trails near me"
          ],
          [
            "Broad",
            "plain text",
            "running shoes",
            "jogging sneakers, marathon footwear, athletic shoes",
            "unrelated topics"
          ]
        ]
      },
      {
        "h": "5.3 Starter negative keyword categories",
        "t": [
          "Most commercial accounts benefit from a shared negative list on day one (remove anything that describes what you actually sell):"
        ],
        "b": [
          "Freebie seekers: free, cheap, crack, torrent, pirated, sample, coupon code, template pdf",
          "Job seekers: jobs, careers, salary, vacancy, internship, recruitment, hiring, resume",
          "DIY / study terms: tutorial, definition, meaning, youtube, wiki, reddit, syllabus, notes",
          "Support / other intent: login, customer care number, refund, complaint, second hand, olx"
        ]
      }
    ],
    "flow": {
      "h": "Keyword Research Workflow",
      "t": [
        "Move from rough ideas to grouped, launch-ready ad groups in six steps."
      ],
      "steps": [
        [
          "List seed ideas",
          "Write down 5 to 10 core services, customer problems, and top competitor URLs."
        ],
        [
          "Open Keyword Planner",
          "Go to Tools > Planning > Discover new keywords. Set the right target city/country and language."
        ],
        [
          "Filter by intent",
          "Keep commercial and transactional phrases. Note free, job, or DIY terms for your negative list."
        ],
        [
          "Check bids and volume",
          "Review Top-of-page bid ranges (low and high) and seasonal swings."
        ],
        [
          "Assign match types",
          "Launch with Exact and Phrase for tighter control. Test Broad later with tCPA or tROAS."
        ],
        [
          "Cluster and attach negatives",
          "Group keywords into focused ad groups (STAGs) and attach your universal negative list before launch."
        ]
      ],
      "tip": "Always lock your exact target country or city in Keyword Planner. Global volume numbers are misleading for local businesses."
    },
    "lab": {
      "h": "Finding and Forecasting Keywords in Keyword Planner",
      "steps": [
        [
          "In Expert Mode, open Tools > Planning > Keyword Planner.",
          "Keyword Planner is free to use inside your Google Ads account."
        ],
        [
          "Click 'Discover new keywords' and try both seed keywords and a competitor URL.",
          "Scanning a competitor page often surfaces useful terms you did not think of."
        ],
        [
          "Set Location (for example India or Hyderabad only) and Language (English).",
          "Ensures volume and INR bid estimates reflect your real market."
        ],
        [
          "Sort by search volume and top-of-page bid, then trim irrelevant ideas with 'Refine keywords'.",
          "Quickly hide unrelated brands, DIY phrases, or out-of-scope products."
        ],
        [
          "Export the CSV and run 'Get search volume and forecasts'.",
          "Gives practical click and cost projections for planning a realistic monthly budget."
        ]
      ]
    },
    "example": {
      "title": "Tightening queries for a local AC repair business",
      "scenario": "A technician in Pune only repairs residential split ACs. He does not sell new ACs, fix window units, or hire technicians.",
      "result": "Tight intent targeting plus a practical negative list keeps budget focused on actual split AC repair calls.",
      "rows": [
        [
          "Exact match keywords",
          "[ac repair pune], [split ac servicing near me], [ac gas refill cost pune]"
        ],
        [
          "Phrase match keywords",
          "\"ac repair service\", \"split ac technician\""
        ],
        [
          "Key negative keywords",
          "-jobs, -job, -course, -training, -buy new, -window ac, -free, -diy, -pdf, - diagram"
        ],
        [
          "Budget impact",
          "Removes roughly 35% of irrelevant clicks before day one."
        ]
      ]
    },
    "best": [
      "Start new accounts on Exact and Phrase: Avoid turning on Broad Match before you have conversion history to guide Google's AI.",
      "Update negative lists every week: Review the Search Terms report regularly and block junk queries right away.",
      "Add both singular and plural negatives: Negative keywords do not automatically catch close variants or plurals the way positive keywords do.",
      "Test Broad Match inside an Experiment: When ready, run Broad Match with tCPA or tROAS alongside your current setup to verify real lift."
    ],
    "mistakes": [
      "Bidding on single broad words like 'shoes' or 'CRM': Burns spend on vague searches. Stick to specific 2 to 5 word phrases.",
      "Leaving Location on global or wrong country: Produces inflated volumes that do not match your real market.",
      "Adding overly broad negatives: Blocking a single generic word can stop converting searches. Use Phrase or Exact negatives carefully."
    ],
    "takeaways": [
      "Buyer intent beats raw search volume every time.",
      "Keyword Planner supplies volume, seasonality, and top-of-page bid estimates.",
      "Exact [ ], Phrase \" \", and Broad control match precision; remember negative keywords do not auto-match plurals.",
      "Cluster keywords into tight ad groups and attach a negative list before launching."
    ],
    "quiz": [
      [
        "Which symbol represents an Exact Match keyword in Google Ads?",
        [
          "\"quotes\"",
          "[square brackets]",
          "(parentheses)",
          "+plus signs"
        ],
        1,
        "Exact match keywords use square brackets, such as [buy running shoes]."
      ],
      [
        "Which query shows the highest transactional (ready-to-buy) intent?",
        [
          "what is crm software",
          "crm history wikipedia",
          "buy hubspot starter plan pricing",
          "crm career salary"
        ],
        2,
        "Words like buy, pricing, quote, or near me indicate strong purchase intent."
      ],
      [
        "If you add the negative exact keyword [job], does it automatically block searches containing 'jobs'?",
        [
          "Yes, negatives match all plurals and synonyms",
          "No, negative keywords do not automatically include close variants or plurals",
          "Yes, if budget exceeds Rs. 10,000",
          "Only on mobile devices"
        ],
        1,
        "Add both singular and plural forms manually for negative keywords."
      ],
      [
        "When does Google recommend using Broad Match keywords?",
        [
          "With Manual CPC and zero tracking",
          "Paired with Smart Bidding (tCPA/tROAS) and strong conversion tracking",
          "Inside Display campaigns only",
          "Never under any circumstance"
        ],
        1,
        "Broad Match relies on Smart Bidding signals and reliable conversion data."
      ],
      [
        "Which Keyword Planner metric shows what advertisers historically paid for top SERP positions?",
        [
          "Bounce Rate",
          "Top of page bid (low and high range)",
          "Quality Score",
          "Impression Share"
        ],
        1,
        "Top-of-page bid ranges provide practical CPC planning benchmarks."
      ]
    ],
    "refs": [
      [
        "Google Ads Help: Use Keyword Planner",
        "https://support.google.com/google-ads/answer/7337243?hl=en"
      ],
      [
        "Google Ads Help: About Keyword Matching Options",
        "https://support.google.com/google-ads/answer/7478529?hl=en"
      ],
      [
        "Google Ads Help: About Negative Keywords",
        "https://support.google.com/google-ads/answer/2453972?hl=en"
      ]
    ],
    "title": "Keyword Research and Keyword Planner",
    "description": "Finding buyer-focused keywords with Google Keyword Planner, sorting queries by search intent, choosing Broad, Phrase, or Exact match types, and blocking wasted clicks with negative keywords.",
    "topics": [
      "Search intent categories",
      "Using Keyword Planner (Discover and Forecast)",
      "Volume, competition, and top-of-page bid ranges",
      "Match types: Broad, Phrase, and Exact",
      "Negative keywords and variant rules",
      "Grouping keywords into clean ad groups"
    ]
  },
  {
    "n": 6,
    "intro": [
      "Search Ads are usually the first campaign type a business launches because they reach people actively searching for a solution right now. Setting one up takes about 15 minutes, yet two quiet default checkboxes ('Include Google Display Network' and 'Presence or interest' location targeting) can easily waste 30% to 50% of a new budget if left untouched.",
      "This module walks through every screen of a clean Search campaign setup, from picking network and location options to writing Responsive Search Ads, adding useful Ad Assets, and checking real queries once the ads start running."
    ],
    "objectives": [
      "Adjust default Search campaign settings so spend stays on relevant queries.",
      "Add sitelinks, callouts, structured snippets, call, image, and location assets.",
      "Read the Search Terms report to add winning exact keywords and block waste.",
      "Write Responsive Search Ads with varied headlines (up to 15) and descriptions (up to 4).",
      "Use headline pinning carefully without hurting testing."
    ],
    "terms": [
      [
        "Responsive Search Ad (RSA)",
        "The standard text ad format allowing up to 15 headlines (30 chars each) and 4 descriptions (90 chars each) that Google rotates and tests.",
        "Saves manual A/B testing while matching different query phrasings."
      ],
      [
        "Ad Assets (formerly Extensions)",
        "Extra lines or elements attached to a Search ad: sitelinks, callouts, snippets, phone buttons, prices, locations, and images.",
        "Adds useful detail, takes up more space on the page, and supports stronger Ad Rank."
      ],
      [
        "Ad Strength",
        "A rating (Poor, Average, Good, Excellent) based on headline count, variety, and keyword coverage.",
        "A helpful prompt for variety, though actual conversion rate matters more."
      ],
      [
        "Display Path",
        "Two optional 15-character slugs shown in the visible ad URL (for example example.com/dental/implants) without changing the real destination.",
        "Signals relevance before someone clicks."
      ],
      [
        "Pinning",
        "Fixing a headline or description to Position 1, 2, or 3 so it always appears there.",
        "Useful for legal disclaimers or required brand wording; avoid pinning everything."
      ],
      [
        "Search Terms Report",
        "A table showing the actual raw phrases users typed before clicking your ad.",
        "Your main weekly source for both new exact keywords and negative keywords."
      ]
    ],
    "concepts": [
      {
        "h": "6.1 Key Search ad assets",
        "t": [
          "Assets show extra information under or beside your text ad at no extra impression fee. Clicking a sitelink costs the same CPC as clicking the headline."
        ],
        "table": [
          [
            "Asset type",
            "What it adds",
            "Recommended minimum",
            "Best for"
          ],
          [
            "Sitelinks",
            "Extra clickable page links with short descriptions",
            "4 to 6 unique sitelinks",
            "Pricing, Services, Reviews, Contact"
          ],
          [
            "Callouts",
            "Short 25-char non-clickable benefits",
            "6 to 8 callouts",
            "Free delivery, 24/7 support, warranty"
          ],
          [
            "Structured snippets",
            "Grouped lists (Types, Brands, Courses, Services)",
            "1 to 2 headers (4+ items)",
            "Showing catalog or service range"
          ],
          [
            "Call asset",
            "Tap-to-call button on mobile",
            "1 verified business number",
            "Clinics, plumbers, agencies, local shops"
          ],
          [
            "Image asset",
            "Thumbnail photo beside the text ad",
            "3 to 5 clear images",
            "E-commerce, travel, food, education"
          ],
          [
            "Lead form asset",
            "Quick form directly on the search page",
            "When sales calls back fast",
            "High-volume mobile lead generation"
          ],
          [
            "Location asset",
            "Address, map pin, and distance from Business Profile",
            "All physical locations",
            "Walk-in stores, clinics, gyms"
          ]
        ]
      },
      {
        "h": "6.2 RSA character limits",
        "b": [
          "Headlines (3 to 15): Maximum 30 characters each. Mix keywords, benefits, proof, offers, and calls to action.",
          "Descriptions (2 to 4): Maximum 90 characters each. Expand on the offer, reassurance, and next step.",
          "Display path (2 optional fields): Maximum 15 characters each, such as /Google-Ads/Course.",
          "Editorial rules: Skip exclamation marks in headlines, avoid ALL CAPS words (other than acronyms like CRM or PDF), and avoid repeating the same slogan."
        ]
      },
      {
        "h": "6.3 Auditing the Search Terms report",
        "table": [
          [
            "What you see",
            "Likely cause",
            "What to do"
          ],
          [
            "High spend, zero conversions, off-topic query",
            "Loose matching (e.g., free, jobs, pdf)",
            "Add as Phrase or Exact negative keyword"
          ],
          [
            "Good CTR and conversions on Phrase/Broad",
            "Winning query worth isolating",
            "Add as its own Exact Match keyword"
          ],
          [
            "Relevant query, low CTR (under 2%)",
            "Weak or mismatched headline",
            "Add a headline echoing the query and clearer CTA"
          ],
          [
            "Clicks from a city you do not serve",
            "Geo left on 'Presence or interest'",
            "Switch Location options to 'Presence' only"
          ]
        ]
      }
    ],
    "flow": {
      "h": "Search Campaign Build Sequence",
      "t": [
        "Follow this order when creating a new Search campaign inside Expert Mode."
      ],
      "steps": [
        [
          "Goal and campaign type",
          "Select Leads or Sales (or no goal guidance), then choose Search."
        ],
        [
          "Bidding and networks",
          "Pick your starting bid strategy, and uncheck 'Include Google Display Network'."
        ],
        [
          "Locations and languages",
          "Switch Location options to 'Presence' (people actually in your area) and select buyer language."
        ],
        [
          "Ad groups and keywords",
          "Add your first focused ad group with Exact and Phrase keywords, and attach your negative list."
        ],
        [
          "RSA and assets",
          "Write 10 to 15 distinct headlines and 4 descriptions, plus sitelinks, callouts, call, and image assets."
        ],
        [
          "Budget and final review",
          "Set your average daily budget, clear any warnings, and double-check URLs before publishing."
        ]
      ],
      "tip": "Always open your Final URLs in an incognito mobile window before publishing. A broken 404 link leads to immediate ad disapproval."
    },
    "lab": {
      "h": "Launching Your First Search Campaign Cleanly",
      "steps": [
        [
          "Click Campaigns > '+ New campaign', choose Leads or no goal guidance, then Search.",
          "If conversion tracking is not live yet, use Manual CPC or Maximize Clicks with a Max CPC cap temporarily."
        ],
        [
          "Under Networks, uncheck 'Include Google Display Network'.",
          "Consider testing Search Partners separately if your budget is small."
        ],
        [
          "Under Locations > Location options, pick 'Presence: People in or regularly in your targeted locations'.",
          "Stops clicks from distant regions merely searching about your city."
        ],
        [
          "Turn off 'Automatically created assets' and 'Broad match campaigns' for initial testing.",
          "You can test both later inside an Experiment once baseline CPA is known."
        ],
        [
          "Build Ad Group 1 with 8 to 12 Exact and Phrase keywords, plus 12+ varied headlines and 4 descriptions.",
          "Include your core keyword naturally in 2 to 3 headlines alongside proof, benefits, and a clear CTA."
        ],
        [
          "Add sitelinks, callouts, structured snippets, image, and call assets before publishing.",
          "Good asset coverage lifts Ad Rank without raising bids."
        ]
      ]
    },
    "example": {
      "title": "RSA copy plan for a digital marketing course in Hyderabad",
      "scenario": "Ad group: [google ads course hyderabad]. Landing page: /google-ads-course.",
      "result": "Varied headline angles cover relevance, proof, and action cleanly, supporting strong Ad Strength and better mobile CTR.",
      "rows": [
        [
          "Keyword headlines (max 30 chars)",
          "Google Ads Course Hyderabad | Practical PPC Training Live"
        ],
        [
          "Value / benefit headlines",
          "15 Hands-On Modules & Labs | Learn GA4, GTM & PMax"
        ],
        [
          "Proof headlines",
          "4.9/5 Rated by 2,400+ Alumni | Certificate Included"
        ],
        [
          "CTA headlines",
          "Book Free Demo Class Today | Apply for Next Batch"
        ],
        [
          "Description 1",
          "Learn Search, Display, YouTube, Shopping, and PMax with practical lab exercises."
        ],
        [
          "Description 2",
          "Build real campaigns, configure GA4 and GTM tracking, and review live reports."
        ]
      ]
    },
    "best": [
      "Run at least one complete RSA per ad group: Giving Google 10 to 15 distinct headlines lets it adapt copy to different queries.",
      "Review Search Terms every 3 to 7 days at launch: Promote converting terms to Exact keywords and negate irrelevant ones promptly.",
      "Fill out all relevant Ad Assets: Sitelinks, callouts, snippets, and images improve visibility without increasing CPC bids."
    ],
    "mistakes": [
      "Leaving Display Network checked inside Search: Mixes banner traffic with search traffic and hurts conversion rate and reporting clarity.",
      "Pinning every headline position: Removes testing flexibility and usually drops Ad Strength to Poor.",
      "Writing 15 nearly identical headlines: Gives Google nothing genuinely different to test."
    ],
    "takeaways": [
      "Uncheck Display Network and set Locations to Presence for every local or regional Search campaign.",
      "RSAs accept up to 15 headlines (30 chars) and 4 descriptions (90 chars).",
      "Ad Assets improve page footprint and Ad Rank without extra impression cost.",
      "Use the Search Terms report weekly to add negatives and promote proven Exact keywords."
    ],
    "quiz": [
      [
        "What is the maximum number of headlines and descriptions in one Responsive Search Ad (RSA)?",
        [
          "3 headlines and 2 descriptions",
          "10 headlines and 3 descriptions",
          "15 headlines and 4 descriptions",
          "20 headlines and 5 descriptions"
        ],
        2,
        "RSAs allow up to 15 headlines (30 chars each) and 4 descriptions (90 chars each)."
      ],
      [
        "Which Search campaign network setting should beginners usually uncheck?",
        [
          "Google Search Network",
          "Include Google Display Network",
          "Location targeting",
          "Ad schedule"
        ],
        1,
        "Keeping Display separate stops low-intent banner clicks from draining Search budget."
      ],
      [
        "What are the character limits for each headline and description in an RSA?",
        [
          "20 / 60",
          "30 / 90",
          "45 / 120",
          "60 / 150"
        ],
        1,
        "Headlines are capped at 30 characters; descriptions are capped at 90 characters."
      ],
      [
        "Which ad asset adds extra clickable page links (like Pricing or Contact) beneath a Search ad?",
        [
          "Callouts",
          "Structured Snippets",
          "Sitelinks",
          "Negative Keywords"
        ],
        2,
        "Sitelinks link directly to specific pages on your site."
      ],
      [
        "Which report shows the exact raw queries users typed that triggered your ads?",
        [
          "Billing Summary",
          "Search Terms Report",
          "Change History",
          "Device Report"
        ],
        1,
        "The Search Terms report exposes actual queries for negatives and keyword expansion."
      ]
    ],
    "refs": [
      [
        "Google Ads Help: Create a Search Campaign",
        "https://support.google.com/google-ads/answer/9510373?hl=en"
      ],
      [
        "Google Ads Help: About Responsive Search Ads",
        "https://support.google.com/google-ads/answer/7684791?hl=en"
      ],
      [
        "Google Ads Help: About Assets",
        "https://support.google.com/google-ads/answer/10543144?hl=en"
      ],
      [
        "Google Ads Help: About the Search Terms Report",
        "https://support.google.com/google-ads/answer/2470132?hl=en"
      ]
    ],
    "title": "Search Ads: Complete Practical Setup",
    "description": "A screen-by-screen walkthrough of building a clean Google Search campaign: campaign settings, network checkboxes, location options, Responsive Search Ads (RSAs), Ad Assets, pinning, and reading the Search Terms report.",
    "topics": [
      "Search campaign settings",
      "Display Network and Search Partners settings",
      "Responsive Search Ads (15 headlines, 4 descriptions)",
      "Ad Assets (Sitelinks, Callouts, Snippets, Call, Image)",
      "Pinning and Ad Strength",
      "Reviewing the Search Terms report after launch"
    ]
  },
  {
    "n": 7,
    "intro": [
      "Search ads reach people who already know what they need. Display and YouTube campaigns reach the larger share of your audience while they read articles, watch tutorials, scroll Shorts, or browse apps.",
      "With clean placement exclusions and a direct opening hook in the first five seconds of video, these formats build familiarity, support effective remarketing, and feed future demand back into Search."
    ],
    "objectives": [
      "Build Responsive Display Ads with the right image ratios, logos, and short copy.",
      "Compare Skippable In-Stream, Non-Skippable, Bumper, In-Feed, and Shorts formats.",
      "Structure a short YouTube script using Google's ABCD approach.",
      "Exclude mobile game app categories and low-quality YouTube channels.",
      "Explain how CPV billing works on Skippable In-Stream ads."
    ],
    "terms": [
      [
        "Responsive Display Ad (RDA)",
        "An ad format where you upload images, logos, headlines, and descriptions, and Google resizes them to fit available slots across GDN.",
        "Covers native, banner, and mobile sizes without designing dozens of static files."
      ],
      [
        "Skippable In-Stream Ad",
        "A YouTube ad playing before, during, or after a video with a Skip button appearing after 5 seconds.",
        "Under CPV bidding, you pay only if someone watches 30 seconds (or full length if shorter) or clicks."
      ],
      [
        "Bumper Ad",
        "A short, non-skippable 6-second YouTube ad billed on Target CPM.",
        "Useful for quick brand recall and remarketing reminders."
      ],
      [
        "In-Feed Video Ad",
        "A thumbnail and headline video ad shown in YouTube search results, Home feed, and Watch Next.",
        "Attracts people who actively choose to watch."
      ],
      [
        "Frequency Capping",
        "A limit on how many times one person sees your ad per day or week.",
        "Reduces ad fatigue and avoids wasting impressions on the same viewers."
      ]
    ],
    "concepts": [
      {
        "h": "7.1 YouTube video ad formats",
        "table": [
          [
            "Format",
            "Length",
            "Skippable?",
            "Typical bidding",
            "Best use"
          ],
          [
            "Skippable In-Stream",
            "Any (15 to 90s works well)",
            "Yes (after 5s)",
            "Target CPV / tCPA / Max Conv",
            "Views, leads, and sales"
          ],
          [
            "Non-Skippable In-Stream",
            "Up to 15s (30s on CTV)",
            "No",
            "Target CPM",
            "Full-message reach"
          ],
          [
            "Bumper Ads",
            "Max 6 seconds",
            "No",
            "Target CPM",
            "Fast recall and remarketing"
          ],
          [
            "In-Feed Video Ads",
            "Any length",
            "User clicks to watch",
            "Target CPV",
            "Tutorials, demos, subscribers"
          ],
          [
            "YouTube Shorts Ads",
            "Vertical 9:16 (10 to 60s)",
            "Swipeable",
            "tCPA / CPV / CPM",
            "Mobile-first reach"
          ],
          [
            "Masthead (reservation)",
            "Varies",
            "Muted autoplay",
            "CPD / CPM (via Google rep)",
            "Major launches and events"
          ]
        ]
      },
      {
        "h": "7.2 Image and copy specs for Responsive Display Ads",
        "b": [
          "Landscape (1.91:1): 1200 x 628 px (minimum 600 x 314).",
          "Square (1:1): 1200 x 1200 px (minimum 300 x 300).",
          "Portrait (4:5 optional): 960 x 1200 px for mobile slots.",
          "Logos: Landscape (4:1, 1200 x 300) and square (1:1, 1200 x 1200).",
          "Text assets: Up to 5 short headlines (30 chars), 1 long headline (90 chars), and 5 descriptions (90 chars)."
        ]
      }
    ],
    "flow": {
      "h": "ABCD Framework for YouTube Video Ads",
      "t": [
        "A simple four-part sequence that works before the 5-second skip button appears."
      ],
      "steps": [
        [
          "Attract (0 to 5s)",
          "Open with a clear problem, visual movement, and tight framing right away instead of a slow logo animation."
        ],
        [
          "Brand (0 to 5s and end)",
          "Show your logo or product on screen and mention the brand name early."
        ],
        [
          "Connect (5 to 25s)",
          "Walk through a relatable story, quick demo, or social proof."
        ],
        [
          "Direct (last 5 to 10s)",
          "Give one clear next step, such as 'Book a free demo' or 'Shop now'."
        ]
      ],
      "tip": "Even if a viewer clicks Skip at second 6 on a Skippable In-Stream ad, mentioning your brand early gives you free visibility without paying a CPV charge."
    },
    "lab": {
      "h": "Excluding Mobile Game App Placements in Display",
      "steps": [
        [
          "Open your Display campaign and go to Audiences, keywords, and content > Content > Exclusions.",
          "By default, Display ads appear heavily inside free mobile games with lots of accidental taps."
        ],
        [
          "Click 'Edit exclusions' > 'App categories' and exclude mobile game categories (or all app categories on tight budgets).",
          "Moves budget onto normal websites, blogs, and news inventory."
        ],
        [
          "Check Tools > Content suitability and exclude parked domains, sensitive issues, and games.",
          "Improves brand safety and cuts junk clicks."
        ],
        [
          "Review the 'Where ads showed' placement report weekly.",
          "Remove high-spend sites or kids' YouTube channels that do not convert."
        ]
      ]
    },
    "example": {
      "title": "30-second Skippable In-Stream script for a coding bootcamp",
      "scenario": "Audience: college graduates interested in Python, SQL, and software internships.",
      "result": "Uninterested viewers skip at second 5 (Rs. 0 under CPV), while genuinely interested students click through already knowing what is offered.",
      "rows": [
        [
          "0 to 5s (Attract + Brand)",
          "'Applying to dozens of jobs with no interviews? At Arshith Bootcamp, you build 3 real projects in 30 days.'"
        ],
        [
          "5 to 18s (Connect)",
          "Show a quick screen recording of a live code editor, student dashboard, and GitHub review."
        ],
        [
          "18 to 25s (Proof)",
          "'Over 14,000 learners have built Python, SQL, and web portfolios here, starting with free tracks.'"
        ],
        [
          "25 to 30s (Direct CTA)",
          "'Click Enroll Free below to open Module 1.'"
        ]
      ]
    },
    "best": [
      "Set frequency caps: Limit Display and Video reach campaigns to around 3 to 5 impressions per person per week to avoid fatigue.",
      "Use Custom Segments built from search terms: Reach YouTube and Display viewers who recently searched your main keywords on Google.",
      "Cut vertical 9:16 versions for Shorts: Dedicated vertical edits perform noticeably better than cropped horizontal video."
    ],
    "mistakes": [
      "Leaving mobile game apps unexcluded on small budgets: Accidental mobile taps drain Display spend fast.",
      "Starting YouTube ads with a 10-second logo intro: Most viewers hit Skip before hearing the actual value.",
      "Skipping captions: Many mobile viewers watch muted and miss spoken points without readable subtitles."
    ],
    "takeaways": [
      "Display works well for low-CPM reach and remarketing; Video works well for demos and storytelling.",
      "Under CPV bidding for Skippable In-Stream, you pay only after 30 seconds (or full length if shorter) or a click.",
      "Exclude mobile game app categories and review placements weekly.",
      "Follow ABCD (Attract, Brand, Connect, Direct) to hold attention past second 5."
    ],
    "quiz": [
      [
        "Which YouTube ad format is strictly 6 seconds long and non-skippable?",
        [
          "Skippable In-Stream",
          "Bumper Ad",
          "In-Feed Video Ad",
          "Display Banner"
        ],
        1,
        "Bumper ads are 6-second non-skippable clips built for quick recall."
      ],
      [
        "Under CPV bidding for a 60-second Skippable In-Stream ad, when do you pay for a view?",
        [
          "At 1 second",
          "When a viewer watches 30 seconds or interacts (clicks)",
          "Only if they buy something",
          "Every time the Skip button renders"
        ],
        1,
        "Google charges a view at 30 seconds (or full video if shorter) or on interaction."
      ],
      [
        "Why do advertisers commonly exclude mobile game app categories in Display campaigns?",
        [
          "Games cannot show HTML5 ads",
          "Mobile games cause frequent accidental clicks and weak conversion rates",
          "Google bans game placements in India",
          "Exclusions lower Quality Score"
        ],
        1,
        "In-app game ads often lead to accidental taps that waste budget."
      ],
      [
        "What does ABCD stand for in Google's YouTube creative framework?",
        [
          "Audience, Bid, Cost, Data",
          "Attract, Brand, Connect, Direct",
          "Ads, Banners, Clicks, Display",
          "Analyze, Build, Copy, Deploy"
        ],
        1,
        "Attract (hook), Brand (early mention), Connect (proof/story), Direct (clear CTA)."
      ],
      [
        "What are the two essential image aspect ratios for Responsive Display Ads?",
        [
          "16:9 and 21:9",
          "1.91:1 (Landscape) and 1:1 (Square)",
          "3:4 and 2:3 only",
          "GIF only"
        ],
        1,
        "Google recommends 1200 x 628 (1.91:1) and 1200 x 1200 (1:1) images."
      ]
    ],
    "refs": [
      [
        "Google Ads Help: About Display Ads and GDN",
        "https://support.google.com/google-ads/answer/2404190?hl=en"
      ],
      [
        "Google Ads Help: About Video Campaigns",
        "https://support.google.com/google-ads/answer/6340491?hl=en"
      ],
      [
        "Google Ads Help: About Video Ad Formats",
        "https://support.google.com/google-ads/answer/2375464?hl=en"
      ]
    ],
    "title": "Display Ads, YouTube Ads, and Video Campaigns",
    "description": "Running visual campaigns on the Google Display Network (GDN) and YouTube: Responsive Display Ads, blocking mobile game placements, YouTube video formats, CPV billing, and Google's ABCD creative structure.",
    "topics": [
      "Google Display Network overview",
      "Responsive Display Ads vs uploaded banners",
      "Placement exclusions (blocking mobile games)",
      "YouTube video ad formats",
      "Linking YouTube and campaign setup",
      "ABCD structure for video scripts"
    ]
  },
  {
    "n": 8,
    "intro": [
      "For online stores, Shopping Ads and Performance Max often generate 60% to 80% of paid Google Ads revenue. Unlike text ads that depend on manual keywords, Shopping Ads display a photo, price, store name, shipping note, and star rating directly on the search page, so shoppers know what they are clicking before you pay.",
      "This module covers Merchant Center setup, clean product feed structure, Standard Shopping campaigns, and practical guardrails for Performance Max."
    ],
    "objectives": [
      "Create and verify Google Merchant Center Next and link it to Google Ads.",
      "Segment Standard Shopping campaigns by margin, category, or bestseller status.",
      "Diagnose common Merchant Center disapprovals such as price mismatch or missing policy pages.",
      "Format core feed attributes cleanly (id, title, description, price, image_link, GTIN, brand).",
      "Build Performance Max Asset Groups, Audience Signals, Search Themes, and Brand Exclusions."
    ],
    "terms": [
      [
        "Google Merchant Center (GMC)",
        "Google's portal holding your verified product catalog feed for Free Listings, Shopping Ads, and PMax.",
        "Required foundation for retail product campaigns."
      ],
      [
        "Product Feed",
        "A structured XML, TSV, or API catalog (often synced via Shopify or WooCommerce) listing titles, prices, stock, and GTINs.",
        "Replaces manual keywords; Google matches queries directly against feed data."
      ],
      [
        "GTIN",
        "Global Trade Item Number (UPC, EAN, or ISBN barcode) uniquely identifying branded products.",
        "Helps Google match products accurately and avoids limited-performance warnings."
      ],
      [
        "Asset Group (PMax)",
        "A themed bundle of headlines, descriptions, images, logos, videos, and landing URL inside Performance Max.",
        "Works like an expanded ad group across all six Google channels."
      ],
      [
        "Audience Signal",
        "Starting hints (past buyers, cart abandoners, custom search terms) fed into PMax at launch.",
        "Guides early learning, though Google expands beyond them over time."
      ]
    ],
    "concepts": [
      {
        "h": "8.1 Practical title formulas for product feeds",
        "t": [
          "Product title is the single biggest relevance factor in Shopping and PMax. Put the most searched attributes inside the first 70 characters."
        ],
        "table": [
          [
            "Category",
            "Recommended title order",
            "Example"
          ],
          [
            "Apparel / Shoes",
            "Brand + Gender + Type + Color + Size + Material",
            "Nike Men's Pegasus 41 Running Shoes, Black, UK 9, Mesh"
          ],
          [
            "Electronics",
            "Brand + Model + Key Spec + Category + Color",
            "Sony WH-1000XM5 Wireless Noise Canceling Headphones, Black"
          ],
          [
            "Skincare / Beauty",
            "Brand + Product + Ingredient + Skin Type + Size",
            "Minimalist 10% Niacinamide Face Serum, Oily Skin, 30ml"
          ],
          [
            "Home / Furniture",
            "Brand + Style + Type + Material + Size + Color",
            "UrbanCraft Ergonomic Mesh Office Chair, High Back, Grey"
          ]
        ]
      },
      {
        "h": "8.2 Standard Shopping vs Performance Max",
        "table": [
          [
            "Factor",
            "Standard Shopping",
            "Performance Max (PMax)"
          ],
          [
            "Placements",
            "Search and Shopping tab only",
            "Search, Shopping, YouTube, Display, Discover, Gmail, Maps"
          ],
          [
            "Controls and negatives",
            "Full negative keywords and Manual CPC options",
            "Campaign-level brand exclusions and fewer manual levers"
          ],
          [
            "Search query data",
            "Full Search Terms report",
            "Aggregated insights themes"
          ],
          [
            "Good fit for",
            "Strict control, new SKUs, smaller data volume",
            "Scaling catalogs with 30+ monthly conversions"
          ]
        ]
      }
    ],
    "flow": {
      "h": "Product Feed to Sale Pipeline",
      "t": [
        "How product information moves from your online store into live Shopping ads."
      ],
      "steps": [
        [
          "Store catalog",
          "Shopify, WooCommerce, or a custom feed provides live prices, stock, and clear policy pages."
        ],
        [
          "Merchant Center Next",
          "Google validates your website, shipping rates, return policy, and GTINs."
        ],
        [
          "Link to Google Ads",
          "Connect your Merchant Center ID under Admin > Linked accounts."
        ],
        [
          "Campaign setup",
          "Segment listing groups by margin or bestseller status and add Asset Groups and signals."
        ],
        [
          "Live product cards",
          "Shoppers compare photo, price, and ratings, then click straight to the product page to buy."
        ]
      ],
      "tip": "Even a Rs. 1 mismatch between checkout price and your Merchant Center feed can disapprove a product. Use automated API or platform sync rather than manual spreadsheets."
    },
    "lab": {
      "h": "Setting Up Performance Max with Guardrails",
      "steps": [
        [
          "Set up and verify Google Merchant Center Next (merchants.google.com).",
          "Include a clear return policy, shipping rates, business address, and contact page to avoid misrepresentation flags."
        ],
        [
          "Link Merchant Center to Google Ads via Admin > Linked accounts.",
          "Approved products become available for both Standard Shopping and PMax."
        ],
        [
          "Create a Sales PMax campaign, select your feed, and configure Brand Exclusions.",
          "Excluding your own brand keeps PMax focused on new buyers rather than taking credit for existing brand searches."
        ],
        [
          "Build themed Asset Groups with headlines, descriptions, clear photos, and real videos.",
          "Upload your own horizontal and vertical videos so Google does not rely only on auto-generated slideshows."
        ],
        [
          "Add Audience Signals and up to 25 Search Themes per Asset Group.",
          "Helps PMax find relevant shoppers faster during its first two weeks."
        ]
      ]
    },
    "example": {
      "title": "Separating profitable SKUs with Custom Labels",
      "scenario": "A 500-SKU apparel store had everything in one PMax campaign. Rs. 1,800 kurtas delivered 6x ROAS while Rs. 399 socks sat at 0.9x ROAS.",
      "result": "Budget shifts toward high-margin winners and overall account ROAS lifts from 2.4x to 4.3x.",
      "rows": [
        [
          "Feed Custom Label 0",
          "Tag products as Bestseller-HighMargin, Core-Profitable, or Zombie-ZeroClicks."
        ],
        [
          "Campaign A (PMax - Heroes)",
          "70% budget, tROAS 400%, only Bestseller and HighMargin SKUs."
        ],
        [
          "Campaign B (Standard Shopping)",
          "20% budget, lower bids to test neglected or zero-click SKUs."
        ],
        [
          "Campaign C (Brand Search)",
          "10% budget to protect the store's own name separately."
        ]
      ]
    },
    "best": [
      "Put key attributes first in titles: Include brand, product type, color, size, and material in the first 70 characters.",
      "Upload real videos for PMax: Provide landscape, square, and vertical 9:16 videos rather than relying on auto-generated clips.",
      "Use Brand Exclusions on non-brand PMax: Measure true net-new sales without inflating PMax ROAS with brand searches."
    ],
    "mistakes": [
      "Price or stock mismatch in the feed: Triggers quick item disapprovals and can escalate into account suspension.",
      "Missing policy or contact pages: One of the most common reasons for Merchant Center misrepresentation suspensions.",
      "Lumping all SKUs together: Low-margin items often absorb spend that should go to bestsellers."
    ],
    "takeaways": [
      "Merchant Center Next supplies product data for Shopping Ads, PMax, and Free Listings.",
      "Clean titles, accurate GTINs, clear photos, and live pricing drive Shopping performance.",
      "Use Standard Shopping for tight query control; use PMax to scale profitable catalogs.",
      "Protect PMax with Brand Exclusions, Custom Label splits, and real uploaded videos."
    ],
    "quiz": [
      [
        "Which platform holds your product feed (price, image, stock, GTIN) for Google Shopping Ads?",
        [
          "Google Tag Manager",
          "Google Merchant Center",
          "Google Search Console",
          "Google Workspace"
        ],
        1,
        "Merchant Center stores and checks product feeds for Shopping and PMax."
      ],
      [
        "What do Standard Shopping campaigns mainly use instead of manual keywords to match queries?",
        [
          "Manual hashtags",
          "Product feed attributes (Title, Description, Brand, GTIN)",
          "Email lists only",
          "Sitelink URLs"
        ],
        1,
        "Shopping matches search queries directly against your feed attributes."
      ],
      [
        "Why add Brand Exclusions to a Performance Max campaign?",
        [
          "To block competitors permanently",
          "To stop PMax claiming easy branded searches and track true new-customer growth",
          "Because Google charges extra for brand clicks",
          "To disable Shopping placements"
        ],
        1,
        "Brand Exclusions keep PMax focused on incremental acquisition."
      ],
      [
        "What frequently triggers a Merchant Center product disapproval?",
        [
          "Too many customer reviews",
          "Price or availability mismatch between feed and website",
          "Fast website load speed",
          "Uploading 1200 x 1200 images"
        ],
        1,
        "Google crawls landing pages to confirm price and stock match the feed."
      ],
      [
        "How does an Audience Signal work inside Performance Max?",
        [
          "It strictly blocks everyone outside the list",
          "It acts as a starting hint for Google AI before expanding further",
          "It only works on Gmail",
          "It turns off Shopping ads"
        ],
        1,
        "Audience Signals guide initial learning rather than acting as a hard filter."
      ]
    ],
    "refs": [
      [
        "Google Ads Help: About Shopping Ads",
        "https://support.google.com/google-ads/answer/2454022?hl=en"
      ],
      [
        "Google Ads Help: About Performance Max",
        "https://support.google.com/google-ads/answer/10724817?hl=en"
      ],
      [
        "Google Merchant Center Help: Product Data Spec",
        "https://support.google.com/merchants/answer/7052112?hl=en"
      ]
    ],
    "title": "Shopping Ads, Merchant Center, and Performance Max",
    "description": "E-commerce advertising on Google: setting up Google Merchant Center Next, writing clean product feed titles, running Standard Shopping campaigns, and configuring Performance Max with Brand Exclusions and Custom Labels.",
    "topics": [
      "Google Merchant Center Next setup",
      "Product feed optimization (titles, GTIN, images, price)",
      "Standard Shopping structure",
      "Performance Max architecture and Asset Groups",
      "Search Themes, Audience Signals, and Brand Exclusions",
      "Standard Shopping vs Performance Max"
    ]
  },
  {
    "n": 9,
    "intro": [
      "Even strong keywords and clear ad copy waste money if ads show in the wrong city, to the wrong device, or at 3:00 AM when nobody answers calls. Google Ads lets you layer audience signals with location, schedule, and device controls.",
      "This module explains how to tighten targeting without starving traffic, and why Observation mode is the safer default inside Search campaigns."
    ],
    "objectives": [
      "Distinguish Affinity, In-Market, Life Events, Detailed Demographics, Custom Segments, and Your Data segments.",
      "Set Presence-only location targeting, radius targets, and exclusions.",
      "Understand how Smart Bidding handles manual bid modifiers.",
      "Use Observation mode in Search campaigns to collect data without restricting reach.",
      "Apply ad scheduling and device adjustments where they actually take effect."
    ],
    "terms": [
      [
        "In-Market Segment",
        "People actively researching or comparing products to buy soon.",
        "Usually the highest-converting cold audience layer."
      ],
      [
        "Affinity Segment",
        "Broader long-term interests and lifestyles (such as runners or frequent travelers).",
        "Better suited for Display and YouTube awareness."
      ],
      [
        "Your Data Segments",
        "Google's term for remarketing lists: website visitors, YouTube viewers, app users, and Customer Match.",
        "Warmest audience in most accounts."
      ],
      [
        "Observation Mode",
        "Tracks how selected audiences perform without limiting who can see your ads.",
        "Recommended default for standard Search campaigns."
      ],
      [
        "Targeting Mode",
        "Restricts ad delivery strictly to people in the chosen audience segments.",
        "Used for dedicated remarketing or RLSA campaigns."
      ],
      [
        "Customer Match",
        "Uploading hashed first-party emails or phone numbers so Google matches them privately to signed-in users.",
        "Useful for upsells, exclusions, and customer lists."
      ]
    ],
    "concepts": [
      {
        "h": "9.1 Audience segment types",
        "table": [
          [
            "Audience type",
            "Example",
            "Funnel stage",
            "Common campaign use"
          ],
          [
            "Detailed Demographics",
            "Homeowners, parents, college graduates",
            "Top / Mid",
            "All campaigns"
          ],
          [
            "Affinity Segments",
            "Runners, tech enthusiasts, coffee lovers",
            "Top",
            "YouTube, Display"
          ],
          [
            "In-Market Segments",
            "Active buyers of laptops, CRM, cars",
            "Mid / Bottom",
            "Search (Observation), Display, Demand Gen"
          ],
          [
            "Life Events",
            "Recently married, moving soon, new business",
            "Mid / Bottom",
            "YouTube, Demand Gen, Display"
          ],
          [
            "Custom Segments",
            "Users searching competitor URLs or keywords",
            "Mid / Bottom",
            "YouTube, Demand Gen, Display"
          ],
          [
            "Your Data (Remarketing)",
            "Visited pricing page (30d), abandoned cart (7d)",
            "Bottom",
            "All remarketing campaigns"
          ],
          [
            "Customer Match",
            "Hashed CRM list of past buyers",
            "Retention / Exclusion",
            "Upsells, lookalikes, exclusions"
          ]
        ]
      },
      {
        "h": "9.2 How bidding strategies treat manual bid modifiers",
        "b": [
          "Manual CPC / Maximize Clicks: Device, location, audience, and schedule bid adjustments apply directly (from -90% to +900%, or -100% to exclude a device).",
          "Smart Bidding (tCPA, Max Conv, tROAS): Google adjusts bids automatically in real time using context signals. Percentage modifiers are ignored except a -100% complete device exclusion."
        ]
      }
    ],
    "flow": {
      "h": "Choosing Between Observation and Targeting",
      "t": [
        "A quick check that keeps you from accidentally cutting Search impressions to zero."
      ],
      "steps": [
        [
          "Check campaign type",
          "Are you adding audiences to a regular Search campaign or a dedicated Remarketing campaign?"
        ],
        [
          "Regular Search campaign",
          "Use Observation mode. Keywords still reach everyone while Google logs audience performance."
        ],
        [
          "Dedicated Remarketing campaign",
          "Use Targeting mode so ads show strictly to past visitors or existing customer lists."
        ],
        [
          "Review after 30 days",
          "Use the data to apply modifiers on Manual CPC, or feed winning segments into Smart Bidding."
        ]
      ],
      "tip": "Switching a normal Search campaign to Targeting mode with a small remarketing list is a very common cause of zero impressions."
    },
    "lab": {
      "h": "Setting Local Targeting and Ad Scheduling",
      "steps": [
        [
          "Open Campaign Settings > Locations > Enter another location.",
          "Select target cities, pincodes, or a radius (such as 5 to 8 km around a clinic or store)."
        ],
        [
          "Open Location options and pick 'Presence: People in or regularly in your targeted locations'.",
          "Avoids paying for people far away who only read about your city."
        ],
        [
          "Add Location Exclusions for areas you do not serve or deliver to.",
          "Keeps budget focused strictly inside serviceable areas."
        ],
        [
          "Go to Ad schedule and limit call-heavy campaigns to staffed business hours.",
          "Leads that sit unanswered overnight usually close at a much lower rate."
        ]
      ]
    },
    "example": {
      "title": "Geo and device setup for a salon in South Delhi",
      "scenario": "Most walk-in customers live within 5 km of the salon and 82% book on mobile phones.",
      "result": "Phone bookings doubled while cost per booking dropped by 41%.",
      "rows": [
        [
          "Radius target",
          "5 km around the salon pin (Presence only)"
        ],
        [
          "Excluded zones",
          "Nearby highway transit hubs generating low-quality drive-by clicks"
        ],
        [
          "Device conversion rate",
          "Mobile: 11% | Desktop: 3% | Tablet: 1%"
        ],
        [
          "Adjustments",
          "Call and Location assets prioritized; Ad schedule set Tue to Sun, 9 AM to 9 PM"
        ]
      ]
    },
    "best": [
      "Add 10 to 15 Observation audiences at launch: Zero risk to reach, and useful reporting data within a month.",
      "Exclude existing buyers from prospecting: Upload a Customer Match list or 90-day purchaser list so you do not pay twice for the same customer.",
      "Check the Matched Locations report: Under Insights and reports > When and where ads showed, confirm real clicks match your service area."
    ],
    "mistakes": [
      "Using Targeting instead of Observation on Search: Shrinks reach abruptly to near zero.",
      "Leaving Presence or interest enabled for local ads: Draws clicks from regions you cannot serve.",
      "Expecting +50% Mobile modifier to work on tCPA: Smart Bidding ignores percentage modifiers other than -100% device exclusions. Adjust the tCPA target instead."
    ],
    "takeaways": [
      "Observation logs audience data without limiting reach; Targeting narrows delivery strictly to selected lists.",
      "Local businesses should use Presence-only geo targeting plus radius and exclusions.",
      "Your Data (remarketing) and Customer Match are usually the strongest first-party lists.",
      "Smart Bidding overrides manual modifiers except a -100% device exclusion."
    ],
    "quiz": [
      [
        "You add In-Market audiences to a Search campaign just to track performance without limiting reach. Which mode should you pick?",
        [
          "Targeting",
          "Observation",
          "Exclusion",
          "Broad Expansion"
        ],
        1,
        "Observation tracks audience data without changing who sees your ads."
      ],
      [
        "For a bakery serving walk-in customers only inside Bengaluru, which Location option is safest?",
        [
          "Presence or interest",
          "Presence: People in or regularly in your targeted locations",
          "Search interest only",
          "Global reach"
        ],
        1,
        "Presence-only avoids clicks from outside Bengaluru."
      ],
      [
        "Which audience type includes users actively comparing products to buy soon?",
        [
          "Affinity",
          "In-Market",
          "Detailed Demographics",
          "Site Placements"
        ],
        1,
        "In-Market reflects near-term buying intent."
      ],
      [
        "What is Customer Match?",
        [
          "Matching keywords with headlines",
          "Uploading hashed first-party emails/phones to target or exclude existing customers",
          "Auto-bidding for clicks",
          "Matching product SKUs"
        ],
        1,
        "Customer Match securely matches hashed CRM data to signed-in Google accounts."
      ],
      [
        "On Target CPA (tCPA) Smart Bidding, which manual device bid modifier still applies?",
        [
          "+20% Desktop",
          "+50% Mobile",
          "-100% (Exclude device completely)",
          "-15% Tablet"
        ],
        2,
        "Smart Bidding ignores percentage modifiers except a -100% complete device exclusion."
      ]
    ],
    "refs": [
      [
        "Google Ads Help: About Audience Segments",
        "https://support.google.com/google-ads/answer/2497941?hl=en"
      ],
      [
        "Google Ads Help: Target Ads to Geographic Locations",
        "https://support.google.com/google-ads/answer/1722043?hl=en"
      ],
      [
        "Google Ads Help: About Your Data Segments",
        "https://support.google.com/google-ads/answer/2453998?hl=en"
      ]
    ],
    "title": "Audience, Location, and Device Targeting",
    "description": "Reaching the right buyer in the right location, device, and hour using audience segments, Observation vs Targeting mode, Presence-only geo rules, ad scheduling, and Smart Bidding bid adjustment limits.",
    "topics": [
      "Audience segments: Affinity, In-Market, Life Events, Custom, Your Data",
      "Targeting vs Observation settings",
      "Customer Match and remarketing lists",
      "Location targeting, radius, exclusions, and Presence mode",
      "Device targeting, ad scheduling, and bid adjustments",
      "Demographics and exclusions"
    ]
  },
  {
    "n": 10,
    "intro": [
      "A common assumption is that the highest bidder always gets Position 1. In Google Ads, ad position depends on Ad Rank, which weighs both bid and quality. An advertiser with a strong Quality Score of 9 or 10 regularly ranks above a competitor bidding more with a weak score of 4, while paying less per click.",
      "Understanding Ad Rank, budget pacing (the 30.4 rule), and how to move between bidding strategies keeps costs predictable as you scale."
    ],
    "objectives": [
      "Explain how Ad Rank decides eligibility and position in each auction.",
      "Diagnose and improve Expected CTR, Ad Relevance, and Landing Page Experience.",
      "Select the right bid strategy for each stage of account maturity.",
      "Calculate a simplified Actual CPC using competitor Ad Rank divided by Quality Score.",
      "Explain Google's 2x daily overdelivery rule and 30.4 monthly charging cap."
    ],
    "terms": [
      [
        "Ad Rank",
        "A real-time score deciding whether an ad shows and in what slot, combining bid, ad quality, thresholds, context, and assets.",
        "Strong quality lets you beat higher bids at lower CPC."
      ],
      [
        "Quality Score (1 to 10)",
        "A keyword-level diagnostic summarizing Expected CTR, Ad Relevance, and Landing Page Experience.",
        "A compass for spotting weak ads or slow pages."
      ],
      [
        "Actual CPC",
        "What you actually pay when clicked, often lower than your max CPC bid.",
        "Simplified estimate: (Competitor Ad Rank / Your Quality Score) + Rs. 0.01 (subject to thresholds)."
      ],
      [
        "Smart Bidding",
        "Automated auction-time bid strategies focused on conversions or conversion value (Max Conversions, tCPA, Max Conv Value, tROAS).",
        "Evaluates device, time, location, browser, and query context on each auction."
      ],
      [
        "30.4 Monthly Rule",
        "Google can spend up to 2x your average daily budget on busy days, but never charges more than Daily Budget x 30.4 in a full calendar month.",
        "Smooths busy weekdays and quieter weekends without exceeding your monthly budget."
      ]
    ],
    "concepts": [
      {
        "h": "10.1 The three parts of Quality Score",
        "table": [
          [
            "Component",
            "What Google evaluates",
            "Practical fix when Below Average"
          ],
          [
            "Expected CTR",
            "How likely people are to click your ad compared to rivals",
            "Test clearer headlines, concrete numbers, offers, sitelinks, and image assets"
          ],
          [
            "Ad Relevance",
            "How closely your ad wording matches the keyword",
            "Split broad ad groups into focused STAGs and reflect the main keyword in Headline 1 or 2"
          ],
          [
            "Landing Page Experience",
            "Speed, mobile usability, transparency, and message match",
            "Speed up load time (under 2.5s), echo the headline above the fold, keep CTA clear"
          ]
        ]
      },
      {
        "h": "10.2 Bidding strategies cheat sheet",
        "table": [
          [
            "Bid strategy",
            "Optimizes for",
            "Smart Bidding?",
            "Good fit for"
          ],
          [
            "Manual CPC",
            "Direct per-keyword bid control",
            "No",
            "Tiny budgets, early testing, tight control"
          ],
          [
            "Maximize Clicks",
            "Most clicks within daily budget (add Max CPC cap)",
            "Automated",
            "Brand-new Search campaigns with zero conversions"
          ],
          [
            "Target Impression Share",
            "Top or Absolute Top placement",
            "Automated",
            "Brand defense campaigns"
          ],
          [
            "Maximize Conversions",
            "Most conversions inside budget",
            "Yes",
            "Lead gen ready to gather conversion volume"
          ],
          [
            "Target CPA (tCPA)",
            "Conversions near a target cost per lead/sale",
            "Yes",
            "Mature lead gen (30+ monthly conversions)"
          ],
          [
            "Max Conv Value / tROAS",
            "Highest revenue or return on ad spend",
            "Yes",
            "E-commerce passing real order values"
          ]
        ]
      },
      {
        "h": "10.3 Daily overdelivery and the 30.4 monthly cap",
        "table": [
          [
            "Average daily budget",
            "Max single-day spend (2x)",
            "Monthly charging limit (x 30.4)",
            "If served spend exceeds cap"
          ],
          [
            "Rs. 500 / day",
            "Rs. 1,000",
            "Rs. 15,200 / month",
            "Overdelivery credit refunded automatically"
          ],
          [
            "Rs. 1,500 / day",
            "Rs. 3,000",
            "Rs. 45,600 / month",
            "Overdelivery credit refunded automatically"
          ],
          [
            "Rs. 5,000 / day",
            "Rs. 10,000",
            "Rs. 1,52,000 / month",
            "Overdelivery credit refunded automatically"
          ],
          [
            "$50 / day",
            "$100",
            "$1,520 / month",
            "Overdelivery credit refunded automatically"
          ]
        ]
      }
    ],
    "flow": {
      "h": "Moving Safely Toward Smart Bidding",
      "t": [
        "Give the bidding algorithm clean conversion history before applying tight CPA or ROAS targets."
      ],
      "steps": [
        [
          "Stage 1: Launch (0 conversions)",
          "Use Manual CPC or Maximize Clicks with a Max CPC cap while verifying tracking and cleaning search terms."
        ],
        [
          "Stage 2: Data collection (15 to 30 conversions)",
          "Switch to Maximize Conversions once primary conversions fire accurately."
        ],
        [
          "Stage 3: Efficiency target (30 to 50+ conversions)",
          "Add Target CPA (lead gen) or Maximize Conversion Value / Target ROAS (e-commerce)."
        ],
        [
          "Stage 4: Scale budget gradually",
          "Raise budgets in 15% to 20% steps every 7 days to avoid sharp learning resets."
        ]
      ],
      "tip": "Large overnight jumps (50% or more) in budget or CPA targets often push Smart Bidding back into an unstable learning phase."
    },
    "lab": {
      "h": "Estimating a Realistic Starting Monthly Budget",
      "steps": [
        [
          "Look up average top-of-page CPC for your top 10 keywords in Keyword Planner.",
          "Anchor budgets to real market CPCs rather than guesswork (say Rs. 50/click)."
        ],
        [
          "Plan for at least 10 to 20 clicks per day to gather usable data.",
          "At 15 clicks/day x Rs. 50 = Rs. 750/day minimum."
        ],
        [
          "Multiply Daily Budget x 30.4 to check your maximum monthly bill.",
          "Rs. 750 x 30.4 = Rs. 22,800/month cap (busy days may hit Rs. 1,500)."
        ],
        [
          "Calculate your break-even CPL before setting a tCPA target.",
          "Profit per customer x lead-to-close rate. Example: Rs. 10,000 profit x 20% close rate = Rs. 2,000 break-even CPL."
        ]
      ]
    },
    "example": {
      "title": "Simplified auction: why quality beats a higher bid",
      "scenario": "Three advertisers compete for [crm software india]. Simplified model: Ad Rank = Max Bid x Quality Score.",
      "result": "Advertiser C takes Position 1 at Rs. 57/click, less than half of Advertiser A's Rs. 120 bid for Position 3.",
      "rows": [
        [
          "Advertiser A (weak ads)",
          "Max Bid Rs. 120 x QS 4 = Ad Rank 480 → Rank #3"
        ],
        [
          "Advertiser B (balanced)",
          "Max Bid Rs. 80 x QS 7 = Ad Rank 560 → Rank #2. Actual CPC = (480 / 7) + Rs. 1 = Rs. 69.57"
        ],
        [
          "Advertiser C (strong quality)",
          "Max Bid Rs. 70 x QS 10 = Ad Rank 700 → Rank #1. Actual CPC = (560 / 10) + Rs. 1 = Rs. 57.00"
        ]
      ]
    },
    "best": [
      "Set a Max CPC cap on Maximize Clicks: Prevents a single auction spike from spending Rs. 400 on a click worth Rs. 40.",
      "Pass real order values for tROAS: Dynamic revenue lets Smart Bidding prioritize higher-value orders automatically.",
      "Wait 7 to 14 days after bid changes: Constant edits stop the bidding algorithm from settling."
    ],
    "mistakes": [
      "Setting an unrealistically low tCPA at launch: Starves the campaign of impressions. Start near historical CPA or slightly above it.",
      "Pausing when Day 1 spends 1.8x daily budget: Normal overdelivery pacing balances out across the month under the 30.4 cap.",
      "Obsessing over Quality Score on zero-click terms: Fix Quality Score first on your top 10 highest-spend keywords."
    ],
    "takeaways": [
      "Ad Rank decides position; high Quality Score helps you rank higher for less.",
      "Quality Score covers Expected CTR, Ad Relevance, and Landing Page Experience.",
      "Daily budgets may spend up to 2x on peak days but stay capped at Daily Budget x 30.4 per month.",
      "Move to tCPA or tROAS once accurate conversion tracking and steady volume are in place."
    ],
    "quiz": [
      [
        "Which three factors make up Google Ads Quality Score (1 to 10)?",
        [
          "Budget, Bid, Impressions",
          "Expected CTR, Ad Relevance, Landing Page Experience",
          "CPC, ROAS, Frequency",
          "Device, Age, Currency"
        ],
        1,
        "Quality Score measures Expected CTR, Ad Relevance, and Landing Page Experience."
      ],
      [
        "With an average daily budget of Rs. 1,000, what is the maximum Google can charge in a calendar month?",
        [
          "Rs. 20,000",
          "Rs. 30,400",
          "Rs. 60,000",
          "Unlimited"
        ],
        1,
        "Rs. 1,000 x 30.4 = Rs. 30,400 monthly charging cap."
      ],
      [
        "Advertiser A bids Rs. 100 with QS 4 (Ad Rank 400). Advertiser B bids Rs. 60 with QS 10 (Ad Rank 600). Who wins Position 1?",
        [
          "Advertiser A because of higher bid",
          "Advertiser B because of higher Ad Rank",
          "They tie randomly",
          "Neither shows"
        ],
        1,
        "Higher Ad Rank (600 vs 400) wins Position 1 even with a lower max bid."
      ],
      [
        "Which bid strategy fits an e-commerce store sending live order values and aiming for Rs. 4 revenue per Rs. 1 spent?",
        [
          "Maximize Clicks",
          "Target ROAS (400%)",
          "Target Impression Share",
          "Manual CPV"
        ],
        1,
        "400% Target ROAS corresponds to a 4x revenue-to-spend goal."
      ],
      [
        "When running Maximize Clicks on a new campaign, what safeguard should you turn on?",
        [
          "Auto-apply recommendations",
          "Maximum CPC bid limit",
          "Display expansion",
          "Broad match expansion"
        ],
        1,
        "A Max CPC cap prevents occasional extreme click prices."
      ]
    ],
    "refs": [
      [
        "Google Ads Help: About the Ad Auction",
        "https://support.google.com/google-ads/answer/142918?hl=en"
      ],
      [
        "Google Ads Help: About Ad Rank",
        "https://support.google.com/google-ads/answer/175212?hl=en"
      ],
      [
        "Google Ads Help: About Quality Score",
        "https://support.google.com/google-ads/answer/6162511?hl=en"
      ],
      [
        "Google Ads Help: Guide to Smart Bidding",
        "https://support.google.com/google-ads/answer/7065882?hl=en"
      ]
    ],
    "title": "Budgeting, Bidding, and the Ad Auction",
    "description": "How Google ranks ads and calculates actual CPC: Ad Rank, Quality Score (1 to 10), daily pacing vs the 30.4 monthly limit, and when to move from Manual CPC or Max Clicks to tCPA and tROAS.",
    "topics": [
      "How the ad auction works",
      "Ad Rank and actual CPC math",
      "Quality Score components (1 to 10)",
      "Average daily budget and the 30.4 monthly cap",
      "Manual vs Smart Bidding strategies",
      "Graduating from clicks to conversions safely"
    ]
  },
  {
    "n": 11,
    "intro": [
      "Your ad buys the click, and your landing page closes the lead or sale. Doubling a landing page conversion rate from 3% to 6% cuts your Cost Per Acquisition (CPA) in half without changing a single bid or keyword.",
      "This module covers simple copywriting frameworks, practical creative hygiene, and the layout of a fast mobile landing page that keeps paid visitors focused on one clear action."
    ],
    "objectives": [
      "Write varied RSA headlines covering keyword, benefit, proof, offer, and call to action.",
      "Keep Display and Demand Gen creatives simple, legible, and high-contrast.",
      "Test headline and offer changes systematically.",
      "Use Dynamic Keyword Insertion ({KeyWord:Default}) safely without awkward grammar.",
      "Structure a focused PPC landing page with message match, fast load speed, proof, and short forms."
    ],
    "terms": [
      [
        "Message Match",
        "Repeating the same promise, topic, and offer from your ad directly at the top of the landing page.",
        "Reassures visitors they landed in the right place and reduces quick bounces."
      ],
      [
        "DKI (Dynamic Keyword Insertion)",
        "Syntax {KeyWord:Fallback Text} that inserts the triggered keyword into your ad headline (within 30 characters).",
        "Can lift relevance and CTR; always check grammar across every keyword in the ad group."
      ],
      [
        "Above the Fold",
        "What a visitor sees on their phone or desktop screen before scrolling.",
        "Decides within a few seconds whether they stay or hit Back."
      ],
      [
        "Social Proof",
        "Real ratings, client logos, testimonials, case studies, and customer numbers.",
        "Helps reduce hesitation right next to the CTA button."
      ],
      [
        "LCP (Largest Contentful Paint)",
        "A Core Web Vital measuring how quickly the main hero content finishes loading (target under 2.5 seconds).",
        "Slow mobile pages lose paid visitors before they ever read your headline."
      ]
    ],
    "concepts": [
      {
        "h": "11.1 Simple copywriting frameworks",
        "table": [
          [
            "Framework",
            "Pattern",
            "Example copy"
          ],
          [
            "PAS",
            "Problem, Agitate, Solution",
            "High electricity bills? Cut AC power use 35% with inverter servicing. Book today."
          ],
          [
            "AIDA",
            "Attention, Interest, Desire, Action",
            "4.9/5 rated dentists | Single-visit root canal | Clear pricing | Call now"
          ],
          [
            "Specifics + proof",
            "Concrete numbers beat vague claims",
            "'Trusted by 14,000+ students' reads stronger than 'Trusted by many students'"
          ],
          [
            "Objection handling",
            "Address hesitation upfront",
            "No credit card needed | 14-day free trial | Cancel anytime"
          ]
        ]
      },
      {
        "h": "11.2 Landing page checklist",
        "b": [
          "Speed: Compress hero images (WebP), trim heavy scripts, and aim for mobile LCP under 2.5 seconds.",
          "Direct relevance: Send campaign traffic to the matching service or product page, not a broad homepage.",
          "Single goal: Keep one primary CTA repeated down the page (for example, 'Book Free Consultation').",
          "Policy basics: Include Privacy Policy, Terms, clear contact details, and honest pricing."
        ]
      }
    ],
    "flow": {
      "h": "Top-to-Bottom PPC Landing Page Layout",
      "t": [
        "A straightforward page order built for mobile visitors arriving from paid ads."
      ],
      "steps": [
        [
          "Minimal header",
          "Logo plus a phone number or CTA button. Trim extra navigation links that lead visitors away."
        ],
        [
          "Hero section (above the fold)",
          "Message-matched headline, short supporting line, primary CTA button, clean visual, and brief trust notes."
        ],
        [
          "Social proof strip",
          "Client logos, verified Google rating, customer count, or press mentions."
        ],
        [
          "How it works",
          "Three short steps explaining clearly what happens after clicking."
        ],
        [
          "Testimonials and FAQs",
          "Answer real buyer questions on pricing, timelines, warranties, and support."
        ],
        [
          "Final offer and short form",
          "Ask only essential fields (Name, Phone/Email) paired with clear reassurance."
        ]
      ],
      "tip": "Most Google Ads clicks happen on phones. Review and test every landing page on a real mobile screen before desktop."
    },
    "lab": {
      "h": "Adding Dynamic Keyword Insertion (DKI) Safely",
      "steps": [
        [
          "Inside an RSA headline field, type { to open the customizer menu.",
          "Select 'Keyword insertion' from the dropdown."
        ],
        [
          "Enter clean Title Case fallback text (for example, Running Shoes).",
          "Final syntax: {KeyWord:Running Shoes}. This fallback appears whenever a keyword exceeds 30 characters."
        ],
        [
          "Read every keyword in that ad group inside the sentence.",
          "Never put competitor brand names in a DKI ad group, to avoid trademark or policy issues."
        ]
      ]
    },
    "example": {
      "title": "Before vs after: fixing a landing page for a B2B accounting firm",
      "scenario": "A firm spent Rs. 50,000/month sending 'GST Filing Service' ads to its general homepage.",
      "result": "With the exact same ad spend, leads rose roughly 2.5x simply through message match, faster load time, and a shorter form.",
      "rows": [
        [
          "Before (homepage)",
          "12 menu links, generic 'Welcome to ABC Associates' banner, 5.2s load, 11-field form → 2.1% CVR (CPA Rs. 2,380)"
        ],
        [
          "After (dedicated page)",
          "'Fast GST Filing in 24 Hours, CA Assisted' hero, 4.9/5 rating, 1.8s load, 3-field form → 5.4% CVR (CPA Rs. 926)"
        ]
      ]
    },
    "best": [
      "Use specific CTA verbs: Replace generic 'Submit' buttons with 'Get My Free Quote' or 'Start Free Trial'.",
      "Keep forms short: Ask only what sales actually needs upfront. Every extra field hurts mobile completion rates.",
      "Use concrete numbers: Exact prices, turnaround hours, and customer counts build faster trust than vague adjectives."
    ],
    "mistakes": [
      "Sending every ad group to the homepage: Forces visitors to search for what they clicked and increases bounce rates.",
      "Crowding small text onto busy Display images: Keep banner copy brief (4 to 6 words) with strong contrast.",
      "Requiring 10 fields for a low-ticket offer: Trim down to Name and Phone/Email or a quick callback option."
    ],
    "takeaways": [
      "Good ad copy uses clear specifics, proof, objection handling, and a direct CTA.",
      "Message match between ad headline and landing page hero lifts both Quality Score and conversion rate.",
      "Doubling conversion rate cuts Cost Per Conversion in half.",
      "Aim for mobile LCP under 2.5 seconds with minimal distractions and short forms."
    ],
    "quiz": [
      [
        "What is Message Match in Google Ads?",
        [
          "Sending the same email twice",
          "Aligning your ad headline and offer with the top of your landing page",
          "Matching keyword bids to competitors",
          "Using identical fonts in Gmail"
        ],
        1,
        "It confirms visitors landed on the exact offer they clicked."
      ],
      [
        "If CPC stays at Rs. 50 and landing page conversion rate doubles from 2.5% to 5%, what happens to Cost Per Conversion?",
        [
          "It doubles from Rs. 2,000 to Rs. 4,000",
          "It stays at Rs. 2,000",
          "It cuts in half from Rs. 2,000 to Rs. 1,000",
          "It drops to Rs. 0"
        ],
        2,
        "At 2.5%, 40 clicks (Rs. 2,000) yield 1 conversion. At 5%, 20 clicks (Rs. 1,000) yield 1 conversion."
      ],
      [
        "Which syntax correctly triggers Title Case Dynamic Keyword Insertion?",
        [
          "{{kw:Shoes}}",
          "{KeyWord:Running Shoes}",
          "[keyword:Shoes]",
          "$KEYWORD(Shoes)"
        ],
        1,
        "{KeyWord:Fallback} inserts the keyword in Title Case."
      ],
      [
        "What Largest Contentful Paint (LCP) target is recommended for fast mobile landing pages?",
        [
          "Under 2.5 seconds",
          "10 seconds",
          "30 seconds",
          "Speed does not affect conversions"
        ],
        0,
        "Keeping LCP under 2.5 seconds helps prevent mobile bounce."
      ],
      [
        "Why do dedicated PPC landing pages usually remove the main site navigation menu?",
        [
          "HTML forbids menus",
          "To keep paid visitors focused on one conversion goal",
          "To slow down loading",
          "Google requires removing menus"
        ],
        1,
        "Fewer exit links keep attention on the primary CTA."
      ]
    ],
    "refs": [
      [
        "Google Ads Help: Effective Responsive Search Ads",
        "https://support.google.com/google-ads/answer/6167122?hl=en"
      ],
      [
        "Google Ads Help: About Optimization Score",
        "https://support.google.com/google-ads/answer/9061546?hl=en"
      ],
      [
        "Google Ads Help: About Landing Page Experience",
        "https://support.google.com/google-ads/answer/2404197?hl=en"
      ]
    ],
    "title": "Ad Copywriting, Creative Design, and Landing Pages",
    "description": "Writing clear, persuasive Search ads, designing legible Display and YouTube creatives, and building fast mobile-first landing pages that turn paid clicks into leads and orders.",
    "topics": [
      "Frameworks for clear ad copy (PAS, AIDA, message match)",
      "Dynamic Keyword Insertion (DKI) and countdowns",
      "Creative basics for Display and Video",
      "Structure of a focused PPC landing page",
      "Mobile speed, Core Web Vitals, and trust signals",
      "Testing headlines, offers, and CTAs"
    ]
  },
  {
    "n": 12,
    "intro": [
      "Running ads without conversion tracking means guessing where revenue comes from. Worse, sending broken or duplicated conversion counts feeds bad data into Smart Bidding and pushes spend toward the wrong queries.",
      "This module connects the main parts of Google's measurement stack: Google Tag Manager (GTM), GA4 and the Google tag, Google Ads Conversion Actions, Conversion Linker, Enhanced Conversions, and live Tag Assistant checks."
    ],
    "objectives": [
      "Install GTM snippets cleanly in the <head> and <body> of a site.",
      "Create conversion actions under Goals > Conversions > Summary.",
      "Link GA4 with Google Ads and import Key Events without double-counting.",
      "Explain GTM Tags, Triggers, Variables, and the role of the Conversion Linker tag.",
      "Separate Primary actions (used for bidding) from Secondary actions (observation only).",
      "Test tags in Tag Assistant Preview mode and understand Enhanced Conversions."
    ],
    "terms": [
      [
        "Google Tag Manager (GTM)",
        "A free tag container that lets you add and test Google Ads, GA4, and other tags without editing site code every time.",
        "Keeps tracking organized and easy to debug."
      ],
      [
        "Conversion Linker Tag",
        "A required GTM tag that reads GCLID parameters from ad clicks and stores them in first-party cookies.",
        "Helps keep attribution working across modern browsers such as Safari."
      ],
      [
        "Primary vs Secondary Conversion",
        "Primary actions feed Smart Bidding and appear in the Conversions column. Secondary actions show only in All conv. for reference.",
        "Prevents micro-events or duplicates from distorting bids."
      ],
      [
        "Enhanced Conversions",
        "One-way SHA-256 hashing of first-party form details (email or phone) sent with a conversion event.",
        "Recovers cross-device and cookie-restricted conversions privately."
      ],
      [
        "GCLID",
        "Google Click Identifier appended automatically to ad URLs when Auto-tagging is on.",
        "Links offline CRM sales or site orders back to the exact click."
      ],
      [
        "UTM Parameters",
        "Manual query tags (utm_source, utm_medium, utm_campaign, utm_term) read by GA4 and CRMs.",
        "Supports cross-channel reporting and lead tracking."
      ]
    ],
    "concepts": [
      {
        "h": "12.1 Primary vs Secondary goals and count settings",
        "table": [
          [
            "Action",
            "Priority",
            "Count setting",
            "Why"
          ],
          [
            "Lead form thank-you page",
            "Primary",
            "One",
            "One person submitting twice still counts as one unique lead"
          ],
          [
            "E-commerce purchase",
            "Primary",
            "Every (+ Order ID)",
            "Two separate orders equal two real sales"
          ],
          [
            "Phone call (over 60s)",
            "Primary",
            "One",
            "Tracks qualified phone inquiries"
          ],
          [
            "Add to Cart / Begin Checkout",
            "Secondary",
            "One",
            "Useful diagnostic metric without distracting Smart Bidding"
          ],
          [
            "Page View / Scroll 50%",
            "Secondary",
            "One",
            "Engagement signal only, not a bidding goal"
          ]
        ]
      },
      {
        "h": "12.2 Account-level UTM suffix",
        "t": [
          "Paste this ValueTrack suffix under Admin > Account settings > Tracking > Final URL suffix so CRMs capture campaign and keyword origin alongside Auto-tagging:"
        ],
        "code": "utm_source=google&utm_medium=cpc&utm_campaign={campaignid}&utm_content={adgroupid}&utm_term={keyword}",
        "note": "Keep Auto-tagging turned ON at the same time. ValueTrack parameters work cleanly alongside GCLID."
      },
      {
        "h": "12.3 Enhanced Conversions and Consent Mode v2",
        "b": [
          "Enhanced Conversions: Hashes email, phone, or name with SHA-256 in the browser before matching securely against signed-in Google accounts.",
          "Consent Mode v2: Passes ad_user_data and ad_personalization signals from your cookie banner so Google can model conversions when cookies are declined.",
          "Conversion Linker: Fire on All Pages in GTM so GCLID values persist across multi-page checkout or lead flows.",
          "Verification: Always test in Tag Assistant Preview mode and check Goals > Diagnostics after publishing."
        ]
      }
    ],
    "flow": {
      "h": "Conversion Tracking Data Flow",
      "t": [
        "How click and conversion data travels from an ad click back to Smart Bidding."
      ],
      "steps": [
        [
          "Ad click (GCLID)",
          "A user clicks your ad and arrives with ?gclid=xyz attached via Auto-tagging."
        ],
        [
          "Cookie storage",
          "GTM fires the Conversion Linker tag, storing GCLID in a first-party cookie."
        ],
        [
          "Conversion event",
          "The visitor reaches /thank-you, submits a form, or finishes checkout."
        ],
        [
          "Tag fires once",
          "GA4 and the Google Ads Conversion tag (with Conversion ID and Label) record the event."
        ],
        [
          "Bidding feedback",
          "Google Ads credits the right keyword and passes conversion value to tCPA or tROAS."
        ]
      ],
      "tip": "Use Count = One for lead forms. Use Count = Every with a dynamic transaction_id for purchases so page refreshes do not count twice."
    },
    "lab": {
      "h": "Firing a Lead Conversion Tag Through GTM",
      "steps": [
        [
          "Create a container at tagmanager.google.com and place the <head> and <body> snippets on your site.",
          "You can also install them via a Shopify or WordPress plugin."
        ],
        [
          "In GTM, go to Tags > New and add 'Conversion Linker' triggered on All Pages.",
          "Required for reliable first-party GCLID cookie storage."
        ],
        [
          "In Google Ads, open Goals > Conversions > '+ New conversion action' > Website.",
          "Choose manual setup and copy the Conversion ID (AW-XXXXXXXXX) and Conversion Label. Pick Count = One for leads."
        ],
        [
          "Back in GTM, add a 'Google Ads Conversion Tracking' tag with that ID and Label.",
          "Set the trigger to Page View where Page URL contains /thank-you (or a Form Submission / DataLayer trigger for AJAX forms)."
        ],
        [
          "Open Preview mode (Tag Assistant), complete a real test submission, and verify both tags fire once.",
          "Then click Submit and Publish in GTM. Saving a draft does not publish changes live."
        ]
      ]
    },
    "example": {
      "title": "Fixing a double-counting bug on an e-commerce store",
      "scenario": "A client saw 120 conversions in Google Ads during a week when the CRM recorded only 55 actual orders.",
      "result": "Reported conversions dropped from 120 to 55, matching actual orders and stabilizing tROAS bidding.",
      "rows": [
        [
          "Cause 1",
          "Both the native Google Ads Purchase tag and the imported GA4 purchase event were marked Primary."
        ],
        [
          "Cause 2",
          "The Purchase tag lacked a dynamic transaction_id, so refreshing /order-confirmed fired duplicate conversions."
        ],
        [
          "Fix applied",
          "Kept the native Google Ads tag as Primary (with transaction_id) and switched the duplicate GA4 import to Secondary."
        ]
      ]
    },
    "best": [
      "Pick one Primary source per event: Keep either the native Google Ads tag or the GA4 import as Primary, never both for the same purchase.",
      "Enable Enhanced Conversions: Improves attribution recovery on iOS, Safari, and cross-device visits.",
      "Test in Tag Assistant before launching: Catches typos in Conversion IDs or Labels before ad spend begins."
    ],
    "mistakes": [
      "Forgetting to click Submit and Publish in GTM: Workspace drafts collect zero live data until published.",
      "Skipping the Conversion Linker tag: Causes lost click attribution in modern browsers.",
      "Marking page views or button clicks as Primary: Feeds noisy micro-events into Smart Bidding."
    ],
    "takeaways": [
      "GTM manages Google Ads, GA4, and Conversion Linker tags without frequent code changes.",
      "Only real leads or sales should be Primary; keep micro-steps and duplicate imports Secondary.",
      "Use Count = One for leads, Every (with transaction_id) for purchases, and enable Enhanced Conversions.",
      "Always test in Preview mode and publish your GTM workspace."
    ],
    "quiz": [
      [
        "Which GTM tag should run on All Pages to store GCLID click cookies?",
        [
          "HeatMap Linker",
          "Conversion Linker",
          "Scroll Depth Tag",
          "Remarketing Exclusion"
        ],
        1,
        "Conversion Linker stores GCLID parameters in first-party cookies."
      ],
      [
        "What happens if both a native Google Ads Purchase tag and an imported GA4 Purchase event are marked Primary?",
        [
          "Better accuracy",
          "Double-counting conversions and distorted Smart Bidding",
          "Google blocks the account",
          "No effect"
        ],
        1,
        "Counting each sale twice inflates conversions and misleads automated bids."
      ],
      [
        "Which Conversion Count setting should you use for a B2B demo request form?",
        [
          "Every",
          "One",
          "Ten",
          "Unlimited"
        ],
        1,
        "Count = One records duplicate submissions from the same click as one lead."
      ],
      [
        "How does Enhanced Conversions handle user email or phone details?",
        [
          "Sends plaintext passwords",
          "Hashes first-party data using SHA-256 before matching",
          "Posts emails publicly",
          "Disables HTTPS"
        ],
        1,
        "SHA-256 hashing keeps customer details private during matching."
      ],
      [
        "Why might a new GTM tag fire in Preview mode but record zero real conversions?",
        [
          "Chrome blocks GTM forever",
          "You forgot to Submit and Publish the GTM workspace",
          "Conversion Labels expire in 1 hour",
          "GA4 deletes new events"
        ],
        1,
        "Draft edits stay inactive until you publish a container version."
      ]
    ],
    "refs": [
      [
        "Google Ads Help: About Conversion Measurement",
        "https://support.google.com/google-ads/answer/1722022?hl=en"
      ],
      [
        "Google Ads Help: About the Google Tag",
        "https://support.google.com/google-ads/answer/11994839?hl=en"
      ],
      [
        "Tag Manager Help: Set Up and Install Tag Manager",
        "https://support.google.com/tagmanager/answer/6103696?hl=en"
      ],
      [
        "Analytics Help: Link Google Ads and GA4",
        "https://support.google.com/analytics/answer/9379420?hl=en"
      ]
    ],
    "title": "Google Tag Manager, GA4, and Conversion Tracking",
    "description": "Setting up reliable tracking from scratch: installing Google Tag Manager (GTM), configuring the Conversion Linker and Google tag, separating Primary vs Secondary conversion actions, enabling Enhanced Conversions, and testing with Tag Assistant.",
    "topics": [
      "Why accurate tracking comes first",
      "Installing GTM (Tags, Triggers, Variables)",
      "The unified Google tag and GA4",
      "Primary vs Secondary conversion actions",
      "Linking GA4 to Google Ads",
      "Enhanced Conversions, Consent Mode v2, and debugging"
    ]
  },
  {
    "n": 13,
    "intro": [
      "Launching a campaign is only the start of the work. Steady, structured reviews turn average accounts into reliable performers. At the same time, editing bids every single day disrupts learning, and accepting every automatic recommendation can quietly widen targeting into irrelevant searches.",
      "This module lays out a calm weekly schedule, explains Search Impression Share diagnostics, and covers how to segment remarketing audiences by recency."
    ],
    "objectives": [
      "Run a quick pre-launch QA check before turning on spend.",
      "Follow a repeatable weekly, bi-weekly, and monthly review routine.",
      "Tell the difference between Search Lost IS (Budget) and Search Lost IS (Rank).",
      "Manage the first 14 days without causing constant learning resets.",
      "Review Optimization Score prompts carefully and turn off risky Auto-Apply settings.",
      "Plan remarketing lists by recency (7, 30, and 90 days) with buyer exclusions."
    ],
    "terms": [
      [
        "Search Lost IS (Budget)",
        "Share of eligible search impressions missed because your daily budget ran out early.",
        "Shows when adding budget can capture more profitable traffic."
      ],
      [
        "Search Lost IS (Rank)",
        "Share of eligible impressions missed because Ad Rank (bid or Quality Score) was too low.",
        "Points to ad quality, landing page, asset, or bid issues."
      ],
      [
        "RLSA",
        "Remarketing Lists for Search Ads: adjusting Search bids or messaging for past site visitors who search again.",
        "Focuses spend on warmer returning buyers."
      ],
      [
        "Dynamic Remarketing",
        "Display or YouTube ads automatically showing the exact product a visitor previously viewed via your feed.",
        "Usually outperforms generic static banners."
      ],
      [
        "Optimization Score (0 to 100%)",
        "Google's automated list of setup suggestions weighted as a percentage.",
        "Useful as a prompt to review, not a grade to chase blindly."
      ]
    ],
    "concepts": [
      {
        "h": "13.1 Weekly and monthly review cadence",
        "table": [
          [
            "Cadence",
            "Routine checks",
            "Main metrics"
          ],
          [
            "Every 2 to 3 days (launch)",
            "Ad approvals, conversion firing, early Search Terms",
            "Spend pace, disapprovals, conversions"
          ],
          [
            "Weekly",
            "Add negative keywords, review Lost IS, exclude poor placements",
            "CPA, ROAS, Search Terms, CTR"
          ],
          [
            "Bi-weekly",
            "Review RSA asset labels, device and geo splits",
            "Conversion rate, Ad Strength, Cost/conv."
          ],
          [
            "Monthly",
            "Run one A/B test, refresh Display/Video assets, reconcile billing and GA4",
            "Overall revenue, LTV:CAC, profit, trends"
          ]
        ]
      },
      {
        "h": "13.2 Remarketing windows by recency",
        "b": [
          "Hot (Days 1 to 7): Cart abandoners and checkout starters: direct reminder, shipping note, or quick help.",
          "Warm (Days 8 to 30): Pricing or product viewers: testimonials, case studies, FAQs.",
          "Broad (Days 31 to 90): Blog readers and YouTube viewers: lighter brand reminders or helpful guides.",
          "Buyer exclusion: Always exclude recent purchasers (for example past 30 days) so happy buyers are not shown repeat purchase prompts."
        ]
      }
    ],
    "flow": {
      "h": "Weekly Optimization Loop",
      "t": [
        "A simple five-step routine for improving campaigns without over-editing."
      ],
      "steps": [
        [
          "Observe",
          "Review the past 14 to 30 days (leaving out the most recent 2 to 3 days for conversion lag)."
        ],
        [
          "Cut waste",
          "Add negative keywords, exclude poor placements, and pause clear zero-conversion drains."
        ],
        [
          "Scale winners",
          "Move strong queries to Exact match and raise budgets where Lost IS (Budget) exceeds 20%."
        ],
        [
          "Test creatives",
          "Swap out 'Low' performing RSA headlines and test clearer landing page sections."
        ],
        [
          "Follow up with remarketing",
          "Keep tailored 7-day and 30-day remarketing lists active with recent buyers excluded."
        ]
      ],
      "tip": "Turn off blind Auto-Apply recommendations so keyword match types and budgets never change without your approval."
    },
    "lab": {
      "h": "Pre-Launch QA Check",
      "steps": [
        [
          "Confirm billing is active, GTM conversion tags fire in Preview, and Auto-tagging is on.",
          "Prevents spending without measurement or hitting sudden pauses."
        ],
        [
          "Check Search settings: Display unchecked, Location set to Presence, right language chosen.",
          "Avoids common silent budget leaks."
        ],
        [
          "Open every Final URL on a mobile phone.",
          "Verify HTTPS, fast loading, working form/phone links, and zero 404 errors."
        ],
        [
          "Confirm negative keyword lists, ad schedules, and assets are attached.",
          "Gives cleaner delivery from day one."
        ]
      ]
    },
    "example": {
      "title": "Reading Search Lost IS diagnostics",
      "scenario": "Two profitable campaigns both hit a Rs. 500 target CPA. Which lever fits each one?",
      "result": "Putting extra spend into Campaign A scales profitable conversions immediately instead of pushing budget into a rank-limited campaign.",
      "rows": [
        [
          "Campaign A: Lost IS (Budget) 42%, Lost IS (Rank) 8%",
          "Raise daily budget by about 20%. Ads already rank well; they just run out of budget before the day ends."
        ],
        [
          "Campaign B: Lost IS (Budget) 5%, Lost IS (Rank) 51%",
          "Do not raise budget yet. Improve Quality Score, assets, or relax an overly tight tCPA target."
        ]
      ]
    },
    "best": [
      "Dismiss unhelpful Optimization Score tips: Give a dismissal reason when rejecting suggestions like unwanted Broad Match upgrades.",
      "Disable risky Auto-Apply options: Turn off automatic keyword additions, match-type swaps, and budget changes.",
      "Increase winning budgets in 15% to 20% steps: Smooth changes help Smart Bidding stay steady."
    ],
    "mistakes": [
      "Pausing a campaign on Day 3 before delayed conversions post: Check average Days to conversion in Attribution reports before judging.",
      "Remarketing to recent purchasers: Wastes impressions and annoys people who already bought.",
      "Making 15 edits at the same time: Change one main thing at a time so you know what actually caused a shift."
    ],
    "takeaways": [
      "Run a quick pre-launch QA check before activating any budget.",
      "Use Search Lost IS (Budget) to spot scaling room and Lost IS (Rank) to spot quality or bid gaps.",
      "Treat Optimization Score as a list of prompts, not mandatory orders.",
      "Split remarketing by recency (7d / 30d / 90d) and exclude recent buyers."
    ],
    "quiz": [
      [
        "A profitable campaign shows Search Lost IS (Budget) = 45% and Search Lost IS (Rank) = 5%. What is the best scaling step?",
        [
          "Lower bids right away",
          "Increase daily budget gradually",
          "Pause the campaign",
          "Add more Broad keywords"
        ],
        1,
        "Ads win auctions well; they are simply running out of daily budget too early."
      ],
      [
        "Why should advertisers turn off risky Auto-Apply recommendations?",
        [
          "They disable billing",
          "They can silently widen targeting and raise CPA without approval",
          "They lower Quality Score automatically",
          "They delete conversion tags"
        ],
        1,
        "Always review targeting and match-type changes manually."
      ],
      [
        "Who should you exclude from a cart-abandoner remarketing list?",
        [
          "Mobile users",
          "Recent purchasers who already completed an order",
          "Users in your city",
          "Chrome visitors"
        ],
        1,
        "Stops wasted spend and avoids bothering recent customers."
      ],
      [
        "What is RLSA (Remarketing Lists for Search Ads)?",
        [
          "Banner ads on news sites",
          "Applying remarketing lists to Search campaigns to tailor bids or copy for past visitors",
          "Free Shopping listings",
          "Email newsletter automation"
        ],
        1,
        "RLSA helps you bid more thoughtfully when past visitors search again."
      ],
      [
        "Is a 100% Optimization Score required for strong campaign performance?",
        [
          "Yes, Google pauses accounts under 70%",
          "No, it is an advisory score and dismissing unhelpful tips is good practice",
          "Yes, it determines Quality Score directly",
          "Only on YouTube"
        ],
        1,
        "Real business profitability (CPA and ROAS) is the metric that matters."
      ]
    ],
    "refs": [
      [
        "Google Ads Help: About Optimization Score",
        "https://support.google.com/google-ads/answer/9061546?hl=en"
      ],
      [
        "Google Ads Help: About Your Data Segments",
        "https://support.google.com/google-ads/answer/2453998?hl=en"
      ],
      [
        "Google Ads Help: About Quality Score",
        "https://support.google.com/google-ads/answer/6162511?hl=en"
      ]
    ],
    "title": "Campaign Launch, Optimization, and Remarketing",
    "description": "A practical operating rhythm for launching cleanly, sitting through the learning phase, reviewing weekly metrics, judging Optimization Score recommendations critically, diagnosing Search Lost IS, and building remarketing windows.",
    "topics": [
      "Pre-launch QA checklist",
      "Handling the first 14 days",
      "Weekly and monthly optimization routine",
      "Optimization Score and Auto-Apply settings",
      "Search Lost IS (Budget) vs Lost IS (Rank)",
      "Standard, Dynamic, and RLSA remarketing"
    ]
  },
  {
    "n": 14,
    "intro": [
      "Business owners and managers do not care about long lists of raw columns. They want clear answers: what was spent, how many real leads or orders came back, what competitors are doing, whether tax invoices reconcile cleanly, and how to keep the account compliant with Google's policies.",
      "This module brings together reporting, attribution, billing checks, and the calm process to follow if an ad is disapproved or an account faces a policy review."
    ],
    "objectives": [
      "Build clean summary tables and scheduled reports using Report Editor or Looker Studio.",
      "Explain how Data-Driven Attribution (DDA) differs from Last-Click.",
      "Classify policies across Prohibited Content, Prohibited Practices, Restricted Content, and Editorial/Technical rules.",
      "Read Auction Insights (Impression Share, Overlap Rate, Top-of-page rate, Outranking Share).",
      "Locate monthly statements, tax invoices, and invalid-click credits under Billing.",
      "Fix root causes and appeal disapprovals properly instead of opening duplicate accounts."
    ],
    "terms": [
      [
        "Auction Insights",
        "A competitive report listing domains sharing your auctions, along with Impression Share, Overlap Rate, and Outranking Share.",
        "Explains sudden CPC jumps with evidence instead of guessing."
      ],
      [
        "Data-Driven Attribution (DDA)",
        "Google's default model spreading conversion credit across assisting clicks based on real account data.",
        "Gives fairer credit to upper-funnel discovery and remarketing."
      ],
      [
        "Invalid Clicks",
        "Bot, accidental, or suspicious clicks automatically detected and credited back by Google.",
        "Worth checking inside Billing Activity and campaign columns."
      ],
      [
        "Circumventing Systems Policy",
        "A serious policy covering cloaking, disguised URLs, or creating extra accounts to bypass a suspension.",
        "Never open a second account while one is suspended."
      ],
      [
        "Advertiser Verification",
        "Identity and business checks displayed publicly in Google's Ads Transparency Center.",
        "Missing deadlines can pause all active ads."
      ]
    ],
    "concepts": [
      {
        "h": "14.1 The four policy categories",
        "table": [
          [
            "Category",
            "Examples",
            "Typical action"
          ],
          [
            "Prohibited content",
            "Counterfeit items, dangerous weapons, hate speech, dishonest tools",
            "Disapproval or ban"
          ],
          [
            "Prohibited practices",
            "Misrepresentation, cloaking, network abuse, unsafe data collection",
            "Account suspension"
          ],
          [
            "Restricted content and features",
            "Healthcare, alcohol, gambling, financial services, crypto, political ads",
            "Allowed only with required certification and local rules"
          ],
          [
            "Editorial and technical",
            "ALL CAPS, excessive exclamation marks, broken 404 URLs, bad redirects",
            "Disapproved until corrected"
          ]
        ]
      },
      {
        "h": "14.2 What belongs in a clear monthly client report",
        "b": [
          "Top-line results: Total spend, conversions or leads, Cost Per Conversion (CPA), revenue, and ROAS.",
          "Efficiency trends: CTR, average CPC, and conversion rate compared with last month and last year.",
          "Auction context: Top three competitors from Auction Insights plus Search Lost IS (Budget/Rank).",
          "Next month's plan: Two or three concrete changes: what you will pause, scale, or test next."
        ]
      },
      {
        "h": "14.3 Attribution and billing summary check",
        "table": [
          [
            "Item",
            "How it works",
            "Current status"
          ],
          [
            "Data-Driven Attribution (DDA)",
            "Credits assisting clicks across Search, YouTube, Display, and PMax based on observed lift",
            "Default and recommended"
          ],
          [
            "Last Click",
            "Assigns 100% credit to the very last clicked ad before conversion",
            "Legacy comparison option"
          ],
          [
            "Billing balance check",
            "Opening Balance + Net Costs - Payments + Taxes/Adjustments = Ending Balance",
            "Verify monthly in Billing > Summary and Documents"
          ]
        ]
      }
    ],
    "flow": {
      "h": "Handling an Ad Disapproval or Suspension",
      "t": [
        "A calm, policy-compliant sequence instead of creating risky duplicate accounts."
      ],
      "steps": [
        [
          "Read the exact policy trigger",
          "Check Ads > Status or Admin > Policy Manager to note the cited issue (such as Destination not working or Misrepresentation)."
        ],
        [
          "Fix the root cause",
          "Correct the ad text or live landing page (broken links, malware, missing refund/contact info, or exaggerated claims)."
        ],
        [
          "Submit one clear appeal",
          "Appeal directly inside Policy Manager and wait 1 to 3 business days rather than spamming duplicate tickets."
        ],
        [
          "Complete verification if asked",
          "Upload clear incorporation or ID documents matching your Payments Profile name exactly."
        ],
        [
          "Confirm Eligible status",
          "Verify ads resume properly and keep notes in your change log."
        ]
      ],
      "tip": "Never open a new Google Ads account to bypass a suspension. Google connects cards, domains, and devices and suspends both accounts permanently under Circumventing Systems."
    },
    "lab": {
      "h": "Pulling Monthly Tax Invoices and Auditing Charges",
      "steps": [
        [
          "Go to Billing > Summary to inspect your balance, threshold, and recent payments.",
          "Rule out payment decline alerts before troubleshooting traffic drops."
        ],
        [
          "Open Billing > Documents (or Activity) to download monthly GST/VAT invoices.",
          "Match totals against your bank or card statement."
        ],
        [
          "Add 'Invalid clicks' and 'Invalid click rate' columns in Campaigns.",
          "Verified invalid-click refunds show up automatically in Billing Activity."
        ],
        [
          "Check Billing > Advertiser verification.",
          "Confirm verification is complete so ads do not pause unexpectedly."
        ]
      ]
    },
    "example": {
      "title": "Diagnosing a sudden 35% CPC jump",
      "scenario": "Average CPC rose from Rs. 45 to Rs. 61 in a single week. Did something change inside the account?",
      "result": "Maintained target CPA while the rival overpaid on broad head keywords.",
      "rows": [
        [
          "Step 1: Change History",
          "No bid or budget edits were made internally."
        ],
        [
          "Step 2: Auction Insights (week vs previous)",
          "A new rival entered with 68% Impression Share and 82% Top-of-page rate."
        ],
        [
          "Action taken",
          "Shifted spend toward high-margin long-tail Exact keywords and improved landing page speed and offer clarity instead of chasing the bidding war."
        ]
      ]
    },
    "best": [
      "Use Looker Studio for recurring dashboards: Connect native Google Ads and GA4 sources once instead of rebuilding slides every month.",
      "Keep dated change notes: Record major landing page, budget, or seasonal shifts so future chart jumps are easy to explain.",
      "Keep HTTPS and policies clean: Avoid misleading pop-ups, broken redirects, or guaranteed-result claims."
    ],
    "mistakes": [
      "Opening a second account after a suspension: Triggers permanent bans across linked accounts under Circumventing Systems.",
      "Reporting only clicks and impressions: Tie reports back to qualified leads, orders, CPA, and revenue.",
      "Misusing competitor trademarks in headlines: Creates policy disapprovals and weaker relevance."
    ],
    "takeaways": [
      "Focus reports on business outcomes (CPA, ROAS, leads), backed by Auction Insights and Search IS.",
      "Data-Driven Attribution shares credit across assisting touchpoints.",
      "Review monthly invoices, invalid-click refunds, and Advertiser Verification under Billing.",
      "Fix root policy issues and appeal inside the original account."
    ],
    "quiz": [
      [
        "Which Google Ads report shows competing domains, Overlap Rate, and Outranking Share?",
        [
          "Billing Activity",
          "Auction Insights",
          "Change History",
          "Saved Filters"
        ],
        1,
        "Auction Insights benchmarks your visibility against competing advertisers."
      ],
      [
        "If your Google Ads account is suspended, what should you never do?",
        [
          "Read the cited policy reason",
          "Fix the landing page issue",
          "Create a new account with another email to bypass the suspension",
          "Submit a factual appeal"
        ],
        2,
        "Duplicate accounts violate Circumventing Systems and cause permanent bans."
      ],
      [
        "What is Google Ads' default attribution model?",
        [
          "First-Click Only",
          "Data-Driven Attribution (DDA)",
          "Random Credit",
          "Zero-Touch"
        ],
        1,
        "DDA uses account data to distribute credit across assisting interactions."
      ],
      [
        "Healthcare, financial services, alcohol, and crypto ads fall under which policy category?",
        [
          "Prohibited Forever",
          "Restricted Content and Features (certification / local rules)",
          "Editorial Grammar Only",
          "Billing Errors"
        ],
        1,
        "Restricted verticals require certification and compliance with local regulations."
      ],
      [
        "Where do you download official monthly Google Ads tax invoices?",
        [
          "Tools > Keyword Planner",
          "Billing > Documents / Activity",
          "Campaigns > Overview",
          "Goals > Conversions"
        ],
        1,
        "Monthly statements and tax invoices live under Billing."
      ]
    ],
    "refs": [
      [
        "Google Ads Help: Create and Manage Reports",
        "https://support.google.com/google-ads/answer/2816315?hl=en"
      ],
      [
        "Google Ads Help: About Attribution Reports",
        "https://support.google.com/google-ads/answer/1722023?hl=en"
      ],
      [
        "Google Ads Policies Overview",
        "https://support.google.com/adspolicy/answer/6008942?hl=en"
      ],
      [
        "Google Ads Help: Know Your Billing Options",
        "https://support.google.com/google-ads/answer/1704418?hl=en"
      ]
    ],
    "title": "Analytics, Reporting, Billing, and Policies",
    "description": "Building clear reports with Report Editor, Looker Studio, and Auction Insights; understanding Data-Driven Attribution; downloading GST/tax invoices; and staying compliant with Google Ads policies.",
    "topics": [
      "Essential KPIs for monthly reporting",
      "Report Editor, Auction Insights, and Change History",
      "Data-Driven Attribution vs Last-Click",
      "Billing summary, invoices, tax docs, and invalid clicks",
      "Four Google Ads policy categories",
      "Fixing disapproved ads and handling suspensions"
    ]
  },
  {
    "n": 15,
    "intro": [
      "Once individual campaigns run smoothly, the next challenge is managing more accounts, testing bigger changes safely, and feeding real CRM revenue back into Google Ads. Manager Accounts (MCC), Google Ads Editor, Experiments, Rules, Scripts, and Offline Conversion Imports are the standard tools agencies and in-house teams use for that stage.",
      "This final module brings all earlier topics together in one practical end-to-end campaign plan you can use for a real client or portfolio project."
    ],
    "objectives": [
      "Link and manage multiple client-owned accounts safely under a Manager Account (MCC).",
      "Run controlled 50/50 A/B tests using Google Ads Experiments.",
      "Connect closed-won CRM deals back to Google Ads using Offline Conversion Imports.",
      "Handle bulk edits, CSV imports, and offline checks in Google Ads Editor.",
      "Set up basic safety alerts with Automated Rules and starter Scripts.",
      "Assemble a complete, launch-ready Google Ads campaign plan."
    ],
    "terms": [
      [
        "Manager Account (MCC)",
        "A parent dashboard letting agencies manage multiple client-owned Google Ads accounts from one login.",
        "Avoids password sharing while keeping billing and ownership with each client."
      ],
      [
        "Google Ads Editor",
        "A free desktop app (Windows and Mac) for fast offline editing, CSV uploads, find-and-replace, and cloning campaigns.",
        "Saves hours on large or multi-account updates."
      ],
      [
        "Offline Conversion Import (OCI)",
        "Sending CRM milestones (Qualified Lead, Closed-Won Deal, Revenue) back to Google Ads using GCLID or Enhanced Conversions for Leads.",
        "Trains Smart Bidding on actual revenue rather than raw form fills."
      ],
      [
        "Automated Rules",
        "Simple if-then rules under Tools > Bulk Actions (for example, emailing when an active campaign hits zero impressions).",
        "Provides a quiet daily safety net."
      ],
      [
        "Google Ads Scripts",
        "Scheduled JavaScript snippets running directly inside Google Ads for alerts, link checks, and sheet exports.",
        "Automates checks without running your own server."
      ],
      [
        "Experiments",
        "A controlled 50/50 traffic split comparing a Trial campaign against the original Base campaign.",
        "Measures real lift before rolling changes out permanently."
      ]
    ],
    "concepts": [
      {
        "h": "15.1 Three simple Automated Rules worth adding",
        "b": [
          "Zero-delivery alert: Email daily at 10 AM if an enabled campaign has Spend = 0 and Impressions = 0 (spots disapproved ads or card issues early).",
          "Promo auto-pause: Pause limited-time sale ads automatically at 11:59 PM on the final day.",
          "High-spend, zero-conversion flag: Alert when a keyword spends more than 2x target CPA with zero conversions over 30 days."
        ]
      },
      {
        "h": "15.2 Capstone project brief",
        "t": [
          "Pick one realistic business (for example, a D2C skincare store, B2B SaaS product, local dental clinic, or online coding academy) and put together a launch-ready plan covering these six sections:"
        ],
        "table": [
          [
            "Deliverable section",
            "What to include"
          ],
          [
            "1. Business and economics",
            "Average order/customer value, break-even CPA, target ROAS, sample Rs. 1,00,000 monthly budget"
          ],
          [
            "2. Account setup and structure",
            "Expert Mode layout, Brand vs Non-Brand split, naming convention, location and language rules"
          ],
          [
            "3. Keyword and negative plan",
            "30+ researched keywords grouped into 3 to 4 STAGs (Exact/Phrase) plus 25+ shared negatives"
          ],
          [
            "4. Ad creative pack",
            "One full RSA per ad group (12 to 15 headlines, 4 descriptions) plus sitelinks, callouts, snippets, and images"
          ],
          [
            "5. Measurement plan",
            "GTM tags, Conversion Linker, Primary vs Secondary goals, Enhanced Conversions, UTM suffix"
          ],
          [
            "6. 90-day roadmap",
            "Weeks 1 to 2 learning, Month 2 Search IS expansion and remarketing, Month 3 Experiment or PMax test"
          ]
        ]
      },
      {
        "h": "15.3 Self-review scorecard for your capstone plan",
        "table": [
          [
            "Area",
            "Weight",
            "What 'ready to launch' looks like"
          ],
          [
            "Account and billing setup",
            "15%",
            "Dedicated company email, 2SV, permanent INR/time zone checked, Expert Mode, MCC access"
          ],
          [
            "Keywords and structure",
            "20%",
            "Intent-focused clusters (Exact/Phrase), Brand vs Non-Brand split, 30+ negatives"
          ],
          [
            "Ads, assets, and landing page",
            "20%",
            "Complete RSA, sitelinks/callouts/call assets, fast mobile page with message match"
          ],
          [
            "Tracking and measurement",
            "25%",
            "GTM, Conversion Linker, GA4 link, Primary/Secondary goals, Enhanced Conversions, UTMs"
          ],
          [
            "Budget and scaling plan",
            "20%",
            "30.4 budget model, bidding progression plan, weekly audit routine, remarketing"
          ]
        ]
      }
    ],
    "flow": {
      "h": "Closed-Loop Offline Conversion Import (B2B)",
      "t": [
        "Connecting CRM deal stages back to Google Ads clicks."
      ],
      "steps": [
        [
          "Capture GCLID",
          "Store the ad click's GCLID inside a hidden field on the landing page form."
        ],
        [
          "Save in CRM",
          "HubSpot, Zoho, or Salesforce keeps the lead together with its GCLID and timestamp."
        ],
        [
          "Qualify the deal",
          "Sales moves genuine buyers from MQL to SQL to Closed-Won (for example, Rs. 1,50,000 deal)."
        ],
        [
          "Upload to Google Ads",
          "Scheduled sync sends the GCLID and deal value back as an offline conversion."
        ],
        [
          "Better bidding",
          "Smart Bidding shifts spend toward keywords that generate actual revenue, not spam forms."
        ]
      ],
      "tip": "In B2B accounts, optimizing for Qualified Leads or Closed Deals instead of raw form fills often cuts wasted sales calls significantly."
    },
    "lab": {
      "h": "Adding a Read-Only Zero-Conversion Alert Script",
      "steps": [
        [
          "Open Tools > Bulk Actions > Scripts and click the '+' button.",
          "Authorize access so you can run read-only previews safely."
        ],
        [
          "Paste the starter script below and click Preview.",
          "Check the Logs tab for zero errors before turning on a schedule."
        ],
        [
          "Schedule the script daily or weekly to email spend alerts automatically.",
          "Note: GAQL queries use snake_case (metrics.cost_micros), while the JavaScript row object uses camelCase (row.metrics.costMicros)."
        ]
      ],
      "code": "function main() {\n  const email = 'alerts@yourcompany.com';\n  const query = \"SELECT campaign.name, metrics.cost_micros, metrics.conversions \" +\n    \"FROM campaign WHERE campaign.status = 'ENABLED' \" +\n    \"AND segments.date DURING LAST_7_DAYS \" +\n    \"AND metrics.conversions = 0 AND metrics.cost_micros > 2000000000\";\n  const rows = AdsApp.search(query);\n  const flagged = [];\n  for (const row of rows) {\n    const spend = (row.metrics.costMicros / 1e6).toFixed(2);\n    flagged.push(row.campaign.name + ' (Spend: ' + spend + ', Conv: 0)');\n  }\n  if (flagged.length > 0) {\n    MailApp.sendEmail(email, 'Google Ads Alert: Zero-Conv Spend', flagged.join('\\n'));\n  }\n}",
      "note": "Emails your team whenever an active campaign spends over Rs. 2,000 (2,000,000,000 micros) in 7 days with zero recorded conversions."
    },
    "example": {
      "title": "Managing 25 client accounts cleanly at an agency",
      "scenario": "A small agency supports 25 independent SMEs without sharing client passwords.",
      "result": "Clean access control, faster QA, and zero risk of client accounts getting tied to an agency billing card.",
      "rows": [
        [
          "Login setup",
          "One agency MCC requests linking access to each client's 10-digit Customer ID."
        ],
        [
          "Ownership",
          "Every client keeps their own Payments Profile and historical data."
        ],
        [
          "Bulk updates",
          "Google Ads Editor pushes shared negative lists and seasonal assets across accounts in minutes."
        ],
        [
          "Reporting",
          "A Looker Studio template reads MCC data for quick Monday morning checks."
        ]
      ]
    },
    "best": [
      "Test big changes with Experiments: Run 50/50 split tests for 2 to 4 weeks before switching account-wide strategies.",
      "Check changes before posting in Editor: Always click 'Check changes' and resolve red errors before posting live.",
      "Send real revenue back via OCI: For B2B and high-ticket services, feed qualified pipeline and closed deals into Google Ads."
    ],
    "mistakes": [
      "Running client campaigns under an agency billing account: Creates tax/legal friction and prevents clients from keeping their data.",
      "Scheduling unverified bid-changing scripts: Start with alert-only scripts and always run Preview first.",
      "Ending an Experiment after two days: Wait for statistical significance and a complete conversion cycle."
    ],
    "takeaways": [
      "Manager Accounts (MCC) let agencies access multiple client-owned accounts cleanly from one login.",
      "Google Ads Editor speeds up offline bulk edits, cloning, and pre-upload checks.",
      "Experiments run controlled 50/50 tests before permanent rollouts.",
      "Offline Conversion Imports (OCI) connect ad clicks to real CRM sales."
    ],
    "quiz": [
      [
        "What is the main purpose of a Google Ads Manager Account (MCC)?",
        [
          "Bypass policy reviews",
          "Manage multiple client-owned accounts from one login without sharing passwords",
          "Get lower CPC automatically",
          "Replace Google Analytics 4"
        ],
        1,
        "MCC enables clean multi-account management while preserving client ownership."
      ],
      [
        "Which free Google desktop app lets you make bulk offline campaign edits and post them together?",
        [
          "Google Keep",
          "Google Ads Editor",
          "Google Calendar",
          "Google Slides"
        ],
        1,
        "Google Ads Editor is built for fast offline editing and QA."
      ],
      [
        "Why do B2B advertisers use Offline Conversion Imports (OCI)?",
        [
          "To stop using websites",
          "To train Smart Bidding on qualified leads and closed revenue instead of raw form fills",
          "To turn off conversion tracking",
          "To avoid making ads"
        ],
        1,
        "Sending real deal outcomes via GCLID optimizes bidding toward actual revenue."
      ],
      [
        "How does a Google Ads Experiment compare Broad Match + tCPA against your current campaign?",
        [
          "Guesses using old blogs",
          "Runs a simultaneous 50/50 split test of Trial vs Base campaign",
          "Pauses your account for 30 days",
          "Asks competitors"
        ],
        1,
        "Simultaneous split testing isolates real lift with statistical checks."
      ],
      [
        "In GAQL, how is spend stored in metrics.cost_micros?",
        [
          "Exact dollars/rupees",
          "Multiplied by 1,000",
          "Multiplied by 1,000,000 (1 million micros = 1 currency unit)",
          "In cents only"
        ],
        2,
        "Divide cost_micros by 1,000,000 (1e6) to get normal currency units."
      ]
    ],
    "refs": [
      [
        "Google Ads Help: Manager Accounts (MCC)",
        "https://support.google.com/google-ads/answer/7456576?hl=en"
      ],
      [
        "Google Ads Help: Google Ads Editor",
        "https://support.google.com/google-ads/answer/2472409?hl=en"
      ],
      [
        "Google Ads Help: About Experiments",
        "https://support.google.com/google-ads/answer/6261395?hl=en"
      ],
      [
        "Google Skillshop: Google Ads Certifications",
        "https://skillshop.withgoogle.com/"
      ]
    ],
    "title": "Advanced Google Ads and Real-World Project",
    "description": "Scaling cleanly with Manager Accounts (MCC), Google Ads Editor, Experiments, Automated Rules, Google Ads Scripts, Offline Conversion Imports (OCI), and a practical end-to-end capstone blueprint.",
    "topics": [
      "Manager Accounts (MCC) for agencies",
      "Google Ads Editor for bulk offline edits",
      "Experiments (50/50 split testing)",
      "Automated Rules and Google Ads Scripts",
      "Offline Conversion Imports (OCI)",
      "Capstone project blueprint and checklist"
    ]
  }
];
