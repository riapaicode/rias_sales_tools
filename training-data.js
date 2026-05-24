/**
 * ═══════════════════════════════════════════════════════════════════
 *  DISCOVERY CALL TRAINING DATA
 *  File: training-data.js
 * ═══════════════════════════════════════════════════════════════════
 *
 *  HOW TO ADD YOUR OWN EXAMPLES
 *  ─────────────────────────────────────────────────────────────────
 *  1. Copy any example object below
 *  2. Paste it at the end of the DISCOVERY_EXAMPLES array (before the
 *     closing bracket)
 *  3. Fill in every field with a real call that went well
 *  4. Save the file — your next generated framework will use it
 *
 *  TIPS FOR BEST RESULTS
 *  ─────────────────────────────────────────────────────────────────
 *  • The more specific your context and framework, the better
 *  • Include the questions word-for-word as you'd actually ask them
 *  • Include what unlocked the deal in the outcome field
 *  • 5-10 high-quality examples beats 20 vague ones
 *
 *  FIELDS
 *  ─────────────────────────────────────────────────────────────────
 *  label       Short reference name (only you see this)
 *  industry    Prospect's industry
 *  salesPlay   Primary sales play used
 *  companySize Rough size: 'SMB' | 'Mid-Market' | 'Enterprise'
 *  context     Deal situation going into the call — be specific
 *  framework   The questions and structure that worked — word for word
 *  outcome     What happened after — did it advance? close? what unlocked it?
 * ═══════════════════════════════════════════════════════════════════
 */

