# Business Requirements Document (BRD)

## 1. Executive Summary

Modern knowledge workers—especially leaders—are overwhelmed by fragmented communication across Outlook, Microsoft Teams, and WhatsApp. Critical messages, decisions, and action items are buried under high volumes of low‑priority communication, leading to delayed responses, missed follow‑ups, inefficient meetings, and cognitive overload.

This BRD proposes **Pluto** (formerly AI‑powered Priority & Action Intelligence system) for Microsoft Teams that continuously ingests communication signals, understands context, prioritizes what truly matters, auto‑generates actions, and proactively orchestrates calendar time and responses.

Inspired by Google Labs’ experimental Gmail productivity agents (CC),## 2. Solution Overview
**Pluto** becomes a native **Microsoft Teams Application** that orchestrates the "Execution Loop" for managers. It uses a **Bot** for timely nudges and a **Tab** for deep focus.

### 2.1 The Concept: "Google A2UI for Teams"
Instead of static lists, Pluto generates dynamic interfaces (Adaptive Cards) based on the context of the work:
*   **Email Context**: Renders a "Smart Reply" interface.
*   **Calendar Context**: Renders a "Scheduler" interface.
*   **Task Context**: Renders a "Delegation" interface.

## 3. Detailed Feature Requirements

### 3.1 Ingestion & Intelligence (The Brain)
*   **Sources**:
    *   **Outlook**: Emails (Inbox + Folders).
    *   **Teams**: Chats, Channels, Mentions.
    *   **Jira**: Ticket Status Changes, Assignments.
    *   **Confluence**: Page Mentions/Comments.
    *   **Calendar**: Meeting Invites/Conflicts.
*   **Scoring Logic (0-100)**:
    1.  **VIP List**: User defined (Boss, Key Client) -> Weight: 40%.
    2.  **Semantic Urgency**: "Blocker", "Crash", "Deadline" -> Weight: 30%.
    3.  **Staleness/Volume**: "Open for 5 days" or "25 replies" -> Weight: 20%.
    4.  **Source Type**: DM > Channel Message -> Weight: 10%.

### 3.2 The Focus Board (Teams Tab)
*   **Constraint layout**: Strictly shows **Top 5** items per bucket to prevent overwhelm.
*   **Buckets**:
    *   **Critical (Top 5)**: "The House is on Fire".
    *   **Needs Attention (Top 5)**: "Blockers / Decisions".
    *   **Delegate (Top 5)**: "Assign to Team".
    *   **Track (Top 5)**: "FYI / Reading".
*   **Visuals**: Traffic light color coding (Red/Amber/Blue/Gray).
*   **History**: "Show All" toggle to audit past decisions.

### 3.3 The Bot & Notifications (The Nudge)
*   **Morning Brief (09:00 AM)**: Summary of the day's Top 5 Critical items.
*   **Evening Wrap (05:00 PM)**: Summary of what was achieved and what is pending.
*   **Interrupts**: ONLY for items with Score > 90 (True Emergencies).

### 3.4 Action Framework (Write-Back)
For each item, the user sees a "Response Dropdown" tailored to the source:
*   **If Email**:
    *   "Snooze" (1h/1d/1w).
    *   "Smart Reply" (AI drafts "Approved", "Need Info" based on context).
    *   "Book Meeting" (AI finds slot with sender).
*   **If Jira**:
    *   "Delegate" (Assign to @User).
    *   "Comment" (Post update).

## 4. User Experience (UX) Flow
1.  **Onboarding**: User installs Pluto in Teams -> Authenticates 365/Jira.
2.  **Daily Flow**:
    *   **09:00**: Bot sends "Morning Brief" card.
    *   **09:05**: User clicks "View Board" to enter the Tab.
    *   **09:10**: User clears the "Critical" bucket (Reply, Delegate, Done).
    *   **10:00 - 16:00**: User works. Bot stays silent unless a >90 Emergency occurs.
    *   **17:00**: Bot sends "End of Day" summary.

## 5. Technical Constraints & Compliance
*   **Auth**: OAuth2 via MS Graph (User Consent).
*   **Privacy**: No data training on user content. Data stays in user's tenant (or local DB for Phase 1).
*   **Compliance**: "Audit Log" of every prioritization decision (Why was this marked Critical?).cross teams

---

## 4. Target Users & Personas

### 1. Senior Leadership (CXO, SVP, VP)

* High inbound volume
* Strategic prioritization
* Delegation‑heavy

### 2. People Managers

* Action‑oriented communication
* Follow‑ups and coordination

### 3. Individual Contributors

