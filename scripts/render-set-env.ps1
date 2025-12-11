<#
Template PowerShell helper to create/update Render environment variables by reading a local `.env` file.

USAGE (example):
.\:\path\to\project\scripts\render-set-env.ps1 -ApiKey "RENDER_API_KEY" -ServiceId "srv-xxxxxxxxxxxx" -EnvFile ".env"

CAUTION: This is a template. Verify Render's API and endpoints before running. Keep your API key secret.
#>

param(
    [Parameter(Mandatory=$true)]
    [string]$ApiKey,

    [Parameter(Mandatory=$true)]
    [string]$ServiceId,

    [string]$EnvFile = ".env"
)

if (-not (Test-Path $EnvFile)) {
    Write-Error "Env file '$EnvFile' not found. Create it or pass a different path."
    exit 1
}

$lines = Get-Content $EnvFile | Where-Object { $_ -and ($_ -notmatch '^\s*#') }
$envs = @()
foreach ($line in $lines) {
    if ($line -match '^\s*([^=]+)=(.*)$') {
        $k = $matches[1].Trim()
        $v = $matches[2].Trim()
        $envs += [PSCustomObject]@{ Key = $k; Value = $v }
    }
}

if ($envs.Count -eq 0) {
    Write-Warning "No environment variables found in $EnvFile"
    exit 0
}

# Render API endpoint (template). Verify current Render API docs if you plan to use this script.
$baseUrl = "https://api.render.com/v1/services/$ServiceId/env-vars"

foreach ($e in $envs) {
    $body = @{
        key = $e.Key
        value = $e.Value
    } | ConvertTo-Json

    try {
        Write-Output "Creating/updating $($e.Key) ..."
        $resp = Invoke-RestMethod -Uri $baseUrl -Method Post -Headers @{ Authorization = "Bearer $ApiKey"; "Content-Type" = "application/json" } -Body $body
        Write-Output "OK: $($e.Key)"
    }
    catch {
        Write-Warning "Failed to create/update $($e.Key): $($_.Exception.Message)"
        Write-Output "If this fails due to existing variable, you may need to update it via Render Dashboard or the Render API 'update' endpoint."
    }
}

Write-Output "Done. Verify environment variables in the Render dashboard (Service → Environment)."
