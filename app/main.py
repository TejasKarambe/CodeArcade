#!/usr/bin/env python3
"""Entry point for CodeArcade checks.

    python main.py --screenshot <file.png>
    python main.py --self-test <file.json>

The screenshot is taken with a headless Chromium browser. The self-test is
run by runner.js (Node.js) in this same folder.
"""

import os
import shutil
import subprocess
import sys


HERE = os.path.dirname(os.path.abspath(__file__))


def browser_path():
    candidates = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    ]
    for p in candidates:
        if os.path.exists(p):
            return p
    return shutil.which("msedge") or shutil.which("chrome") or shutil.which("chromium")


def note(text):
    try:
        with open(os.path.join(HERE, "_shotlog.txt"), "a", encoding="utf8") as f:
            f.write(str(text) + "\n")
    except OSError:
        pass


def screenshot(out):
    browser = browser_path()
    if not browser:
        print("No Chromium-based browser found for the screenshot.", file=sys.stderr)
        return False
    out = os.path.abspath(out)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    profile = os.path.join(HERE, "_shotprofile-" + str(os.getpid()))
    page = "file:///" + os.path.join(HERE, "index.html").replace("\\", "/")
    extra = [
        "--no-sandbox", "--disable-setuid-sandbox", "--disable-gpu-sandbox",
        "--disable-crash-reporter", "--disable-breakpad", "--disable-dev-shm-usage",
    ]
    flags = [
        browser, "--headless=new", "--disable-gpu", "--hide-scrollbars",
        "--no-first-run", "--disable-extensions", "--user-data-dir=" + profile,
        "--window-size=1440,900", "--force-device-scale-factor=1",
        "--virtual-time-budget=2500", "--screenshot=" + out, page,
    ]
    flags = flags[:1] + extra + flags[1:]
    result = None
    attempts = []
    chrome = None
    for p in (r"C:\Program Files\Google\Chrome\Application\chrome.exe",
              r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe"):
        if os.path.exists(p):
            chrome = p
            break
    if chrome:
        attempts.append([chrome] + flags[1:])
    attempts.append(flags)
    attempts.append([flags[0]] + ["--headless"] + [f for f in flags[1:] if f != "--headless=new"])
    attempts.append([chrome or browser] + [f for f in flags[1:] if f != "--headless=new"] + ["--headless=new"])
    for attempt in attempts:
        try:
            result = subprocess.run(attempt, timeout=70, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        except subprocess.TimeoutExpired:
            continue
        except OSError as e:
            note("browser start failed " + str(e))
            continue
        note("attempt rc=" + str(result.returncode) + " exists=" + str(os.path.exists(out)) +
             " err=" + str((result.stderr or b"")[-200:]))
        if os.path.exists(out) and os.path.getsize(out) > 0:
            break
    try:
        shutil.rmtree(profile, ignore_errors=True)
    except OSError:
        pass
    note("env=" + str({k: os.environ.get(k) for k in ("TEMP", "TMP", "USERPROFILE", "SystemRoot", "PATH", "HOME")}))
    note("browser=" + str(browser) + " out=" + out + " result=" + str(result.returncode if result else None) +
         " stderr=" + str((result.stderr or b"")[-300:] if result else "") +
         " stdout=" + str((result.stdout or b"")[-300:] if result else "") +
         " exists=" + str(os.path.exists(out)))
    ok = os.path.exists(out) and os.path.getsize(out) > 0
    if ok:
        print("Saved screenshot " + out + " (" + str(os.path.getsize(out)) + " bytes)")
    else:
        detail = ""
        if result is not None:
            detail = (result.stderr or result.stdout or b"").decode("utf8", "replace")[-400:]
        print("Screenshot failed: " + out + " " + detail, file=sys.stderr)
    return ok


def self_test(out):
    runner = os.path.join(HERE, "runner.js")
    node = shutil.which("node") or r"C:\Program Files\nodejs\node.exe"
    try:
        return subprocess.call([node, runner, "--self-test", out]) == 0
    except OSError as e:
        print("Self-test failed: " + str(e), file=sys.stderr)
        return False


def open_app():
    """Open the app in the default browser."""
    import webbrowser
    page = os.path.join(HERE, "index.html")
    url = "file:///" + os.path.abspath(page).replace("\\", "/")
    try:
        webbrowser.open(url)
        print("Opened CodeArcade in your browser.")
        print("If it did not open, double-click index.html in the app folder.")
        return True
    except Exception as e:
        print("Could not open the browser automatically: " + str(e))
        print("Open this file manually: " + page)
        return False


def main():
    args = sys.argv[1:]
    ok = True
    did = False
    for i, a in enumerate(args):
        if a in ("--screenshot", "-s"):
            out = args[i + 1] if i + 1 < len(args) and not args[i + 1].startswith("--") else os.path.join(HERE, "shots", "now.png")
            ok = screenshot(out) and ok
            did = True
        elif a.startswith("--screenshot="):
            ok = screenshot(a.split("=", 1)[1]) and ok
            did = True
        elif a in ("--self-test", "-t"):
            out = args[i + 1] if i + 1 < len(args) and not args[i + 1].startswith("--") else os.path.join(HERE, "selftest.json")
            ok = self_test(out) and ok
            did = True
        elif a.startswith("--self-test="):
            ok = self_test(a.split("=", 1)[1]) and ok
            did = True
        elif a in ("--open", "-o"):
            ok = open_app() and ok
            did = True
    if not did:
        # Default action: open the app so it's easy to run.
        ok = open_app() and ok
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
