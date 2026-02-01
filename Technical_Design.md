# Technical Design Specifications

## 1. Canonical Data Model

### 1.1 Core objects (minimum viable, but future-proof)

**User**
* `user_id`
* `tenant_id`
* `time_zone`
* `preferences` (notification threshold, quiet hours, default snooze options)

**Identity / Participant**
* `participant_id`
* `display_name`
* `emails[]`, `phone_numbers[]`
* `org_context` (title, dept, manager_id, relationship tags)
* `vip_score` (user-defined + learned)

**ChannelAccount (source binding)**
* `channel_account_id`
* `user_id`
* `source`: `outlook | teams | whatsapp | calendar`
* `external_account_ref` (graph user id, teams id, whatsapp business id, etc.)
* `scopes/grants` (what the user consented to)

### 1.2 Communication layer (what you ingest)

**Message**
* `message_id` (internal)
* `source` (outlook/teams/whatsapp)
* `external_id`
* `thread_id`
* `sent_at`, `received_at`
* `from_participant_id`
* `to_participant_ids[]`
* `cc_participant_ids[]` (optional)
* `text_body` (cleaned)
* `subject` (if present)
* `attachments[]` (metadata only at first)
* `links[]`
* `raw_ref` (pointer to raw payload, if retained)

**Thread (the “unit of work”)**
* `thread_id`
* `sources[]` (email/chat/whatsapp/meeting)
* `title` (best-effort)
* `participants[]`
* `last_activity_at`
* `thread_type`: `conversation | meeting_related | broadcast`
* `linked_calendar_event_ids[]`
* `topic_tags[]` (project/theme mapping)

**Artifact**
* `artifact_id`
* `thread_id`
* `type`: `meeting_transcript | meeting_recording_link | doc_link | attachment_ref`
* `source`
* `external_id/url`
* `created_at`

### 1.3 Intelligence layer (what your dashboard runs on)

**PriorityRule (user-configurable)**
* `rule_id`
* `user_id`
* `kind`: `people | project | keyword | domain | time_window | suppression`
* `config` (e.g., VIP list, project keywords, “downgrade newsletters”)
* `weight_delta` (e.g., +20 / -10)
* `is_active`

**PriorityScore (computed per thread, not per message)**
* `thread_id`
* `user_id`
* `tier`: `critical | high | medium | low`
* `bucket`: `immediate_attend | attend_no_action | action | delegate | track`
* `score` (0–100)
* `reasons[]` (top 2–3 human-readable factors)
* `confidence` (0–1)
* `computed_at`

**ThreadState (the “where did it stand last time” memory)**
* `thread_id`
* `state_id`
* `status`: `new | in_progress | waiting | blocked | done`
* `last_decision_summary` (short)
* `open_questions[]`
* `current_agenda_suggestions[]`
* `last_updated_at`
* `updated_by`: `system | user`

**Summary**
* `summary_id`
* `thread_id`
* `summary_type`: `rolling | daily_digest | weekly_digest`
* `text`
* `key_points[]`
* `decisions[]`
* `action_items[]` (refs)
* `created_at`

**ActionItem**
* `action_id`
* `thread_id`
* `title`
* `details`
* `owner_participant_id` (nullable until assigned)
* `due_at` (optional)
* `status`: `suggested | accepted | delegated | done`
* `source_evidence[]` (message refs)

**Snooze**
* `snooze_id`
* `thread_id`
* `user_id`
* `until`
* `reason` (optional)
* `created_at`

### 1.4 Calendar layer (propose-first)

**CalendarSuggestion**
* `suggestion_id`
* `thread_id`
* `user_id`
* `type`: `block_time | schedule_meeting`
* `duration_minutes`
* `proposed_slots[]` (start/end)
* `attendees_suggested[]`
* `agenda` (auto-generated, editable)
* `preread_pack`:
  * `summary`
  * `key_points`
  * `last_state`
  * `discussion_priorities`
* `requires_user_approval` (always true by default)
* `created_at`

**CalendarEventLink**
* `thread_id`
* `calendar_event_id` (internal)
* `external_event_id`
* `status`: `proposed | accepted | created | updated`

