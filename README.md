# Relay | Telecom risk management

Relay tracks a delivery risk from the first report through human review and completion. The Angular 21 frontend and NestJS 11 API run together. Try the synthetic demo locally without a Databricks account.

## Review Relay in three minutes

No installation or workspace access is required to review the recorded demonstration. All examples use synthetic data. If GitHub does not preview a file, download it and open it locally.

| Start here | What to look for |
| --- | --- |
| [Narrated Databricks walkthrough (MP4)](documentation/Relay-Databricks.mp4) | Follow Rivergate 5G from a blocked fiber splice to an approved plan and verified closure. |
| [Presentation (PowerPoint)](documentation/Relay.pptx) | Review the business problem, scoring, architecture, human decision and limitations. |
| [Screenshot index](documentation/README.md) | Inspect every stage, including invalid input, AI advice, approval and completion. |
| [Verified case history (CSV)](documentation/evidence/rivergate.csv) · [Read-only SQL](documentation/review.sql) | Compare the five events for case **RS-9FF85980** with the [completed screen](documentation/evidence/databricks/live6.png). |
| [Architecture and API guide](documentation/Architecture.md) | Inspect the endpoints, data model and access controls. |

### What happened in the recorded case?

A North planner reported a four-day delay on Rivergate 5G. The selected project supplied Transport as the owner and radio activation as the blocked activity. The fixed scoring rule gave **98/100** from critical impact (3 × 20), dependency criticality (3 × 10) and delay (4 × 2). Claude Haiku 5.5 proposed a next step using the approved plan. The delivery lead approved it and the planner recorded test FT-72. The original description was entered once. No time savings were measured.

![Completed Rivergate case and five audit events](documentation/evidence/databricks/live6.png)

The [Operations snapshot](documentation/evidence/databricks/live7.png) shows 17 cases across both regions. Three awaited review, three were in mitigation, nine were completed and two were rejected. Completed cases averaged 3.2 hours. Two open cases exceeded 24 hours. Fiber splice and power handover each blocked two open cases. These figures include seeded history and change with use.

## How the app uses Databricks

[Setup](setup.cjs) loads missing synthetic references from [data.ts](backend/data.ts). In workspace mode, [NestJS](backend/risk.controller.ts) uses the signed-in user's forwarded SQL access and [store.ts](backend/store.ts) queries the configured warehouse. Angular receives the results through the API.

| Delta table | How Relay uses it |
| --- | --- |
| `projects` | One approved reference per project. The form loads the list through GET /api/desk. The server looks up the selected project again on submission. |
| `risk_cases` | One row per risk. The project ID links to projects. A snapshot preserves the original owner, dependency and plan. The row also holds the score, suggestion, status and revision. |
| `risk_audit_events` | Each event links to a case by risk ID. Approval and completion update the case and append an event in one transaction. The recorded case ended at revision 2. |

### Four predefined projects

| ID | Project | Dependency | Owner | Blocked activity | Criticality → points |
| --- | --- | --- | --- | --- | --- |
| TX-41 | Rivergate 5G | Fiber splice | Transport | Radio activation | 3 → 30 |
| TX-52 | Metro core | Change permit | Change board | Core cutover | 2 → 20 |
| TX-63 | Coastal LTE | Power handover | Site services | Site acceptance | 1 → 10 |
| TX-74 | Summit backhaul | Router shipment | Supply chain | Link commissioning | 2 → 20 |

The dropdown determines the reference. Check that your description matches the selected project. Keyword checks reject unsupported requests such as billing refunds before inference or storage. When configured, Databricks SQL `ai_query` sends the description, delay and approved reference to the model. Only a human lead can approve or reject. The dashboard calculates metrics from the cases visible to the selected role.

The recorded case belongs to the original synthetic demonstration. New installations generate their own case IDs. For an offline review, use the linked CSV and screenshots. To reproduce the flow locally, follow the steps below or [watch the local fallback demo](documentation/Relay-Demo.mp4).

## Run locally

Use Node.js 22.21.1 and npm 10. On Windows you can also run Start.cmd.

```sh
npm ci
npm test
npm start
```

Open http://127.0.0.1:3000. The test command builds both projects and checks the API workflow. Local mode resets the eight synthetic cases on restart and displays the reference playbook in place of a model response.

## Walkthrough

1. As North planner, select New risk and Rivergate 5G. Try “Please process a billing refund” to see validation.
2. Enter “Fiber splice delayed by four days before radio activation.” Choose Critical and 4 days. Submit once.
3. Review the Transport team's plan. The score is 98 out of 100. Impact contributes 60, dependency criticality 30 and delay 8. Each day adds two points up to ten. High begins at 80 and Medium at 55. This is a heuristic.
4. Switch to Delivery lead, add a reason and approve. Rejection closes the case instead.
5. Return to North planner and record synthetic test evidence to complete the case. Inspect the history and Operations dashboard.

## Optional Databricks deployment

Use a dedicated empty schema in a compatible AWS Databricks workspace. This prototype requires a SQL warehouse and catalog-managed Delta tables with multi-table transactions. SQL and model usage can incur costs.

Set these environment variables in PowerShell with values for your own environment.

```powershell
$env:RELAY_HOST="https://your-workspace.cloud.databricks.com"
$env:RELAY_SCHEMA="your_catalog.relay"
$env:RELAY_WAREHOUSE="your-warehouse-id"
databricks auth login --host $env:RELAY_HOST --profile RELAY
node setup.cjs
$env:RELAY_MODE="cli"
npm start
```

Setup creates projects, risk_cases and risk_audit_events. It seeds missing records or imports legacy app013_risks records if present. Use a dedicated schema and pause writes during migration. Each case preserves its approved project snapshot. Case changes and audit entries commit together with a revision check.

For Databricks Apps, configure the placeholders in app.yaml locally. Set RELAY_MODEL to an approved ai_query endpoint for optional advisory text. Leave it empty for playbook fallback. Build with npm run build and run node stage.cjs. Upload only deploy/ to a private workspace directory. Configure an app with user SQL scope as shown in event.json and deploy from that directory. Each user needs appropriate warehouse and table permissions. Never commit tokens or your private configuration.

## Scope and limitations

Use synthetic data only. Demo roles are selectable and are not verified identities. Bind roles to authenticated groups and protect audit records before production. The selected project determines the dependency. Keyword checks may miss conflicting descriptions. Review suggestions before acting. The model cannot approve changes.

See frontend/app.component.ts for the UI, backend/risk.controller.ts for endpoints, backend/data.ts for seed data and scoring, and backend/store.ts for storage and AI integration.

