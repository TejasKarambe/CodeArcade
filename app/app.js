(function () {
  "use strict";
  const P = window.PROBLEMS;
  const C = window.Core;
  const H = window.Highlighter;
  const STORE_KEY = "codearcade.v1";

  const $ = function (id) { return document.getElementById(id); };
  const els = {
    list: $("problemList"), search: $("searchInput"), progressFill: $("progressFill"),
    progressText: $("progressText"), index: $("problemIndex"), title: $("problemTitle"),
    level: $("levelChip"), solvedChip: $("solvedChip"), desc: $("problemDesc"),
    sig: $("problemSig"), samples: $("sampleTests"), runnerNote: $("runnerNote"),
    editor: $("editor"), editorWrap: document.querySelector(".editor-wrap"),
    highlight: $("highlight"), highlightCode: $("highlightCode"), activeLine: $("activeLine"),
    lineNums: $("lineNums"), fileExt: $("fileExt"),
    run: $("runBtn"), submit: $("submitBtn"), results: $("resultList"),
    summary: $("resultSummary"), console: $("consoleOut"), toast: $("toast"),
    reset: $("resetBtn"), format: $("formatBtn"), saveHint: $("saveHint"),
    localStatus: $("localStatus"),
  };

  const defaultState = function () {
    return { solutions: {}, solved: {}, lang: "js", current: 1, filter: "all" };
  };
  let state = load();
  let filterText = "";
  let toastTimer = null;
  let saveTimer = null;

  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return defaultState();
      const s = JSON.parse(raw);
      return Object.assign(defaultState(), s, {
        solutions: s.solutions || {}, solved: s.solved || {},
      });
    } catch (e) { return defaultState(); }
  }
  function save(immediate) {
    els.saveHint.textContent = "Saving…";
    const write = function () {
      try {
        localStorage.setItem(STORE_KEY, JSON.stringify(state));
        els.saveHint.textContent = "Saved";
        els.localStatus.textContent = "● Saved on this device";
      } catch (e) {
        els.saveHint.textContent = "Not saved";
        els.localStatus.textContent = "● Saving unavailable";
      }
    };
    if (saveTimer) clearTimeout(saveTimer);
    if (immediate) write(); else saveTimer = setTimeout(write, 350);
  }

  function key(id, lang) { return id + ":" + lang; }
  function currentProblem() { return P.find(function (p) { return p.id === state.current; }) || P[0]; }
  function codeFor(p, lang) {
    const k = key(p.id, lang);
    if (state.solutions[k] !== undefined) return state.solutions[k];
    if (lang === "py") return C.pythonStarter(p);
    return lang === "js" ? p.js : p.java;
  }

  function renderSidebar() {
    els.list.innerHTML = "";
    const q = filterText.trim().toLowerCase();
    let shown = 0;
    LEVELS.forEach(function (lv) {
      const rows = P.filter(function (p) {
        if (p.level !== lv.id) return false;
        if (q && p.title.toLowerCase().indexOf(q) < 0 && String(p.id).indexOf(q) < 0) return false;
        if (state.filter === "solved" && !state.solved[p.id]) return false;
        if (state.filter === "todo" && state.solved[p.id]) return false;
        return true;
      });
      if (!rows.length) return;
      shown += rows.length;
      const group = document.createElement("div");
      group.className = "level-group";
      const head = document.createElement("div");
      head.className = "level-title";
      head.innerHTML = '<span class="level-dot" style="background:' + lv.color + '"></span>' +
        "Level " + lv.id + " · " + lv.name + '<span class="level-count">' + rows.length + "</span>";
      group.appendChild(head);
      rows.forEach(function (p) {
        const row = document.createElement("div");
        row.className = "problem-row" + (p.id === state.current ? " active" : "");
        row.dataset.id = p.id;
        row.innerHTML = '<span class="pnum">' + String(p.id).padStart(2, "0") + '</span>' +
          '<span class="ptitle">' + p.title + '</span>' +
          '<span class="pcheck">' + (state.solved[p.id] ? "✓" : "") + "</span>";
        row.addEventListener("click", function () { selectProblem(p.id); });
        group.appendChild(row);
      });
      els.list.appendChild(group);
    });
    if (!shown) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      empty.textContent = "No problems match this view.";
      els.list.appendChild(empty);
    }
  }

  function updateProgress() {
    const n = Object.keys(state.solved).filter(function (k) { return state.solved[k]; }).length;
    els.progressText.textContent = n + " / " + P.length;
    els.progressFill.style.width = (n / P.length * 100) + "%";
  }

  function currentLineIndex() {
    const pos = els.editor.selectionStart || 0;
    const text = els.editor.value;
    let line = 0;
    for (let i = 0; i < pos && i < text.length; i++) {
      if (text.charCodeAt(i) === 10) line++;
    }
    return line;
  }

  function syncEditorScroll() {
    const top = els.editor.scrollTop;
    const left = els.editor.scrollLeft;
    els.lineNums.scrollTop = top;
    if (els.highlight) {
      els.highlight.scrollTop = top;
      els.highlight.scrollLeft = left;
    }
    updateActiveLine();
  }

  function updateActiveLine() {
    const lineIdx = currentLineIndex();
    const lh = 21;
    const padY = 14;
    if (els.activeLine) {
      els.activeLine.style.transform = "translateY(" + (padY + lineIdx * lh - els.editor.scrollTop) + "px)";
    }
    const prev = els.lineNums.querySelector(".ln.active");
    if (prev) prev.classList.remove("active");
    const cur = els.lineNums.children[lineIdx];
    if (cur) cur.classList.add("active");
  }

  function updateHighlight() {
    if (!els.highlightCode || !H) return;
    const code = els.editor.value;
    // Trailing newline ensures the highlight layer keeps height for empty final lines.
    els.highlightCode.innerHTML = H.highlight(code, state.lang) + "\n";
  }

  function updateLineNums() {
    const n = els.editor.value.split("\n").length;
    const active = currentLineIndex();
    const frag = document.createDocumentFragment();
    for (let i = 0; i < n; i++) {
      const div = document.createElement("div");
      div.className = "ln" + (i === active ? " active" : "");
      div.textContent = String(i + 1);
      frag.appendChild(div);
    }
    els.lineNums.innerHTML = "";
    els.lineNums.appendChild(frag);
    updateHighlight();
    syncEditorScroll();
  }

  function renderSamples(p) {
    els.samples.innerHTML = "";
    p.tests.forEach(function (t, i) {
      const d = document.createElement("div");
      d.className = "sample-case";
      d.innerHTML = '<div><span class="lbl">Input ' + (i + 1) + '</span><span class="val">' +
        escapeHTML(JSON.stringify(t.args)) + "</span></div>" +
        '<div><span class="lbl">Output</span><span class="val">' + escapeHTML(C.canon(t.expected)) + "</span></div>";
      els.samples.appendChild(d);
    });
  }
  function escapeHTML(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function clearResults(msg) {
    els.results.innerHTML = '<div class="empty-state">' + escapeHTML(msg) + "</div>";
    els.summary.textContent = msg;
    els.console.classList.add("hidden");
    els.console.textContent = "";
  }

  function selectProblem(id) {
    state.current = id;
    save();
    renderProblem();
    renderSidebar();
  }

  function renderProblem() {
    const p = currentProblem();
    const lang = state.lang;
    els.index.textContent = "Problem " + p.id + " of " + P.length;
    els.title.textContent = p.title;
    els.level.textContent = "Level " + p.level;
    els.level.style.color = LEVELS[p.level - 1].color;
    els.solvedChip.classList.toggle("hidden", !state.solved[p.id]);
    els.desc.textContent = p.desc;
    els.sig.textContent = p.sig;
    els.fileExt.textContent = lang === "js" ? ".js" : (lang === "py" ? ".py" : ".java");
    els.runnerNote.classList.toggle("hidden", lang === "js");
    if (lang === "py") {
      els.runnerNote.textContent = "Python runs in your browser using a free engine that downloads the first time you check an answer. After that the code is kept on this device; an internet connection is needed for the first run.";
    } else {
      els.runnerNote.textContent = "Java runs through a free online runner, so an internet connection is needed to check Java answers. Your code is always saved on this device.";
    }
    els.editor.value = codeFor(p, lang);
    els.editor.scrollTop = 0;
    els.editor.scrollLeft = 0;
    try { els.editor.setSelectionRange(0, 0); } catch (e) {}
    if (els.editorWrap) {
      els.editorWrap.classList.toggle("lang-py", lang === "py");
    }
    updateLineNums();
    renderSamples(p);
    clearResults("Press Run to check your answer");
    document.querySelectorAll(".lang-btn").forEach(function (b) {
      b.classList.toggle("active", b.dataset.lang === lang);
    });
    window.scrollTo(0, 0);
  }

  function setLang(lang) {
    if (lang === state.lang) return;
    state.lang = lang;
    save();
    renderProblem();
  }

  function showResults(results, label) {
    els.results.innerHTML = "";
    const passed = results.filter(function (r) { return r.pass; }).length;
    els.summary.textContent = label + ": " + passed + " / " + results.length + " passed";
    results.forEach(function (r) {
      const d = document.createElement("div");
      d.className = "result-item " + (r.pass ? "pass" : "fail");
      d.innerHTML = '<span class="tag">' + (r.pass ? "✓ PASS" : "✕ FAIL") + '</span><span class="detail">' +
        escapeHTML(r.detail) + "</span>";
      els.results.appendChild(d);
    });
  }

  async function run(submitting) {
    const p = currentProblem();
    const code = els.editor.value;
    state.solutions[key(p.id, state.lang)] = code;
    save(true);
    els.run.disabled = true; els.submit.disabled = true;
    els.summary.textContent = state.lang === "java" ? "Running Java online…" : (state.lang === "py" ? "Loading Python…" : "Running tests…");
    let results;
    if (state.lang === "js") results = await C.runJSTestsAsync(code, p, 2500);
    else if (state.lang === "py") results = await C.runPythonTests(code, p, 20000, function (msg) { els.summary.textContent = msg; });
    else results = await C.runJavaTests(code, p, 20000);
    els.run.disabled = false; els.submit.disabled = false;
    showResults(results, "Tests");
    const allPass = results.length === p.tests.length && results.every(function (r) { return r.pass; });
    if (submitting) {
      if (allPass) {
        state.solved[p.id] = true;
        save(true);
        els.solvedChip.classList.remove("hidden");
        updateProgress(); renderSidebar();
        toast("Accepted! Problem " + p.id + " marked solved.");
      } else {
        toast("Not quite — fix the failing cases and submit again.");
      }
    }
    return results;
  }

  function toast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { els.toast.classList.add("hidden"); }, 3200);
  }

  /* ---------- events ---------- */
  els.editor.addEventListener("input", function () {
    state.solutions[key(state.current, state.lang)] = els.editor.value;
    updateLineNums();
    save();
  });
  els.editor.addEventListener("scroll", syncEditorScroll);
  els.editor.addEventListener("click", updateActiveLine);
  els.editor.addEventListener("mouseup", updateActiveLine);
  els.editor.addEventListener("keyup", updateActiveLine);
  els.editor.addEventListener("focus", updateActiveLine);
  els.editor.addEventListener("keydown", function (e) {
    const indent = state.lang === "py" ? "    " : "  ";
    if (e.key === "Tab") {
      e.preventDefault();
      const s = this.selectionStart, en = this.selectionEnd;
      this.value = this.value.slice(0, s) + indent + this.value.slice(en);
      this.selectionStart = this.selectionEnd = s + indent.length;
      this.dispatchEvent(new Event("input"));
    } else if (e.key === "Enter") {
      const s = this.selectionStart, en = this.selectionEnd;
      const lineStart = this.value.lastIndexOf("\n", s - 1) + 1;
      const currentLine = this.value.slice(lineStart, s);
      const match = /^[\t ]*/.exec(currentLine);
      let nextIndent = match ? match[0] : "";
      const trimmed = currentLine.trimEnd();
      if (state.lang === "py" ? trimmed.endsWith(":") : trimmed.endsWith("{")) {
        nextIndent += indent;
      }
      if (nextIndent.length > 0) {
        e.preventDefault();
        const ins = "\n" + nextIndent;
        this.value = this.value.slice(0, s) + ins + this.value.slice(en);
        this.selectionStart = this.selectionEnd = s + ins.length;
        this.dispatchEvent(new Event("input"));
      }
    }
  });
  els.search.addEventListener("input", function () { filterText = this.value; renderSidebar(); });
  document.querySelectorAll(".filter-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      state.filter = b.dataset.filter;
      document.querySelectorAll(".filter-btn").forEach(function (x) { x.classList.toggle("active", x === b); });
      save(); renderSidebar();
    });
  });
  document.querySelectorAll(".lang-btn").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.dataset.lang); });
  });
  els.run.addEventListener("click", function () { run(false); });
  els.submit.addEventListener("click", function () { run(true); });
  els.format.addEventListener("click", function () {
    const p = currentProblem();
    delete state.solutions[key(p.id, state.lang)];
    save(true); renderProblem();
    toast("Code reset to the starter.");
  });
  els.reset.addEventListener("click", function () {
    if (!confirm("Erase all saved answers and progress on this device?")) return;
    state = defaultState();
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    filterText = ""; els.search.value = "";
    document.querySelectorAll(".filter-btn").forEach(function (x) { x.classList.toggle("active", x.dataset.filter === "all"); });
    renderProblem(); renderSidebar(); updateProgress();
    toast("All saved work erased.");
  });

  /* ---------- hooks used by the self-test ---------- */
  window.__codearcade = {
    getState: function () { return JSON.parse(JSON.stringify(state)); },
    select: selectProblem,
    setLang: setLang,
    run: function () { return run(false); },
    submit: function () { return run(true); },
    setCode: function (code) { els.editor.value = code; els.editor.dispatchEvent(new Event("input")); },
    canvasText: function () {
      return [els.title.textContent, els.desc.textContent, els.sig.textContent,
        els.progressText.textContent, els.summary.textContent].join(" | ");
    },
  };

  renderProblem(); renderSidebar(); updateProgress();
})();
