param(
    [switch]$DryRun,
    [switch]$VerifyCheckout = $true,
    [string]$Version
)

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$remote = 'https://github.com/GonzoTheRatman/Severny.git'
$checkout = $null
$completed = $false
$pushAttempted = $false
$pushed = $false
$publishedCommit = $null
$timer = [System.Diagnostics.Stopwatch]::StartNew()

function Invoke-PublishGit {
    param([string[]]$Arguments)
    # Never open Git's interactive pager (especially for large diff summaries).
    & git --no-pager @Arguments
    if ($LASTEXITCODE -ne 0) { throw "Git failed with exit code $LASTEXITCODE." }
}

. (Join-Path $PSScriptRoot 'Severny-Console.ps1')
$activity = if ($DryRun) { 'Severny dry run' } else { 'Publishing Severny' }
$totalSteps = 6 + [int][bool]$VerifyCheckout
if (-not $DryRun) { $totalSteps += 2 }
$phase = 0

function Start-PublishPhase {
    param([string]$Name)
    Show-SevernyProgress -Activity $activity -CompletedSteps $script:phase -TotalSteps $totalSteps -Phase $Name
    $script:phase++
    Write-Host "[$script:phase/$totalSteps] $Name"
}

try {
    Set-Location -LiteralPath $root
    foreach ($command in @('node', 'git')) {
        if (-not (Get-Command $command -ErrorAction SilentlyContinue)) {
            throw "$command must be installed and available on PATH."
        }
    }

    Start-PublishPhase 'Building the game and running tests'
    & node build.js
    if ($LASTEXITCODE -ne 0) { throw 'Build failed. Nothing was pushed.' }
    Start-PublishPhase 'Verifying output'
    & node build.js --check
    if ($LASTEXITCODE -ne 0) { throw 'Build verification failed. Nothing was pushed.' }
    # The build deliberately succeeds even when tests fail, so gate publishing
    # on the test runner's exit code separately.
    Start-PublishPhase 'Running local automated tests'
    & node --test
    if ($LASTEXITCODE -ne 0) { throw 'Tests failed. Nothing was pushed.' }

    $html = @(Get-ChildItem -LiteralPath (Join-Path $root 'THIS ONE') -File -Filter '*.html' |
        Where-Object { $_.Name.EndsWith(' (Play the game! Executable).html') })
    if ($html.Count -ne 1) { throw 'Expected the named executable HTML file.' }
    if ([System.IO.File]::ReadAllText($html[0].FullName).Contains(
        '<script id="buildTestStatus" type="application/json">true</script>')) {
        throw 'The build recorded a test failure. Nothing was pushed.'
    }

    $tempRoot = [System.IO.Path]::GetFullPath([System.IO.Path]::GetTempPath())
    $checkout = Join-Path $tempRoot ('severny-publish-' + [guid]::NewGuid().ToString('N'))
    Start-PublishPhase 'Cloning publishing checkout'
    Invoke-PublishGit -Arguments @('clone', '--branch', 'main', '--single-branch', $remote, $checkout)
    $destination = Join-Path $checkout 'Severny'
    if (-not (Test-Path -LiteralPath $destination -PathType Container)) {
        throw 'The expected Severny/ directory is missing on main.'
    }

    Start-PublishPhase 'Preparing and staging changes'
    $tags = @(Invoke-PublishGit -Arguments @('-C', $checkout, 'tag', '--list', 'v*'))
    $culture = [System.Globalization.CultureInfo]::InvariantCulture
    $versions = @($tags | Where-Object { $_ -match '^v\d+\.\d$' } |
        ForEach-Object { [decimal]::Parse($_.Substring(1), $culture) })
    if (-not $Version) {
        if (-not $versions.Count) { throw 'No vX.Y tags found. Specify -Version v2.0 explicitly.' }
        $latest = ($versions | Measure-Object -Maximum).Maximum
        $Version = 'v' + ([decimal]$latest + [decimal]0.1).ToString('0.0', $culture)
    }
    if ($Version -notmatch '^v\d+\.\d$') { throw 'Version must look like v2.2.' }
    if ($tags -contains $Version) { throw "Tag $Version already exists." }

    # Overlay project files while preserving remote-only files and backups.
    foreach ($dir in @('core', 'freeplay', 'gameplay', 'THIS ONE', 'performance', 'story', 'tests', 'ui', 'vendor', 'world')) {
        $sourceDir = Join-Path $root $dir
        if (Test-Path -LiteralPath $sourceDir -PathType Container) {
            Copy-Item -LiteralPath $sourceDir -Destination $destination -Recurse -Force
        }
    }
    foreach ($file in @('.gitignore', '.ignore', 'AGENTS.md', 'build.js',
        'index.html', 'prompt queue.md', 'README.md', 'SKILLS.md', 'story-summary.md',
        'style.css', 'Publish-Severny.ps1', 'Build-Severny.ps1', 'Severny-Console.ps1')) {
        Copy-Item -LiteralPath (Join-Path $root $file) -Destination $destination -Force
    }
    Invoke-PublishGit -Arguments @('-C', $checkout, 'add', '--', 'Severny')
    # Retire the two previous generated entry points in the publishing checkout.
    $legacyHtml = $html[0].Name.Split(' ')[0] + '.html'
    Invoke-PublishGit -Arguments @('-C', $checkout, 'rm', '--ignore-unmatch', '--',
        'Severny/Build.cmd', 'Severny/Publish.cmd', 'Severny/Build (Use to update executable).cmd',
        'Severny/Publish (Use to publish).cmd', 'Severny/Dryrun (Use to dry run a publish to git).cmd',
        'Severny/Северный (Executable - click on me to play!).html',
        'Severny/Important controls/Build (Use to update executable).cmd',
        'Severny/Important controls/Publish (Use to publish).cmd',
        'Severny/Important controls/Dryrun (Use to dry run a publish to git).cmd',
        'Severny/Important controls/Северный (Executable - click on me to play!).html',
        ('Severny/' + $legacyHtml), ('Severny/' + $html[0].Name))
    Invoke-PublishGit -Arguments @('-C', $checkout, 'add', '-f', '--', ('Severny/THIS ONE/' + $html[0].Name))
    $changed = @(Invoke-PublishGit -Arguments @('-C', $checkout, 'diff', '--cached', '--name-only'))
    if (-not $changed.Count) {
        Write-Host 'No changes to publish.'
        $totalSteps = $phase + 1 # Only checkout cleanup remains.
        $completed = $true
        return
    }
    $sensitive = @($changed | Where-Object {
        $_ -match '(^|/)(\.env($|\.)|\.git(/|$)|credentials[^/]*|id_(rsa|ed25519)(\.|$))|\.(pem|pfx|key)$'
    })
    if ($sensitive.Count) { throw ('Potential secret files staged: ' + ($sensitive -join ', ')) }
    Write-Host "Version: $Version"
    Invoke-PublishGit -Arguments @('-C', $checkout, 'diff', '--cached', '--stat')
    # Optional second pass over the copied checkout.
    if ($VerifyCheckout) {
        Start-PublishPhase 'Verifying and testing staged checkout'
        Push-Location -LiteralPath $destination
        try {
            & node build.js --check
            if ($LASTEXITCODE -ne 0) { throw 'Checkout build verification failed. Nothing was pushed.' }
            & node --test
            if ($LASTEXITCODE -ne 0) { throw 'Checkout tests failed. Nothing was pushed.' }
        }
        finally { Pop-Location }
    }
    if ($DryRun) {
        Write-Host 'Dry run complete. No commit, tag or push was made.'
        Show-SevernyThanks
        $completed = $true
        return
    }

    # Use the configured Git identity, with a neutral fallback for this checkout.
    Start-PublishPhase 'Creating commit and tag'
    $name = & git -C $checkout config user.name
    if ($LASTEXITCODE -ne 0 -or -not $name) {
        Invoke-PublishGit -Arguments @('-C', $checkout, 'config', 'user.name', "Gonzo's Assistant")
    }
    $email = & git -C $checkout config user.email
    if ($LASTEXITCODE -ne 0 -or -not $email) {
        Invoke-PublishGit -Arguments @('-C', $checkout, 'config', 'user.email', 'severny-publisher@users.noreply.github.com')
    }
    Invoke-PublishGit -Arguments @('-C', $checkout, 'commit', '-m', "$Version - Update Severny")
    Invoke-PublishGit -Arguments @('-C', $checkout, 'tag', '-a', $Version, '-m', "Severny $Version")
    $publishedCommit = Invoke-PublishGit -Arguments @('-C', $checkout, 'rev-parse', 'HEAD')
    # Atomic push rejects the update if main advanced or the tag already exists.
    Start-PublishPhase 'Pushing commit and tag to GitHub'
    $pushAttempted = $true
    Invoke-PublishGit -Arguments @('-C', $checkout, 'push', '--atomic', 'origin', 'main', "refs/tags/$Version")
    $pushed = $true
    $completed = $true
    Write-Host "Published $Version to GitHub main."
    Show-SevernyThanks
    $completed = $true
}
catch {
    Write-Error -ErrorAction Continue $_
    if ($checkout) { Write-Host "Checkout retained for inspection: $checkout" }
    exit 1
}
finally {
    Set-Location -LiteralPath $root
    if ($completed -and $checkout -and (Test-Path -LiteralPath $checkout)) {
        Start-PublishPhase 'Cleaning up temporary checkout'
        # Only remove the uniquely named checkout created by this invocation.
        $resolved = (Resolve-Path -LiteralPath $checkout).Path
        $parent = [System.IO.Path]::GetDirectoryName($resolved)
        if ($parent -eq $tempRoot.TrimEnd([System.IO.Path]::DirectorySeparatorChar) -and
            [System.IO.Path]::GetFileName($resolved) -match '^severny-publish-[0-9a-f]{32}$') {
            Remove-Item -LiteralPath $resolved -Recurse -Force
        }
    }
    if ($completed) {
        Show-SevernyProgress -Activity $activity -CompletedSteps $totalSteps -TotalSteps $totalSteps -Phase 'Finished'
    }
    Write-Progress -Activity $activity -Completed
    $timer.Stop()
    $result = if ($completed) { 'Success' } else { 'Fail' }
    $seconds = $timer.Elapsed.TotalSeconds.ToString('F2', [System.Globalization.CultureInfo]::InvariantCulture)
    Write-Host ("{0} {1} {2} seconds" -f $result, [char]0x2014, $seconds)
    if ($pushed) {
        Write-Host "Something was pushed to git: https://github.com/GonzoTheRatman/Severny/commit/$publishedCommit"
    }
    elseif ($pushAttempted) {
        Write-Host 'Git push status could not be confirmed. Check GitHub before retrying.'
    }
    else {
        Write-Host 'Nothing was pushed to git.'
    }
}
