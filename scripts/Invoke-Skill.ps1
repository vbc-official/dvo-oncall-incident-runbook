<#
.SYNOPSIS
PowerShell runner for standalone skill repository dvo-oncall-incident-runbook.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/dvo-oncall-incident-runbook'
)

$ErrorActionPreference = 'Stop'
$SkillId = '142'
$SkillSlug = 'dvo-oncall-incident-runbook'
$RepoUrl = 'https://github.com/vbc-official/dvo-oncall-incident-runbook.git'

$RequiredInputs = @(
    @{ Field = 'Alert or Failure Mode'; Detail = 'Exact alert name, symptom, and affected service/dependency.' },
    @{ Field = 'Telemetry & Tooling'; Detail = 'Links to Grafana dashboards, log queries, Kubernetes/CLI context, and feature flags.' },
    @{ Field = 'Severity & Escalation Matrix'; Detail = 'SEV1-SEV4 definitions, SLA response times, and secondary/executive escalation contacts.' },
    @{ Field = 'Safe Mitigations'; Detail = 'Approved rollback, circuit-breaker, rate-limit, or failover procedures.' }
)
$Checklist = @(
    'Concise 1-page Markdown runbook linked directly from alert annotations',
    'Copy-pasteable read-only triage commands and decision tree',
    'Ordered safe mitigation steps (rollback, feature flag, failover)',
    'Severity/escalation matrix and blameless postmortem template'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Actionable On-Call Incident Runbooks and Escalation Playbooks'
            Category = 'Cloud, DevOps & Platform'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