* Task clarity
* Reduced context switching

---

## 5. In‑Scope Communication Sources

| Channel         | Data Types                                  |
| --------------- | ------------------------------------------- |
| Outlook         | Emails, threads, attachments                |
| Microsoft Teams | Chats, channels, mentions, calls            |
| Calendar        | Meetings, availability, conflicts           |
| WhatsApp        | Direct messages, groups (via approved APIs) |
| Meetings        | Transcripts, summaries, action points       |

---

## 6. Core Functional Requirements

### 6.1 Intelligent Priority Classification

Messages should be automatically prioritized based on:

* **Sender importance** (role, relationship, hierarchy, historical response behavior)
* **Subject and intent analysis** (decision, escalation, FYI, request)
* **Ongoing priority tasks** (from Jira / Planner / To‑Do – optional future phase)
* **Time sensitivity** (deadlines, keywords, urgency cues)
* **Calendar proximity** (upcoming meetings related to topic)

Priority levels:

* Critical – Immediate attention
* High – Needs action soon
* Medium – Track / async
* Low – FYI / archive

---

### 6.2 Top‑5 Focus Dashboard

A continuously updated view showing:

* **Top 5 items to immediately attend**
* **Top 5 items requiring action**
* **Top 5 items to delegate**
* **Top 5 items to track but not act**

Each item should show:

* One‑line AI summary
* Source (email/chat/call)
* Suggested action
* Suggested owner
* Suggested time

---

### 6.3 Auto‑Action & Delegation Engine

For each prioritized item, the system should:

* Suggest next action:

  * Reply
  * Schedule meeting
  * Delegate
  * Mark as FYI
* Draft **context‑aware responses** (editable, never auto‑send without approval)
* Suggest stakeholders to pull in based on:

  * Topic
  * Past participation
  * Organizational context

---

### 6.4 Calendar Intelligence & Orchestration

For high‑priority items:

* Scan existing calendar for related meetings
* Detect conflicts or missing discussions
* Propose:

  * New meeting slots
  * Agenda auto‑creation
  * Attendee recommendations
* Offer inline prompts inside Teams:

  * “This seems urgent—block 30 mins?”
  * “Already discussed on Tue—review notes?”

---

### 6.5 Unified Summaries & Daily Digest

Provide:

* End‑of‑day summary:

  * Decisions made
  * Actions pending
  * Follow‑ups required
* Meeting + chat + email combined summaries
* Weekly trend insights:

  * Top stakeholders
  * Repeated topics
  * Time drain signals

---

## 7. User Experience & Form Factors

### Supported Interfaces

1. **Microsoft Teams App**

   * Primary surface
   * Notification‑driven

2. **Dashboard View**

   * Personal command center
   * Focus‑oriented layout

3. **Contextual Prompts**

   * Inline in Outlook / Teams

4. **Proactive Notifications**

   * Only for critical items
   * Strict noise control

---

## 8. Non‑Functional Requirements

### Security & Compliance

* Microsoft Graph permissions‑based access
* Explicit user consent
* No auto‑sending without confirmation
* Tenant‑level governance

### Privacy

* Per‑user models / embeddings
* No cross‑user learning without opt‑in
* WhatsApp ingestion only via approved enterprise connectors

### Performance

* Near real‑time prioritization (<2 mins lag)
* Graceful degradation if a source is unavailable

---

## 9. Out of Scope (Phase 1)

* Auto‑sending replies
* Voice‑controlled actions
* External SaaS task systems (Jira, Asana) – Phase 2
* Cross‑tenant learning

---

## 10. Success Metrics

* Reduction in unread critical messages
* Faster response time to high‑priority items
* Increase in on‑time follow‑ups
* Reduction in unnecessary meetings
* User‑reported cognitive load reduction

---

## 11. Open Questions / Ideation Areas

* Best prioritization transparency model (why is this important?)
* Degree of automation vs. control
* WhatsApp enterprise integration feasibility
* Agent vs. assistant vs. dashboard‑first UX

---

## 12. Suggested Next Steps

1. Validate problem with 5–10 leadership interviews
2. Map Microsoft Graph + Teams extensibility
3. Prototype priority scoring logic
4. Test with a personal inbox (dogfooding)
5. Decide architecture: single agent vs. multi‑agent

---

**This BRD is intended as a foundation for solutioning, tooling evaluation, and architectural decisions.**

---

## 13. Proposed Solution Architecture (Agents, Services, Data Flows)

### 13.1 High-level Concept

