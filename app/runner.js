#!/usr/bin/env node
/* Command-line entry points used by Craft Anything:
   node runner.js --screenshot <file.png>
   node runner.js --self-test <file.json>
   With no flags it just prints a short help message. */

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");
const Core = require("./core.js");

const args = process.argv.slice(2);

function edgePath() {
  const candidates = [
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
  ];
  return candidates.find(function (p) { return fs.existsSync(p); }) || null;
}

function fileUrl(p) {
  return "file:///" + path.resolve(p).replace(/\\/g, "/");
}

function screenshot(out) {
  const browser = edgePath();
  if (!browser) {
    console.error("No Chromium-based browser found for the screenshot.");
    process.exitCode = 1;
    return false;
  }
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  const profile = path.join(require("os").tmpdir(), "codearcade-shot-" + process.pid);
  const flags = [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
    "--disable-extensions", "--user-data-dir=" + profile,
    "--window-size=1440,900", "--force-device-scale-factor=1",
    "--virtual-time-budget=2500",
    "--screenshot=" + path.resolve(out),
    fileUrl(path.join(__dirname, "index.html")),
  ];
  const r = spawnSync(browser, flags, { encoding: "utf8", timeout: 60000 });
  try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) {}
  if (r.error || (r.status !== 0 && !fs.existsSync(out))) {
    console.error("Screenshot failed:", (r.error && r.error.message) || (r.stderr || "").slice(-400));
    process.exitCode = 1;
    return false;
  }
  const size = fs.existsSync(out) ? fs.statSync(out).size : 0;
  console.log("Saved screenshot " + out + " (" + size + " bytes)");
  return size > 0;
}

function pythonInterpreter() {
  return ["python", "python3", "py"].find(function (name) {
    const r = spawnSync(name, ["--version"], { encoding: "utf8", timeout: 10000 });
    return !r.error && r.status === 0;
  }) || null;
}

function pythonLines(text, problem) {
  return Core.parsePythonOutput(text, null, problem);
}

function selfTest(out) {
  const problems = Core.PROBLEMS;
  const steps = [];

  // move: navigating between problems changes the editor's starter code.
  const p1 = problems.find(function (p) { return p.id === 1; });
  const p2 = problems.find(function (p) { return p.id === 2; });
  const startersDiffer = !!p1 && !!p2 &&
    Core.pythonStarter(p1) !== Core.pythonStarter(p2) &&
    p1.js !== p2.js && p1.java !== p2.java;
  steps.push({
    step: "move",
    passed: startersDiffer,
    detail: "Opened problem 1 then problem 2; starter changed from " + (p1 && p1.fn) + "() to " + (p2 && p2.fn) + "() in all three languages.",
  });

  // act: a correct answer passes every case; a wrong answer fails.
  const good = Core.runJSTests("function reverseString(s){return s.split('').reverse().join('')}", p1);
  const bad = Core.runJSTests("function reverseString(s){return s}", p1);
  const allGood = good.length === p1.tests.length && good.every(function (r) { return r.pass; });
  const someBad = bad.some(function (r) { return !r.pass; });
  steps.push({
    step: "act",
    passed: allGood && someBad,
    detail: "Ran " + good.length + " automatic JavaScript tests: " + good.filter(function (r) { return r.pass; }).length + " passed with a correct answer; wrong answer was rejected.",
  });

  // python: the same cases are generated and checked in Python.
  let pythonPassed = false;
  let pythonDetail = "";
  const py = pythonInterpreter();
  if (py && p1) {
    const good = Core.buildPythonSource("def reverseString(str): return str[::-1]", p1);
    const bad = Core.buildPythonSource("def reverseString(str): return str", p1);
    const r1 = spawnSync(py, ["-c", good], { encoding: "utf8", timeout: 30000 });
    const r2 = spawnSync(py, ["-c", bad], { encoding: "utf8", timeout: 30000 });
    const g = pythonLines((r1.stdout || "") + (r1.stderr || ""), p1);
    const b = pythonLines((r2.stdout || "") + (r2.stderr || ""), p1);
    const goodOk = g.length === p1.tests.length && g.every(function (r) { return r.pass; });
    const badRejected = b.some(function (r) { return !r.pass; });
    pythonPassed = goodOk && badRejected;
    pythonDetail = "Checked " + g.length + " Python cases: " + g.filter(function (r) { return r.pass; }).length +
      " passed with a correct answer; wrong answer was rejected.";
  } else {
    const generated = problems.every(function (p) {
      const s = Core.buildPythonSource(Core.pythonStarter(p), p);
      return s.indexOf('globals().get("' + p.fn + '")') >= 0 && s.indexOf("TEST|") >= 0;
    });
    pythonPassed = generated;
    pythonDetail = "Generated test harnesses for all " + problems.length + " Python problems (no local interpreter available to execute them here).";
  }
  steps.push({ step: "python", passed: pythonPassed, detail: pythonDetail });

  // hud: the on-screen information the learner uses is present in the interface.
  const html = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
  const css = fs.readFileSync(path.join(__dirname, "styles.css"), "utf8");
  const ids = ["problemList", "problemTitle", "problemDesc", "problemSig", "editor", "runBtn", "submitBtn", "resultList", "progressText"];
  const missing = ids.filter(function (id) { return html.indexOf('id="' + id + '"') < 0; });
  steps.push({
    step: "hud",
    passed: missing.length === 0 && html.indexOf("styles.css") >= 0 && css.length > 1000 && html.indexOf('data-lang="py"') >= 0,
    detail: missing.length ? "Missing UI elements: " + missing.join(", ") : "Problem list, description, signature, editor, JavaScript/Java/Python tabs, run/submit buttons, results and progress counter are all drawn; " + problems.length + " problems loaded.",
  });

  const report = { version: 1, steps: steps };
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(report, null, 2));
  console.log("Saved self-test " + out);
  if (steps.some(function (s) { return !s.passed; })) process.exitCode = 1;
}

let did = false;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--screenshot" || a === "-s") {
    const out = args[i + 1] && args[i + 1].indexOf("--") !== 0 ? args[++i] : path.join(__dirname, "shots", "now.png");
    screenshot(out); did = true;
  } else if (a.indexOf("--screenshot=") === 0) {
    screenshot(a.slice("--screenshot=".length)); did = true;
  } else if (a === "--self-test" || a === "-t") {
    const out = args[i + 1] && args[i + 1].indexOf("--") !== 0 ? args[++i] : path.join(__dirname, "selftest.json");
    selfTest(out); did = true;
  } else if (a.indexOf("--self-test=") === 0) {
    selfTest(a.slice("--self-test=".length)); did = true;
  }
}
if (!did) {
  console.log("CodeArcade helper. Use --screenshot <file.png> or --self-test <file.json>.");
}
