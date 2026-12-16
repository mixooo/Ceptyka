# Ceptyka modification: original vector geometry, rendered with Windows GDI+.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$projectRoot = Split-Path $PSScriptRoot -Parent
$bitmap = [System.Drawing.Bitmap]::new(256,256)
$graphics = [System.Drawing.Graphics]::FromImage($bitmap)
$graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$graphics.Clear([System.Drawing.Color]::FromArgb(20,22,16))
$pen = [System.Drawing.Pen]::new([System.Drawing.Color]::FromArgb(213,255,92),28)
$pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$graphics.DrawArc($pen,51,51,154,154,48,264)
$brush = [System.Drawing.SolidBrush]::new([System.Drawing.Color]::FromArgb(213,255,92))
$graphics.DrawLine($pen,177,76,215,38)
$graphics.DrawLine($pen,188,38,215,38)
$graphics.DrawLine($pen,215,38,215,65)
$png = Join-Path $projectRoot 'resources/app/desktop/icon.png'
$bitmap.Save($png,[System.Drawing.Imaging.ImageFormat]::Png)
$graphics.Dispose(); $pen.Dispose(); $brush.Dispose(); $bitmap.Dispose()
# PNG-compressed ICO keeps the full alpha channel without native HICON handles.
$bytes = [System.IO.File]::ReadAllBytes($png)
$stream = [System.IO.MemoryStream]::new()
$writer = [System.IO.BinaryWriter]::new($stream)
$writer.Write([UInt16]0); $writer.Write([UInt16]1); $writer.Write([UInt16]1)
$writer.Write([byte]0); $writer.Write([byte]0); $writer.Write([byte]0); $writer.Write([byte]0)
$writer.Write([UInt16]1); $writer.Write([UInt16]32); $writer.Write([UInt32]$bytes.Length); $writer.Write([UInt32]22)
$writer.Write($bytes); $writer.Flush()
[System.IO.File]::WriteAllBytes((Join-Path $projectRoot 'resources/app/desktop/icon.ico'),$stream.ToArray())
$writer.Dispose(); $stream.Dispose()
Copy-Item -LiteralPath $png -Destination (Join-Path $projectRoot 'resources/app/web/logo.png') -Force

