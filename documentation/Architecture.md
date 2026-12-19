# Architecture

Angular serves the case list, risk form, case details and Operations dashboard. It calls the NestJS API on the same origin.

The API validates the selected demo role and incident, loads the project reference, calculates the risk score and requests an optional AI advisory. A delivery lead approves or rejects the plan. The submitting planner can complete an approved case.

## Storage

Local demo mode keeps data in memory. In Databricks mode the configured schema contains three Delta tables.

| Table | Contents |
| --- | --- |
| projects | Approved project, dependency, owner and criticality |
| risk_cases | Case details, reference snapshot, score, advisory, status and revision |
| risk_audit_events | One row per workflow event with actor, time and reason |

Case transitions and audit inserts use a transaction. Revision checks reject stale changes. The role selector simulates roles for the prototype. Production needs identity-bound authorization and protected audit records.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /api/health | Service health |
| GET | /api/desk | Visible cases and project references |
| POST | /api/cases | Submit a validated risk |
| POST | /api/cases/:id | Approve, reject or complete a case |

