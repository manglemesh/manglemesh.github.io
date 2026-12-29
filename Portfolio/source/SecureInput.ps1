# --- Minimize the PowerShell console window for a cleaner look ---
Add-Type -Namespace Win32 -Name ConsoleWin -MemberDefinition @'
[System.Runtime.InteropServices.DllImport("kernel32.dll")]
public static extern System.IntPtr GetConsoleWindow();
[System.Runtime.InteropServices.DllImport("user32.dll")]
public static extern bool ShowWindow(System.IntPtr hWnd, int nCmdShow);
'@

try {
    $hWnd = [Win32.ConsoleWin]::GetConsoleWindow()
    if ($hWnd -ne [IntPtr]::Zero) {
        [void][Win32.ConsoleWin]::ShowWindow($hWnd, 6) # 6 = SW_MINIMIZE
    }
} catch { }

# --- Complete Corrected C# Blocker Code ---
$CSharpCode = @"
using System;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using System.Timers;
using System.Diagnostics;

public class InputToggleBlocker {
    private const int WH_KEYBOARD_LL = 13;
    private const int WH_MOUSE_LL = 14;
    private const int WM_SYSKEYDOWN = 0x0104;
    private const int LLKHF_ALTDOWN = 0x20;

    private static LowLevelProc _kbProc = KeyboardHookCallback;
    private static LowLevelProc _mouseProc = MouseHookCallback;
    private static IntPtr _kbHookID = IntPtr.Zero;
    private static IntPtr _mouseHookID = IntPtr.Zero;

    private static bool _isBlocked = true;
    private static System.Timers.Timer _idleTimer;

    // Win32 API Imports
    [DllImport("user32.dll")] public static extern bool LockWorkStation();
    [DllImport("user32.dll")] private static extern IntPtr SetWindowsHookEx(int idHook, LowLevelProc lpfn, IntPtr hMod, uint dwThreadId);
    [DllImport("user32.dll")] private static extern bool UnhookWindowsHookEx(IntPtr hhk);
    [DllImport("user32.dll")] private static extern IntPtr CallNextHookEx(IntPtr hhk, int nCode, IntPtr wParam, IntPtr lParam);
    [DllImport("kernel32.dll")] private static extern IntPtr GetModuleHandle(string lpModuleName);

    public static void Start() {
        // Initialize Timer safely before hooks start
        _idleTimer = new System.Timers.Timer(45000); // 45 seconds
        _idleTimer.Elapsed += OnIdleTimeout;
        _idleTimer.AutoReset = false;
        _idleTimer.Start();

        _kbHookID = SetHook(WH_KEYBOARD_LL, _kbProc);
        _mouseHookID = SetHook(WH_MOUSE_LL, _mouseProc);
        
        Console.WriteLine(">>> INPUT BLOCKER ACTIVE");
        Application.Run();
    }

    private static void OnIdleTimeout(Object source, ElapsedEventArgs e) {
        _isBlocked = true;
        Console.WriteLine(">>> IDLE TIMEOUT: INPUTS LOCKED");
    }

    private static void ResetIdleTimer() {
        if (_idleTimer != null) {
            _idleTimer.Stop();
            _idleTimer.Start();
        }
    }

    private delegate IntPtr LowLevelProc(int nCode, IntPtr wParam, IntPtr lParam);

    private static IntPtr KeyboardHookCallback(int nCode, IntPtr wParam, IntPtr lParam) {
        if (nCode >= 0) {
            ResetIdleTimer();
            
            KBDLLHOOKSTRUCT kbd = (KBDLLHOOKSTRUCT)Marshal.PtrToStructure(lParam, typeof(KBDLLHOOKSTRUCT));
            bool altPressed = (kbd.flags & LLKHF_ALTDOWN) != 0;

            // Toggle key: Alt + Q
            if ((int)wParam == WM_SYSKEYDOWN && altPressed && kbd.vkCode == (int)Keys.Q) {
                _isBlocked = !_isBlocked;
                Console.WriteLine(_isBlocked ? ">>> INPUTS LOCKED" : ">>> INPUTS UNLOCKED");
                return (IntPtr)1; // Block the toggle key itself from reaching apps
            }
if ((int)wParam == WM_SYSKEYDOWN && altPressed && kbd.vkCode == (int)Keys.X) {
    _isBlocked = !_isBlocked;
    Console.WriteLine(_isBlocked ? ">>> INPUTS LOCKED" : ">>> INPUTS UNLOCKED");
    
    // Correct way to launch PowerShell from C#
    ProcessStartInfo psj = new ProcessStartInfo();
    psj.FileName = "powershell.exe";
    psj.Arguments = "-WindowStyle Hidden -ExecutionPolicy Bypass -File \"C:\\Users\\robert.hamilton\\OneDrive - Coleman Professional Services\\Templates\\PS\\SynthSounds.ps1\"";
    psj.UseShellExecute = false;
    psj.CreateNoWindow = true;
    //Process.Start(psj);

    // Correct way to launch PowerShell from C#
    ProcessStartInfo psi = new ProcessStartInfo();
    psi.FileName = "powershell.exe";
    psi.Arguments = "-WindowStyle Hidden -ExecutionPolicy Bypass -File \"C:\\Users\\robert.hamilton\\OneDrive - Coleman Professional Services\\Templates\\PS\\Infinity.ps1\"";
    psi.UseShellExecute = false;
    psi.CreateNoWindow = true;
    Process.Start(psi);

    return (IntPtr)1; 
}
            if (_isBlocked) {
                System.Threading.Tasks.Task.Run(() => Console.Beep(500, 100));
                return (IntPtr)1; // Suppress input
            }
        }
        return CallNextHookEx(_kbHookID, nCode, wParam, lParam);
    }

    private static IntPtr MouseHookCallback(int nCode, IntPtr wParam, IntPtr lParam) {
        if (nCode >= 0) {
            ResetIdleTimer();
            if (_isBlocked) {
                // If the user attempts to click while blocked, lock the workstation
                if (Control.MouseButtons != MouseButtons.None) {
                    LockWorkStation();
                }
                return (IntPtr)1; // Suppress mouse move/click
            }
        }
        return CallNextHookEx(_mouseHookID, nCode, wParam, lParam);
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct KBDLLHOOKSTRUCT { public int vkCode; public int scanCode; public int flags; public int time; public IntPtr dwExtraInfo; }

    private static IntPtr SetHook(int idHook, LowLevelProc proc) {
        using (Process curProcess = Process.GetCurrentProcess())
        using (ProcessModule curModule = curProcess.MainModule) {
            return SetWindowsHookEx(idHook, proc, GetModuleHandle(curModule.ModuleName), 0);
        }
    }
}
"@

# Add the compiled C# class to the session
Add-Type -TypeDefinition $CSharpCode -ReferencedAssemblies "System.Windows.Forms"

# Launch the blocker
Write-Host "INITIAL STATE: BLOCKED" -ForegroundColor Red
#Write-Host "Shortcut: Alt + Z to Toggle" -ForegroundColor Yellow
[InputToggleBlocker]::Start()
