$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$dataDir = Join-Path $root "data"
$appointmentsFile = Join-Path $dataDir "appointments.json"

function ConvertTo-BooleanValue {
  param(
    [string]$Value,
    [bool]$Default = $false
  )

  if ([string]::IsNullOrWhiteSpace($Value)) {
    return $Default
  }

  switch ($Value.Trim().ToLowerInvariant()) {
    "1" { return $true }
    "true" { return $true }
    "yes" { return $true }
    "on" { return $true }
    "0" { return $false }
    "false" { return $false }
    "no" { return $false }
    "off" { return $false }
    default { return $Default }
  }
}

function ConvertTo-IntValue {
  param(
    [string]$Value,
    [int]$Default
  )

  $parsed = 0
  if ([int]::TryParse($Value, [ref]$parsed)) {
    return $parsed
  }

  return $Default
}

function Get-TrimmedString {
  param($Value)

  if ($null -eq $Value) {
    return ""
  }

  return ([string]$Value).Trim()
}

function Test-ValidEmail {
  param([string]$Value)

  if ([string]::IsNullOrWhiteSpace($Value)) {
    return $false
  }

  try {
    $null = [System.Net.Mail.MailAddress]::new($Value)
    return $true
  }
  catch {
    return $false
  }
}

function Get-EmailSettings {
  $smtpUser = Get-TrimmedString -Value $env:BEAUTYLAB_SMTP_USER
  $smtpFrom = Get-TrimmedString -Value $env:BEAUTYLAB_SMTP_FROM

  if ([string]::IsNullOrWhiteSpace($smtpFrom)) {
    $smtpFrom = $smtpUser
  }

  $smtpHost = Get-TrimmedString -Value $env:BEAUTYLAB_SMTP_HOST
  $smtpPassword = Get-TrimmedString -Value $env:BEAUTYLAB_SMTP_PASSWORD
  $notifyTo = Get-TrimmedString -Value $env:BEAUTYLAB_NOTIFY_TO

  return @{
    host = $smtpHost
    port = ConvertTo-IntValue -Value $env:BEAUTYLAB_SMTP_PORT -Default 465
    useSsl = ConvertTo-BooleanValue -Value $env:BEAUTYLAB_SMTP_SSL -Default $true
    user = $smtpUser
    password = $smtpPassword
    from = $smtpFrom
    adminTo = $notifyTo
    isConfigured = @($smtpHost, $smtpUser, $smtpPassword, $smtpFrom) -notcontains ""
  }
}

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
        fullName = "Alina Mironova"
        phone = "+7 (916) 555-12-34"
        email = "alina@example.com"
        comment = "Want to understand whether I need a course or can start with one procedure."
        status = "confirmed"
        createdAt = (Get-Date).ToString("o")
      },
      @{
        id = "appointment-2"
        serviceId = "hydra-clean"
        specialistId = "spec-maria"
        date = (Get-Date).Date.AddDays(2).ToString("yyyy-MM-dd")
        time = "14:00"
        fullName = "Svetlana K."
        phone = "+7 (905) 777-01-44"
        email = ""
        comment = ""
        status = "new"
        createdAt = (Get-Date).ToString("o")
      }
    )

    Save-AppointmentList -Appointments $defaultAppointments
  }
}

function Get-AppointmentList {
  Ensure-AppointmentStore

  $raw = [System.IO.File]::ReadAllText($appointmentsFile, [System.Text.Encoding]::UTF8)
  if ([string]::IsNullOrWhiteSpace($raw)) {
    return @()
  }

  $data = $raw | ConvertFrom-Json
  if ($null -eq $data) {
    return @()
  }

  return @($data)
}