A Teams-native **Personal Execution Agent** that sits on top of multiple channels (Outlook, Teams, Calendar, WhatsApp) and continuously converts signals into:

* **Priorities** (what matters now)
* **Actions** (what to do next)
* **Orchestration** (when to schedule / who to involve)

### 13.2 Reference Architecture (Logical Layers)

**A) Ingestion Layer (Connectors + Event Capture)**

* Outlook email events + message bodies (via Graph)
* Teams chat/channel events + mentions + meeting artifacts (via Graph)
* Calendar events + free/busy + meeting updates (via Graph)
* WhatsApp messages (via approved enterprise connector / gateway)

**B) Normalization Layer (Canonical Message Model)**

* Converts each source into a common schema:

  * message_id, source, participants, timestamp
  * subject/title, body/text, attachments/links
  * thread_id/conversation_id, meeting_id
  * user_context tags (relationship, org role)

**C) Intelligence Layer (LLM + Rules + Retrieval)**

* **Classification**: intent, urgency, category, confidence
* **Priority scoring**: explainable factors + user tunables
* **Action extraction**: tasks, owners, deadlines, dependencies
* **Summarization**: thread-level + daily/weekly rollups
* **Entity linking**: people, projects, topics, meetings

**D) Orchestration Layer (Decide + Recommend + Execute)**

* Draft reply suggestions
* Delegate suggestions + reassignment flow
* Calendar proposals (slot, agenda, attendees)
* Notification policy (what gets pushed vs pulled)

**E) Experience Layer (Teams-first)**

* Teams personal app: Focus Dashboard + Inbox Intelligence
* Adaptive Cards in notifications
* Optional Outlook add-in surface (Phase 2)

### 13.3 Agent Decomposition (Recommended Multi-Agent Design)

1. **Ingestion/Context Agent**

* Maintains per-user conversation graph (threads, meetings, participants)

2. **Priority Agent**

* Computes priority tiers + rationale

3. **Action Agent**

* Extracts tasks, owners, due dates; proposes delegation

4. **Calendar Agent**

* Finds best times; detects duplicates; proposes meeting + agenda

5. **Summary Agent**

* Produces daily/weekly digest across channels

> Phase 1 can ship as a single orchestrated agent with modular skills; Phase 2 evolves into full multi-agent.

### 13.4 Data Flows (End-to-End)

1. Event arrives from Graph / WhatsApp connector
2. Normalize → store in Message Store (per-user partition)
3. Run lightweight rules (sender VIP, keywords, SLA)
4. Run LLM classification + embeddings
5. Update Priority Queue + Action Backlog
6. Render Top-5 dashboard + trigger notifications
7. If calendar action recommended → check calendar + propose slot
8. Log user feedback (promote/demote, mark done) → tune scoring

### 13.5 Data Stores (Minimal, Practical)

* **Message Store** (raw + normalized): short retention + encryption
* **Vector Store** (per user): embeddings for retrieval + summarization memory
* **State Store**: user preferences, VIP list, scoring weights, last-seen cursors
* **Audit Store**: action recommendations, approvals, executions

---

## 14. Prioritization Scoring Framework (Explainable + Tunable)

### 14.1 Output Labels

Each item gets:

* Priority tier: Critical / High / Medium / Low
* Work bucket: Immediate Attend / Attend (No Action) / Action / Delegate / Track
* Confidence score + explanation

### 14.2 Scoring Factors (Weighted)

**A) Stakeholder Weight (0–40)**

* VIP sender list (user-defined)
* Org hierarchy (manager, skip, leadership)
* Relationship strength (frequency, past responsiveness)

**B) Intent & Work Type (0–25)**

* Decision required
* Approval needed
* Escalation / incident / risk
* Customer/partner impact

**C) Time Sensitivity (0–20)**

* Explicit due date
* “Today / ASAP / EOD” signals
* Calendar proximity (meeting within 48h)

**D) Project Alignment (0–10)**

* Matches user’s tracked priorities / themes

**E) Noise Controls (-15 to 0)**

* FYI-only patterns
* Auto-notifications, newsletters
* Repeated low-signal threads

### 14.3 Explainability (User-Facing)

Every priority item shows:

* “Why this is high priority” (top 2–3 factors)
* “What it thinks you should do” (next best action)
* “What would change this” (promote/demote controls)

### 14.4 User Tuning

* VIP stakeholders list
* Project themes / keywords
* Notification thresholds
* Meeting auto-suggest policy

---

## 15. Teams UX / Dashboard Layout (Draft)

### 15.1 Primary Views

**A) Focus (Default Tab)**

