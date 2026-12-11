# register-task.ps1 - install the PM down check (T18) as ONE Task Scheduler entry.
# Runs as Kyle, only while he is logged on (the ssh key lives in his user agent; the toast needs his desktop).
# Every 30 min: pythonw hidden-run.pyw python pm-down-check.py [--report-only]
# No elevation needed (a per-user task). Rollback: unregister-task.ps1 removes this one task and nothing else.
param(
    [switch]$Send,                                   # omit for the report-only run (the default)
    [string]$PythonW = 'C:\Python313\pythonw.exe',
    [string]$Python  = 'C:\Python313\python.exe'
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest
$TaskName   = 'DawnTrader PM down check'
$src        = $PSScriptRoot
$dst        = Join-Path $env:USERPROFILE '.claude\pm-down-check'
$hiddenRun  = Join-Path $env:USERPROFILE '.claude\hidden-run.pyw'
foreach ($p in @($PythonW, $Python, $hiddenRun)) { if (-not (Test-Path $p)) { throw "missing: $p" } }

New-Item -ItemType Directory -Force -Path $dst | Out-Null
Copy-Item (Join-Path $src 'pm-down-check.py') (Join-Path $dst 'pm-down-check.py') -Force
$hash = (Get-FileHash (Join-Path $dst 'pm-down-check.py') -Algorithm SHA256).Hash.ToLower()
$srcHash = (Get-FileHash (Join-Path $src 'pm-down-check.py') -Algorithm SHA256).Hash.ToLower()
if ($hash -ne $srcHash) { throw "installed copy does not match the repo copy ($hash vs $srcHash)" }

$mode = if ($Send) { @() } else { @('--report-only') }
$argList = @("`"$hiddenRun`"", "`"$Python`"", "`"$(Join-Path $dst 'pm-down-check.py')`"") + $mode
$action    = New-ScheduledTaskAction -Execute $PythonW -Argument ($argList -join ' ') -WorkingDirectory $dst
$trigger   = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 30)
$principal = New-ScheduledTaskPrincipal -UserId "$env:USERDOMAIN\$env:USERNAME" -LogonType Interactive -RunLevel Limited
$settings  = New-ScheduledTaskSettingsSet -StartWhenAvailable -MultipleInstances IgnoreNew `
                -ExecutionTimeLimit (New-TimeSpan -Minutes 5) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Principal $principal -Settings $settings `
    -Description "T18 PM down check ($(if ($Send) {'SENDING'} else {'report-only'})). Installed copy sha256 $hash. Remove: unregister-task.ps1" -Force | Out-Null

$rec = Join-Path $dst 'install-record.txt'
"$((Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')) task='$TaskName' mode=$(if ($Send) {'send'} else {'report-only'}) sha256=$hash" | Add-Content $rec
$t = Get-ScheduledTask -TaskName $TaskName
$rep = $t.Triggers[0].Repetition
if ($rep.Interval -ne 'PT30M') { throw "trigger repetition did not take: Interval='$($rep.Interval)' (expected PT30M)" }
$hrHash = (Get-FileHash $hiddenRun -Algorithm SHA256).Hash.ToLower()
Write-Output "TRIGGER start=$($t.Triggers[0].StartBoundary) interval=$($rep.Interval) duration='$($rep.Duration)' state=$($t.State)"
Write-Output "CHAIN hidden-run.pyw sha256=$hrHash"
"$((Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ssZ')) trigger interval=$($rep.Interval) hidden-run.pyw sha256=$hrHash" | Add-Content $rec
Write-Output "INSTALLED mode=$(if ($Send) {'send'} else {'report-only'}) sha256=$hash"
