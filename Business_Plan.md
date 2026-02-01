# Pluto Business Strategy & Product Vision

## 1. Core Value Reframe
**"Execution clarity in a world of fragmented communication."**

Pluto tells you what actually deserves your attention today — and helps you close the loop.
*   **Differentiation**: Inbox tools compete on density/volume management. Pluto competes on **decision + action resolution**.
*   **Category**: Execution Intelligence (not just "Email Client").

## 2. Target Audience (ICP)
**Primary ICP (Start Here)**
*   **Roles**: Directors, VPs, CXOs, Founders.
*   **Characteristics**:
    *   30–300 messages/day.
    *   Calendar-heavy & Delegation-heavy.
    *   High cost of missing context or follow-ups.

**Secondary ICP (Later)**
*   Product Managers, Program Managers, Chiefs of Staff.

**Anti-ICP (Do Not Build For)**
*   Individual contributors with low volume.
*   Students.
*   Task-only users.

## 3. The "Aha Moment"
**Target**: < 5 minutes to feel relief.
**User Feeling**: "Oh — this is what I actually need to work on today, and I didn’t have to figure it out."

**Engineering the Aha**:
*   **First Screen**: Top 5 Immediate Attend (no setup wall).
*   **Item Context**:
    *   Why this matters?
    *   What should I do next?
    *   What context am I missing?

## 4. Trust Principles (Non-Negotiable)
AI productivity tools die without trust.
1.  **No Auto-Send**: Nothing is sent without approval.
2.  **No Auto-Book**: No calendar blocking without approval.
3.  **Explainability**: Every recommendation has a visible "Why".
4.  **Undo is Visible**: Always allow reversal.
5.  **User Override**: User decision always wins (and trains the model).

## 5. Production Readiness Strategy
**Phase 1 (The "Loved" Product)**
*   Postgres persistence.
*   Deterministic scoring.
*   Polling-based sync (Graph).
*   Basic auth + isolation.
*   Ingestion lag metrics.

**Phase 2 (Scale - Only after PMF)**
*   Webhooks.
*   Role-based access (RBAC).
*   Deep scale optimizations.

## 6. What NOT to Build (Feature Discipline)
*   Complex automation chains.
*   Multi-user shared workspaces.
*   "Agentic" actions on behalf of user (without loop).
*   Cross-tenant intelligence.
*   Deep task management (Don't build Jira).

## 7. Distribution Wedges
*   **Calendar Moments**: "Prepared by Pluto" in meeting pre-reads.
*   **Delegation**: Clean handoffs with context.
*   **Daily Digest**: The one email people actually read.

## 8. PMF Metrics (North Stars)
*   **Engagement**: % of users returning daily.
*   **Actions**: Avg actions taken per session.
*   **Trust**: Suggestion acceptance rate.
*   **Value**: Time-to-first-action & Reduction in unread critical threads.

## 9. Personal Advantage
*   Understanding executive chaos.
*   Building with **taste and restraint**.
*   **Under-automating on purpose** to preserve control/trust.