* Top 5: Immediate Attend
* Next 5: Action
* Next 5: Delegate
* Next 5: Track

**B) Inbox Intelligence**

* Filter by Priority / Bucket / Source
* Thread timeline with unified context (email + chat + meeting)

**C) Calendar Prompts**

* “Suggested blocks” with quick accept/modify
* Duplicate detection: “Already on calendar”

**D) Digest**

* Daily recap + pending actions + upcoming meetings

### 15.2 Item Card (Standard)

* Title + 1-line summary
* Source + participants
* Suggested next action buttons:

  * Draft Reply
  * Create Task / Assign
  * Suggest Meeting
  * Snooze
  * Mark Done
* “Why this matters” expandable rationale

### 15.3 Notification Policy (Noise Control)

* Only Critical gets push by default
* High priority appears in dashboard but not pushed unless user enables
* Quiet hours supported

---

## 16. Microsoft-Native Tool Mapping

| Requirement Area                 | Recommended Microsoft Tools                                                                 |
| -------------------------------- | ------------------------------------------------------------------------------------------- |
| Outlook/Teams/Calendar ingestion | Microsoft Graph API, Change Notifications (webhooks), Subscriptions                         |
| Teams App UI                     | Teams Toolkit, Personal App, Adaptive Cards                                                 |
| Agent experience                 | Copilot Studio (for orchestration + actions) or custom bot framework                        |
| LLM + prompt orchestration       | Azure OpenAI (models), prompt flow / orchestration layer                                    |
| Retrieval over user corpus       | Azure AI Search (vector + hybrid), or Fabric + vector store                                 |
| Data pipelines & storage         | Microsoft Fabric Lakehouse / OneLake for analytics; operational store in Azure (Cosmos/SQL) |
| Identity & consent               | Entra ID (Azure AD), OAuth2 + Graph delegated permissions                                   |
| Tasks integration (optional)     | Microsoft To Do / Planner APIs                                                              |
| Observability                    | Azure Monitor + App Insights                                                                |

> WhatsApp: depends on approved enterprise route (e.g., Meta WhatsApp Business Platform via connector/gateway). Keep it Phase 2 unless governance is ready.

---

## 17. Delivery Plan (Phase 1 vs Phase 2) + Risks

### Phase 1 (6–10 weeks): Teams-first Priority & Digest MVP

**Scope**

* Outlook + Teams + Calendar ingestion (Graph)
* Priority scoring (rules + LLM classification)
* Focus dashboard (Top 5 buckets)
* Daily digest (summary + actions)
* Calendar suggestions (propose, don’t auto-book)
* Feedback loop (promote/demote)

**Deliverables**

* Teams personal app + notifications
* Admin config (consent, policies)
* Pilot with 10–25 users

### Phase 2 (10–16 weeks): Action Orchestration + Delegation + Meetings

**Scope**

* Draft replies with context retrieval
* Delegation workflow (assign + follow-up)
* Agenda creation + attendee recommendations
* Meeting transcript ingestion + summary fusion
* Personalization improvements (learning weights)

### Phase 3 (optional): WhatsApp + Task Systems + Multi-Agent

* WhatsApp ingestion + policy controls
* Jira/Asana/ServiceNow connectors
* Full multi-agent orchestration

### Key Risks & Mitigations

1. **Noise / trust risk** (too many notifications)

* Mitigation: strict defaults, only Critical push, explainability

2. **Privacy & governance risk**

* Mitigation: user consent, per-user partitioning, short retention, audit logs

3. **Graph permissions & tenancy constraints**

* Mitigation: phased permission model, start with delegated + minimal scopes

4. **WhatsApp integration uncertainty**

* Mitigation: keep Phase 2/3; validate legal + enterprise connector early

5. **LLM hallucination in action recommendations**

* Mitigation: grounded retrieval, confidence thresholds, require user approval for actions

6. **Calendar auto-scheduling friction**

* Mitigation: propose-only initially; learn user patterns over time

---

## 18. Immediate Decisions Needed (to finalize tooling)

* Copilot Studio vs custom bot/agent (or hybrid)
* Storage: Fabric for analytics + Azure operational store for near real-time state
* Retrieval approach: Azure AI Search vs alternative vector store
* WhatsApp feasibility + governance path

---

## 19. Dashboard-First Product (Pre-Teams) – Updated Scope

### 19.1 Why Dashboard First

Before deep Teams integration, ship value as a **standalone Personal Priority Dashboard** that:

* Proves prioritization + summarization quality
* Validates workflow (Top-5 focus, snooze, promote/demote)
* Establishes trust with users via explainability and control

