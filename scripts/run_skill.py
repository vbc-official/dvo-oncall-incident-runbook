#!/usr/bin/env python3
"""Python runner and input validator for dvo-oncall-incident-runbook."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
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
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
