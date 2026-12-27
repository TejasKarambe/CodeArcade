/* Lightweight zero-dependency syntax highlighter for JavaScript, Java, and Python. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Highlighter = api;
})(typeof self !== "undefined" ? self : globalThis, function () {
  "use strict";

  const JS_KEYWORDS = new Set([
    "async", "await", "break", "case", "catch", "class", "const", "continue",
    "debugger", "default", "delete", "do", "else", "export", "extends",
    "finally", "for", "from", "function", "get", "if", "import", "in",
    "instanceof", "let", "new", "of", "return", "set", "static", "super",
    "switch", "this", "throw", "try", "typeof", "var", "void", "while",
    "with", "yield", "as",
  ]);
  const JS_CONSTANTS = new Set([
    "true", "false", "null", "undefined", "NaN", "Infinity",
  ]);
  const JS_BUILTINS = new Set([
    "Array", "Boolean", "Date", "Error", "Function", "JSON", "Map", "Math",
    "Number", "Object", "Promise", "RegExp", "Set", "String", "Symbol",
    "WeakMap", "WeakSet", "BigInt", "console", "parseInt", "parseFloat",
    "isNaN", "isFinite", "globalThis", "window", "document",
  ]);

  const JAVA_KEYWORDS = new Set([
    "abstract", "assert", "break", "case", "catch", "class", "const",
    "continue", "default", "do", "else", "enum", "extends", "final",
    "finally", "for", "goto", "if", "implements", "import", "instanceof",
    "interface", "native", "new", "package", "private", "protected", "public",
    "return", "static", "strictfp", "super", "switch", "synchronized", "this",
    "throw", "throws", "transient", "try", "var", "void", "volatile", "while",
    "record", "sealed", "permits", "non-sealed", "yield",
  ]);
  const JAVA_TYPES = new Set([
    "boolean", "byte", "char", "double", "float", "int", "long", "short",
    "String", "Object", "Integer", "Long", "Double", "Float", "Boolean",
    "Character", "Byte", "Short", "Number", "Void", "List", "ArrayList",
    "LinkedList", "Map", "HashMap", "LinkedHashMap", "TreeMap", "Set",
    "HashSet", "LinkedHashSet", "TreeSet", "Queue", "Deque", "ArrayDeque",
    "Stack", "PriorityQueue", "Arrays", "Collections", "Collection",
    "Iterable", "Iterator", "StringBuilder", "StringBuffer", "Math",
    "System", "Optional", "Stream", "Collectors", "Entry", "Comparator",
    "Comparable", "Throwable", "Exception", "RuntimeException",
  ]);
  const JAVA_CONSTANTS = new Set(["true", "false", "null"]);

  const PY_KEYWORDS = new Set([
    "and", "as", "assert", "async", "await", "break", "class", "continue",
    "def", "del", "elif", "else", "except", "finally", "for", "from",
    "global", "if", "import", "in", "is", "lambda", "nonlocal", "not", "or",
    "pass", "raise", "return", "try", "while", "with", "yield", "match",
    "case", "self", "cls",
  ]);
  const PY_CONSTANTS = new Set(["True", "False", "None"]);
  const PY_BUILTINS = new Set([
    "abs", "all", "any", "bin", "bool", "bytearray", "bytes", "callable",
    "chr", "classmethod", "complex", "dict", "dir", "divmod", "enumerate",
    "eval", "exec", "filter", "float", "format", "frozenset", "getattr",
    "globals", "hasattr", "hash", "hex", "id", "input", "int", "isinstance",
    "issubclass", "iter", "len", "list", "locals", "map", "max", "min",
    "next", "object", "oct", "open", "ord", "pow", "print", "property",
    "range", "repr", "reversed", "round", "set", "setattr", "slice",
    "sorted", "staticmethod", "str", "sum", "super", "tuple", "type", "vars",
    "zip", "Exception", "ValueError", "TypeError", "KeyError", "IndexError",
    "RuntimeError", "StopIteration", "ZeroDivisionError",
  ]);

  function escapeHTML(s) {
    return s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function wrap(cls, text) {
    if (!text) return "";
    if (!cls) return escapeHTML(text);
    return '<span class="tok-' + cls + '">' + escapeHTML(text) + "</span>";
  }

  function isIdentStart(ch) {
    return (ch >= "a" && ch <= "z") || (ch >= "A" && ch <= "Z") || ch === "_" || ch === "$";
  }

  function isIdentPart(ch) {
    return isIdentStart(ch) || (ch >= "0" && ch <= "9");
  }

  function isDigit(ch) {
    return ch >= "0" && ch <= "9";
  }

  function isHexDigit(ch) {
    return isDigit(ch) || (ch >= "a" && ch <= "f") || (ch >= "A" && ch <= "F");
  }

  function isWordChar(ch) {
    return ch !== undefined && isIdentPart(ch);
  }

  function readQuoted(code, start, quote, allowMultiline) {
    const n = code.length;
    let i = start + 1;
    while (i < n) {
      const c = code[i];
      if (c === "\\") {
        i += 2;
        continue;
      }
      if (c === quote) {
        return i + 1;
      }
      if (!allowMultiline && (c === "\n" || c === "\r")) {
        return i;
      }
      i++;
    }
    return n;
  }

  function readTripleQuoted(code, start, quote3) {
    const n = code.length;
    let i = start + 3;
    while (i < n) {
      if (code[i] === "\\") {
        i += 2;
        continue;
      }
      if (code.startsWith(quote3, i)) {
        return i + 3;
      }
      i++;
    }
    return n;
  }

  function readNumber(code, start, lang) {
    const n = code.length;
    let i = start;
    if (code[i] === "0" && i + 1 < n) {
      const next = code[i + 1];
      if (next === "x" || next === "X") {
        i += 2;
        while (i < n && (isHexDigit(code[i]) || code[i] === "_")) i++;
        if (lang === "js" && code[i] === "n") i++;
        else if (lang === "java" && (code[i] === "l" || code[i] === "L")) i++;
        return i;
      }
      if (next === "b" || next === "B") {
        i += 2;
        while (i < n && (code[i] === "0" || code[i] === "1" || code[i] === "_")) i++;
        if (lang === "js" && code[i] === "n") i++;
        else if (lang === "java" && (code[i] === "l" || code[i] === "L")) i++;
        return i;
      }
      if (next === "o" || next === "O") {
        i += 2;
        while (i < n && ((code[i] >= "0" && code[i] <= "7") || code[i] === "_")) i++;
        if (lang === "js" && code[i] === "n") i++;
        return i;
      }
    }
    while (i < n && (isDigit(code[i]) || code[i] === "_")) i++;
    if (code[i] === "." && isDigit(code[i + 1])) {
      i++;
      while (i < n && (isDigit(code[i]) || code[i] === "_")) i++;
    }
    if ((code[i] === "e" || code[i] === "E") && (isDigit(code[i + 1]) || ((code[i + 1] === "+" || code[i + 1] === "-") && isDigit(code[i + 2])))) {
      i++;
      if (code[i] === "+" || code[i] === "-") i++;
      while (i < n && (isDigit(code[i]) || code[i] === "_")) i++;
    }
    if (lang === "js" && code[i] === "n") i++;
    else if (lang === "java" && /[lLfFdD]/.test(code[i] || "")) i++;
    else if (lang === "py" && (code[i] === "j" || code[i] === "J")) i++;
    return i;
  }

  function classifyIdentifier(word, lang, nextNonSpace, prevTokenType, prevTokenValue) {
    const isCall = nextNonSpace === "(";
    if (lang === "py") {
      if (PY_KEYWORDS.has(word)) return "keyword";
      if (PY_CONSTANTS.has(word)) return "const";
      if (prevTokenType === "keyword" && prevTokenValue === "def") return "fn";
      if (prevTokenType === "keyword" && prevTokenValue === "class") return "type";
      if (PY_BUILTINS.has(word)) return isCall ? "builtin" : "type";
      if (isCall) return "fn";
      return "ident";
    }
    if (lang === "java") {
      if (JAVA_KEYWORDS.has(word)) return "keyword";
      if (JAVA_CONSTANTS.has(word)) return "const";
      if (JAVA_TYPES.has(word)) return "type";
      if (prevTokenType === "keyword" && (prevTokenValue === "class" || prevTokenValue === "interface" || prevTokenValue === "enum" || prevTokenValue === "record")) return "type";
      if (isCall) return "fn";
      if (/^[A-Z][A-Za-z0-9_]*$/.test(word) && word.length > 1) return "type";
      return "ident";
    }
    // JavaScript
    if (JS_KEYWORDS.has(word)) return "keyword";
    if (JS_CONSTANTS.has(word)) return "const";
    if (prevTokenType === "keyword" && prevTokenValue === "function") return "fn";
    if (prevTokenType === "keyword" && prevTokenValue === "class") return "type";
    if (JS_BUILTINS.has(word)) return "type";
    if (isCall) return "fn";
    if (prevTokenValue === "." && prevTokenType === "punct") return "prop";
    if (/^[A-Z][A-Za-z0-9_]*$/.test(word) && word.length > 1 && /[a-z]/.test(word)) return "type";
    return "ident";
  }

  function highlightTemplateLiteral(code, start) {
    // Highlights JS backtick template literal including ${ ... } expressions.
    const n = code.length;
    let i = start;
    let out = "";
    let buf = "`";
    i++;
    while (i < n) {
      const c = code[i];
      if (c === "\\") {
        buf += code.slice(i, Math.min(i + 2, n));
        i += 2;
        continue;
      }
      if (c === "`") {
        buf += "`";
        out += wrap("string", buf);
        return { end: i + 1, html: out };
      }
      if (c === "$" && code[i + 1] === "{") {
        out += wrap("string", buf);
        buf = "";
        out += wrap("op", "${");
        i += 2;
        let depth = 1;
        let exprStart = i;
        while (i < n && depth > 0) {
          const ch = code[i];
          if (ch === "'" || ch === '"') {
            i = readQuoted(code, i, ch, false);
            continue;
          }
          if (ch === "`") {
            const sub = highlightTemplateLiteral(code, i);
            // just advance past nested template literal in first pass
            i = sub.end;
            continue;
          }
          if (ch === "{") depth++;
          else if (ch === "}") {
            depth--;
            if (depth === 0) break;
          }
          i++;
        }
        out += highlight(code.slice(exprStart, i), "js");
        if (i < n && code[i] === "}") {
          out += wrap("op", "}");
          i++;
        }
        continue;
      }
      buf += c;
      i++;
    }
    if (buf) out += wrap("string", buf);
    return { end: n, html: out };
  }

  function highlight(code, lang) {
    const src = String(code || "");
    const language = lang === "py" ? "py" : (lang === "java" ? "java" : "js");
    const n = src.length;
    let i = 0;
    let out = "";
    let prevType = "";
    let prevVal = "";

    while (i < n) {
      const c = src[i];
      const next = src[i + 1];

      // Whitespace (preserve exact text)
      if (c === " " || c === "\t" || c === "\r" || c === "\n") {
        let j = i + 1;
        while (j < n && (src[j] === " " || src[j] === "\t" || src[j] === "\r" || src[j] === "\n")) j++;
        out += src.slice(i, j);
        i = j;
        continue;
      }

      // Python comments
      if (language === "py" && c === "#") {
        let j = i + 1;
        while (j < n && src[j] !== "\n") j++;
        out += wrap("comment", src.slice(i, j));
        i = j;
        continue;
      }

      // JS / Java single-line & block comments
      if (language !== "py" && c === "/" && next === "/") {
        let j = i + 2;
        while (j < n && src[j] !== "\n") j++;
        out += wrap("comment", src.slice(i, j));
        i = j;
        continue;
      }
      if (language !== "py" && c === "/" && next === "*") {
        let j = src.indexOf("*/", i + 2);
        j = j < 0 ? n : j + 2;
        out += wrap("comment", src.slice(i, j));
        i = j;
        continue;
      }

      // Decorators (Python) & Annotations (Java)
      if ((language === "py" || language === "java") && c === "@" && isIdentStart(next || "")) {
        let j = i + 1;
        while (j < n && (isIdentPart(src[j]) || src[j] === ".")) j++;
        const tok = src.slice(i, j);
        out += wrap("meta", tok);
        prevType = "meta";
        prevVal = tok;
        i = j;
        continue;
      }

      // Python prefixed strings (f"...", r"...", b"...", u"...", fr"...")
      if (language === "py" && /[rRbBuUfF]/.test(c)) {
        let p = i;
        while (p < n && p - i < 2 && /[rRbBuUfF]/.test(src[p])) p++;
        if (src[p] === '"' || src[p] === "'") {
          const q = src[p];
          const isTriple = src.startsWith(q + q + q, p);
          const end = isTriple ? readTripleQuoted(src, p, q + q + q) : readQuoted(src, p, q, false);
          const tok = src.slice(i, end);
          out += wrap("string", tok);
          prevType = "string";
          prevVal = tok;
          i = end;
          continue;
        }
      }

      // Triple-quoted strings (Python & Java text blocks)
      if ((language === "py" && (src.startsWith('"""', i) || src.startsWith("'''", i))) ||
          (language === "java" && src.startsWith('"""', i))) {
        const q3 = src.slice(i, i + 3);
        const end = readTripleQuoted(src, i, q3);
        const tok = src.slice(i, end);
        out += wrap("string", tok);
        prevType = "string";
        prevVal = tok;
        i = end;
        continue;
      }

      // JS template literals
      if (language === "js" && c === "`") {
        const res = highlightTemplateLiteral(src, i);
        out += res.html;
        prevType = "string";
        prevVal = "`";
        i = res.end;
        continue;
      }

      // Regular quoted strings / char literals
      if (c === '"' || c === "'") {
        const end = readQuoted(src, i, c, false);
        const tok = src.slice(i, end);
        out += wrap("string", tok);
        prevType = "string";
        prevVal = tok;
        i = end;
        continue;
      }

      // Numbers
      if (isDigit(c) || (c === "." && isDigit(next || ""))) {
        const end = readNumber(src, i, language);
        const tok = src.slice(i, end);
        out += wrap("number", tok);
        prevType = "number";
        prevVal = tok;
        i = end;
        continue;
      }

      // Identifiers / keywords / functions / types
      if (isIdentStart(c) && (language !== "py" || c !== "$")) {
        let j = i + 1;
        while (j < n && isIdentPart(src[j]) && (language !== "py" || src[j] !== "$")) j++;
        const word = src.slice(i, j);
        let k = j;
        while (k < n && (src[k] === " " || src[k] === "\t")) k++;
        const nextNonSpace = src[k] || "";
        const cls = classifyIdentifier(word, language, nextNonSpace, prevType, prevVal);
        out += wrap(cls === "ident" ? "" : cls, word);
        prevType = cls;
        prevVal = word;
        i = j;
        continue;
      }

      // Multi-char operators
      const three = src.slice(i, i + 3);
      if (three === "===" || three === "!==" || three === ">>>" || three === "<<=" ||
          three === ">>=" || three === "**=" || three === "//=" || three === "...") {
        out += wrap("op", three);
        prevType = "op";
        prevVal = three;
        i += 3;
        continue;
      }
      const two = src.slice(i, i + 2);
      if (two === "==" || two === "!=" || two === "<=" || two === ">=" ||
          two === "=>" || two === "->" || two === "&&" || two === "||" ||
          two === "??" || two === "++" || two === "--" || two === "+=" ||
          two === "-=" || two === "*=" || two === "/=" || two === "%=" ||
          two === "<<" || two === ">>" || two === "**" || two === "//" ||
          two === "::" || two === ":=") {
        out += wrap("op", two);
        prevType = "op";
        prevVal = two;
        i += 2;
        continue;
      }

      // Single-char operators
      if ("+-*/%=<>!&|^~?:".indexOf(c) >= 0) {
        out += wrap("op", c);
        prevType = "op";
        prevVal = c;
        i++;
        continue;
      }

      // Punctuation / brackets
      if ("()[]{};,.".indexOf(c) >= 0) {
        out += wrap("punct", c);
        prevType = "punct";
        prevVal = c;
        i++;
        continue;
      }

      // Fallback
      out += escapeHTML(c);
      prevType = "other";
      prevVal = c;
      i++;
    }

    return out;
  }

  return {
    highlight: highlight,
    escapeHTML: escapeHTML,
  };
});
