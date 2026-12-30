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

  /* ---------- smart editing helpers (brackets, quotes, indentation) ---------- */
  const OPEN_TO_CLOSE = { "(": ")", "[": "]", "{": "}" };
  const CLOSE_TO_OPEN = { ")": "(", "]": "[", "}": "{" };
  const QUOTE_CHARS = new Set(['"', "'", "`"]);

  function isEscaped(text, index) {
    let count = 0;
    for (let i = index - 1; i >= 0 && text[i] === "\\"; i--) count++;
    return count % 2 === 1;
  }

  function isWordChar(ch, lang) {
    if (!ch) return false;
    return lang === "js" ? /[A-Za-z0-9_$]/.test(ch) : /[A-Za-z0-9_]/.test(ch);
  }

  function isPythonStringPrefix(text, index) {
    let start = index;
    while (start > 0 && start > index - 2 && /[rRbBuUfF]/.test(text[start - 1])) {
      start--;
    }
    if (index - start === 0) return false;
    if (start > 0 && /[A-Za-z0-9_]/.test(text[start - 1])) return false;
    return /^(r|b|u|f|fr|rf|br|rb)$/.test(text.slice(start, index).toLowerCase());
  }

  function shouldAutoCloseAfter(nextChar) {
    return !nextChar || /[\s)\]}.,;:]/.test(nextChar);
  }

  function scanCodeUpTo(text, pos, lang) {
    const isPy = lang === "py";
    const isJs = lang === "js";
    let mode = "code"; // "code" | "line-comment" | "block-comment" | "string"
    let quote = "";
    let triple = false;
    let lastCodeChar = "";
    const stack = [];
    const tplBraceStack = [];

    for (let i = 0; i < pos; i++) {
      const c = text[i];
      const next = text[i + 1];

      if (mode === "line-comment") {
        if (c === "\n") {
          mode = "code";
          lastCodeChar = "";
        }
        continue;
      }
      if (mode === "block-comment") {
        if (c === "*" && next === "/") {
          mode = "code";
          i++;
        }
        continue;
      }
      if (mode === "string") {
        if (c === "\\") {
          i++;
          continue;
        }
        if (triple) {
          if (text.startsWith(quote, i)) {
            mode = "code";
            lastCodeChar = quote[0];
            i += 2;
          }
          continue;
        }
        if (isJs && quote === "`" && c === "$" && next === "{") {
          tplBraceStack.push(stack.length);
          stack.push({ ch: "{", index: i });
          mode = "code";
          lastCodeChar = "{";
          i++;
          continue;
        }
        if (c === quote) {
          mode = "code";
          lastCodeChar = quote;
          continue;
        }
        if (c === "\n" && !(isJs && quote === "`")) {
          mode = "code";
          lastCodeChar = "";
        }
        continue;
      }

      // mode === "code"
      if (c === "\n") {
        lastCodeChar = "";
        continue;
      }
      if (isPy && c === "#") {
        mode = "line-comment";
        continue;
      }
      if (!isPy && c === "/" && next === "/") {
        mode = "line-comment";
        i++;
        continue;
      }
      if (!isPy && c === "/" && next === "*") {
        mode = "block-comment";
        i++;
        continue;
      }
      if ((isPy && (text.startsWith('"""', i) || text.startsWith("'''", i))) ||
          (lang === "java" && text.startsWith('"""', i))) {
        mode = "string";
        quote = text.slice(i, i + 3);
        triple = true;
        i += 2;
        continue;
      }
      if (c === '"' || c === "'" || (isJs && c === "`")) {
        mode = "string";
        quote = c;
        triple = false;
        continue;
      }
      if (c === "(" || c === "[" || c === "{") {
        stack.push({ ch: c, index: i });
      } else if (c === ")" || c === "]" || c === "}") {
        if (isJs && c === "}" && tplBraceStack.length > 0 &&
            stack.length - 1 === tplBraceStack[tplBraceStack.length - 1]) {
          stack.pop();
          tplBraceStack.pop();
          mode = "string";
          quote = "`";
          triple = false;
          continue;
        }
        if (stack.length > 0 && OPEN_TO_CLOSE[stack[stack.length - 1].ch] === c) {
          stack.pop();
        }
      }
      if (c !== " " && c !== "\t" && c !== "\r") {
        lastCodeChar = c;
      }
    }

    return {
      context: mode === "line-comment" || mode === "block-comment" ? "comment" : mode,
      lastCodeChar: lastCodeChar,
      stack: stack,
    };
  }

  function findMatchingOpenIndent(text, stack, closeChar) {
    const targetOpen = CLOSE_TO_OPEN[closeChar];
    if (!targetOpen) return null;
    for (let i = stack.length - 1; i >= 0; i--) {
      if (stack[i].ch === targetOpen) {
        const lineStart = text.lastIndexOf("\n", stack[i].index - 1) + 1;
        const line = text.slice(lineStart, stack[i].index);
        const m = /^[\t ]*/.exec(line);
        return m ? m[0] : "";
      }
    }
    return null;
  }

  function replaceEditorRange(el, start, end, text, selStart, selEnd) {
    el.value = el.value.slice(0, start) + text + el.value.slice(end);
    el.selectionStart = selStart;
    el.selectionEnd = selEnd === undefined ? selStart : selEnd;
    el.dispatchEvent(new Event("input"));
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
    if (e.isComposing || e.ctrlKey || e.metaKey || e.altKey) return;
    const lang = state.lang;
    const indent = lang === "py" ? "    " : "  ";
    const value = this.value;
    const s = this.selectionStart;
    const en = this.selectionEnd;
    const k = e.key;

    // Tab / Shift+Tab indentation (single line & multi-line selection)
    if (k === "Tab") {
      e.preventDefault();
      if (e.shiftKey) {
        const lineStart = value.lastIndexOf("\n", s - 1) + 1;
        const lineEnd = value.indexOf("\n", en);
        const blockEnd = lineEnd < 0 ? value.length : lineEnd;
        const lines = value.slice(lineStart, blockEnd).split("\n");
        let firstRemoved = 0;
        let totalRemoved = 0;
        const out = lines.map(function (line, idx) {
          let rm = 0;
          if (line.startsWith("\t")) rm = 1;
          else {
            while (rm < indent.length && line[rm] === " ") rm++;
          }
          if (idx === 0) firstRemoved = rm;
          totalRemoved += rm;
          return line.slice(rm);
        });
        const newSelStart = Math.max(lineStart, s - firstRemoved);
        const newSelEnd = Math.max(newSelStart, en - totalRemoved);
        replaceEditorRange(this, lineStart, blockEnd, out.join("\n"), newSelStart, newSelEnd);
        return;
      }
      if (s !== en && value.slice(s, en).indexOf("\n") >= 0) {
        const lineStart = value.lastIndexOf("\n", s - 1) + 1;
        const lineEnd = value.indexOf("\n", en);
        const blockEnd = lineEnd < 0 ? value.length : lineEnd;
        const lines = value.slice(lineStart, blockEnd).split("\n");
        const out = lines.map(function (line) { return indent + line; });
        replaceEditorRange(
          this,
          lineStart,
          blockEnd,
          out.join("\n"),
          s + indent.length,
          en + indent.length * lines.length
        );
        return;
      }
      replaceEditorRange(this, s, en, indent, s + indent.length);
      return;
    }

    // Backspace deletes empty matching bracket/quote pairs together
    if (k === "Backspace" && s === en && s > 0) {
      const prev = value[s - 1];
      const next = value[s];
      const isBracketPair = OPEN_TO_CLOSE[prev] === next;
      const isQuotePair = QUOTE_CHARS.has(prev) && prev === next &&
        (prev !== "`" || lang === "js") && !isEscaped(value, s - 1);
      if (isBracketPair || isQuotePair) {
        e.preventDefault();
        replaceEditorRange(this, s - 1, s + 1, "", s - 1);
        return;
      }
    }

    // Opening brackets & quotes: wrap selection or auto-close pair
    const isOpenBracket = Object.prototype.hasOwnProperty.call(OPEN_TO_CLOSE, k);
    const isQuote = QUOTE_CHARS.has(k) && (k !== "`" || lang === "js");

    if (isOpenBracket || isQuote) {
      const closeChar = isOpenBracket ? OPEN_TO_CLOSE[k] : k;

      // Wrap selected text
      if (s !== en) {
        e.preventDefault();
        const selected = value.slice(s, en);
        replaceEditorRange(this, s, en, k + selected + closeChar, s + 1, en + 1);
        return;
      }

      const prevChar = s > 0 ? value[s - 1] : "";
      const nextChar = value[s] || "";

      // Skip over an existing matching closing quote
      if (isQuote && nextChar === k && !isEscaped(value, s)) {
        e.preventDefault();
        this.selectionStart = this.selectionEnd = s + 1;
        updateActiveLine();
        return;
      }

      if (isEscaped(value, s)) return;

      if (isQuote) {
        if (!shouldAutoCloseAfter(nextChar)) return;
        if (prevChar === k) return;
        if (k === "'" && isWordChar(prevChar, lang) && !(lang === "py" && isPythonStringPrefix(value, s))) {
          return;
        }
        const scan = scanCodeUpTo(value, s, lang);
        if (scan.context !== "code") return;
        e.preventDefault();
        replaceEditorRange(this, s, en, k + closeChar, s + 1);
        return;
      }

      // Opening bracket
      if (!shouldAutoCloseAfter(nextChar)) return;
      e.preventDefault();
      replaceEditorRange(this, s, en, k + closeChar, s + 1);
      return;
    }

    // Closing brackets: skip over matching closer or auto-dedent on blank indented line
    if (Object.prototype.hasOwnProperty.call(CLOSE_TO_OPEN, k) && s === en) {
      if (value[s] === k) {
        e.preventDefault();
        this.selectionStart = this.selectionEnd = s + 1;
        updateActiveLine();
        return;
      }
      const lineStart = value.lastIndexOf("\n", s - 1) + 1;
      const beforeOnLine = value.slice(lineStart, s);
      if (/^[\t ]+$/.test(beforeOnLine)) {
        const scan = scanCodeUpTo(value, s, lang);
        if (scan.context === "code") {
          const targetIndent = findMatchingOpenIndent(value, scan.stack, k);
          if (targetIndent !== null && targetIndent !== beforeOnLine) {
            e.preventDefault();
            replaceEditorRange(this, lineStart, s, targetIndent + k, lineStart + targetIndent.length + 1);
            return;
          }
        }
      }
      return;
    }

    // Smart Enter indentation (including expanding between matching brackets)
    if (k === "Enter") {
      const lineStart = value.lastIndexOf("\n", s - 1) + 1;
      const lineEnd = value.indexOf("\n", en);
      const afterOnLine = lineEnd < 0 ? value.slice(en) : value.slice(en, lineEnd);
      const currentLine = value.slice(lineStart, s);
      const match = /^[\t ]*/.exec(currentLine);
      const currentIndent = match ? match[0] : "";
      const scan = scanCodeUpTo(value, s, lang);
      const afterLeadMatch = /^[\t ]*/.exec(afterOnLine);
      const afterLeadLen = afterLeadMatch ? afterLeadMatch[0].length : 0;
      const nextNonSpace = afterOnLine[afterLeadLen] || "";
      const lastCode = scan.lastCodeChar;
      const isBetweenPair = scan.context === "code" &&
        Object.prototype.hasOwnProperty.call(OPEN_TO_CLOSE, lastCode) &&
        OPEN_TO_CLOSE[lastCode] === nextNonSpace;

      if (isBetweenPair) {
        e.preventDefault();
        const innerIndent = currentIndent + indent;
        const ins = "\n" + innerIndent + "\n" + currentIndent;
        replaceEditorRange(this, s, en + afterLeadLen, ins, s + 1 + innerIndent.length);
        return;
      }

      let nextIndent = currentIndent;
      if (scan.context !== "string") {
        const opensBlock = lang === "py"
          ? (lastCode === ":" || lastCode === "{" || lastCode === "[" || lastCode === "(")
          : (lastCode === "{" || lastCode === "[" || lastCode === "(");
        if (opensBlock) nextIndent += indent;
      }
      if (nextIndent.length > 0) {
        e.preventDefault();
        const ins = "\n" + nextIndent;
        replaceEditorRange(this, s, en, ins, s + ins.length);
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
