# CodeArcade

**CodeArcade** is a lightweight, browser-based coding practice app featuring **60 programming problems** organized across **5 levels**, with support for **JavaScript**, **Java**, and **Python**. It runs directly from local files with no build step, includes a built-in syntax-highlighting code editor, and saves your progress automatically on your device.

---

## Features

- **60 Practice Problems (5 Levels):** Curated exercises ranging from fundamentals and string/array manipulation to objects, logic, and React-style state problems.
- **3 Languages:** Switch between **JavaScript**, **Java**, and **Python** for any problem; each language stores its own saved code independently.
- **Syntax-Highlighting Code Editor:** Built-in, zero-dependency editor supporting all three languages offline, with:
  - Color-coded keywords, strings (including JS template literals, Java text blocks, and Python triple-quoted/prefixed strings), comments, numbers, types, built-ins, function names, operators, decorators, and annotations
  - Vertical line-number gutter with active-line highlighting
  - Language-aware `Tab` indentation (`2` spaces for JS/Java, `4` spaces for Python)
  - Smart `Enter` auto-indentation (preserves current indentation and indents after `{` in JS/Java or `:` in Python)
- **Automated Test Checking:** Every problem includes **2–4 test cases** covering typical and edge inputs.
- **Progress Tracking & Filters:** Track solved problems with a progress bar (`0 / 60`), search by title or problem number, and filter by **All**, **Solved**, or **To do**.
- **Automatic Local Saving:** Code edits and solved status are saved automatically to your browser's `localStorage` under the key `codearcade.v1` (350 ms autosave delay).
- **Responsive Dark UI:** Works on desktop and smaller screens with no external UI dependencies.

---

## Problem Levels

| Level | Category | Problems | Count |
| --- | --- | --- | --- |
| 1 | Basic JavaScript | #1 – #15 | 15 |
| 2 | Arrays and Strings | #16 – #30 | 15 |
| 3 | Methods and Logic | #31 – #40 | 10 |
| 4 | Objects and Practical | #41 – #50 | 10 |
| 5 | Basic React Coding | #51 – #60 | 10 |
| **Total** | | **#1 – #60** | **60** |

---

## Getting Started

No installation or server is required. Choose any of the options below:

### Option 1: Open directly in your browser
Double-click:
```text
app/index.html
```

### Option 2: Use the Windows launcher
Double-click:
```text
app/start.bat
```
This runs `python app/main.py` if Python is available, or opens `app/index.html` directly otherwise.

### Option 3: Launch via Python
```bash
python app/main.py
```

---

## How to Use

1. **Pick a problem** from the left sidebar (use the search box or **All / Solved / To do** filters to narrow the list).
2. **Select a language** using the **JavaScript**, **Java**, or **Python** tabs in the top bar.
3. **Write your solution** in the editor using the provided function signature shown in the problem panel.
4. Click **▶ Run tests** to execute your code against the problem's test cases and see pass/fail details.
5. Click **Submit** to run the tests and, if every case passes, mark the problem as **Solved**.

### Buttons & Controls

| Control | Description |
| --- | --- |
| **JavaScript / Java / Python** | Switches the active language and loads that language's starter or saved code |
| **▶ Run tests** | Checks your code against all test cases without marking the problem solved |
| **Submit** | Runs all test cases and marks the problem **Solved** if all pass |
| **Reset code** | Restores the starter code for the current problem and language only |
| **Reset** | Erases **all** saved code and progress from this device (after confirmation) |

---

## Language Execution & Requirements

| Language | How It Runs | Internet Needed? | Safety Limit |
| --- | --- | --- | --- |
| **JavaScript** | Locally in your browser via a sandboxed Web Worker | No (fully offline) | 2,500 ms timeout |
| **Python** | Locally in your browser via **Pyodide 0.27.7** | First run only (to download the Python engine) | 500,000 traced lines |
| **Java** | Remotely via the public **Wandbox** compiler API (`wandbox.org`) | Yes | 20 s timeout |

> Your code is always saved locally in your browser even when offline or if a remote runner is unavailable.

---

## Project Structure

```text
DSA/
├── readme.md               # This file
└── app/
    ├── index.html          # Main application layout
    ├── styles.css          # Dark theme, layout, editor & syntax-highlighting styles
    ├── app.js              # UI state, navigation, editor events, scroll sync, localStorage
    ├── highlighter.js      # Zero-dependency tokenizer for JS, Java, and Python
    ├── core.js             # Test comparison, JS worker runner, Pyodide & Wandbox runners
    ├── problems.js         # Definitions, starter code, and test cases for all 60 problems
    ├── main.py             # CLI helper to open the app, run self-tests, or take screenshots
    ├── runner.js           # Node.js self-test and headless screenshot runner
    ├── start.bat           # One-click Windows launcher
    └── MECHANICS.md        # Concise rules and settings reference
```

---

## Verification & CLI Helpers

If you modify the app, you can run the built-in checks (requires **Node.js** for self-tests and **Chrome/Edge** for screenshots):

```bash
# Run automated self-tests (problem loading, JS runner, Python harness, UI checks)
node app/runner.js --self-test app/selftest.json

# Run self-tests through Python
python app/main.py --self-test app/selftest.json

# Capture a 1440×900 screenshot of the app
python app/main.py --screenshot app/shots/now.png
```

---

## Notes & Troubleshooting

- **Java runner unavailable:** Check your internet connection or whether `wandbox.org` is reachable from your network. Your solution remains saved locally.
- **Python fails to load:** The first Python run downloads Pyodide `0.27.7` from jsDelivr CDN, so an internet connection is needed the first time.
- **Infinite loops:** JavaScript runs stop after 2.5 seconds and Python runs stop after 500,000 traced lines to keep the browser responsive.
- **Clearing saved data:** Use the **Reset** button in the top-right corner, or clear browser site data for `codearcade.v1`.
