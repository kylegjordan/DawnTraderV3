# unregister-task.ps1 - remove the PM down check task (T18). Removes this ONE task and nothing else;
# the installed script and its logs under ~/.claude/pm-down-check stay for the record.
$ErrorActionPreference = 'Stop'
$TaskName = 'DawnTrader PM down check'
if (Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue) {
    Unregister-ScheduledTask -TaskName $TaskName -Confirm:$false
}
if (Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue) { throw "still registered: $TaskName" }
Write-Output "REMOVED: no task named '$TaskName' remains"
