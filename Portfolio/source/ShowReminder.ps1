#ShowReminders.ps1

param(
    [int]$earlyTime,
    [int]$dialogWait,
    [int]$loopWait,
    [int]$snoozeLimit,
    [int]$curSnooze,
    [string]$Message,
    [string]$sMessage,
    [int]$dwidth,
    [int]$dheight,
    [int]$mRight,
    [int]$mBottom,
    [int]$dTimeout,
    [switch]$debugging,
    [switch]$TopMost
)

try {
# Settings
$reminderScript = "C:\Users\robert.hamilton\OneDrive - Coleman Professional Services\Reminders\ShowReminder.ps1"

function Invoke-Reminder {
    param(
        [Parameter(Mandatory)]
        [string]$Message = "Reminder"
    )

    [System.Media.SystemSounds]::Beep.Play()

    # Build a proper argument list (array), not a single string
    $argList = @(
    '-NoProfile',
    '-ExecutionPolicy', 'Bypass',
    '-WindowStyle', 'Hidden',
    '-File', "`"$ReminderScript`"",
    '-earlyTime',  $earlyTime,
    '-dialogWait', $dialogWait,
    '-loopWait',   $loopWait,
    '-snoozeLimit',$snoozeLimit,
    '-curSnooze',  $curSnooze,
    '-Message',    "`"$Message`"",
    '-sMessage',   "`"$sMessage`"",
    '-dwidth',     $dwidth,
    '-dheight',    $dheight,
    '-mRight',     $mRight,
    '-mBottom',    $mBottom,
    '-dTimeout',   $dTimeout,
    '-debugging',  $debugging,
    '-TopMost',    $TopMost
) -join ' '

    # Launch the dialog
    Start-Process -FilePath 'powershell.exe' -ArgumentList $argList | Out-Null

    # Avoid immediate re-trigger
    Start-Sleep -Seconds $dialogWait

    return $result
}

######
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class WinAPI {
    [DllImport("user32.dll")]
    public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
}
"@

# Get Windows Terminal process
$wt = Get-Process -Name "WindowsTerminal" -ErrorAction SilentlyContinue
if ($wt -and $wt.MainWindowHandle -ne 0) {
    [WinAPI]::ShowWindow($wt.MainWindowHandle, 2)  # 2 = SW_MINIMIZE
} else {
    Write-Host "Could not find a valid Windows Terminal window handle."
}

function Display-Dialog {
    Add-Type -AssemblyName System.Windows.Forms
    Add-Type -AssemblyName PresentationFramework

    # Ensure interactive + STA for WinForms reliability
    #if (-not [System.Environment]::UserInteractive) {
    #    throw "No interactive desktop detected. UI cannot be shown."
    #}

    Add-Type -AssemblyName System.Windows.Forms
    Add-Type -AssemblyName System.Drawing
    [void][System.Windows.Forms.Application]::EnableVisualStyles()

    # Compute bottom-right form location using WorkingArea (excludes taskbar)
    $wa   = [System.Windows.Forms.Screen]::PrimaryScreen.WorkingArea
    $posX = $wa.Right  - $dwidth - $mRight
    $posY = $wa.Bottom - $dheight - $mBottom

    # Build form
    $form = New-Object System.Windows.Forms.Form
    $form.Text = 'Reminder'
    $form.Size = New-Object System.Drawing.Size($dwidth, $dheight)
    $form.StartPosition = 'Manual'
    $form.Location = New-Object System.Drawing.Point($posX, $posY)
    $form.FormBorderStyle = 'FixedDialog'
    $form.MaximizeBox = $false
    $form.MinimizeBox = $false
    $form.ShowInTaskbar = $true
    if ($TopMost) { $form.TopMost = $true }

    # Label
    $label = New-Object System.Windows.Forms.Label
    $label.Text = $Message
    $label.AutoSize = $true
    $label.Location = New-Object System.Drawing.Point(25, 15)
    $form.Controls.Add($label)

    # Buttons (form-relative positions)
    $btnWidth  = 90
    $btnHeight = 28
    $padding   = 12
    $gap       = 10

    $buttonsY    = $form.ClientSize.Height - $btnHeight - $padding
    $btnDismissX = $form.ClientSize.Width  - $padding - $btnWidth
    $btnSnoozeX  = $btnDismissX - $gap - $btnWidth

    $btnSnooze = New-Object System.Windows.Forms.Button
    $btnSnooze.Text = 'Snooze'
    $btnSnooze.Size = New-Object System.Drawing.Size($btnWidth, $btnHeight)
    $btnSnooze.Location = New-Object System.Drawing.Point($btnSnoozeX, $buttonsY)
    $btnSnooze.add_Click({ $script:result = [System.Windows.Forms.DialogResult]::Retry; $form.Close(); $form.Dispose()})
    $form.Controls.Add($btnSnooze)

    $btnDismiss = New-Object System.Windows.Forms.Button
    $btnDismiss.Text = 'Dismiss'
    $btnDismiss.Size = New-Object System.Drawing.Size($btnWidth, $btnHeight)
    $btnDismiss.Location = New-Object System.Drawing.Point($btnDismissX, $buttonsY)
    $btnDismiss.add_Click({ $script:result = [System.Windows.Forms.DialogResult]::OK; $form.Close(); $form.Dispose()})
    $form.Controls.Add($btnDismiss)

    $form.AcceptButton = $btnDismiss
    $form.CancelButton = $btnSnooze

    $form.Activate()
    $form.BringToFront()

    # Optional: auto-close after $dialogTimeout
    $timer = New-Object System.Windows.Forms.Timer
    $timer.Interval = $dTimeout
    $timer.Add_Tick({ $timer.Stop(); $script:result = [System.Windows.Forms.DialogResult]::Abort; $form.Close(); $form.Dispose()})
    $form.Add_Shown({ $timer.Start() })

    [System.Windows.Forms.Application]::Run($form)
    Start-Sleep -Seconds 2
}

function Re-Display {
    $curtime = 0
    while (($curtime -lt ($dTimeout/1000))) {
   	if ($result -eq [System.Windows.Forms.DialogResult]::OK) {return}
   	if ($result -eq [System.Windows.Forms.DialogResult]::Abort) {return}
  	Start-Sleep -Seconds 2
	$curtime = ($curtime + 2)
	if ($result -eq [System.Windows.Forms.DialogResult]::Retry) {
      	 	 while (($curSnooze -lt $snoozeLimit)) {
   	 	   Start-Sleep -Seconds 2
	 	   $curSnooze += 2
       		 }
	}
	if ($curtime -lt ($dTimeout/1000)) {
		$curSnooze = 0
		Display-Dialog
		Re-Display
	}
    }
	return
}

Display-Dialog
Re-Display
# Cleanup
$script:timer.Dispose()
$script:form.Dispose()
[Environment]::Exit(0)
exit 0

} catch {
    Write-Host "Thread error: $_"
}

#Launched by Reminder.ps1
#Start-Process -FilePath powershell.exe -WindowStyle Hidden -ExecutionPolicy Bypass -File "C:\Users\robert.hamilton\OneDrive - Coleman Professional Services\Reminders\ShowReminder.ps1" -earlyTime $earlyTime -dialogWait $dialogWait -loopWait $loopWait -snoozeLimit $snoozeLimit -curSnooze $curSnooze -Message $Message -sMessage " " -dwidth $dwidth -dheight $dheight -mRight $mRight -mBottom $mBottom -dTimeout $dTimeout -debugging $debugging -TopMost $TopMost

