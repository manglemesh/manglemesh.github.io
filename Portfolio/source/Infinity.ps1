# --- Minimize Console ---
Add-Type -Namespace Win32 -Name ConsoleWin -MemberDefinition @'
[System.Runtime.InteropServices.DllImport("kernel32.dll")]
public static extern System.IntPtr GetConsoleWindow();
[System.Runtime.InteropServices.DllImport("user32.dll")]
public static extern bool ShowWindow(System.IntPtr hWnd, int nCmdShow);
'@
$hWnd = [Win32.ConsoleWin]::GetConsoleWindow()
if ($hWnd -ne [IntPtr]::Zero) { [void][Win32.ConsoleWin]::ShowWindow($hWnd, 6) }

Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName System.Windows.Forms, System.Drawing

# --- Create Transparent Overlay ---
$form = New-Object System.Windows.Forms.Form
$form.FormBorderStyle = 'None'
$form.BackColor = 'Black'
$form.TransparencyKey = 'Black'
$form.WindowState = 'Maximized'
$form.TopMost = $true
$form.ShowInTaskbar = $false

# Enable Click-Through
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class Win32 {
    [DllImport("user32.dll")] public static extern int GetWindowLong(IntPtr hWnd, int nIndex);
    [DllImport("user32.dll")] public static extern int SetWindowLong(IntPtr hWnd, int nIndex, int dwNewLong);
}
"@
$form.Show()
$style = [Win32]::GetWindowLong($form.Handle, -20)
[void][Win32]::SetWindowLong($form.Handle, -20, ($style -bor 0x20 -bor 0x80000))

# --- NEW Persistent Audio Objects ---
$sampleRate = 44100
$waveSize = $sampleRate * 0.5 # 100ms buffer
$wave = New-Object byte[] $waveSize
$memStream = New-Object System.IO.MemoryStream
$binaryWriter = New-Object System.IO.BinaryWriter $memStream
$player = New-Object System.Media.SoundPlayer # Single player instance

# ... (Keep Form/Minimize/Click-Through setup as is) ...

$graphics = $form.CreateGraphics()
$graphics.SmoothingMode = 'HighQuality'
$graphics.PixelOffsetMode = 'HighQuality'

$centerX = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds.Width / 2
$centerY = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds.Height / 2

# Teleport and Prime
$startX = $centerX + 500 * [System.Math]::Cos(0)
$startY = $centerY + 200 * [System.Math]::Sin(0)
[System.Windows.Forms.Cursor]::Position = New-Object System.Drawing.Point($startX, $startY)

$lastPoint = $null # Start with null to force the first point to be the anchor
# --- RANDOM HUE INITIALIZATION ---
$hue = (Get-Random -Minimum 0 -Maximum 360) 
#$hue = 0.0
$penmin = 4
$penmax = 200
$pensz = $penmax
$runtime = 165
$curtine = $runtime
$looptime = 2.5
$curloop = $looptime
$sw = [System.Diagnostics.Stopwatch]::StartNew()
# Setup modern async player
Add-Type -AssemblyName PresentationCore
$player = New-Object System.Windows.Media.MediaPlayer
# Load a sustained tone (we'll use a Windows system sound as a base)
$uri = New-Object System.Uri("C:\Windows\Media\Alarm01.wav")
$player.Open($uri)
$player.Volume = 0.5

while ($sw.Elapsed.TotalSeconds -lt $runtime) {
    $time = $sw.Elapsed.TotalSeconds * 1.5
    
    $x = $centerX + 800 * [System.Math]::Cos($time)
    $y = $centerY + 400 * [System.Math]::Sin(2 * $time)
    $currentPoint = New-Object System.Drawing.PointF($x, $y)

    # --- FIX: Ensure the first line has ZERO length ---
    if ($null -eq $lastPoint) {
        $lastPoint = $currentPoint
    }

    [System.Windows.Forms.Cursor]::Position = $currentPoint

    $r = [int](127 + 127 * [System.Math]::Sin($hue))
    $g = [int](127 + 127 * [System.Math]::Sin($hue + 2))
    $b = [int](127 + 127 * [System.Math]::Sin($hue + 4))
    
    $pen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, $r, $g, $b), $pensz)
    $pen.StartCap = 'Round'; $pen.EndCap = 'Round'; $pen.LineJoin = 'Round'
    if ($sw.Elapsed.TotalSeconds -gt $curloop) {
    if ($pensz -lt 4) {
        #$pensz = $penmax
        $curtine = $runtime
    } else {
        $pensz = $pensz - 3
        $curloop = $curloop+$looptime
    }
    }
    # Only draw if we have moved (prevents the "smear" from initial jump)
    if ($sw.Elapsed.TotalSeconds -gt 0.3) {
        $graphics.DrawLine($pen, $lastPoint, $currentPoint)
    }
    $pen.Dispose()
    $lastPoint = $currentPoint
    $hue += 0.0003
    [System.Windows.Forms.Application]::DoEvents() 
}
Start-Sleep -Milliseconds 50000
$form.Close()
