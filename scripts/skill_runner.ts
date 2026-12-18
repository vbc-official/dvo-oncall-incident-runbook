import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
  "id": "142",
  "slug": "dvo-oncall-incident-runbook",
  "title": "Actionable On-Call Incident Runbooks and Escalation Playbooks",
  "description": "Creates concise, copy-paste-ready incident runbooks, severity matrices, escalation paths, and blameless postmortem templates for rapid MTTR reduction.",
  "category": "Cloud, DevOps & Platform",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Alert or Failure Mode",
      "detail": "Exact alert name, symptom, and affected service/dependency."
    },
    {
      "field": "Telemetry & Tooling",
      "detail": "Links to Grafana dashboards, log queries, Kubernetes/CLI context, and feature flags."
    },
    {
      "field": "Severity & Escalation Matrix",
      "detail": "SEV1-SEV4 definitions, SLA response times, and secondary/executive escalation contacts."
    },
    {
      "field": "Safe Mitigations",
      "detail": "Approved rollback, circuit-breaker, rate-limit, or failover procedures."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Define Alert Header and Impact Scope",
      "actions": [
        "Document alert trigger condition, user-facing impact, and severity classification (SEV1-SEV3).",
        "Include direct links to the service SLO dashboard, recent deploys, and dependency status pages."
      ]
    },
    {
      "stepTitle": "Write 5-Minute Triage Commands",
      "actions": [
        "Provide exact copy-pasteable read-only commands (kubectl, journalctl, curl, SQL/PromQL) to confirm whether the issue is real, localized, or systemic.",
        "Include clear decision branches: 'If X, go to Mitigation A; if Y, escalate to Database On-Call.'"
      ]
    },
    {
      "stepTitle": "Document Safe Immediate Mitigations",
      "actions": [
        "List ordered mitigation steps: 1) Rollback recent deploy/config, 2) Toggle kill-switch/feature flag, 3) Scale/restart or failover.",
        "Explicitly warn against destructive commands (e.g., dropping queues or restarting primary DBs without check)."
      ]
    },
    {
      "stepTitle": "Establish Incident Roles and Escalation",
      "actions": [
        "Define Incident Commander (IC), Communications Lead, and Subject Matter Expert roles for SEV1/SEV2.",
        "Include status-page update cadence (e.g., every 30 minutes) and escalation timeout (escalate if unmitigated after 15-20 minutes)."
      ]
    },
    {
      "stepTitle": "Attach Verification and Postmortem Template",
      "actions": [
        "Specify exact checks to confirm recovery (error rate < 0.1% for 10m, queue lag draining).",
        "Link a blameless postmortem template capturing timeline, root cause, contributing factors, and tracked action items."
      ]
    }
  ],
  "rules": [
    "15-minute rule: if a SEV1/SEV2 incident is not mitigated or clearly progressing after 15 minutes, escalate immediately.",
    "Every PagerDuty/Alertmanager alert MUST have a valid runbook_url; alerts without runbooks should be downgraded or deleted.",
    "Never execute unverified destructive commands from memory during an incident."
  ],
  "pitfalls": [
    "Writing 10-page architectural essays in a runbook instead of 1-page actionable triage and mitigation steps.",
    "Letting runbooks rot with outdated hostnames, deprecated CLI flags, or dead dashboard links.",
    "Blaming an individual engineer in postmortems instead of fixing missing guardrails, tests, or blast-radius limits."
  ],
  "checklist": [
    "Concise 1-page Markdown runbook linked directly from alert annotations",
    "Copy-pasteable read-only triage commands and decision tree",
    "Ordered safe mitigation steps (rollback, feature flag, failover)",
    "Severity/escalation matrix and blameless postmortem template"
  ]
};

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

export function buildDetailedAuditReport(payload: Record<string, unknown>): string {
  const summary = validateSkillInput(payload);
  const lines: string[] = [
    `# Audit Report: [${SKILL_SPEC.id}] ${SKILL_SPEC.title}`,
    `- Ready: ${summary.ready}`,
    `- Readiness: ${summary.readinessPercent}%`,
    `- Missing: ${summary.missingFields.join(", ") || "None"}`,
    "",
    "## Workflow Steps",
  ];
  SKILL_SPEC.workflowSteps.forEach((step, idx) => {
    lines.push(`${idx + 1}. **${step.stepTitle}**`);
    step.actions.forEach((a) => lines.push(`   - ${a}`));
  });
  lines.push("", "## Guardrails");
  SKILL_SPEC.rules.forEach((r) => lines.push(`- ${r}`));
  return lines.join("\n");
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
