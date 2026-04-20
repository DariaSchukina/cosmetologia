param(
  [string]$BaseUrl = "http://localhost:8080",
  [switch]$UseExistingServer
)

$ErrorActionPreference = "Stop"

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..\..")).Path
$serverScript = Join-Path $repoRoot "serve.ps1"
$appointmentsFile = Join-Path $repoRoot "data\appointments.json"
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

function Assert-Contains {
  param(
    [string]$Content,
    [string]$Expected,
    [string]$Label
  )

  if ($Content -notmatch [regex]::Escape($Expected)) {
    throw "Smoke test failed: '$Label' does not contain '$Expected'."
  }
}

function Test-Page {
  param(
    [string]$Url,
    [string]$Expected
  )

  $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5
  if ($response.StatusCode -ne 200) {
    throw "Smoke test failed: $Url returned $($response.StatusCode)."
  }

  Assert-Contains -Content $response.Content -Expected $Expected -Label $Url
  Write-Host "[OK] $Url"
}

function Normalize-Json {
  param([string]$Json)

  if ([string]::IsNullOrWhiteSpace($Json)) {
    return "[]"
  }

  return (($Json | ConvertFrom-Json) | ConvertTo-Json -Depth 20 -Compress)
}

if (-not $UseExistingServer) {
  $serverProcess = Start-Process `
    -FilePath "C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe" `
    -ArgumentList "-ExecutionPolicy Bypass -File `"$serverScript`"" `
    -PassThru `
    -WindowStyle Hidden
}

try {
  Wait-ServerReady -Url "$BaseUrl/"

  Test-Page -Url "$BaseUrl/" -Expected "siteShell"
  Test-Page -Url "$BaseUrl/admin.html" -Expected "adminShell"
  Test-Page -Url "$BaseUrl/help.html" -Expected "helpShell"
  Test-Page -Url "$BaseUrl/privacy.html" -Expected "privacyShell"

  $appointments = Invoke-RestMethod -Uri "$BaseUrl/api/appointments" -Method Get -TimeoutSec 5
  if ($appointments -isnot [System.Array]) {
    throw "Smoke test failed: /api/appointments must return a JSON array."
  }
  Write-Host "[OK] GET /api/appointments returned $(@($appointments).Count) records"

  $before = Get-Content $appointmentsFile -Raw -Encoding UTF8
  $currentPayload = Invoke-WebRequest -Uri "$BaseUrl/api/appointments" -Method Get -UseBasicParsing -TimeoutSec 5

  $createPayload = @{
    id = "smoke-" + [guid]::NewGuid().ToString("N").Substring(0, 8)
    serviceId = "rf-lifting"
    serviceName = "RF lifting"
    specialistId = "spec-anna"
    specialistName = "Anna Levina"
    date = (Get-Date).Date.AddDays(14).ToString("yyyy-MM-dd")
    time = "18:30"
    fullName = "Smoke Test"
    phone = "+7 (999) 000-00-00"
    email = ""
    comment = "automated smoke"
    status = "new"
    createdAt = (Get-Date).ToString("o")
  } | ConvertTo-Json

  $postResponse = Invoke-WebRequest `
    -Uri "$BaseUrl/api/appointments" `
    -Method Post `
    -Body $createPayload `
    -ContentType "application/json" `
    -Headers @{ "X-BeautyLab-Notifications" = "skip" } `
    -UseBasicParsing `
    -TimeoutSec 5

  if ($postResponse.StatusCode -ne 201) {
    throw "Smoke test failed: POST /api/appointments returned $($postResponse.StatusCode)."
  }

  $postData = $postResponse.Content | ConvertFrom-Json
  if (-not $postData.appointment -or -not $postData.appointment.id) {
    throw "Smoke test failed: POST /api/appointments did not return created appointment."
  }

  Write-Host "[OK] POST /api/appointments creates a record"

  $putResponse = Invoke-WebRequest `
    -Uri "$BaseUrl/api/appointments" `
    -Method Put `
    -Body $currentPayload.Content `
    -ContentType "application/json" `
    -UseBasicParsing `
    -TimeoutSec 5

  if ($putResponse.StatusCode -ne 200) {
    throw "Smoke test failed: PUT /api/appointments returned $($putResponse.StatusCode)."
  }

  $after = Get-Content $appointmentsFile -Raw -Encoding UTF8
  if ((Normalize-Json -Json $before) -ne (Normalize-Json -Json $after)) {
    throw "Smoke test failed: round-trip PUT changed appointments.json data unexpectedly."
  }

  $null = $after | ConvertFrom-Json
  Write-Host "[OK] PUT /api/appointments round-trip works"
  Write-Host ""
  Write-Host "Smoke tests passed successfully."
}
finally {
  if ($serverProcess) {
    Stop-Process -Id $serverProcess.Id -Force -ErrorAction SilentlyContinue
  }
}
