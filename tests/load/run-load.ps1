param(
  [string]$BaseUrl = "http://localhost:8080",
  [string]$Path = "/api/appointments",
  [int]$Requests = 200,
  [int]$Workers = 10,
  [switch]$UseExistingServer
)

$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$serverScript = Join-Path $repoRoot "serve.ps1"
$serverProcess = $null

function Wait-ServerReady {
  param(
    [string]$Url,
    [int]$Attempts = 30,
    [int]$DelayMs = 500
  )

  for ($attempt = 1; $attempt -le $Attempts; $attempt++) {
    try {
      $null = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 3
      return
    }
    catch {
      Start-Sleep -Milliseconds $DelayMs
    }
  }

  throw "Server did not start in time: $Url"
}

if ($Workers -lt 1) {
  throw "Workers must be >= 1."
}

if ($Requests -lt 1) {
  throw "Requests must be >= 1."
}

$targetUri = $BaseUrl.TrimEnd("/") + $Path

if (-not $UseExistingServer) {
  $serverProcess = Start-Process `
    -FilePath "C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe" `
    -ArgumentList "-ExecutionPolicy Bypass -File `"$serverScript`"" `
    -PassThru `
    -WindowStyle Hidden
}

try {
  Wait-ServerReady -Url "$BaseUrl/"

  $jobs = @()
  $baseCount = [math]::Floor($Requests / $Workers)
  $remainder = $Requests % $Workers
  $totalStopwatch = [System.Diagnostics.Stopwatch]::StartNew()

  for ($workerIndex = 0; $workerIndex -lt $Workers; $workerIndex++) {
    $workerRequests = $baseCount
    if ($workerIndex -lt $remainder) {
      $workerRequests += 1
    }

    if ($workerRequests -le 0) {
      continue
    }

    $jobs += Start-Job -ArgumentList $targetUri, $workerRequests, ($workerIndex + 1) -ScriptBlock {
      param($Uri, $Count, $WorkerId)

      $durations = New-Object System.Collections.Generic.List[double]
      $errors = 0

      for ($requestIndex = 1; $requestIndex -le $Count; $requestIndex++) {
        $stopwatch = [System.Diagnostics.Stopwatch]::StartNew()
        try {
          $response = Invoke-WebRequest -Uri $Uri -UseBasicParsing -TimeoutSec 10
          if ($response.StatusCode -lt 200 -or $response.StatusCode -ge 300) {
            $errors += 1
          }
        }
        catch {
          $errors += 1
        }
        finally {
          $stopwatch.Stop()
          $durations.Add($stopwatch.Elapsed.TotalMilliseconds)
        }
      }

      $measure = $durations | Measure-Object -Average -Maximum -Minimum -Sum

      [pscustomobject]@{
        WorkerId   = $WorkerId
        Requests   = $Count
        Errors     = $errors
        AverageMs  = [math]::Round($measure.Average, 2)
        MinMs      = [math]::Round($measure.Minimum, 2)
        MaxMs      = [math]::Round($measure.Maximum, 2)
        SumMs      = [math]::Round($measure.Sum, 2)
      }
    }
  }

  $results = $jobs | Wait-Job | Receive-Job
  $jobs | Remove-Job -Force | Out-Null
  $totalStopwatch.Stop()

  $totalRequests = ($results | Measure-Object -Property Requests -Sum).Sum
  $totalErrors = ($results | Measure-Object -Property Errors -Sum).Sum
  $totalDurationMs = ($results | Measure-Object -Property SumMs -Sum).Sum
  $averageMs = if ($totalRequests) { [math]::Round($totalDurationMs / $totalRequests, 2) } else { 0 }
  $throughput = if ($totalStopwatch.Elapsed.TotalSeconds -gt 0) {
    [math]::Round($totalRequests / $totalStopwatch.Elapsed.TotalSeconds, 2)
  } else {
    0
  }

  Write-Host "Load test completed"
  Write-Host "Target:      $targetUri"
  Write-Host "Requests:    $totalRequests"
  Write-Host "Workers:     $Workers"
  Write-Host "Errors:      $totalErrors"
  Write-Host "Avg time:    $averageMs ms"
  Write-Host "Throughput:  $throughput req/sec"
  Write-Host ""
  Write-Host "Per worker:"
  $results | Sort-Object WorkerId | Format-Table WorkerId, Requests, Errors, AverageMs, MinMs, MaxMs -AutoSize

  if ($totalErrors -gt 0) {
    Write-Host ""
    Write-Warning "Load test completed with errors. Check server stability and available slot/save logic."
  }
}
finally {
  if ($serverProcess) {
    Stop-Process -Id $serverProcess.Id -Force -ErrorAction SilentlyContinue
  }
}