const DISCOVERY_EXAMPLES = [

  // ─── EXAMPLE 1 ───────────────────────────────────────────────────
  {
    label: 'Enterprise New Logo – Financial Services – Legacy Modernization',
    industry: 'Financial Services',
    salesPlay: 'New Logo',
    companySize: 'Enterprise',
    context: `
      Prospect: Mid-size regional bank (~$8B AUM). VP of Technology + Head of Digital
      Transformation attending. No prior relationship — responded to a LinkedIn message
      about modernizing their data stack. Currently on legacy on-prem Teradata.
      Heard they were exploring cloud migration. Goal: understand data infrastructure
      plans, validate pain, and position our platform.
    `,
    framework: `
      OPENING (5 min)
      ────────────────
      • "Thank you for the time. I want to make this valuable for you, so I'd like to
        spend most of our conversation listening. I have some questions prepared but
        please redirect me wherever is most useful."
      • Set agenda: "I'd love to understand where you are today, what's driving change,
        and what the ideal future state looks like. Then I'll share how we've helped
        similar organizations. Does that work?"
      • Quick intros: ask each person their role and what they personally hope to get
        out of the conversation.

      SITUATIONAL (10 min)
      ─────────────────────
      • "Walk me through your current data infrastructure — from how data comes in,
        how it's stored and transformed, to how the business actually consumes it."
      • "What does the team responsible for data engineering look like today —
        size, skill sets?"
      • "You mentioned exploring cloud migration — is that a formal sponsored initiative
        at this point, or more exploratory?"
      • "What does reporting and analytics look like for your business stakeholders
        right now — self-serve, request-based?"

      PAIN DISCOVERY (10 min)
      ───────────────────────
      • "What are the biggest friction points your data team runs into today?"
      • "If I talked to one of your data engineers right now, what would they say
        keeps them up at night?"
      • "What's the business impact of those bottlenecks — decisions getting delayed?
        Reporting SLAs being missed?"
      • "Has the organization tried to quantify what the current limitations are
        costing you?"
      • "What happens if nothing changes in the next 12 months?"
        [KEY QUESTION — surfaces deadlines, compliance, competitive pressure]

      TECHNICAL DISCOVERY (10 min)
      ─────────────────────────────
      • "Beyond the warehouse, what does the rest of the stack look like —
        transformation layer, orchestration, BI tools?"
      • "Are there integration requirements we'd need to understand — core banking
        systems, regulatory reporting feeds, real-time data?"
      • "What's your security and compliance posture — SOC 2, PCI, any data
        residency requirements?"
      • "Is the team primarily SQL-centric, or do you have data scientists running
        Python or R workloads too?"
      • "If you could design the ideal architecture two years from now, what
        does it look like?"

      DECISION PROCESS (5 min)
      ────────────────────────
      • "Besides yourselves, who else would need to be involved in evaluating and
        deciding on something like this?"
      • "Is there a formal procurement or RFP process, or is this more exploratory
        right now?"
      • "What would need to be true for you to move forward this fiscal year?"
      • "Have you worked with a vendor through a process like this before? What
        did that look like?"

      POSITIONING MOMENTS
      ────────────────────
      • Speed / agility pain → tie to compute/storage separation, instant scaling
      • Compliance questions → lead with certifications, column-level security,
        audit logging
      • Analyst productivity → mention Time Travel, automatic clustering, zero-copy cloning

      CLOSE / NEXT STEPS
      ──────────────────
      • "Based on what you've shared, it sounds like [X, Y, Z] are the top
        priorities. Does that resonate, or am I missing something?"
      • "The most logical next step I'd suggest is a technical deep-dive with
        your data engineering team — would that be valuable?"
      • "Is there a timeline you're working against, or is this an ongoing
        exploration right now?"
    `,
    outcome: `
      Moved to technical POC. Champion: Head of Digital Transformation.
      Key unlock: "what happens if nothing changes in 12 months" surfaced a
      regulatory reporting deadline they hadn't mentioned. Closed 4 months
      later at $220K ARR.
    `,
  },

  // ─── EXAMPLE 2 ───────────────────────────────────────────────────
  {
    label: 'Mid-Market – Competitive Displacement – SaaS / Tech',
    industry: 'Technology',
    salesPlay: 'Competitive Displacement',
    companySize: 'Mid-Market',
    context: `
      Prospect: Series B SaaS company (~150 engineers). Currently on a competitor.
      Inbound — signed up for trial after a LinkedIn post comparing pricing.
      CTO + VP of Engineering on the call. Complained publicly about competitor
      pricing at scale. Goal: validate cost/performance pain, understand migration
      barriers, accelerate to POC.
    `,
    framework: `
      OPENING (3 min)
      ───────────────
      • Start with their words, not yours: "I saw you came in through the trial —
        what made you want to take a look at us?"
      • Let them talk first. Do not pitch.
      • Confirm agenda: understand current situation, hear what's not working,
        see if there's a fit worth exploring.

      CURRENT STATE (8 min)
      ──────────────────────
      • "Tell me about your current setup — how long have you been on [competitor],
        and how did you end up there?"
      • "What's working well about what you have today? I want to make sure we're
        solving a real problem, not just creating a new one."
      • "How does your team interact with the platform day-to-day — primarily your
        data team, or do engineering squads query directly?"
      • "What does your monthly data volume and query pattern roughly look like?"

      PAIN DISCOVERY (10 min)
      ───────────────────────
      • "You mentioned [pricing concern] — can you walk me through what's driving
        that specifically? Is it storage costs, compute, seats?"
      • "At your current scale, where is most of the cost coming from?"
      • "Beyond cost, are there performance or feature gaps you keep running into?"
      • "What workarounds has the team built because of those limitations?"
      • "If you could fix one thing about your current setup with a magic wand,
        what would it be?"
        [POWERFUL — reveals the real priority, often different from stated one]

      MIGRATION / SWITCHING COST (8 min)
      ────────────────────────────────────
      • "What would a migration look like from your side — weekend project or
        multi-month initiative?"
      • "What's sitting on top of [competitor] today — BI tools, pipelines,
        internal tooling?"
      • "Have you migrated a data platform before? What made it hard?"
      • "What would need to be true for you to feel confident pulling the trigger
        on a switch?"

      POSITIONING MOMENTS
      ────────────────────
      • Cost concern → run pricing calculator together in real-time with their numbers
      • Performance concern → bring benchmark data for their specific query patterns
      • Migration fear → mention migration accelerator program, professional services,
        customer reference willing to talk about their migration

      NEXT STEPS
      ──────────
      • "Based on what I'm hearing, the biggest unlock would be seeing the cost
        model at your actual data volume — want to model that out together right now?"
      • Offer to set up a free migration assessment with a solutions engineer.
    `,
    outcome: `
      CTO was the champion. Ran a 2-week POC on real workloads. Key differentiator:
      showed 60% cost reduction on their specific query patterns during the call.
      Closed in 6 weeks at $95K ARR.
    `,
  },

  // ─── EXAMPLE 3 ───────────────────────────────────────────────────
  {
    label: 'Enterprise – Multi-Thread – Healthcare / Clinical Analytics',
    industry: 'Healthcare',
    salesPlay: 'Multi-Thread',
    companySize: 'Enterprise',
    context: `
      Prospect: Large hospital system (~$3B revenue). Initial contact is a mid-level
      IT Director. Goal: widen the thread to CDIO and VP of Clinical Analytics before
      procurement starts. First call is IT Director only — need to earn the right to
      go broader. Use case: centralizing patient data, improving clinical outcomes
      reporting.
    `,
    framework: `
      OPENING (5 min)
      ───────────────
      • Express genuine curiosity about their role before anything else:
        "You're sitting at the intersection of clinical operations and IT —
        can you walk me through what your day-to-day actually looks like?"
      • Establish them as the expert: "I'm going to ask some basic questions
        because I want to understand your environment before I say anything
        about what we do."

      THEIR WORLD (12 min)
      ─────────────────────
      • "How is data organized across the health system — centralized data
        team, or distributed across departments?"
      • "Who owns the analytics roadmap — driven top-down from the CDIO's
        office, or bottom-up from department heads?"
      • "What are the 2-3 biggest data and analytics priorities this year?"
      • "When the C-suite asks for reporting on clinical outcomes or operational
        efficiency, how does that flow through your team today?"
      • "What initiatives are on the roadmap that are blocked by data
        infrastructure today?"

      PAIN / URGENCY (10 min)
      ────────────────────────
      • "What are the biggest gaps in your current analytics capabilities?"
      • "Are specific decisions being made on incomplete or stale data right now?"
      • "Has there been a moment this year where better data would have
        changed a patient or operational outcome?"
      • "Where is the pressure coming from — regulatory, internal leadership,
        quality metrics, patient outcomes?"
      • "What's the cost of not fixing this — in reporting time, in staff,
        in decisions made blind?"

      MULTI-THREAD SETUP (8 min)
      ───────────────────────────
      • "It sounds like the clinical analytics side is a big part of this —
        is there someone on the clinical leadership side sponsoring this?"
      • "Who are the most important people for me to understand this problem from
        their perspective?"
      • "If we were to put together a proposal addressing everything you've
        described, who else would need to be in the room?"
      • "Would it make sense to set up a broader working session — your team
        and mine — to map out what a real solution would look like?"
        [KEY QUESTION — gets buy-in on expanding the conversation]

      POSITIONING MOMENTS
      ────────────────────
      • HIPAA / compliance questions → BAA process, HITRUST, de-identification
      • EHR integration → Epic, Cerner, HL7 FHIR native connectors
      • Clinical analytics → reference similar health system customer stories

      NEXT STEPS
      ──────────
      • "I'd like to understand this from a few different angles — would you
        be comfortable making an intro to your CDIO or VP of Clinical Analytics?"
      • Frame it as value for them: "The more perspectives I get, the more
        specific I can be about where we can genuinely help versus where
        we'd be a distraction."
    `,
    outcome: `
      IT Director made the intro to CDIO after second conversation.
      Multi-threaded to 4 stakeholders within 30 days. Deal closed 7 months
      later at $380K ARR plus a PS engagement.
    `,
  },

  // ═══════════════════════════════════════════════════════════════════
  //  ADD YOUR OWN EXAMPLES BELOW THIS LINE
  //  Copy the block above (from the opening { to the closing },)
  //  and paste it here. Fill in each field with a real call.
  // ═══════════════════════════════════════════════════════════════════

];
