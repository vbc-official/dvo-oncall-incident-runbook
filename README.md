# Actionable On-Call Incident Runbooks and Escalation Playbooks (Xây dựng Runbook trực sự cố và kịch bản leo thang xử lý nhanh)

> **Category / Danh mục:** Cloud, DevOps & Platform | **Repository:** `vbc-official/dvo-oncall-incident-runbook` | **License:** MIT

- **EN:** Creates concise, copy-paste-ready incident runbooks, severity matrices, escalation paths, and blameless postmortem templates for rapid MTTR reduction.
- **VI:** **Xây dựng Runbook trực sự cố và kịch bản leo thang xử lý nhanh** - Tạo runbook sự cố súc tích, sẵn sàng sao chép thực thi kèm ma trận mức độ nghiêm trọng, luồng leo thang và mẫu hậu kiểm không đổ lỗi để rút ngắn MTTR.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Actionable On-Call Incident Runbooks and Escalation Playbooks** (**Xây dựng Runbook trực sự cố và kịch bản leo thang xử lý nhanh**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- On-call engineers wake up to alerts with no clear triage steps, dashboards, or mitigation commands.
- Incidents drag on because escalation paths, Incident Commander roles, and customer communication templates are undefined.
- Standardizing post-incident reviews so action items actually prevent repeat outages.

**Sample Prompts (EN / VI):**
- *"Use `dvo-oncall-incident-runbook` to execute Actionable On-Call Incident Runbooks and Escalation Playbooks for my current project."*
- *"Áp dụng skill `dvo-oncall-incident-runbook` (Xây dựng Runbook trực sự cố và kịch bản leo thang xử lý nhanh) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Actionable On-Call Incident Runbooks and Escalation Playbooks."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Optimize runbooks for a sleep-deprived engineer at 03:00 AM: put immediate impact mitigation and exact read-only triage commands at the top.
- Mitigate customer impact first (rollback, feature flag off, traffic shift, scale up) before performing deep root-cause debugging.
- Conduct blameless postmortems focused on systemic defenses, detection gaps, and concrete owners with due dates.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Alert or Failure Mode** | Exact alert name, symptom, and affected service/dependency. |
| **Telemetry & Tooling** | Links to Grafana dashboards, log queries, Kubernetes/CLI context, and feature flags. |
| **Severity & Escalation Matrix** | SEV1-SEV4 definitions, SLA response times, and secondary/executive escalation contacts. |
| **Safe Mitigations** | Approved rollback, circuit-breaker, rate-limit, or failover procedures. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Alert or Failure Mode": "<Exact alert name, symptom, and affected service/>",
  "Telemetry & Tooling": "<Links to Grafana dashboards, log queries, Kubern>",
  "Severity & Escalation Matrix": "<SEV1-SEV4 definitions, SLA response times, and s>",
  "Safe Mitigations": "<Approved rollback, circuit-breaker, rate-limit, >"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

### Step 1: Define Alert Header and Impact Scope
  - Document alert trigger condition, user-facing impact, and severity classification (SEV1-SEV3).
  - Include direct links to the service SLO dashboard, recent deploys, and dependency status pages.

### Step 2: Write 5-Minute Triage Commands
  - Provide exact copy-pasteable read-only commands (kubectl, journalctl, curl, SQL/PromQL) to confirm whether the issue is real, localized, or systemic.
  - Include clear decision branches: 'If X, go to Mitigation A; if Y, escalate to Database On-Call.'

### Step 3: Document Safe Immediate Mitigations
  - List ordered mitigation steps: 1) Rollback recent deploy/config, 2) Toggle kill-switch/feature flag, 3) Scale/restart or failover.
  - Explicitly warn against destructive commands (e.g., dropping queues or restarting primary DBs without check).

### Step 4: Establish Incident Roles and Escalation
  - Define Incident Commander (IC), Communications Lead, and Subject Matter Expert roles for SEV1/SEV2.
  - Include status-page update cadence (e.g., every 30 minutes) and escalation timeout (escalate if unmitigated after 15-20 minutes).

### Step 5: Attach Verification and Postmortem Template
  - Specify exact checks to confirm recovery (error rate < 0.1% for 10m, queue lag draining).
  - Link a blameless postmortem template capturing timeline, root cause, contributing factors, and tracked action items.

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- 15-minute rule: if a SEV1/SEV2 incident is not mitigated or clearly progressing after 15 minutes, escalate immediately.
- Every PagerDuty/Alertmanager alert MUST have a valid runbook_url; alerts without runbooks should be downgraded or deleted.
- Never execute unverified destructive commands from memory during an incident.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Writing 10-page architectural essays in a runbook instead of 1-page actionable triage and mitigation steps.
- [!] Letting runbooks rot with outdated hostnames, deprecated CLI flags, or dead dashboard links.
- [!] Blaming an individual engineer in postmortems instead of fixing missing guardrails, tests, or blast-radius limits.

### Verification Checklist
- [ ] Concise 1-page Markdown runbook linked directly from alert annotations
- [ ] Copy-pasteable read-only triage commands and decision tree
- [ ] Ordered safe mitigation steps (rollback, feature flag, failover)
- [ ] Severity/escalation matrix and blameless postmortem template

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/dvo-oncall-incident-runbook.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\dvo-oncall-incident-runbook` (Windows) or `~/.gemini/config/plugins/dvo-oncall-incident-runbook` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/dvo-oncall-incident-runbook/` into `.agents/skills/dvo-oncall-incident-runbook` or `.claude/skills/dvo-oncall-incident-runbook`.

### Repository Layout / Cấu trúc tệp
```text
dvo-oncall-incident-runbook/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/dvo-oncall-incident-runbook/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