### 1.5 Feedback & audit (required for trust + tuning)

**UserFeedback**
* `feedback_id`
* `user_id`
* `thread_id`
* `action`: `promote | demote | change_bucket | snooze | mark_done`
* `old_value`, `new_value`
* `created_at`

**AuditLog**
* recommendation outputs + whether user approved
* source references used for generation

---

## 2. API Contract for the Dashboard UI

Design principle: UI works on **Threads** (unit of work), not raw messages.

### 2.1 Auth & bootstrap
* `POST /auth/connect` → start source connection (Outlook/Teams/Calendar/WhatsApp)
* `GET /me` → user profile + preferences + connected sources
* `GET /config/priorities` → user rules + VIPs + projects + suppressions
* `PUT /config/priorities` → update rules (add/edit/delete/toggle)

### 2.2 Focus dashboard (Top-5 buckets)
* `GET /focus?bucket=immediate_attend&limit=5`
  * returns: `thread_cards[]` with
    * `thread_id`, `title`, `summary_1line`, `tier`, `bucket`, `reasons[]`, `last_activity_at`, `participants_preview[]`, `snoozed_until?`
* `GET /focus/overview`
  * counts per bucket, last refresh time, ingestion lag indicators

### 2.3 Thread detail (center pane)
* `GET /threads/{thread_id}`
  * thread header + participants + linked events
* `GET /threads/{thread_id}/timeline?cursor=...`
  * normalized message timeline (source-tagged)
* `GET /threads/{thread_id}/state`
  * last decision, open questions, suggested agenda priorities
* `GET /threads/{thread_id}/summary`
  * rolling summary + key points + decisions
* `POST /threads/{thread_id}/refresh-intelligence`
  * force re-run (useful during MVP)

### 2.4 Right panel actions
* `POST /threads/{thread_id}/bucket` `{ bucket }`
* `POST /threads/{thread_id}/priority` `{ tier | score_override }`
* `POST /threads/{thread_id}/snooze` `{ preset: 1h|1d|1w|1m | until }`
* `POST /threads/{thread_id}/actions/extract` → returns proposed `action_items[]`
* `POST /actions/{action_id}/assign` `{ owner_participant_id }`
* `POST /threads/{thread_id}/reply/draft` `{ tone?, target_participant_id? }`
* `POST /threads/{thread_id}/mark-done`

### 2.5 Calendar proposals + creation (permission-aware)
* `POST /threads/{thread_id}/calendar/suggest` `{ duration_minutes, meeting_type? }`
  * returns `CalendarSuggestion` with preread pack
* `POST /calendar/suggestions/{suggestion_id}/approve`
  * creates event only after approval
* `POST /calendar/suggestions/{suggestion_id}/edit`
  * update attendees/agenda/slot before approval

### 2.6 Digests
* `GET /digests/daily?date=YYYY-MM-DD`
* `GET /digests/weekly?week=YYYY-WW`

### 2.7 Real-time UI updates
* `GET /stream` (SSE) or `WS /stream`
  * events: `thread_updated`, `priority_changed`, `new_thread`, `suggestion_created`, `digest_ready`

---

## 3. Antigravity Agent Plan (Dashboard-First)

### Recommended workspace setup
* Use **Review-driven** (or equivalent) so terminal execution is **approval-gated**

### Agents (run in parallel, clean handoffs)

**Agent A — Data Model & Storage Agent**
* Deliverables:
  * DB schema (tables/collections for the canonical model)
  * retention strategy (raw vs normalized vs summaries)
  * seed data + migrations
* Acceptance checks:
  * can store/retrieve a thread with messages from 4 sources
  * thread state + summary versions work

**Agent B — Connector/Ingestion Agent**
* Deliverables:
  * Outlook + Teams + Calendar ingestion loops (incremental sync + cursors)
  * WhatsApp ingestion stub
  * normalization → `Message` + `Thread` creation
* Acceptance checks:
  * deterministic idempotency
  * lag metrics exposed

## 2. Architecture: "The Teams Native Execution Engine"

Pluto operates as a **Microsoft Teams App** (Manifest v1.17), hosting a **Bot** (Azure Bot Framework) and a **Tab** (Next.js Single Page App).

