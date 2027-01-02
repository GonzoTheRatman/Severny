$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
. (Join-Path $root 'Severny-Console.ps1')
$timer = [System.Diagnostics.Stopwatch]::StartNew()
$success = $false
$activity = 'Building Severny'
$totalSteps = 3

function Invoke-SevernyBuildStep {
    param([string]$Arguments, [string]$Phase, [int]$CompletedSteps)
    Show-SevernyProgress -Activity $activity -CompletedSteps $CompletedSteps -TotalSteps $totalSteps -Phase $Phase
    $start = New-Object System.Diagnostics.ProcessStartInfo
    $start.FileName = (Get-Command node -ErrorAction Stop).Source
    $start.Arguments = $Arguments
    $start.WorkingDirectory = $root
    $start.UseShellExecute = $false
    $start.RedirectStandardOutput = $true
    $start.RedirectStandardError = $true
    # Browser-based test helpers can use this to suppress audio output.
    $start.EnvironmentVariables['SEVERNY_BUILD_SILENT'] = '1'
    $process = New-Object System.Diagnostics.Process
    $process.StartInfo = $start
    [void]$process.Start()
    $stderr = $process.StandardError.ReadToEndAsync()
    $stdout = New-Object System.Text.StringBuilder
    try {
        # build.js reports the executable only after it has actually been written.
        while ($null -ne ($line = $process.StandardOutput.ReadLine())) {
            [void]$stdout.AppendLine($line)
            Write-Host $line
            if ($Arguments -eq 'build.js' -and $line.StartsWith('Built ')) {
                Show-SevernyProgress -Activity $activity -CompletedSteps 1 -TotalSteps $totalSteps -Phase 'Running automated tests'
            }
        }
        $process.WaitForExit()
        $outText = $stdout.ToString()
        $errText = $stderr.GetAwaiter().GetResult()
        if ($errText) { Write-Host $errText.TrimEnd() }
        if ($process.ExitCode -ne 0 -or ($outText + $errText).Contains('Automated tests failed')) {
            throw "$Phase failed."
        }
    }
    finally {
        $process.Dispose()
    }
}

try {
    Invoke-SevernyBuildStep 'build.js' 'Creating executable' 0
    Invoke-SevernyBuildStep 'build.js --check' 'Verifying output' 2
    $success = $true
    Show-SevernyProgress -Activity $activity -CompletedSteps $totalSteps -TotalSteps $totalSteps -Phase 'Finished'
    Write-Progress -Activity $activity -Completed
    Show-SevernyThanks
}
catch {
    Write-Error -ErrorAction Continue $_
}
finally {
    Write-Progress -Activity $activity -Completed
    $timer.Stop()
    $result = if ($success) { 'Success' } else { 'Fail' }
    $seconds = $timer.Elapsed.TotalSeconds.ToString('F2', [System.Globalization.CultureInfo]::InvariantCulture)
    Write-Host ("{0} {1} {2} seconds" -f $result, [char]0x2014, $seconds)
}
if (-not $success) { exit 1 }
