import asyncio
import ctypes as c
from ctypes import wintypes as w
import psutil


# ========================================
# WINDOWS API
# ========================================

u = c.WinDLL("user32")

u.GetForegroundWindow.restype = w.HWND

u.GetShellWindow.restype = w.HWND

u.FindWindowW.argtypes = [
    w.LPCWSTR,
    w.LPCWSTR
]

u.FindWindowW.restype = w.HWND

u.GetWindowThreadProcessId.argtypes = [
    w.HWND,
    c.POINTER(w.DWORD)
]

u.IsIconic.argtypes = [w.HWND]

u.SetForegroundWindow.argtypes = [w.HWND]

# ========================================
# WINDOWS KEYBOARD INPUT
# ========================================

class KeyInput(c.Structure):

    _fields_ = [
        ("vk", w.WORD),
        ("scan", w.WORD),
        ("flags", w.DWORD),
        ("time", w.DWORD),
        ("extra", c.c_size_t)
    ]


class MouseInput(c.Structure):

    _fields_ = [
        ("x", w.LONG),
        ("y", w.LONG),
        ("data", w.DWORD),
        ("flags", w.DWORD),
        ("time", w.DWORD),
        ("extra", c.c_size_t)
    ]


class InputData(c.Union):

    _fields_ = [
        ("key", KeyInput),
        ("mouse", MouseInput)
    ]


class Input(c.Structure):

    _fields_ = [
        ("kind", w.DWORD),
        ("data", InputData)
    ]


u.SendInput.argtypes = [
    w.UINT,
    c.POINTER(Input),
    c.c_int
]

u.SendInput.restype = w.UINT

u.GetAsyncKeyState.argtypes = [c.c_int]

u.GetAsyncKeyState.restype = c.c_short

# ========================================
# ALT KEY HELPER
# ========================================

def tap_alt():

    # Avoid interfering with shortcuts or mouse buttons
    keys = (1, 2, 4, 5, 6, 16, 17, 18, 91, 92)

    if any(u.GetAsyncKeyState(k) < 0 for k in keys):
        return False

    down = Input(
        1,
        InputData(key=KeyInput(vk=0x12))
    )

    up = Input(
        1,
        InputData(key=KeyInput(vk=0x12, flags=2))
    )

    events = (Input * 2)(down, up)

    sent = u.SendInput(
        2,
        events,
        c.sizeof(Input)
    )

    if sent == 1:

        u.SendInput(
            1,
            c.byref(up),
            c.sizeof(Input)
        )

    return sent == 2


# ========================================
# DETECT SPOTIFY WINDOW
# ========================================

def is_spotify(hwnd):

    pid = w.DWORD()

    u.GetWindowThreadProcessId(
        hwnd,
        c.byref(pid)
    )

    try:

        return (
            bool(pid.value)
            and psutil.Process(pid.value)
            .name().lower() == "spotify.exe"
        )

    except psutil.Error:

        return False


# ========================================
# DESKTOP FOCUS MANAGER
# ========================================

async def watch_focus():

    previous = None

    spotify = None

    print("[Focus] Ready", flush=True)

    while True:

        await asyncio.sleep(0.1)

        current = u.GetForegroundWindow()

        if not current or current == previous:
            continue

        old, previous = previous, current

        desktop = u.GetShellWindow()

        # Detect Spotify opened from Desktop
        if (
            desktop
            and old == desktop
            and is_spotify(current)
        ):

            spotify = current

            print(
                "[Focus] Desktop -> Spotify",
                flush=True
            )

            continue

        source, spotify = spotify, None

        # Only handle Desktop -> Spotify -> Taskbar
        if (
            not source
            or current != u.FindWindowW(
                "Shell_TrayWnd",
                None
            )
        ):
            continue

        # Wait for minimize animation
        await asyncio.sleep(0.2)

        # Verify Spotify is minimized
        if not desktop or not u.IsIconic(source):
            continue

        # Do not interrupt another application
        if u.GetForegroundWindow() != current:
            continue

                # Restore Desktop focus
        ok = u.SetForegroundWindow(desktop)

        # Retry with Alt if Windows refuses
        if not ok and u.GetForegroundWindow() == current:

            if tap_alt():

                await asyncio.sleep(0.05)

                if (
                    u.GetForegroundWindow() == current
                    and u.IsIconic(source)
                ):

                    ok = u.SetForegroundWindow(desktop)

            else:

                print(
                    "[Focus] Alt skipped or failed",
                    flush=True
                )

        await asyncio.sleep(0.1)

        restored = (
            u.GetForegroundWindow() == desktop
        )

        print(
            f"[Focus] restored={restored}, result={ok}",
            flush=True
        )

# ========================================
# STANDALONE TEST
# ========================================

if __name__ == "__main__":

    try:

        asyncio.run(watch_focus())

    except KeyboardInterrupt:

        pass