### 2.1 High-Level Diagram
```mermaid
graph TD
    User[User (Teams Client)] -->|Chats/Cmds| Bot[Teams Bot (Adapter)]
    User -->|Views Tab| Web[Next.js Dashboard]
    
    Bot --> API[Pluto API (Express)]
    Web --> API
    
    subgraph "Core Services"
        API --> Ingest[Ingestion Service]
        API --> Intel[Intelligence Engine (Scoring)]
        API --> WB[Write-Back Service]
    end
    
    subgraph "Data Layer"
        Ingest --> DB[(SQLite/Postgres)]
        Ingest --> Vector[(Vector Store - Future)]
    end
    
    subgraph "External World"
        Ingest <-->|Graph API| MS[Microsoft 365 (Outlook/Teams/Cal)]
        Ingest <-->|REST| Jira[Atlassian Jira]
        Ingest <-->|REST| Conf[Confluence]
        WB -->|Action| MS
        WB -->|Action| Jira
    end
```

### 2.2 Component Breakdown

#### A. The Frontend (Teams Tab)
*   **Tech**: Next.js 14, shadcn/ui.
*   **Host**: Runs inside Teams iframe (`@microsoft/teams-js`).
*   **Auth**: SSO via Teams Identity (On-Behalf-Of-flow).

#### B. The Bot (Conversational Interface)
*   **Tech**: Bot Framework (Adaptive Cards v1.5).
*   **Spec**: See `Adaptive_Cards_Design.md` for full JSON schemas.
*   **Interaction Loop (A2UI)**:
    1.  **Digest**: Bot sends "Daily Focus" (Top 5).
    2.  **Drill-down**: User clicks "Open #1".
    3.  **Update**: Bot *replaces* Digest with "Thread Workbench" card.
    4.  **Action**: User clicks "Snooze".
    5.  **Refresh**: Bot *replaces* Workbench with "Snooze Picker", then returns to Digest.
    *   *Key*: User never leaves the chat context. UI evolves in-place.

#### C. The Intelligence Engine
*   **Scoring Service**: Weighted heuristic model.
    *   `Score = (SenderWeight * 0.4) + (KeywordUrgency * 0.3) + (Staleness * 0.2) + (SourceWeight * 0.1)`
*   **Summarizer**: LLM (Gemini/GPT) to generate 2-line BLUF.

#### D. The Write-Back Service
*   **Concept**: "Inverse Ingestion".
*   **Outlook**: Uses Graph API `me/sendMail`.
*   **Teams**: Uses Graph API `chats/{id}/messages`.
*   **Calendar**: Uses Graph API `me/events` (FindMeetingTimes).
**Agent C — Intelligence Agent (Priority + Actions + State)**
* Deliverables:
  * scoring engine (rules + explainable reasons)
  * bucket assignment logic
  * action extraction + “where it stood last time” state updates
  * preread pack generator for calendar suggestions
* Acceptance checks:
  * every thread has: tier/bucket/score + top reasons
  * user feedback changes ranking immediately

**Agent D — API Agent**
* Deliverables:
  * REST endpoints exactly per API contract above
  * auth middleware + per-user partitioning
  * SSE/WS stream for UI live updates
* Acceptance checks:
  * Focus view loads in < 300ms on warm cache (MVP target)
  * end-to-end: snooze → disappears → reappears when due

**Agent E — Frontend Dashboard Agent**
* Deliverables:
  * Focus board + thread detail + right-side control panel
  * drag/drop across buckets
  * snooze presets + dropdown controls
* Acceptance checks:
  * full workflow without page refresh
  * “Why this matters” explainer panel visible and crisp

**Agent F — QA/Observability Agent**
* Deliverables:
  * synthetic test dataset
  * unit + integration tests for ingestion/idempotency/scoring
  * telemetry dashboards
* Acceptance checks:
  * test suite runs in CI; basic SLOs visible

### Design constraints
1. **Everything is a Thread**: WhatsApp group chats, Teams channel threads, email threads all map cleanly.
2. **Source adapters are swappable**: WhatsApp connector should implement the same `IngestEvent → NormalizeMessage → UpsertThread` contract.
