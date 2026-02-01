# Implementation Spec Overview (Pluto)

## 1. Architecture Overview
- **Monorepo structure**:
    - React app (Dashboard/Frontend)
    - Node.js API (Backend/Ingestion)
    - Shared canonical-model package

## 2. Canonical Model Implementation Notes
- **Validation**: Zod schemas for runtime validation.
- **Idempotency**: Strict rules for ingestion to prevent duplicates.

## 3. API Contract
- `/v1` endpoints:
    - Focus
    - Threads
    - Right Panel actions
    - Calendar propose/approve
    - Priorities config
    - Digests
    - SSE stream (Real-time updates)

## 4. Data Layer
- **Database**: Postgres.
- **Schema**: Planned tables with must-have indexes for performance.

## 5. Ingestion Specs
- **Connectors**:
    - Outlook (Graph)
    - Teams (Graph)
    - Calendar (Graph)
- **Adapter Interface**: WhatsApp adapter interface defined for future pluggability.

## 6. Antigravity Agent Plan
- Agents A–F defined + Definition of Done (DoD) + integration checkpoints.
