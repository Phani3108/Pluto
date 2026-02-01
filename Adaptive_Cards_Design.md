# Pluto: Adaptive Cards Specification (Google A2UI for Teams)

> **Standard**: Adaptive Cards v1.5
> **Host**: Microsoft Teams (Bot)
> **Principle**: "Generative UI" that changes based on context.

## 0. Data Contract (Action Payload)
Every `Action.Submit` must include this `data` object to route the action correctly.

```json
{
  "pluto": {
    "action": "SNOOZE | DELEGATE | SEND_REPLY | OPEN_THREAD | CHANGE_BUCKET",
    "user_id": "u_123",
    "thread_id": "th_456",
    "source": "outlook | teams | whatsapp",
    "correlation_id": "c_uuid",
    "ts": "ISO_DATE_STRING"
  }
}
```

## 1. Daily Digest Card (The "Morning Brief")
**Purpose**: High-level "Top 5" summary. scannable, interactive.
**Trigger**: 9:00 AM Proactive Message or "morning" command.

### Structure
*   **Header**: Context + Refresh timestamp.
*   **Buckets (Repeater)**: Critical, Needs Attention, Delegate, Track.
    *   *Limit*: Top 5 items max.
    *   *Action*: "Open" deep links to the specific thread card.
*   **Footer**: Natural Language Summary (BLUF).

## 2. Expanded Thread Card (The "Workbench")
**Purpose**: Detail view for a single thread. The "A2UI" workspace.
**Trigger**: Clicking "Open" on a digest item.

### Structure
1.  **Header**: Title + 2-line BLUF Summary.
2.  **Context**: "Why is this here?" (Score, VIP reasons).
3.  **State**: "Last outcome" (Provenance).
4.  **Quick Actions**:
    *   Bucket Move (ChoiceSet).
    *   Snooze / Delegate (Action.Submit).
5.  **Response (Generative)**:
    *   Input.Text for Reply.
    *   "Propose Meeting" button.
6.  **Timeline**: 3 most recent interactions compressed.

## 3. Sub-Task Cards (Generative Flows)
These cards replace the main card when a specific action is taken.

### A. Snooze Picker
*   **Input**: ChoiceSet (1h, 1d, 1w).
*   **Action**: Confirm.

### B. Contextual Delegation
*   **Input**: `delegateTo` (User search/text).
*   **Input**: `delegateNote` (Draft message context).
*   **Action**: "Delegate & Send".

### C. Meeting Proposal
*   **Stage 1**: Preferences (Duration, Attendees).
*   **Stage 2**: Slot Selection (picked from Graph API).
*   **Action**: "Approve & Send Invites".

## 4. Interaction Model (Bot Framework)
1.  **User** clicks Action.
2.  **Teams** sends `invoke` activity to Bot Endpoint.
3.  **Bot** validates `pluto.action`.
4.  **Bot** calls `Pluto API` to execute logic (e.g., Snooze).
5.  **Bot** returns **New Card JSON** (update activity) to replace the old card.

---
*Reference: Full JSON Templates stored in repository.*
