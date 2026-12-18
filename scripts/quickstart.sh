#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="142"
SKILL_SLUG="dvo-oncall-incident-runbook"
REPO_URL="https://github.com/vbc-official/dvo-oncall-incident-runbook.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Alert or Failure Mode" "Exact alert name, symptom, and affected service/dependency."
  printf '  - %s: %s\n' "Telemetry & Tooling" "Links to Grafana dashboards, log queries, Kubernetes/CLI context, and feature flags."
  printf '  - %s: %s\n' "Severity & Escalation Matrix" "SEV1-SEV4 definitions, SLA response times, and secondary/executive escalation contacts."
  printf '  - %s: %s\n' "Safe Mitigations" "Approved rollback, circuit-breaker, rate-limit, or failover procedures."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] Concise 1-page Markdown runbook linked directly from alert annotations"
  printf '%s\n' "2. [ ] Copy-pasteable read-only triage commands and decision tree"
  printf '%s\n' "3. [ ] Ordered safe mitigation steps (rollback, feature flag, failover)"
  printf '%s\n' "4. [ ] Severity/escalation matrix and blameless postmortem template"
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
