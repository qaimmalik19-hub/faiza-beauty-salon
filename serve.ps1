# Minimal static file server for the booking app.
# Usage: powershell -ExecutionPolicy Bypass -File serve.ps1
$port = if ($args.Count -gt 0) { [int]$args[0] } else { 8765 }
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

$mime = @{
  ".html" = "text/html; charset=utf-8"
  ".htm"  = "text/html; charset=utf-8"
  ".css"  = "text/css; charset=utf-8"
  ".js"   = "application/javascript; charset=utf-8"
  ".json" = "application/json; charset=utf-8"
  ".svg"  = "image/svg+xml"
  ".png"  = "image/png"
  ".jpg"  = "image/jpeg"
  ".ico"  = "image/x-icon"
  ".woff2"= "font/woff2"
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:$port/")
$listener.Prefixes.Add("http://127.0.0.1:$port/")
$listener.Start()
Write-Host "Serving $root on http://localhost:$port/"
Write-Host "Press Ctrl+C to stop."

try {
  while ($listener.IsListening) {
    try {
      $ctx = $listener.GetContext()
    } catch { continue }
    $req = $ctx.Request
    $res = $ctx.Response

    try {
      $path = [System.Uri]::UnescapeDataString($req.Url.AbsolutePath)
      if ($path -eq "/" -or $path -eq "") { $path = "/index.html" }
      $full = Join-Path $root ($path.TrimStart("/"))

      if ((Test-Path $full -PathType Container)) {
        $full = Join-Path $full "index.html"
      }

      $isHead = ($req.HttpMethod -eq "HEAD")

      if (Test-Path $full -PathType Leaf) {
        $bytes = [System.IO.File]::ReadAllBytes($full)
        $ext = [System.IO.Path]::GetExtension($full).ToLower()
        $type = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { "application/octet-stream" }
        $res.ContentType = $type
        $res.ContentLength64 = $bytes.Length
        $res.StatusCode = 200
        if (-not $isHead) { $res.OutputStream.Write($bytes, 0, $bytes.Length) }
        Write-Host "200  $($req.HttpMethod) $path"
      } else {
        $msg = [System.Text.Encoding]::UTF8.GetBytes("Not found: $path")
        $res.StatusCode = 404
        $res.ContentType = "text/plain; charset=utf-8"
        $res.ContentLength64 = $msg.Length
        if (-not $isHead) { $res.OutputStream.Write($msg, 0, $msg.Length) }
        Write-Host "404  $($req.HttpMethod) $path"
      }
    } catch {
      Write-Host "ERR  $($_.Exception.Message)"
    } finally {
      try { $res.OutputStream.Close() } catch {}
      try { $res.Close() } catch {}
    }
  }
} finally {
  $listener.Stop()
}
