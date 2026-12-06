# Approach

I understood the brief as two linked problems: an early-career builder has difficulty identifying the small number of Indian startups they would actually want to join, and a cold note to a founder is only useful when its reason is real. I built **Foundry**, a browser-based discovery and drafting prototype. It takes a profile, ranks a source-linked shortlist, explains the fit, and creates an editable first note. The person reviews and sends outside the product.

The path from a minimal brief was to identify the smallest complete loop, preserve the reference's useful sequence (background → ranked people → reviewed email), then adapt the audience and evidence model to Indian startups. The clickable prototype covers profile setup, search and sector filters, ranking, saved companies, detail/source inspection, draft editing, clipboard copy, and local draft storage. There is no login, live contact lookup, or send action. I reviewed Mapped's publicly accessible product page and its illustrated workflow; I did not use a signed-in account.

# Data sourcing

I started with the [Bharat Innovates 2026 startup cohort](https://bharatinnovates.in/startups), a curated public list of 120 deep-tech companies, and widened the sample to include consumer, fintech, mobility, health, and enterprise software. I chose teams for the work they describe—product engineering, applied research, infrastructure, or hardware/software integration—not for an unverified claim that they are hiring. A real user can change those preferences in their profile.

The seed set is eight companies: Sarvam AI, Atomicwork, Neysa, Qure.ai, Ather Energy, Zoko, Jar, and Upliance. Company and team details point to official company pages or a company directory, listed in [`sources.md`](sources.md) and each company record in `data.js`. The sample remains intentionally small so the user can inspect the source behind each recommendation. A production catalog would store the source URL, captured excerpt, capture date, last-checked date, and reviewer for each material claim; stale facts would lose ranking weight until reviewed.

# Email-finding method

The goal is a **public professional contact with evidence**, not a guessed address presented as fact. For each selected company I would:

1. Confirm the company domain from its official site and identify the current founder from the company's leadership page, an official company announcement, or a public event biography.
2. Search the company's own newsroom, event/speaker pages, accelerator profiles, public pitch/demo materials, and government or university event directories for an explicitly published work address. Search engine queries and normal human browsing are enough for a small sample. Follow each source's terms; do not scrape social networks or reuse personal emails exposed for unrelated purposes.
3. Record the exact source, context, date, role evidence, and whether the address is a role inbox, a named work address, inferred, or directly published. Prefer a public `founder@`/`hello@` route if that is the contact the company itself asks people to use.
4. If no direct address is published, optionally use a reputable business contact finder on the person's name and verified work domain. Never silently promote a guessed `first@domain` into a verified lead.
5. Run a mailbox check using a provider's verifier: syntax and domain/MX checks, then provider-level SMTP/risk checks. Treat catch-all, unknown, and disposable as **unverified**. A positive verifier result is still probabilistic and time-sensitive; it is not consent. Recheck shortly before use, deduplicate, and honor every opt-out.

**Real discovery sample:** the [Bharat Innovates 2026 government delegate directory](https://www.ugc.gov.in/pdfnews/9774173_Bharat-Innovates-2026.pdf#page=143), page 143, lists Axonwise (Sarvam AI), Pratyush Kumar, designation Director, and `pratyush@sarvam.ai`. I recorded only the email and its evidence in [`founder-contact-sample.csv`](founder-contact-sample.csv), not the mobile number also present in the directory. This is an exact, source-published work address, but I did **not** run a live verifier or contact the person; its mailbox reachability and currentness are unverified. That distinction is part of the result, not a claim of success I cannot support.

**Cost per 1,000 founder records:** Hunter's current Starter plan includes 2,000 credits/month. A successful find costs 1 credit and a separate verification costs 0.5, so budget up to 1,500 credits for 1,000 successful finds plus 1,000 verifications. At the annual-billing rate of $34/month, that is **$25.50 of allocated credits** ($34 ÷ 2,000 × 1,500), within a **$408 upfront annual commitment**. Month-to-month pricing is $49, so the same 1,500-credit allocation is **$36.75**, with **$49 cash for that month**. This excludes researcher time, tax, and follow-up when a result is unknown or catch-all. The free tier has 50 credits/month, enough to validate a tiny pilot, not 1,000 contacts. Prices and terms can change; recheck before budgeting. Sources: [current plan prices](https://help.hunter.io/en/articles/6001212-hunter-all-in-one-outreach-plans), [pricing and credit rules](https://help.hunter.io/en/articles/11131690-pricing-plans-and-feature-faqs).

# Matching and personalisation

Foundry's visible score is a local, deterministic heuristic. It compares profile terms (interests, skills, role goal) with catalog terms (sector, stage, roles, product signals), adds points for overlaps, and caps the result. An empty profile shows the curated editorial order. The card shows the strongest reason in plain language. This is not a model confidence score, hiring likelihood, or claim that a founder shares a personal connection with the user.

Drafts use a small explicit template with the user's own name, role goal, and optional self-written detail plus a company product signal from its linked source. The user can edit the recipient, subject, and body; the recipient starts blank with a verification reminder. I chose grounded, editable text over an ungrounded fluent paragraph. A production version would attach sentence-level evidence and let users remove any sentence whose source or personal detail is wrong.

# Tools and AI used

The product itself uses no generative model or external AI API. Matching and draft assembly are deterministic JavaScript, which makes every result inspectable and keeps the demo key-free. I used a coding assistant to help implement and review the prototype and used web search to inspect the public Mapped workflow, company source pages, government delegate directory, and current contact-finder pricing. No API keys, private databases, or real outreach were used.

# Tech stack and architecture

- **UI:** semantic HTML, CSS variables, responsive CSS, and reduced-motion support.
- **Application logic:** browser-native JavaScript (ES2020); no framework/build runtime needed for this small assessment surface.
- **Catalog:** `data.js` contains structured company records, product signals, roles, founder names, and source links.
- **Persistence:** `localStorage` for profile, saved teams, and draft edits. No user data is transmitted.
- **Delivery:** static hosting such as GitHub Pages; run locally using `python -m http.server 4173`.

For a real multi-user product I would move the catalog to PostgreSQL, expose it through a small typed API, keep source evidence/versioning separate from company entities, and store profile data behind explicit consent and deletion controls. A queue would recheck source freshness and provider results. Contact-provider credentials belong in server-side secrets, never the browser or repository. Email sending would be an optional integration with a visible per-message approval step and idempotent audit log.

# Costs

The assessment demo costs **₹0 in software licenses and inference**. It is a static site and uses no database, model endpoint, paid email data, or send provider. GitHub Pages or an equivalent static host can serve the files within its current free offering and limits; hosting is not required to run locally. The main cost in the seed sample is human source review.

At 1,000 found and verified business contacts, the indicative Hunter estimate above is 1,500 credits. On the current Starter annual-billing equivalent, this uses $25.50 of included credits within a $34 monthly equivalent plan; the actual first-month cash commitment is $34, billed annually. With monthly billing, listed cost is $49/month and the equivalent 1,500-credit allocation is $36.75. Research labor, taxes, unknown/catch-all follow-up, and stale records are additional. The product should measure cost per *current, source-evidenced, deliverable founder contact*, not merely credits consumed.

# Limitations and trade-offs

- Eight seed companies are a deliberately inspectable sample, not a representative map of India's startup market. Company details and role availability can go stale.
- Profile matching uses literal token overlap and a few rules. It misses synonyms, transferable skills, seniority, location preferences, and nuanced motivation. The scores are relative UI signals, not calibrated probabilities.
- Draft text is a template, not a language model; it can sound generic. The user's note is optional and must be reviewed for truth and tone.
- The one contact sample is source-published, but not live mailbox-verified. A public directory can be stale; a verifier cannot establish consent or guarantee delivery.
- Browser local storage is suitable for a private demo, not account sync, shared access, security-sensitive profiles, or large-scale usage.
- I reviewed Mapped's public workflow page rather than a registered account, so the prototype borrows the high-level workflow pattern only. It does not copy product assets or text.

# Beyond the product (brownie points)

I would make **evidence freshness** the product's advantage. Every match would show why the company is in the map, the exact public signals and when they were checked, and whether a role is live or simply worth learning about. Users could correct outdated details and mark a team as not for them; the ranking would learn only from those explicit signals.

I would add a company change feed (new role, product launch, funding or geography update) that explains *why now* may be a good time to reach out; a lightweight contact-evidence ledger with separate `published`, `inferred`, `verified`, `unknown`, and `suppressed` states; and a respectful follow-up planner with hard caps and stop-on-reply. A durable fit profile could translate project experience into proof points rather than just keyword tags.

For scale, isolate provider adapters, cache per-domain verification with a short expiry, rate-limit and budget every lookup, keep provenance and consent/suppression history, deduplicate globally, and use queues for refresh work. Store contact data encrypted with role-based access and retention limits. Optimize for successful, welcomed conversations and user trust—not the number of scraped addresses or emails sent. Human review stays in the loop for discovery, recipient confirmation, and every outbound message.