function Save-AppointmentList {
  param([object[]]$Appointments)

  $json = ConvertTo-Json -InputObject ([object[]]@($Appointments)) -Depth 10
  [System.IO.File]::WriteAllText($appointmentsFile, $json, [System.Text.Encoding]::UTF8)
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

function Write-ObjectJsonResponse {
  param(
    [System.Net.HttpListenerResponse]$Response,
    [int]$StatusCode,
    $Object
  )

  $json = ConvertTo-Json -InputObject $Object -Depth 10
  Write-JsonResponse -Response $Response -StatusCode $StatusCode -Json $json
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

function New-AppointmentRecord {
  param($Payload)

  $appointmentId = Get-TrimmedString -Value $Payload.id
  if ([string]::IsNullOrWhiteSpace($appointmentId)) {
    $appointmentId = "appointment-" + [System.Guid]::NewGuid().ToString("N").Substring(0, 8)
  }

  $createdAt = Get-TrimmedString -Value $Payload.createdAt
  if ([string]::IsNullOrWhiteSpace($createdAt)) {
    $createdAt = (Get-Date).ToString("o")
  }

  $status = Get-TrimmedString -Value $Payload.status
  if ([string]::IsNullOrWhiteSpace($status)) {
    $status = "new"
  }

  return [pscustomobject]@{
    id = $appointmentId
    serviceId = Get-TrimmedString -Value $Payload.serviceId
    serviceName = Get-TrimmedString -Value $Payload.serviceName
    specialistId = Get-TrimmedString -Value $Payload.specialistId
    specialistName = Get-TrimmedString -Value $Payload.specialistName
    date = Get-TrimmedString -Value $Payload.date
    time = Get-TrimmedString -Value $Payload.time
    fullName = Get-TrimmedString -Value $Payload.fullName
    phone = Get-TrimmedString -Value $Payload.phone
    email = Get-TrimmedString -Value $Payload.email
    comment = Get-TrimmedString -Value $Payload.comment
    status = $status
    createdAt = $createdAt
  }
}

function Test-ValidAppointment {
  param($Appointment)

  foreach ($value in @(
    $Appointment.serviceId,
    $Appointment.specialistId,
    $Appointment.date,
    $Appointment.time,
    $Appointment.fullName,
    $Appointment.phone
  )) {
    if ([string]::IsNullOrWhiteSpace($value)) {
      return $false
    }
  }

  if (-not [string]::IsNullOrWhiteSpace($Appointment.email) -and -not (Test-ValidEmail -Value $Appointment.email)) {
    return $false
  }

  return $true
}

function Test-AppointmentSlotTaken {
  param(
    [object[]]$Appointments,
    $Appointment
  )

  return @($Appointments | Where-Object {
    $_.id -ne $Appointment.id -and
      $_.specialistId -eq $Appointment.specialistId -and
      $_.date -eq $Appointment.date -and
      $_.time -eq $Appointment.time -and
      $_.status -ne "cancelled"
  }).Count -gt 0
}

function Format-AppointmentSummary {
  param($Appointment)

  $serviceLabel = if ([string]::IsNullOrWhiteSpace($Appointment.serviceName)) {
    $Appointment.serviceId
  } else {
    $Appointment.serviceName
  }

  $specialistLabel = if ([string]::IsNullOrWhiteSpace($Appointment.specialistName)) {
    $Appointment.specialistId
  } else {
    $Appointment.specialistName
  }

  return @(
    "Client: $($Appointment.fullName)"
    "Phone: $($Appointment.phone)"
    "E-mail: $(if ([string]::IsNullOrWhiteSpace($Appointment.email)) { 'not provided' } else { $Appointment.email })"
    "Service: $serviceLabel"
    "Specialist: $specialistLabel"
    "Date: $($Appointment.date)"
    "Time: $($Appointment.time)"
    "Comment: $(if ([string]::IsNullOrWhiteSpace($Appointment.comment)) { 'no comment' } else { $Appointment.comment })"
  ) -join "`r`n"
}

function Send-SmtpMessage {
  param(
    [hashtable]$Settings,
    [string]$To,
    [string]$Subject,
    [string]$Body,
    [string]$ReplyTo
  )

  $mailMessage = New-Object System.Net.Mail.MailMessage
  $smtpClient = New-Object System.Net.Mail.SmtpClient($Settings.host, $Settings.port)

  try {
    $mailMessage.From = New-Object System.Net.Mail.MailAddress($Settings.from, "Beauty Lab")
    $mailMessage.To.Add($To)
    $mailMessage.Subject = $Subject
    $mailMessage.Body = $Body
    $mailMessage.IsBodyHtml = $false
    $mailMessage.SubjectEncoding = [System.Text.Encoding]::UTF8
    $mailMessage.BodyEncoding = [System.Text.Encoding]::UTF8

    if (-not [string]::IsNullOrWhiteSpace($ReplyTo) -and (Test-ValidEmail -Value $ReplyTo)) {
      $mailMessage.ReplyToList.Add((New-Object System.Net.Mail.MailAddress($ReplyTo)))
    }

    $smtpClient.EnableSsl = $Settings.useSsl
    $smtpClient.Credentials = New-Object System.Net.NetworkCredential($Settings.user, $Settings.password)
    $smtpClient.Send($mailMessage)
  }
  finally {
    $mailMessage.Dispose()
    $smtpClient.Dispose()
  }
}

function Send-AppointmentNotifications {
  param($Appointment)

  $settings = Get-EmailSettings
  $result = @{
    enabled = $settings.isConfigured
    skipped = $false
    admin = @{
      attempted = $false
      sent = $false
      error = ""
    }
    client = @{
      attempted = $false
      sent = $false
      error = ""
    }
  }

  if (-not $settings.isConfigured) {
    return $result
  }

  $summary = Format-AppointmentSummary -Appointment $Appointment

  if (Test-ValidEmail -Value $settings.adminTo) {
    $result.admin.attempted = $true

    try {
      Send-SmtpMessage `
        -Settings $settings `
        -To $settings.adminTo `
        -Subject "Beauty Lab: new appointment for $($Appointment.date) $($Appointment.time)" `
        -Body ("New appointment from website.`r`n`r`n" + $summary) `
        -ReplyTo $Appointment.email
      $result.admin.sent = $true
    }
    catch {
      $result.admin.error = $_.Exception.Message
    }
  }

  if (Test-ValidEmail -Value $Appointment.email) {
    $result.client.attempted = $true

    try {
      Send-SmtpMessage `
        -Settings $settings `
        -To $Appointment.email `
        -Subject "Beauty Lab: your appointment was received" `
        -Body (
          "Hello, $($Appointment.fullName).`r`n`r`n" +
          "We received your appointment request from the Beauty Lab website.`r`n`r`n" +
          $summary + "`r`n`r`n" +
          "If you need to change or cancel the appointment, please contact the administrator."
        ) `
        -ReplyTo $settings.adminTo
      $result.client.sent = $true
    }
    catch {
      $result.client.error = $_.Exception.Message
    }
  }

  return $result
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

  if ($method -eq "POST") {
    $body = Read-RequestBody -Request $Context.Request

    try {
      $payload = if ([string]::IsNullOrWhiteSpace($body)) { $null } else { $body | ConvertFrom-Json }
      if ($null -eq $payload) {
        throw "Appointment payload is required."
      }

      $appointment = New-AppointmentRecord -Payload $payload
      $skipNotifications = (Get-TrimmedString -Value $Context.Request.Headers["X-BeautyLab-Notifications"]).ToLowerInvariant() -eq "skip"

      if (-not (Test-ValidAppointment -Appointment $appointment)) {
        Write-JsonResponse -Response $Context.Response -StatusCode 400 -Json '{"error":"Appointment payload is invalid."}'
        return $true
      }

      $appointments = Get-AppointmentList
      $existing = @($appointments | Where-Object { $_.id -eq $appointment.id } | Select-Object -First 1)

      if ($existing.Count -gt 0) {
        Write-ObjectJsonResponse -Response $Context.Response -StatusCode 200 -Object @{
          appointment = $existing[0]
          duplicate = $true
          notifications = @{
            enabled = $false
            admin = @{ attempted = $false; sent = $false; error = "" }
            client = @{ attempted = $false; sent = $false; error = "" }
          }
        }
        return $true
      }

      if (Test-AppointmentSlotTaken -Appointments $appointments -Appointment $appointment) {
        Write-JsonResponse -Response $Context.Response -StatusCode 409 -Json '{"error":"Selected slot is already booked."}'
        return $true
      }

      $nextAppointments = @($appointment) + @($appointments)
      Save-AppointmentList -Appointments $nextAppointments
      $notifications = if ($skipNotifications) {
        @{
          enabled = $false
          skipped = $true
          admin = @{ attempted = $false; sent = $false; error = "" }
          client = @{ attempted = $false; sent = $false; error = "" }
        }
      } else {
        Send-AppointmentNotifications -Appointment $appointment
      }

      Write-ObjectJsonResponse -Response $Context.Response -StatusCode 201 -Object @{
        appointment = $appointment
        duplicate = $false
        notifications = $notifications
      }
    }
    catch {
      Write-JsonResponse -Response $Context.Response -StatusCode 400 -Json '{"error":"Invalid appointment payload."}'
    }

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
$emailSettings = Get-EmailSettings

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
if ($emailSettings.isConfigured) {
  Write-Host "SMTP notifications: enabled"
  Write-Host "Notification recipient: $($emailSettings.adminTo)"
} else {
  Write-Host "SMTP notifications: disabled (set BEAUTYLAB_SMTP_* and BEAUTYLAB_NOTIFY_TO env vars)"
}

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
