#Reminders.ps1

Add-Type @"
using System;
using System.Runtime.InteropServices;
public class WinAPI {
    [DllImport("user32.dll")]
    public static extern bool ShowWindow(IntPtr hWnd, int nCmdShow);
}
"@

# Get Windows Terminal process
$wt = Get-Process -Name WindowsTerminal -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First 1
if ($wt -and $wt.MainWindowHandle -ne 0) {
    [WinAPI]::ShowWindow($wt.MainWindowHandle, 2)  # 2 = SW_MINIMIZE
} else {
    Write-Host "Could not find a valid Windows Terminal window handle."
}

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName PresentationFramework

# Settings
$reminderScript = "C:\Users\robert.hamilton\OneDrive - Coleman Professional Services\Reminders\ShowReminder.ps1"
$result = [System.Windows.Forms.DialogResult]::OK
$sresult = [System.Windows.Forms.DialogResult]::OK
$Message = "Reminders Running"
$sMessage = ""
$earlyTime = 2 # seconds
$dialogWait = 1 # seconds
$loopWait = 59 # seconds
$snoozeLimit = 300 # seconds 
$curSnooze = 0
$alertCount = 0
$dwidth = 300
$dheight = 130
$mRight = 10
$mBottom = 15
$mnBottom = 0
$dTimeout = (600 * 60000) # miliseconds
$debugging = $false
$TopMost = $true
$initial = $true

function Invoke-Reminder {
    param(
    [Parameter(Mandatory)]
        [string]$Message = "Reminder"
	)

    [System.Media.SystemSounds]::Beep.Play()
    $script:alertCount += 1
    if ($script:alertCount -gt 5) {$script:alertCount = 0}
    $script:mnBottom = ($script:mBottom + (10 * $script:alertCount))

# Build argument list as a single string
$argString = @(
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
    '-mBottom',    $mnBottom,
    '-dTimeout',   $dTimeout,
    '-debugging',  $debugging,
    '-TopMost',    $TopMost
) -join ' '

# Launch the reminder script
Start-Process -FilePath 'powershell.exe' -ArgumentList $argString | Out-Null

    # Sleep briefly to avoid immediate re-trigger
    Start-Sleep -Seconds $dialogWait

    return $result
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
    $form.BackColor = [System.Drawing.Color]::FromArgb(34,34,34)
    $form.ForeColor = [System.Drawing.Color]::White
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

if ($debugging) {[System.Media.SystemSounds]::Beep.Play()} #if ($debugging) {[System.Windows.MessageBox]::Show("Start...", "Reminder", 'OK', 'Information')}
while ($true) {
	$now = Get-Date
	$cdateh = $now.Hour
	$cdatem = $now.Minute
	$schh = (($cdateh + 1) % 24)
	if ($schh -lt 12) {
		$ap = " AM"
	} else {
		$ap = " PM"
	}
	if ($schh -gt 12) {$schh = ($schh - 12)}
	if (($schh -eq 0) -or ($schh -eq 24)) {$schh = 12}
	if ($cdateh -gt 12) {$cdateh = ($cdateh - 12)}
	if (($cdateh -eq 0) -or(($cdateh -eq 24))) {$cdateh = 12}
	if ((($cdatem + $earlyTime) -eq 30)) {
		$result = Invoke-Reminder "Client Check: $($cdateh):30$($ap)"
	}
	if ((($cdatem + $earlyTime) -eq 60)) {
		$result = Invoke-Reminder "Client Check: $($schh):00$($ap)"
	}
	if (($cdateh -eq 7) -and ($cdatem -eq 40)) {
		$result = Invoke-Reminder "Check Mailbox, Board & Schedule."
	}
	if (($cdateh -eq 8) -and ($cdatem -eq 30)) {
		$result = Invoke-Reminder "Night Medications."
	}
	if (($cdateh -eq 9) -and ($cdatem -eq 55)) {
		$result = Invoke-Reminder "Lights Out."
	}
	if (($cdateh -eq 10) -and ($cdatem -eq 20)) {
		$result = Invoke-Reminder "Laundry, Cleaning, Trash."
	}
	if (($cdateh -eq 10) -and ($cdatem -eq 55)) {
		$result = Invoke-Reminder "Close Phone Room."
	}
	if (($cdateh -eq 11) -and ($cdatem -eq 50)) {
		$result = Invoke-Reminder "Send Midnight Roster."
	}
	if (($cdateh -eq 4) -and ($cdatem -eq 45)) {
		$result = Invoke-Reminder "Charting."
	}
	if (($cdateh -eq 5) -and ($cdatem -eq 20)) {
		$result = Invoke-Reminder "Charting."
	}
	if (($cdateh -eq 5) -and ($cdatem -eq 15)) {
		$result = Invoke-Reminder "Call for Breakfast 330-363-6459."
	}
	if (($cdateh -eq 5) -and ($cdatem -eq 30)) {
		$result = Invoke-Reminder "Morning Medications."
	}
	if (($cdateh -eq 5) -and ($cdatem -eq 50)) {
		$result = Invoke-Reminder "Make Coffee & Check Water/Juice."
	}
	if (($cdateh -eq 6) -and ($cdatem -eq 05)) {
		$result = Invoke-Reminder "Trash, Laundry."
	}
	if ($initial) {
		$initial = $false
		$dTimeout = (1 * 60000) # miliseconds
		Display-Dialog
		$dTimeout = (67 * 60000) # miliseconds
	}
	if ($debugging) { 
		# TEST SECTION ONLY
		Start-Sleep -Seconds 5
		$result = Invoke-Reminder "Test. 1 $($cdateh):30$($ap)"
	}
	Start-Sleep -Seconds $loopWait
}

#LaunchReminders.bat
#powershell.exe -WindowStyle Hidden -ExecutionPolicy Bypass -File "C:\Users\robert.hamilton\OneDrive - Coleman Professional Services\Reminders\Reminders.ps1"
