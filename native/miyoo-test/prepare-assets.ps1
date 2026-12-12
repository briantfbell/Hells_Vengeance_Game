param([string]$Ffmpeg)
$ErrorActionPreference = 'Stop'
$repo = (Resolve-Path (Join-Path $PSScriptRoot '../..')).Path
$assets = Join-Path $PSScriptRoot 'dist/App/HVTest/assets'
$null = New-Item -ItemType Directory -Force -Path $assets
$ffmpegCommand = Get-Command ffmpeg -ErrorAction SilentlyContinue
if ($Ffmpeg) {
    $encoder = $Ffmpeg
} elseif ($ffmpegCommand) {
    $encoder = $ffmpegCommand.Source
} else {
    throw 'FFmpeg is required. Supply its executable path using -Ffmpeg.'
}
if (-not (Test-Path -LiteralPath $encoder)) { throw 'FFmpeg is required to convert the title music.' }

# Export copies of web assets at the native display size.
Add-Type -AssemblyName System.Drawing
$source = [Drawing.Image]::FromFile((Join-Path $repo 'art-test/title-card.png'))
$title = [Drawing.Bitmap]::new(640, 480)
$graphics = [Drawing.Graphics]::FromImage($title)
$graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$graphics.PixelOffsetMode = [Drawing.Drawing2D.PixelOffsetMode]::Half
$graphics.DrawImage($source, 0, 0, 640, 480)
$title.Save((Join-Path $assets 'title.bmp'), [Drawing.Imaging.ImageFormat]::Bmp)
$icon = [Drawing.Bitmap]::new(96, 72)
$iconGraphics = [Drawing.Graphics]::FromImage($icon)
$iconGraphics.DrawImage($title, 0, 0, 96, 72)
$icon.Save((Join-Path $assets '../icon.png'), [Drawing.Imaging.ImageFormat]::Png)
$iconGraphics.Dispose()
$icon.Dispose()
$graphics.Dispose()
$title.Dispose()
$source.Dispose()

# Bake the existing game font into a small bitmap so the test needs only SDL 1.2.
$fonts = [Drawing.Text.PrivateFontCollection]::new()
$fonts.AddFontFile((Join-Path $repo 'art-test/folken-pixel.ttf'))
$font = [Drawing.Font]::new($fonts.Families[0], 14, [Drawing.FontStyle]::Regular, [Drawing.GraphicsUnit]::Pixel)
$atlas = [Drawing.Bitmap]::new(256, 120, [Drawing.Imaging.PixelFormat]::Format24bppRgb)
$graphics = [Drawing.Graphics]::FromImage($atlas)
$graphics.Clear([Drawing.Color]::Black)
$graphics.TextRenderingHint = [Drawing.Text.TextRenderingHint]::SingleBitPerPixelGridFit
$brush = [Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(242, 219, 169))
for ($code = 32; $code -le 126; $code++) {
    $x = (($code - 32) % 16) * 16
    $y = [Math]::Floor(($code - 32) / 16) * 20
    $graphics.DrawString([string][char]$code, $font, $brush, $x, $y, [Drawing.StringFormat]::GenericTypographic)
}
$atlas.Save((Join-Path $assets 'font.bmp'), [Drawing.Imaging.ImageFormat]::Bmp)
$graphics.Dispose()
$atlas.Dispose()
$font.Dispose()
$fonts.Dispose()
$brush.Dispose()
& $encoder -hide_banner -loglevel error -y -i (Join-Path $repo 'art-test/music/title.ogg') -ar 22050 -ac 1 -c:a pcm_s16le (Join-Path $assets 'title.wav')
if ($LASTEXITCODE -ne 0) { throw 'Title music conversion failed.' }
