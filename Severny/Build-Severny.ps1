$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
. (Join-Path $root 'Severny-Console.ps1')
$timer = [System.Diagnostics.Stopwatch]::StartNew()
$success = $false

function Invoke-SevernyBuildStep {
    param([string]$Arguments, [string]$Phase)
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
    $stdout = $process.StandardOutput.ReadToEndAsync()
    $stderr = $process.StandardError.ReadToEndAsync()
    $tick = 0
    try {
        while (-not $process.WaitForExit(100)) {
            $position = $tick % 20
            $bar = ('=' * $position) + '>' + ('.' * (19 - $position))
            Write-Progress -Activity 'Building Severny' -Status "[$bar] $Phase" -PercentComplete -1
            $tick++
        }
        $outText = $stdout.GetAwaiter().GetResult()
        $errText = $stderr.GetAwaiter().GetResult()
        if ($outText) { Write-Host $outText.TrimEnd() }
        if ($errText) { Write-Host $errText.TrimEnd() }
        if ($process.ExitCode -ne 0 -or ($outText + $errText).Contains('Automated tests failed')) {
            throw "$Phase failed."
        }
    }
    finally {
        Write-Progress -Activity 'Building Severny' -Completed
        $process.Dispose()
    }
}

try {
    Invoke-SevernyBuildStep 'build.js' 'Building and testing'
    Invoke-SevernyBuildStep 'build.js --check' 'Verifying output'
    $success = $true
    Show-SevernyThanks
}
catch {
    Write-Error -ErrorAction Continue $_
}
finally {
    $timer.Stop()
    $result = if ($success) { 'Success' } else { 'Fail' }
    $seconds = $timer.Elapsed.TotalSeconds.ToString('F2', [System.Globalization.CultureInfo]::InvariantCulture)
    Write-Host ("{0} {1} {2} seconds" -f $result, [char]0x2014, $seconds)
}
if (-not $success) { exit 1 }
