/* Core logic shared by the browser app and the command-line self-test. */
(function (root, factory) {
  const api = factory(root.PROBLEMS || (typeof require === "function" ? require("./problems.js").PROBLEMS : []));
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Core = api;
})(typeof self !== "undefined" ? self : globalThis, function (PROBLEMS) {
  "use strict";

  /* ---------- canonical comparison ---------- */
  function canon(v) {
    if (v === undefined) return "null";
    if (v === null) return "null";
    if (Array.isArray(v)) return "[" + v.map(canon).join(",") + "]";
    if (typeof v === "object") {
      const keys = Object.keys(v).sort();
      return "{" + keys.map(function (k) { return JSON.stringify(String(k)) + ":" + canon(v[k]); }).join(",") + "}";
    }
    const s = JSON.stringify(v);
    return s === undefined ? "null" : s;
  }

  function clone(v) {
    return v === undefined ? undefined : JSON.parse(JSON.stringify(v));
  }

  /* ---------- JavaScript runner (direct, for self-test) ---------- */
  function runJSTests(code, problem) {
    let fn;
    try {
      fn = new Function(code + "\n;return typeof " + problem.fn + " === \"function\" ? " + problem.fn + " : null;")();
    } catch (e) {
      return [{ pass: false, detail: "Syntax error: " + e.message }];
    }
    if (typeof fn !== "function") {
      return [{ pass: false, detail: "Define a function named " + problem.fn + "()." }];
    }
    return problem.tests.map(function (t, i) {
      try {
        const got = fn.apply(null, t.args.map(clone));
        const ok = canon(got) === canon(t.expected);
        return { pass: ok, detail: "Case " + (i + 1) + ": expected " + canon(t.expected) + (ok ? "" : ", got " + canon(got)) };
      } catch (e) {
        return { pass: false, detail: "Case " + (i + 1) + " threw " + e.message };
      }
    });
  }

  /* ---------- JavaScript runner (worker with timeout, for the browser) ---------- */
  function workerSource() {
    return "self.onmessage=function(e){" +
      "var canon=" + canon.toString() + ";" +
      "var d=e.data;var out=[];" +
      "try{var f=new Function(d.code+\"\\n;return \"+d.fn+\";\")();" +
      "if(typeof f!=='function'){out=[{pass:false,detail:'Define a function named '+d.fn+'().'}];}" +
      "else{for(var i=0;i<d.tests.length;i++){var t=d.tests[i];try{var v=f.apply(null,t.args);" +
      "var ok=canon(v)===canon(t.expected);out.push({pass:ok,detail:'Case '+(i+1)+': expected '+canon(t.expected)+(ok?'':', got '+canon(v))});}" +
      "catch(err){out.push({pass:false,detail:'Case '+(i+1)+' threw '+err.message});}}}" +
      "self.postMessage({ok:true,results:out});}" +
      "catch(err){self.postMessage({ok:false,results:[{pass:false,detail:'Syntax error: '+err.message}]});}" +
      "};";
  }

  function runJSTestsAsync(code, problem, timeoutMs) {
    timeoutMs = timeoutMs || 2500;
    return new Promise(function (resolve) {
      if (typeof Worker === "undefined") { resolve(runJSTests(code, problem)); return; }
      let url;
      try { url = URL.createObjectURL(new Blob([workerSource()], { type: "application/javascript" })); }
      catch (e) { resolve(runJSTests(code, problem)); return; }
      const worker = new Worker(url);
      let done = false;
      const finish = function (results) {
        if (done) return; done = true;
        worker.terminate(); URL.revokeObjectURL(url); resolve(results);
      };
      worker.onmessage = function (e) { finish(e.data.results); };
      worker.onerror = function (e) { finish([{ pass: false, detail: "Error: " + e.message }]); };
      setTimeout(function () { finish([{ pass: false, detail: "Time limit exceeded (possible infinite loop)." }]); }, timeoutMs);
      worker.postMessage({ code: code, fn: problem.fn, tests: problem.tests });
    });
  }

  /* ---------- Python execution through Pyodide (in the browser) ---------- */
  const PY_VERSION = "0.27.7";
  const PY_BASE = "https://cdn.jsdelivr.net/pyodide/v" + PY_VERSION + "/full/";
  const PY_JS = PY_BASE + "pyodide.js";
  const PY_STEP_LIMIT = 500000;

  function pythonStarter(problem) {
    const m = /^[^(]+\(([^)]*)\)/.exec(problem.sig);
    const params = m ? m[1].trim() : "";
    return "def " + problem.fn + "(" + params + "):\n    # your code here\n    pass\n";
  }

  function buildPythonSource(code, problem) {
    const cases = JSON.stringify(problem.tests.map(function (t) { return t.args; }));
    const casesLiteral = JSON.stringify(cases);
    return [
      "import json",
      "import sys",
      "",
      String(code || "").replace(/\s+$/, ""),
      "",
      "def __ca_clean(v):",
      "    if v is None or isinstance(v, bool): return v",
      "    if isinstance(v, float): return int(v) if v.is_integer() else v",
      "    if isinstance(v, dict): return dict((str(k), __ca_clean(x)) for k, x in v.items())",
      "    if isinstance(v, (list, tuple)): return [__ca_clean(x) for x in v]",
      "    return v",
      "",
      "def __ca_run():",
      "    __ca_cases = json.loads(" + casesLiteral + ")",
      "    __ca_fn = globals().get(" + JSON.stringify(problem.fn) + ")",
      "    if not callable(__ca_fn):",
      "        for __ca_i in range(len(__ca_cases)):",
      "            print(\"TEST|\" + str(__ca_i) + \"|ERR|Define a function named " + problem.fn + "().\")",
      "        return",
      "    for __ca_i, __ca_args in enumerate(__ca_cases):",
      "        try:",
      "            __ca_r = __ca_fn(*__ca_args)",
      "            __ca_out = json.dumps(__ca_clean(__ca_r), ensure_ascii=False, separators=(\",\", \":\"))",
      "            print(\"TEST|\" + str(__ca_i) + \"|\" + __ca_out.replace(\"\\n\", \" \"))",
      "        except BaseException as __ca_e:",
      "            print(\"TEST|\" + str(__ca_i) + \"|ERR|\" + str(__ca_e).replace(\"\\n\", \" \"))",
      "",
      "def __ca_guard():",
      "    __ca_count = [0]",
      "    def __ca_tracer(frame, event, arg):",
      "        if event == \"line\":",
      "            __ca_count[0] += 1",
      "            if __ca_count[0] > " + PY_STEP_LIMIT + ":",
      "                raise RuntimeError(\"Time limit exceeded (possible infinite loop).\")",
      "        return __ca_tracer",
      "    sys.settrace(__ca_tracer)",
      "    try:",
      "        __ca_run()",
      "    finally:",
      "        sys.settrace(None)",
      "",
      "try:",
      "    __ca_guard()",
      "except BaseException as __ca_e:",
      "    print(\"FATAL|\" + str(__ca_e).replace(\"\\n\", \" \"))",
    ].join("\n");
  }

  function parsePythonOutput(output, fatal, problem) {
    const lines = String(output || "").split(/\r?\n/).filter(function (l) { return l.indexOf("TEST|") === 0; });
    if (!lines.length) {
      const f = fatal || (String(output || "").split(/\r?\n/).filter(function (l) { return l.indexOf("FATAL|") === 0; })[0] || "").slice(6);
      return [{ pass: false, detail: f ? "Python error: " + f : "No test output was produced." }];
    }
    return problem.tests.map(function (t, i) {
      const line = lines[i] || "";
      const parts = line.split("|");
      const raw = parts.slice(2).join("|");
      const expected = canon(t.expected);
      let got = raw.trim();
      if (raw.indexOf("ERR|") !== 0) {
        try { got = canon(JSON.parse(raw)); } catch (e) { /* keep raw text */ }
      }
      const ok = raw.indexOf("ERR|") !== 0 && got === expected;
      return { pass: ok, detail: "Case " + (i + 1) + ": expected " + expected + (ok ? "" : ", got " + got + (raw.indexOf("ERR|") === 0 ? " (" + raw.slice(4) + ")" : "")) };
    });
  }

  let pythonPromise = null;
  function loadPythonEngine() {
    if (pythonPromise) return pythonPromise;
    pythonPromise = new Promise(function (resolve, reject) {
      function start() {
        if (typeof window.loadPyodide !== "function") {
          reject(new Error("Python engine did not load."));
          return;
        }
        Promise.resolve(window.loadPyodide({ indexURL: PY_BASE })).then(resolve, reject);
      }
      if (typeof window !== "undefined" && typeof window.loadPyodide === "function") { start(); return; }
      if (typeof document === "undefined") { reject(new Error("Python runs in the browser.")); return; }
      const script = document.createElement("script");
      script.src = PY_JS;
      script.onload = start;
      script.onerror = function () { reject(new Error("Could not download Python. Check your internet connection.")); };
      document.head.appendChild(script);
    }).catch(function (e) {
      pythonPromise = null;
      throw e;
    });
    return pythonPromise;
  }

  async function runPythonTests(code, problem, timeoutMs, onStatus) {
    const source = buildPythonSource(code, problem);
    const out = [];
    try {
      if (onStatus) onStatus("Loading Python…");
      const py = await loadPythonEngine();
      if (onStatus) onStatus("Running tests…");
      py.setStdout({ batched: function (s) { out.push(String(s)); } });
      let fatal = null;
      try {
        py.runPython(source);
      } catch (e) {
        const msg = String((e && e.message) || e);
        fatal = msg.indexOf("SyntaxError") >= 0 ? "Syntax error: " + msg : msg;
      }
      try { py.setStdout({ batched: function () {} }); } catch (e) {}
      return parsePythonOutput(out.join("\n"), fatal, problem);
    } catch (e) {
      return [{ pass: false, detail: "Python engine unavailable: " + String((e && e.message) || e) + ". The first run needs an internet connection." }];
    }
  }

  /* ---------- Java execution through Wandbox ---------- */
  const JAVA_ARGS = {
    36: [ [ [[2, 3], [10, 1]] ], [ [] ] ],
    37: [ [ [[30, 1], [20, 2]] ], [ [[25, 3], [19, 4], [30, 5]] ] ],
    39: [ ["[[1,[2,3],[4,[5]]]]"], ["[]"] ],
    56: [ ["{\"name\":\"\",\"email\":\"\"}", "name", "Ann"], ["{\"name\":\"Bo\",\"email\":\"b@x.com\"}", "email", "new@x.com"] ],
    57: [ [["a"], "add", "b"], [["a", "b"], "delete", "0"] ],
  };
  const JAVA_EXPECTED = {
    37: [ [[20, 2], [30, 1]], [[19, 4], [25, 3], [30, 5]] ],
    38: [ { admin: [["A", "admin"], ["C", "admin"]], user: [["B", "user"]] } ],
    40: [ { a: "1", b: "2" }, {} ],
    46: [ [["a", "1"], ["b", "2"]] ],
    47: [ [["B", "45000"]] ],
    48: [ [["B", "20000"], ["A", "40000"]], [["D", "10000"], ["C", "35000"]] ],
    49: [ { IT: [["A", "IT"], ["C", "IT"]], HR: [["B", "HR"]] } ],
    56: [ { name: "Ann", email: "" } ],
    57: [ ["a", "b"], ["b"] ],
  };

  function javaSignature(problem) {
    const m = problem.java.match(/public\s+static\s+([\w\[\]]+)\s+(\w+)\s*\(([^)]*)\)/);
    if (!m) return { ret: "void", fn: problem.fn, params: [] };
    const params = m[3].trim() ? m[3].split(",").map(function (p) {
      const parts = p.trim().split(/\s+/);
      return { type: parts[0], name: parts[1] || "arg" };
    }) : [];
    return { ret: m[1], fn: m[2], params: params };
  }

  function javaStringLiteral(s) {
    return JSON.stringify(String(s)).replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  }

  function javaLiteral(value, type) {
    if (value === undefined) return "null";
    if (type === "String") {
      if (value === null) return "null";
      return javaStringLiteral(typeof value === "object" ? JSON.stringify(value) : value);
    }
    if (/\w\[\]]$/.test(type) || type.endsWith("[]")) {
      if (value === null) return "null";
      const elem = type.slice(0, -2);
      const list = Array.isArray(value) ? value : (value && typeof value === "object" ? Object.values(value) : null);
      if (!list) return "null";
      return "new " + type + "{" + list.map(function (v) { return javaLiteral(v, elem); }).join(",") + "}";
    }
    if (type === "boolean" || type === "Boolean") return value ? "true" : "false";
    if (type === "Integer" || type === "int" || type === "long" || type === "Long" ||
        type === "double" || type === "Double" || type === "float" || type === "Float") {
      return value === null ? "null" : String(value);
    }
    return javaStringLiteral(value);
  }

  function javaTestData(problem, i) {
    const sig = javaSignature(problem);
    const t = problem.tests[i];
    const args = JAVA_ARGS[problem.id] ? JAVA_ARGS[problem.id][i] : t.args;
    const expected = JAVA_EXPECTED[problem.id] && JAVA_EXPECTED[problem.id][i] !== undefined
      ? JAVA_EXPECTED[problem.id][i] : t.expected;
    const literals = sig.params.map(function (p, j) { return javaLiteral(args[j], p.type); });
    const raw = sig.ret === "String" && typeof expected !== "string";
    return { call: sig.fn + "(" + literals.join(",") + ")", expected: expected, raw: raw };
  }

  function buildJavaSource(code, problem) {
    const data = problem.tests.map(function (_, i) { return javaTestData(problem, i); });
    const lines = [];
    lines.push("public static void main(String[] __caArgs) {");
    data.forEach(function (d, i) {
      lines.push("try {");
      lines.push("Object __caR = " + d.call + ";");
      lines.push("String __caOut = " + (d.raw ? "(__caR instanceof String ? (String)__caR : Json.stringify(__caR))" : "Json.stringify(__caR)") + ";");
      lines.push("System.out.println(\"TEST|\" + " + i + " + \"|\" + __caOut.replace('\\n',' '));");
      lines.push("} catch(Throwable __caT) { System.out.println(\"TEST|\" + " + i + " + \"|ERR|\" + __caT); }");
    });
    lines.push("}");
    const main = lines.map(function (l) { return "  " + l; }).join("\n");
    const idx = code.lastIndexOf("}");
    const joined = idx < 0 ? code + "\n" + main
      : code.slice(0, idx) + "\n" + JSON_NESTED + "\n" + main + "\n" + code.slice(idx);
    return (joined.indexOf("import java.util") >= 0 ? "" : "import java.util.*;\n") +
      joined.replace(/\bpublic\s+class\s+Main\b/, "class Main");
  }

  const JSON_JAVA = [
    "import java.util.*;",
    "public class Json {",
    "  public static Object parse(String s){ return new P(s).val(); }",
    "  static class P { String s; int i; P(String s){this.s=s;}",
    "    void w(){ while(i<s.length()&&Character.isWhitespace(s.charAt(i)))i++; }",
    "    Object val(){ w(); if(i>=s.length())return null; char c=s.charAt(i);",
    "      if(c=='{'){ i++; LinkedHashMap<String,Object> m=new LinkedHashMap<String,Object>(); w();",
    "        if(i<s.length()&&s.charAt(i)=='}'){i++;return m;}",
    "        while(true){ w(); String k=String.valueOf(str()); w(); if(i<s.length()&&s.charAt(i)==':')i++;",
    "          m.put(k,val()); w(); if(i<s.length()&&s.charAt(i)==','){i++;continue;} if(i<s.length()&&s.charAt(i)=='}')i++; break; }",
    "        return m; }",
    "      if(c=='['){ i++; ArrayList<Object> l=new ArrayList<Object>(); w();",
    "        if(i<s.length()&&s.charAt(i)==']'){i++;return l;}",
    "        while(true){ l.add(val()); w(); if(i<s.length()&&s.charAt(i)==','){i++;continue;} if(i<s.length()&&s.charAt(i)==']')i++; break; }",
    "        return l; }",
    "      if(c=='\"') return str();",
    "      if(s.startsWith(\"true\",i)){i+=4;return Boolean.TRUE;}",
    "      if(s.startsWith(\"false\",i)){i+=5;return Boolean.FALSE;}",
    "      if(s.startsWith(\"null\",i)){i+=4;return null;}",
    "      int j=i; while(j<s.length()&&\"-+0123456789.eE\".indexOf(s.charAt(j))>=0)j++;",
    "      String n=s.substring(i,j); i=j;",
    "      if(n.indexOf('.')>=0||n.indexOf('e')>=0||n.indexOf('E')>=0)return Double.parseDouble(n);",
    "      return Long.parseLong(n); }",
    "    String str(){ w(); StringBuilder b=new StringBuilder(); if(i<s.length()&&s.charAt(i)=='\"')i++;",
    "      while(i<s.length()){ char c=s.charAt(i++); if(c=='\"')break;",
    "        if(c=='\\\\'){ if(i>=s.length())break; char d=s.charAt(i++);",
    "          if(d=='n')b.append('\\n'); else if(d=='t')b.append('\\t'); else if(d=='r')b.append('\\r');",
    "          else if(d=='u'&&i+4<=s.length()){ b.append((char)Integer.parseInt(s.substring(i,i+4),16)); i+=4; }",
    "          else b.append(d); } else b.append(c); }",
    "      return b.toString(); }",
    "  }",
    "  public static String stringify(Object o){ StringBuilder b=new StringBuilder(); w(b,o); return b.toString(); }",
    "  static void w(StringBuilder b,Object o){",
    "    if(o==null){b.append(\"null\");return;}",
    "    if(o instanceof String){ q(b,(String)o); return; }",
    "    if(o instanceof Boolean||o instanceof Number){ b.append(o.toString()); return; }",
    "    if(o.getClass().isArray()){ b.append('['); int n=java.lang.reflect.Array.getLength(o);",
    "      for(int i=0;i<n;i++){ if(i>0)b.append(','); w(b,java.lang.reflect.Array.get(o,i)); } b.append(']'); return; }",
    "    if(o instanceof Map){ ArrayList<Map.Entry<?,?>> es=new ArrayList<Map.Entry<?,?>>(); for(Map.Entry<?,?> e:((Map<?,?>)o).entrySet()) es.add(e);",
    "      Collections.sort(es,new Comparator<Map.Entry<?,?>>(){public int compare(Map.Entry<?,?> x,Map.Entry<?,?> y){return String.valueOf(x.getKey()).compareTo(String.valueOf(y.getKey()));}});",
    "      b.append('{'); for(int i=0;i<es.size();i++){ if(i>0)b.append(','); q(b,String.valueOf(es.get(i).getKey())); b.append(':');",
    "        w(b,es.get(i).getValue()); } b.append('}'); return; }",
    "    if(o instanceof Iterable){ b.append('['); boolean first=true; for(Object x:(Iterable<?>)o){ if(!first)b.append(','); first=false; w(b,x); } b.append(']'); return; }",
    "    q(b,String.valueOf(o));",
    "  }",
    "  static void q(StringBuilder b,String s){ b.append('\"'); for(int i=0;i<s.length();i++){ char c=s.charAt(i);",
    "    if(c=='\"')b.append(\"\\\\\\\"\"); else if(c=='\\\\')b.append(\"\\\\\\\\\"); else if(c=='\\n')b.append(\"\\\\n\");",
    "    else if(c=='\\r')b.append(\"\\\\r\"); else if(c=='\\t')b.append(\"\\\\t\"); else if(c<' ')b.append(String.format(\"\\\\u%04x\",(int)c));",
    "    else b.append(c); } b.append('\"'); }",
    "}"
  ].join("\n");

  const JSON_NESTED = JSON_JAVA
    .replace(/^import java\.util\.\*;\n/, "")
    .replace("public class Json {", "public static class Json {")
    .split("\n").map(function (l) { return "  " + l; }).join("\n");

  let cachedCompiler = null;
  async function javaCompiler() {
    if (cachedCompiler) return cachedCompiler;
    cachedCompiler = "openjdk-jdk-21+35";
    try {
      const r = await fetch("https://wandbox.org/api/list.json");
      const list = await r.json();
      const java = list.filter(function (x) { return String(x.name).indexOf("openjdk-jdk") === 0; });
      if (java.length) {
        java.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
        cachedCompiler = java[java.length - 1].name;
      }
    } catch (e) { /* keep the default */ }
    return cachedCompiler;
  }

  async function runJavaTests(code, problem, timeoutMs) {
    timeoutMs = timeoutMs || 20000;
    const ready = javaTestData(problem, 0);
    if (problem.tests.some(function (_, i) {
      try { javaTestData(problem, i); return false; } catch (e) { return true; }
    })) {
      return [{ pass: false, detail: "This problem's Java case could not be generated." }];
    }
    let source;
    try { source = buildJavaSource(code, problem); }
    catch (e) { return [{ pass: false, detail: "Java setup error: " + e.message }]; }

    if (typeof fetch !== "function") {
      return [{ pass: false, detail: "Java needs an internet connection (this environment has no web access)." }];
    }
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? setTimeout(function () { controller.abort(); }, timeoutMs) : null;
    try {
      const compiler = await javaCompiler();
      const res = await fetch("https://wandbox.org/api/compile.json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: source, compiler: compiler }),
        signal: controller ? controller.signal : undefined,
      });
      if (!res.ok) throw new Error("runner returned " + res.status);
      const data = await res.json();
      const compileErr = data.compiler_error || "";
      if (compileErr.trim()) {
        return [{ pass: false, detail: "Compile error: " + compileErr.split("\n").slice(0, 3).join(" ") }];
      }
      const out = data.program_output || "";
      const lines = out.split(/\r?\n/).filter(function (l) { return l.indexOf("TEST|") === 0; });
      if (!lines.length) {
        const err = data.program_error || "";
        return [{ pass: false, detail: "No test output. " + (err.split("\n").slice(0, 2).join(" ") || out.slice(0, 120)) }];
      }
      return problem.tests.map(function (t, i) {
        const line = lines[i] || "";
        const parts = line.split("|");
        const rawVal = parts.slice(2).join("|");
        const dataI = javaTestData(problem, i);
        let parsed, got;
        try { parsed = JSON.parse(rawVal); got = canon(parsed); }
        catch (e) { got = rawVal.trim(); }
        const exp = canon(dataI.expected);
        const ok = !rawVal.startsWith("ERR|") && got === exp;
        return { pass: ok, detail: "Case " + (i + 1) + ": expected " + exp + (ok ? "" : ", got " + got + (rawVal.startsWith("ERR|") ? " (" + rawVal.slice(4) + ")" : "")) };
      });
    } catch (e) {
      return [{ pass: false, detail: "Java runner unavailable: " + e.message + ". Check your internet connection." }];
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  return {
    PROBLEMS: PROBLEMS,
    canon: canon,
    runJSTests: runJSTests,
    runJSTestsAsync: runJSTestsAsync,
    pythonStarter: pythonStarter,
    buildPythonSource: buildPythonSource,
    parsePythonOutput: parsePythonOutput,
    runPythonTests: runPythonTests,
    PY_BASE: PY_BASE,
    buildJavaSource: buildJavaSource,
    javaSignature: javaSignature,
    javaTestData: javaTestData,
    runJavaTests: runJavaTests,
    JSON_JAVA: JSON_JAVA,
  };
});
