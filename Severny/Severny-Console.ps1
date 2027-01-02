function Show-SevernyProgress {
    param([string]$Activity, [int]$CompletedSteps, [int]$TotalSteps, [string]$Phase)
    $percent = [int][Math]::Floor(100 * $CompletedSteps / $TotalSteps)
    Write-Progress -Activity $Activity -Status "$CompletedSteps/$TotalSteps steps complete - $Phase" -PercentComplete $percent
}

function Show-SevernyThanks {
    # A small console-only banner with an offset shadow for depth.
    $font = @{
        T = '#######/#######/...#.../...#.../...#.../...#.../...#...'
        H = '#.....#/#.....#/#.....#/#######/#.....#/#.....#/#.....#'
        A = '..###../.#...#./#.....#/#######/#.....#/#.....#/#.....#'
        N = '#.....#/##....#/##....#/#.#...#/#..#..#/#...#.#/#....##'
        K = '#....#./#...#../#..#.../####.../#..#.../#...#../#....#.'
        Y = '#.....#/#.....#/.#...#./..#.#../...#.../...#.../...#...'
        O = '.#####./#.....#/#.....#/#.....#/#.....#/#.....#/.#####.'
        U = '#.....#/#.....#/#.....#/#.....#/#.....#/#.....#/.#####.'
        ' ' = '......./......./......./......./......./......./.......'
    }
    $message = 'THANK YOU'
    $width = $message.Length * 8 + 2
    $canvas = @()
    for ($y = 0; $y -lt 9; $y++) { $canvas += ,((' ' * $width).ToCharArray()) }
    foreach ($depth in @(2, 1, 0)) {
        for ($i = 0; $i -lt $message.Length; $i++) {
            $rows = $font[[string]$message[$i]].Split('/')
            for ($y = 0; $y -lt 7; $y++) {
                for ($x = 0; $x -lt 7; $x++) {
                    if ($rows[$y][$x] -eq '#') {
                        $canvas[$y + $depth][$i * 8 + $x + $depth] = @('.', '+', '#')[2 - $depth]
                    }
                }
            }
        }
    }
    Write-Host ''
    foreach ($row in $canvas) { Write-Host ('  ' + (-join $row).TrimEnd()) -ForegroundColor Cyan }
    Write-Host ''
    Write-Host '  Thank you for keeping Severny running well.' -ForegroundColor Green
}