Teams integration becomes a **delivery channel**, not the core product.

### 19.2 Dashboard Capabilities (Phase 1 UX)

**A) Priority Configuration (User-Controlled)**
Users can define and edit priorities anytime:

* **People** (VIP, escalation, response SLAs)
* **Projects / Themes** (keywords, labels, linked docs)
* **Tasks / Workstreams** (short-term vs long-term)
* **Rules** (e.g., “always surface items from X”, “downgrade newsletters”)

**B) Focus Board (Default View)**

* Top 5 **Immediate Attend**
* Top 5 **Action**
* Top 5 **Delegate**
* Top 5 **Track / FYI**

**C) Right-Side Action Panel (Controls)**
Per item/thread, user can:

* Change bucket (Attend / Action / Delegate / Track)
* Adjust priority (Critical/High/Medium/Low)
* **Snooze** (1h / 1d / 1w / 1m / custom)
* Assign owner / delegate
* Generate / edit draft reply
* Convert to meeting suggestion

**D) Thread/Topic Intelligence (Trust Builder)**
Every item shows:

* Summary + key points
* “Where it stood last time” (previous state + last decision)
* Suggested discussion priorities for the next call
* Sources (email/chat/meeting) and participants

**E) Calendar Suggestions (Permission-Aware)**

* Default behavior: **propose**, not auto-book
* If the user explicitly authorizes auto-blocking:

  * Add as tentative block
  * Include pre-read summary, key points, last status, proposed agenda
  * Include suggested attendees (editable)

### 19.3 Key UI Patterns

* Drag-and-drop cards across buckets
* Inline explainability (“Why this matters”)
* One-click “Mark Done” + “Archive”
* A visible “Control Strip” for quick tuning (VIP toggle, quiet hours, threshold)

---

## 20. Dashboard Reference Architecture (Antigravity-Friendly)

### 20.1 Services (Minimal, Practical)

1. **Ingestion Service**

* Connectors to Outlook / Teams / Calendar (and later WhatsApp)
* Cursoring + incremental sync

2. **Canonicalizer**

* Normalizes all items into the canonical message/thread model

3. **Priority & Action Engine**

* Hybrid rules + LLM classification + retrieval
* Produces priority tier + bucket + rationale
* Extracts actions + owners + due dates

4. **Summary Memory Service**

* Maintains per-thread and per-topic evolving summaries (“state over time”)

5. **Calendar Orchestrator**

* Free/busy check
* Proposal generator
* (Optional) auto-booking with explicit permission

6. **Dashboard API**

* Serves Top-5 views, item details, user preferences, snooze queue

7. **UI**

* Web dashboard with right panel controls

### 20.2 Data Stores

* **Operational DB**: normalized items, thread graph, user prefs, snooze states
* **Vector Store**: per-user embeddings for retrieval (threads, summaries)
* **Audit Log**: recommendations + user approvals + actions taken

### 20.3 Event Loop

* New message → normalize → classify → update queues → refresh dashboard
* User feedback (promote/demote/snooze) → immediately updates ranking + learns weights

---

## 21. Building With Google Antigravity (Execution Approach)

Antigravity is agent-first and supports managing multiple agents via an Agent Manager / mission-control approach. ([antigravity.google](https://antigravity.google/?utm_source=chatgpt.com))

### 21.1 Recommended Antigravity Agent Setup

* **Agent 1: Frontend UI Agent** (dashboard + right-side panel + card interactions)
* **Agent 2: Backend/API Agent** (canonical model, endpoints, auth, snooze)
* **Agent 3: Intelligence Agent** (priority scoring + extraction + explainability)
* **Agent 4: Connector Agent** (Graph/IMAP or delegated connectors; later WhatsApp)

### 21.2 Guardrails (Agentic Safety)

Because agentic tools can execute commands, enforce:

* No destructive operations without confirmation
* Sandboxed dev environment
* Explicit “approve before run” for scripts touching local files or production creds

---

## 22. What We Need From the Parallel Task-Prioritization Tool (Without Replicating It)

When you introduce the parallel tool, we’ll:

* Extract the **2–3 differentiators** that are uniquely valuable
* Adopt only the reusable primitives (e.g., scoring explainability, interaction patterns)
* Keep this product’s unique value anchored in **cross-channel comms → actions → calendar orchestration**

### 22.1 Protected Differentiators for This Product

* Cross-channel thread fusion (email + chat + meeting)
* “State over time” summaries (where it stood last time)
* Calendar orchestration with pre-read + agenda generation
* Noise-controlled Top-5 execution cockpit
