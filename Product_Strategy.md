# Pluto: Product Strategy & Vision

> **Role**: Intelligent Execution Engine for Teams  
> **Mission**: Eliminate "Coordination Tax" for Managers.

## 1. The Core Pivot: Why "Teams Native"?
We agreed to pivot from a standalone web dashboard to a **Microsoft Teams App (Bot + Tab)**. 
**Why this wins:**
*   **Zero Context Switch**: Managers live in Teams. They shouldn't have to "go" to Pluto. Pluto should come to them.
*   **Identity & Auth**: Seamless SSO. No new passwords.
*   **Actionability**: Teams is where work *happens* (Chat), not just where it is recorded (Email).

## 2. "Co-Founder" Suggestions & Refinements
*(These are my strong recommendations to improve the product based on your initial prompt)*

### A. The "Quiet" Bot Principle
**Problem**: Bots that ping for every email get muted immediately.
**Suggestion**: Use a **"Tiered Notification"** strategy.
*   **Interrupt (Ping)**: ONLY for `Score > 90` (e.g., "CEO asking for generic update" is NOT an interrupt. "Server Crash" IS).
*   **Digest (Morning/Evening)**: The "Top 5" list comes once at 9:00 AM and once at 5:00 PM.
*   **Silent (Tab)**: Everything else lives in the "Focus Board" tab.

### B. "Contextual" Delegation (The Human Layer)
**Problem**: A simple "Delegate" button is robotic and rude.
**Suggestion**: When you click "Delegate" to Bob:
1.  Pluto drafts a message: *"Hi Bob, can you handle this Jira ticket? I'm swamped with the Q3 review."*
2.  **You edit/approve it.**
3.  Pluto sends it.
*Value*: It feels human, but takes 2 seconds instead of 2 minutes.

### C. Source-Specific Signal Filtering
We shouldn't treat all sources equal.
*   **Outlook**: High Noise. Filter heavily. Focus on **VIPs** and **Questions** ("?").
*   **Teams**: High Velocity. Focus on **@Mentions** and **Direct Messages**. Ignore Channel noise unless "Urgent".
*   **Jira**: Low Velocity, High Info. Focus ONLY on **Status Changes** (e.g., "In Progress" -> "Blocked") or **Assignment**.

### D. The "End of Day" Close-Out
**Problem**: Managers leave work anxious about what they missed.
**Suggestion**: A 5:00 PM "Wrap Up" card.
*   "You finished 4 critical items."
*   "You snoozed 2 items to tomorrow."
*   "Nothing starts on fire."
*   *Result*: Peace of mind (The "Aha" moment).

## 3. Product Principles (The "A2UI" Approach)
*   **Generative UI**: The "Response" card changes based on the content. 
    *   *Meeting Request* -> Shows Calendar Slots.
    *   *Document Review* -> Shows "Approve/Comment" buttons.
*   **Trust > Automation**: Never auto-send. Always draft.
*   **Explainability**: Every specific prioritized item must say *why*: "Marked Critical because specific Sender (Alice) used urgent language ('Blocker')."

## 4. The "Top 5" Taxonomy
We will enforce a strict constraint of **5 items** per bucket to force decision-making.
1.  **Immediate (Attend)**: "Do this now or bad things happen."
2.  **Action (Decide)**: "Your team is waiting for your Yes/No."
3.  **Delegate**: "Bob/Alice should own this."
4.  **Track**: "Read this later."

## 5. Success Metrics
*   **Time to Zero**: How fast can a user clear their "Immediate" bucket? (Target: < 5 mins).
*   **Delegate %**: How many items are successfully offloaded?
*   **Signal Ratio**: % of items presented that users actually clicked (Target: > 80%).
