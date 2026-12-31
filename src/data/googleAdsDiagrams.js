// Presentation-style diagrams for the 15 Google Ads modules (steps and tables from the course notes),
// drawn by components/diagrams/SlideDiagram.jsx.
export const GOOGLE_ADS_DIAGRAMS = {
  "ga-mod-1": {
    "title": "How a Search Query Turns into Revenue",
    "subtitle": "A practical starting point covering how pay-per-click (PPC) advertising works, where Google Ads appear, common billing models, how paid search differs from SEO, and the basic math used to judge whether a campaign is profitable.",
    "slides": [
      {
        "type": "steps",
        "title": "How a Search Query Turns into Revenue",
        "text": "Every profitable search campaign follows the same six-step sequence from the moment a customer types a query to the final recorded sale.",
        "steps": [
          {
            "title": "User searches",
            "text": "Someone types a query such as 'emergency plumber near me' into Google."
          },
          {
            "title": "Real-time auction",
            "text": "Within milliseconds, Google compares eligible ads using bid, ad quality, expected assets, and search context."
          },
          {
            "title": "Impression",
            "text": "The winning ads appear above or below organic results with a Sponsored label."
          },
          {
            "title": "Click",
            "text": "A user clicks the headline or taps the call button. On CPC bidding, the advertiser is charged for that click."
          },
          {
            "title": "Landing page",
            "text": "The visitor lands on a relevant, fast mobile page with a clear offer and easy contact form or checkout."
          },
          {
            "title": "Conversion tracking",
            "text": "The visitor books or buys. Google Ads and GA4 record the event so future bidding can improve."
          }
        ]
      },
      {
        "type": "table",
        "title": "The Google advertising network",
        "head": [
          "Network / Channel",
          "Where ads appear",
          "Main format",
          "Common use"
        ],
        "rows": [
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
      }
    ],
    "note": "All six steps have to line up. Good keywords cannot rescue a slow, confusing landing page."
  },
  "ga-mod-2": {
    "title": "Eight-Stage Account Setup Order",
    "subtitle": "A step-by-step setup guide covering business Google Account creation, 2-Step Verification, skipping forced starter campaigns, locking in the right country, time zone, and currency, configuring billing, and switching to Expert Mode.",
    "slides": [
      {
        "type": "steps",
        "title": "Eight-Stage Account Setup Order",
        "text": "Work through these eight steps in sequence so you avoid locked billing mistakes and accidental ad spend.",
        "steps": [
          {
            "title": "Google Account",
            "text": "Go to accounts.google.com/signup, create a dedicated business email, verify your phone, and enable 2-Step Verification."
          },
          {
            "title": "Start Google Ads signup",
            "text": "Open ads.google.com, click Start now, and sign in with that business Google Account."
          },
          {
            "title": "Skip premature campaign creation",
            "text": "Choose 'Skip campaign creation' or 'Create an account without a campaign' so nothing goes live before tracking is ready."
          },
          {
            "title": "Set permanent account details",
            "text": "Confirm Billing Country, Time Zone, and Currency carefully. These three cannot be changed later on this account."
          },
          {
            "title": "Choose billing method",
            "text": "Pick Automatic payments or Manual payments (prepay) and add your payment method."
          },
          {
            "title": "Complete Payments Profile",
            "text": "Select Organization or Individual, enter your legal business name, address, and Tax ID (such as GSTIN), and submit."
          },
          {
            "title": "Switch to Expert Mode",
            "text": "If the interface opens in Smart Mode, go to Settings or Tools and choose 'Switch to Expert Mode'."
          },
          {
            "title": "Check your full dashboard",
            "text": "Confirm your 10-digit Customer ID, left-hand navigation menu, and ensure no unwanted campaign is active."
          }
        ]
      },
      {
        "type": "table",
        "title": "Billing options: Automatic, Manual, and Monthly Invoicing",
        "head": [
          "Billing option",
          "How charges work",
          "Best suited for",
          "Watch out for"
        ],
        "rows": [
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
      }
    ],
    "note": "If your region forces you to draft a starter Smart Campaign during signup, enter a tiny daily budget, finish setup, pause that campaign right away, and then switch to Expert Mode."
  },
  "ga-mod-3": {
    "title": "Three-Layer Account Hierarchy",
    "subtitle": "A clear walkthrough of the five left-hand navigation menus (Campaigns, Goals, Tools, Billing, Admin) and the three-layer hierarchy (Account, Campaign, Ad Group) that keeps budgets organized and ads relevant.",
    "slides": [
      {
        "type": "steps",
        "title": "Three-Layer Account Hierarchy",
        "text": "Settings cascade cleanly from the account level down to individual ads and keywords.",
        "steps": [
          {
            "title": "Account layer",
            "text": "Holds email access, billing profile, time zone, currency, 10-digit Customer ID, and links to GA4 or Merchant Center."
          },
          {
            "title": "Campaign layer",
            "text": "Controls budget, location, language, network, bidding strategy, and campaign type (such as Search or PMax)."
          },
          {
            "title": "Ad Group layer",
            "text": "Clusters keywords with one clear intent. Example under Dental Implants: 'Implants Cost', 'Best Implant Dentist', 'Same-Day Implants'."
          },
          {
            "title": "Keywords, audiences, and ads",
            "text": "Keywords trigger Responsive Search Ads (up to 15 headlines, 4 descriptions) with assets leading to a matching landing page."
          }
        ]
      },
      {
        "type": "table",
        "title": "The five left-hand navigation menus",
        "head": [
          "Menu",
          "Main pages inside",
          "When you use it"
        ],
        "rows": [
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
      }
    ],
    "note": "Simple rule: if a keyword needs a different daily budget, city, or language, give it a new campaign. If it needs a different headline or landing page, give it a new ad group."
  },
  "ga-mod-4": {
    "title": "Quick Decision Flow: Choosing a Campaign Type",
    "subtitle": "How to pick the right Google Ads campaign objective and match real business goals (Sales, Leads, Traffic, Awareness, App installs, or Store visits) to the most practical campaign type.",
    "slides": [
      {
        "type": "steps",
        "title": "Quick Decision Flow: Choosing a Campaign Type",
        "text": "Start from how your customers already shop before assigning budget.",
        "steps": [
          {
            "title": "Active search demand?",
            "text": "If people already search Google for your product or service, start with Search."
          },
          {
            "title": "Physical e-commerce catalog?",
            "text": "If you sell products with prices and stock in Merchant Center, add Shopping or Performance Max."
          },
          {
            "title": "Need visual storytelling?",
            "text": "To introduce a product people are not searching for yet, use Demand Gen or Video."
          },
          {
            "title": "Bringing back past visitors?",
            "text": "Use Display or Demand Gen remarketing to re-engage warm site visitors."
          },
          {
            "title": "Promoting a mobile app?",
            "text": "Use an App campaign linked to Google Play or the App Store."
          }
        ]
      },
      {
        "type": "table",
        "title": "Comparing the 7 core campaign types",
        "head": [
          "Campaign type",
          "Main channels",
          "Targeting signal",
          "Funnel stage",
          "Main strength"
        ],
        "rows": [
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
      }
    ],
    "note": "Many experienced buyers choose 'Create a campaign without a goal's guidance' so every toggle and bidding option stays visible."
  },
  "ga-mod-5": {
    "title": "Keyword Research Workflow",
    "subtitle": "Finding buyer-focused keywords with Google Keyword Planner, sorting queries by search intent, choosing Broad, Phrase, or Exact match types, and blocking wasted clicks with negative keywords.",
    "slides": [
      {
        "type": "steps",
        "title": "Keyword Research Workflow",
        "text": "Move from rough ideas to grouped, launch-ready ad groups in six steps.",
        "steps": [
          {
            "title": "List seed ideas",
            "text": "Write down 5 to 10 core services, customer problems, and top competitor URLs."
          },
          {
            "title": "Open Keyword Planner",
            "text": "Go to Tools > Planning > Discover new keywords. Set the right target city/country and language."
          },
          {
            "title": "Filter by intent",
            "text": "Keep commercial and transactional phrases. Note free, job, or DIY terms for your negative list."
          },
          {
            "title": "Check bids and volume",
            "text": "Review Top-of-page bid ranges (low and high) and seasonal swings."
          },
          {
            "title": "Assign match types",
            "text": "Launch with Exact and Phrase for tighter control. Test Broad later with tCPA or tROAS."
          },
          {
            "title": "Cluster and attach negatives",
            "text": "Group keywords into focused ad groups (STAGs) and attach your universal negative list before launch."
          }
        ]
      },
      {
        "type": "table",
        "title": "Search intent matters more than search volume",
        "head": [
          "Intent type",
          "Example query",
          "Typical CPC",
          "Usually bid on Search?"
        ],
        "rows": [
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
      }
    ],
    "note": "Always lock your exact target country or city in Keyword Planner. Global volume numbers are misleading for local businesses."
  },
  "ga-mod-6": {
    "title": "Search Campaign Build Sequence",
    "subtitle": "A screen-by-screen walkthrough of building a clean Google Search campaign: campaign settings, network checkboxes, location options, Responsive Search Ads (RSAs), Ad Assets, pinning, and reading the Search Terms report.",
    "slides": [
      {
        "type": "steps",
        "title": "Search Campaign Build Sequence",
        "text": "Follow this order when creating a new Search campaign inside Expert Mode.",
        "steps": [
          {
            "title": "Goal and campaign type",
            "text": "Select Leads or Sales (or no goal guidance), then choose Search."
          },
          {
            "title": "Bidding and networks",
            "text": "Pick your starting bid strategy, and uncheck 'Include Google Display Network'."
          },
          {
            "title": "Locations and languages",
            "text": "Switch Location options to 'Presence' (people actually in your area) and select buyer language."
          },
          {
            "title": "Ad groups and keywords",
            "text": "Add your first focused ad group with Exact and Phrase keywords, and attach your negative list."
          },
          {
            "title": "RSA and assets",
            "text": "Write 10 to 15 distinct headlines and 4 descriptions, plus sitelinks, callouts, call, and image assets."
          },
          {
            "title": "Budget and final review",
            "text": "Set your average daily budget, clear any warnings, and double-check URLs before publishing."
          }
        ]
      },
      {
        "type": "table",
        "title": "Key Search ad assets",
        "head": [
          "Asset type",
          "What it adds",
          "Recommended minimum",
          "Best for"
        ],
        "rows": [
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
      }
    ],
    "note": "Always open your Final URLs in an incognito mobile window before publishing. A broken 404 link leads to immediate ad disapproval."
  },
  "ga-mod-7": {
    "title": "ABCD Framework for YouTube Video Ads",
    "subtitle": "Running visual campaigns on the Google Display Network (GDN) and YouTube: Responsive Display Ads, blocking mobile game placements, YouTube video formats, CPV billing, and Google's ABCD creative structure.",
    "slides": [
      {
        "type": "steps",
        "title": "ABCD Framework for YouTube Video Ads",
        "text": "A simple four-part sequence that works before the 5-second skip button appears.",
        "steps": [
          {
            "title": "Attract (0 to 5s)",
            "text": "Open with a clear problem, visual movement, and tight framing right away instead of a slow logo animation."
          },
          {
            "title": "Brand (0 to 5s and end)",
            "text": "Show your logo or product on screen and mention the brand name early."
          },
          {
            "title": "Connect (5 to 25s)",
            "text": "Walk through a relatable story, quick demo, or social proof."
          },
          {
            "title": "Direct (last 5 to 10s)",
            "text": "Give one clear next step, such as 'Book a free demo' or 'Shop now'."
          }
        ]
      },
      {
        "type": "table",
        "title": "YouTube video ad formats",
        "head": [
          "Format",
          "Length",
          "Skippable?",
          "Typical bidding",
          "Best use"
        ],
        "rows": [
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
      }
    ],
    "note": "Even if a viewer clicks Skip at second 6 on a Skippable In-Stream ad, mentioning your brand early gives you free visibility without paying a CPV charge."
  },
  "ga-mod-8": {
    "title": "Product Feed to Sale Pipeline",
    "subtitle": "E-commerce advertising on Google: setting up Google Merchant Center Next, writing clean product feed titles, running Standard Shopping campaigns, and configuring Performance Max with Brand Exclusions and Custom Labels.",
    "slides": [
      {
        "type": "steps",
        "title": "Product Feed to Sale Pipeline",
        "text": "How product information moves from your online store into live Shopping ads.",
        "steps": [
          {
            "title": "Store catalog",
            "text": "Shopify, WooCommerce, or a custom feed provides live prices, stock, and clear policy pages."
          },
          {
            "title": "Merchant Center Next",
            "text": "Google validates your website, shipping rates, return policy, and GTINs."
          },
          {
            "title": "Link to Google Ads",
            "text": "Connect your Merchant Center ID under Admin > Linked accounts."
          },
          {
            "title": "Campaign setup",
            "text": "Segment listing groups by margin or bestseller status and add Asset Groups and signals."
          },
          {
            "title": "Live product cards",
            "text": "Shoppers compare photo, price, and ratings, then click straight to the product page to buy."
          }
        ]
      },
      {
        "type": "table",
        "title": "Practical title formulas for product feeds",
        "head": [
          "Category",
          "Recommended title order",
          "Example"
        ],
        "rows": [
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
      }
    ],
    "note": "Even a Rs. 1 mismatch between checkout price and your Merchant Center feed can disapprove a product. Use automated API or platform sync rather than manual spreadsheets."
  },
  "ga-mod-9": {
    "title": "Choosing Between Observation and Targeting",
    "subtitle": "Reaching the right buyer in the right location, device, and hour using audience segments, Observation vs Targeting mode, Presence-only geo rules, ad scheduling, and Smart Bidding bid adjustment limits.",
    "slides": [
      {
        "type": "steps",
        "title": "Choosing Between Observation and Targeting",
        "text": "A quick check that keeps you from accidentally cutting Search impressions to zero.",
        "steps": [
          {
            "title": "Check campaign type",
            "text": "Are you adding audiences to a regular Search campaign or a dedicated Remarketing campaign?"
          },
          {
            "title": "Regular Search campaign",
            "text": "Use Observation mode. Keywords still reach everyone while Google logs audience performance."
          },
          {
            "title": "Dedicated Remarketing campaign",
            "text": "Use Targeting mode so ads show strictly to past visitors or existing customer lists."
          },
          {
            "title": "Review after 30 days",
            "text": "Use the data to apply modifiers on Manual CPC, or feed winning segments into Smart Bidding."
          }
        ]
      },
      {
        "type": "table",
        "title": "Audience segment types",
        "head": [
          "Audience type",
          "Example",
          "Funnel stage",
          "Common campaign use"
        ],
        "rows": [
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
      }
    ],
    "note": "Switching a normal Search campaign to Targeting mode with a small remarketing list is a very common cause of zero impressions."
  },
  "ga-mod-10": {
    "title": "Moving Safely Toward Smart Bidding",
    "subtitle": "How Google ranks ads and calculates actual CPC: Ad Rank, Quality Score (1 to 10), daily pacing vs the 30.4 monthly limit, and when to move from Manual CPC or Max Clicks to tCPA and tROAS.",
    "slides": [
      {
        "type": "steps",
        "title": "Moving Safely Toward Smart Bidding",
        "text": "Give the bidding algorithm clean conversion history before applying tight CPA or ROAS targets.",
        "steps": [
          {
            "title": "Stage 1: Launch (0 conversions)",
            "text": "Use Manual CPC or Maximize Clicks with a Max CPC cap while verifying tracking and cleaning search terms."
          },
          {
            "title": "Stage 2: Data collection (15 to 30 conversions)",
            "text": "Switch to Maximize Conversions once primary conversions fire accurately."
          },
          {
            "title": "Stage 3: Efficiency target (30 to 50+ conversions)",
            "text": "Add Target CPA (lead gen) or Maximize Conversion Value / Target ROAS (e-commerce)."
          },
          {
            "title": "Stage 4: Scale budget gradually",
            "text": "Raise budgets in 15% to 20% steps every 7 days to avoid sharp learning resets."
          }
        ]
      },
      {
        "type": "table",
        "title": "The three parts of Quality Score",
        "head": [
          "Component",
          "What Google evaluates",
          "Practical fix when Below Average"
        ],
        "rows": [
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
      }
    ],
    "note": "Large overnight jumps (50% or more) in budget or CPA targets often push Smart Bidding back into an unstable learning phase."
  },
  "ga-mod-11": {
    "title": "Top-to-Bottom PPC Landing Page Layout",
    "subtitle": "Writing clear, persuasive Search ads, designing legible Display and YouTube creatives, and building fast mobile-first landing pages that turn paid clicks into leads and orders.",
    "slides": [
      {
        "type": "steps",
        "title": "Top-to-Bottom PPC Landing Page Layout",
        "text": "A straightforward page order built for mobile visitors arriving from paid ads.",
        "steps": [
          {
            "title": "Minimal header",
            "text": "Logo plus a phone number or CTA button. Trim extra navigation links that lead visitors away."
          },
          {
            "title": "Hero section (above the fold)",
            "text": "Message-matched headline, short supporting line, primary CTA button, clean visual, and brief trust notes."
          },
          {
            "title": "Social proof strip",
            "text": "Client logos, verified Google rating, customer count, or press mentions."
          },
          {
            "title": "How it works",
            "text": "Three short steps explaining clearly what happens after clicking."
          },
          {
            "title": "Testimonials and FAQs",
            "text": "Answer real buyer questions on pricing, timelines, warranties, and support."
          },
          {
            "title": "Final offer and short form",
            "text": "Ask only essential fields (Name, Phone/Email) paired with clear reassurance."
          }
        ]
      },
      {
        "type": "table",
        "title": "Simple copywriting frameworks",
        "head": [
          "Framework",
          "Pattern",
          "Example copy"
        ],
        "rows": [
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
      }
    ],
    "note": "Most Google Ads clicks happen on phones. Review and test every landing page on a real mobile screen before desktop."
  },
  "ga-mod-12": {
    "title": "Conversion Tracking Data Flow",
    "subtitle": "Setting up reliable tracking from scratch: installing Google Tag Manager (GTM), configuring the Conversion Linker and Google tag, separating Primary vs Secondary conversion actions, enabling Enhanced Conversions, and testing with Tag Assistant.",
    "slides": [
      {
        "type": "steps",
        "title": "Conversion Tracking Data Flow",
        "text": "How click and conversion data travels from an ad click back to Smart Bidding.",
        "steps": [
          {
            "title": "Ad click (GCLID)",
            "text": "A user clicks your ad and arrives with ?gclid=xyz attached via Auto-tagging."
          },
          {
            "title": "Cookie storage",
            "text": "GTM fires the Conversion Linker tag, storing GCLID in a first-party cookie."
          },
          {
            "title": "Conversion event",
            "text": "The visitor reaches /thank-you, submits a form, or finishes checkout."
          },
          {
            "title": "Tag fires once",
            "text": "GA4 and the Google Ads Conversion tag (with Conversion ID and Label) record the event."
          },
          {
            "title": "Bidding feedback",
            "text": "Google Ads credits the right keyword and passes conversion value to tCPA or tROAS."
          }
        ]
      },
      {
        "type": "table",
        "title": "Primary vs Secondary goals and count settings",
        "head": [
          "Action",
          "Priority",
          "Count setting",
          "Why"
        ],
        "rows": [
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
      }
    ],
    "note": "Use Count = One for lead forms. Use Count = Every with a dynamic transaction_id for purchases so page refreshes do not count twice."
  },
  "ga-mod-13": {
    "title": "Weekly Optimization Loop",
    "subtitle": "A practical operating rhythm for launching cleanly, sitting through the learning phase, reviewing weekly metrics, judging Optimization Score recommendations critically, diagnosing Search Lost IS, and building remarketing windows.",
    "slides": [
      {
        "type": "steps",
        "title": "Weekly Optimization Loop",
        "text": "A simple five-step routine for improving campaigns without over-editing.",
        "steps": [
          {
            "title": "Observe",
            "text": "Review the past 14 to 30 days (leaving out the most recent 2 to 3 days for conversion lag)."
          },
          {
            "title": "Cut waste",
            "text": "Add negative keywords, exclude poor placements, and pause clear zero-conversion drains."
          },
          {
            "title": "Scale winners",
            "text": "Move strong queries to Exact match and raise budgets where Lost IS (Budget) exceeds 20%."
          },
          {
            "title": "Test creatives",
            "text": "Swap out 'Low' performing RSA headlines and test clearer landing page sections."
          },
          {
            "title": "Follow up with remarketing",
            "text": "Keep tailored 7-day and 30-day remarketing lists active with recent buyers excluded."
          }
        ]
      },
      {
        "type": "table",
        "title": "Weekly and monthly review cadence",
        "head": [
          "Cadence",
          "Routine checks",
          "Main metrics"
        ],
        "rows": [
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
      }
    ],
    "note": "Turn off blind Auto-Apply recommendations so keyword match types and budgets never change without your approval."
  },
  "ga-mod-14": {
    "title": "Handling an Ad Disapproval or Suspension",
    "subtitle": "Building clear reports with Report Editor, Looker Studio, and Auction Insights; understanding Data-Driven Attribution; downloading GST/tax invoices; and staying compliant with Google Ads policies.",
    "slides": [
      {
        "type": "steps",
        "title": "Handling an Ad Disapproval or Suspension",
        "text": "A calm, policy-compliant sequence instead of creating risky duplicate accounts.",
        "steps": [
          {
            "title": "Read the exact policy trigger",
            "text": "Check Ads > Status or Admin > Policy Manager to note the cited issue (such as Destination not working or Misrepresentation)."
          },
          {
            "title": "Fix the root cause",
            "text": "Correct the ad text or live landing page (broken links, malware, missing refund/contact info, or exaggerated claims)."
          },
          {
            "title": "Submit one clear appeal",
            "text": "Appeal directly inside Policy Manager and wait 1 to 3 business days rather than spamming duplicate tickets."
          },
          {
            "title": "Complete verification if asked",
            "text": "Upload clear incorporation or ID documents matching your Payments Profile name exactly."
          },
          {
            "title": "Confirm Eligible status",
            "text": "Verify ads resume properly and keep notes in your change log."
          }
        ]
      },
      {
        "type": "table",
        "title": "The four policy categories",
        "head": [
          "Category",
          "Examples",
          "Typical action"
        ],
        "rows": [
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
      }
    ],
    "note": "Never open a new Google Ads account to bypass a suspension. Google connects cards, domains, and devices and suspends both accounts permanently under Circumventing Systems."
  },
  "ga-mod-15": {
    "title": "Closed-Loop Offline Conversion Import (B2B)",
    "subtitle": "Scaling cleanly with Manager Accounts (MCC), Google Ads Editor, Experiments, Automated Rules, Google Ads Scripts, Offline Conversion Imports (OCI), and a practical end-to-end capstone blueprint.",
    "slides": [
      {
        "type": "steps",
        "title": "Closed-Loop Offline Conversion Import (B2B)",
        "text": "Connecting CRM deal stages back to Google Ads clicks.",
        "steps": [
          {
            "title": "Capture GCLID",
            "text": "Store the ad click's GCLID inside a hidden field on the landing page form."
          },
          {
            "title": "Save in CRM",
            "text": "HubSpot, Zoho, or Salesforce keeps the lead together with its GCLID and timestamp."
          },
          {
            "title": "Qualify the deal",
            "text": "Sales moves genuine buyers from MQL to SQL to Closed-Won (for example, Rs. 1,50,000 deal)."
          },
          {
            "title": "Upload to Google Ads",
            "text": "Scheduled sync sends the GCLID and deal value back as an offline conversion."
          },
          {
            "title": "Better bidding",
            "text": "Smart Bidding shifts spend toward keywords that generate actual revenue, not spam forms."
          }
        ]
      },
      {
        "type": "table",
        "title": "Capstone project brief",
        "head": [
          "Deliverable section",
          "What to include"
        ],
        "rows": [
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
      }
    ],
    "note": "In B2B accounts, optimizing for Qualified Leads or Closed Deals instead of raw form fills often cuts wasted sales calls significantly."
  }
};
