-- Select your configured catalog and schema in SQL Editor first.
-- Replace the recorded risk ID with a case from your own installation.
SELECT project_id, project_name, dependency, responsible_team, blocked_activity, criticality
FROM projects ORDER BY project_id;

-- Status and revision show the current case. Action records each historical step.
SELECT p.project_id, p.project_name, p.dependency, p.responsible_team, p.criticality,
       c.risk_id, c.status, c.risk_score, c.revision, e.event_number, e.actor, e.action
FROM projects p
JOIN risk_cases c ON p.project_id = c.project_id
JOIN risk_audit_events e ON e.risk_id = c.risk_id
WHERE c.risk_id = 'RS-9FF85980'
ORDER BY e.event_number;

SELECT status, COUNT(*) AS cases FROM risk_cases GROUP BY status;
SELECT dependency, COUNT(*) AS open_cases FROM risk_cases
WHERE status IN ('Pending review','In mitigation')
GROUP BY dependency ORDER BY open_cases DESC;
