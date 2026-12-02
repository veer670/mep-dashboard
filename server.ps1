# Tiny static web server for the MEP dashboard (no install needed, Windows PowerShell)
param([int]$Port = 9611)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$mime = @{'.html'='text/html; charset=utf-8';'.js'='application/javascript; charset=utf-8';'.css'='text/css';'.json'='application/json';'.png'='image/png';'.jpg'='image/jpeg';'.jpeg'='image/jpeg';'.webp'='image/webp';'.svg'='image/svg+xml';'.ico'='image/x-icon'}
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$Port/")
try { $l.Start() } catch { Write-Host "Cannot start on port $Port. Is it already running?" -ForegroundColor Red; exit 1 }
Write-Host "MEP dashboard running at http://localhost:$Port/  (close this window to stop)" -ForegroundColor Green
Start-Process "http://localhost:$Port/"
while ($l.IsListening) {
  $c = $l.GetContext()
  try {
    $p = $c.Request.Url.LocalPath; if ($p -eq '/') { $p = '/index.html' }
    $f = Join-Path $root ($p.TrimStart('/') -replace '/', '\')
    if ((Test-Path $f -PathType Leaf) -and ((Resolve-Path $f).Path.StartsWith($root))) {
      $ext = [IO.Path]::GetExtension($f).ToLower()
      $c.Response.ContentType = $(if ($mime[$ext]) { $mime[$ext] } else { 'application/octet-stream' })
      $b = [IO.File]::ReadAllBytes($f); $c.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $c.Response.StatusCode = 404 }
  } catch { $c.Response.StatusCode = 500 }
  $c.Response.Close()
}
