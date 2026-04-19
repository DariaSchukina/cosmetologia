$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$dataDir = Join-Path $root "data"
$appointmentsFile = Join-Path $dataDir "appointments.json"

function Ensure-AppointmentStore {
  if (-not (Test-Path $dataDir)) {
    New-Item -ItemType Directory -Path $dataDir | Out-Null
  }

  if (-not (Test-Path $appointmentsFile)) {
    $defaultAppointments = @(
      @{
        id = "appointment-1"
        serviceId = "rf-lifting"
        specialistId = "spec-anna"
        date = (Get-Date).Date.AddDays(1).ToString("yyyy-MM-dd")
        time = "11:30"
        fullName = "Алина Миронова"
        phone = "+7 (916) 555-12-34"
        email = "alina@example.com"
        comment = "Хочу понять, нужен ли курс или можно начать с одной процедуры."
        status = "confirmed"
        createdAt = (Get-Date).ToString("o")
      },
      @{
        id = "appointment-2"
        serviceId = "hydra-clean"
        specialistId = "spec-maria"
        date = (Get-Date).Date.AddDays(2).ToString("yyyy-MM-dd")
        time = "14:00"
        fullName = "Светлана К."
        phone = "+7 (905) 777-01-44"
        email = ""
        comment = ""
        status = "new"
        createdAt = (Get-Date).ToString("o")
      }
    )

    $json = $defaultAppointments | ConvertTo-Json -Depth 10
    [System.IO.File]::WriteAllText($appointmentsFile, $json, [System.Text.Encoding]::UTF8)
  }
}

function Write-JsonResponse {
  param(
    [System.Net.HttpListenerResponse]$Response,
    [int]$StatusCode,
    [string]$Json
  )

  $payload = if ([string]::IsNullOrWhiteSpace($Json)) { "[]" } else { $Json }
  $bytes = [System.Text.Encoding]::UTF8.GetBytes($payload)
  $Response.StatusCode = $StatusCode
  $Response.ContentType = "application/json; charset=utf-8"
  $Response.ContentLength64 = $bytes.Length
  $Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $Response.OutputStream.Close()
}

function Write-TextResponse {
  param(
    [System.Net.HttpListenerResponse]$Response,
    [int]$StatusCode,
    [string]$Text
  )

  $bytes = [System.Text.Encoding]::UTF8.GetBytes($Text)
  $Response.StatusCode = $StatusCode
  $Response.ContentType = "text/plain; charset=utf-8"
  $Response.ContentLength64 = $bytes.Length
  $Response.OutputStream.Write($bytes, 0, $bytes.Length)
  $Response.OutputStream.Close()
}

function Read-RequestBody {
  param([System.Net.HttpListenerRequest]$Request)

  $reader = New-Object System.IO.StreamReader($Request.InputStream, $Request.ContentEncoding)
  try {
    return $reader.ReadToEnd()
  }
  finally {
    $reader.Close()
  }
}

function Handle-AppointmentsApi {
  param([System.Net.HttpListenerContext]$Context)

  if ($Context.Request.Url.AbsolutePath -ne "/api/appointments") {
    return $false
  }

  Ensure-AppointmentStore
  $method = $Context.Request.HttpMethod.ToUpperInvariant()

  if ($method -eq "GET") {
    $json = [System.IO.File]::ReadAllText($appointmentsFile, [System.Text.Encoding]::UTF8)
    Write-JsonResponse -Response $Context.Response -StatusCode 200 -Json $json
    return $true
  }

  if ($method -eq "PUT") {
    $body = Read-RequestBody -Request $Context.Request

    try {
      $null = if ([string]::IsNullOrWhiteSpace($body)) { @() } else { $body | ConvertFrom-Json }

      if (-not $body.Trim().StartsWith("[")) {
        throw "Appointments payload must be a JSON array."
      }

      $json = if ([string]::IsNullOrWhiteSpace($body)) { "[]" } else { $body }
      [System.IO.File]::WriteAllText($appointmentsFile, $json, [System.Text.Encoding]::UTF8)
      Write-JsonResponse -Response $Context.Response -StatusCode 200 -Json $json
    }
    catch {
      Write-JsonResponse -Response $Context.Response -StatusCode 400 -Json '{"error":"Invalid JSON array payload."}'
    }

    return $true
  }

  Write-JsonResponse -Response $Context.Response -StatusCode 405 -Json '{"error":"Method not allowed."}'
  return $true
}

function Resolve-SafePath {
  param(
    [string]$Root,
    [string]$RelativePath
  )

  $normalizedRoot = [System.IO.Path]::GetFullPath($Root)
  $candidate = [System.IO.Path]::GetFullPath((Join-Path $Root $RelativePath))

  if (-not $candidate.StartsWith($normalizedRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
    return $null
  }

  return $candidate
}

Ensure-AppointmentStore

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:8080/")
$listener.Start()

$mimeTypes = @{
  ".html" = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".json" = "application/json; charset=utf-8"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".jpeg" = "image/jpeg"
  ".webp" = "image/webp"
}

Write-Host "Beauty Lab demo server is running at http://localhost:8080"
Write-Host "Appointments JSON DB: $appointmentsFile"

try {
  while ($listener.IsListening) {
    $context = $listener.GetContext()

    if (Handle-AppointmentsApi -Context $context) {
      continue
    }

    $requestPath = $context.Request.Url.AbsolutePath.TrimStart("/")
    if ([string]::IsNullOrWhiteSpace($requestPath)) {
      $requestPath = "index.html"
    }

    $requestPath = $requestPath.Replace("/", "\")
    $fullPath = Resolve-SafePath -Root $root -RelativePath $requestPath

    if ($fullPath -and (Test-Path $fullPath) -and -not (Get-Item $fullPath).PSIsContainer) {
      $extension = [System.IO.Path]::GetExtension($fullPath).ToLowerInvariant()
      $contentType = $mimeTypes[$extension]
      if (-not $contentType) {
        $contentType = "application/octet-stream"
      }

      $bytes = [System.IO.File]::ReadAllBytes($fullPath)
      $context.Response.ContentType = $contentType
      $context.Response.ContentLength64 = $bytes.Length
      $context.Response.OutputStream.Write($bytes, 0, $bytes.Length)
      $context.Response.OutputStream.Close()
      continue
    }

    Write-TextResponse -Response $context.Response -StatusCode 404 -Text "Not found"
  }
}
finally {
  $listener.Stop()
  $listener.Close()
}
