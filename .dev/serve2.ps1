param([string]$Root=(Split-Path -Parent $PSScriptRoot),[int]$Port=8769,[string]$Block="")
$root=$Root
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$Port/")
$l.Start()
$types = @{'.html'='text/html; charset=utf-8';'.js'='application/javascript; charset=utf-8';'.json'='application/json';'.png'='image/png';'.css'='text/css';'.mp3'='audio/mpeg';'.svg'='image/svg+xml'}
while ($l.IsListening) {
  $c = $l.GetContext()
  $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).TrimStart('/')
  if ($p -eq '' -or $p.EndsWith('/')) { $p += 'index.html' }
  if ($Block -and $p -like $Block) { $c.Response.StatusCode = 404; $c.Response.Close(); continue }
  $f = Join-Path $root $p
  try {
    if (Test-Path $f -PathType Leaf) {
      $b = [IO.File]::ReadAllBytes($f)
      $e = [IO.Path]::GetExtension($f).ToLower()
      if ($types[$e]) { $c.Response.ContentType = $types[$e] }
      $c.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $c.Response.StatusCode = 404 }
  } catch {}
  $c.Response.Close()
}
