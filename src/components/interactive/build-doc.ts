import type { CodeFiles } from "@/lib/interactive";

/**
 * Builds the document that runs inside the sandboxed preview iframe.
 * The iframe has no same-origin access (sandbox="allow-scripts ..."), so learner code
 * cannot touch Saarcode itself. A small runtime script
 *  - forwards console output and errors to the page (postMessage),
 *  - provides an in-memory localStorage (the real one is blocked in the sandbox),
 *    which the page keeps between runs, so "reload" demos work,
 *  - optionally runs the exercise checks and reports their results.
 */

export type RunMessage =
  | { token: string; type: "console"; level: "log" | "warn" | "error" | "info"; text: string }
  | { token: string; type: "storage"; data: Record<string, string> }
  | { token: string; type: "checks"; results: { ok: boolean; error?: string }[] };

/** Prevents "</script>" inside learner code from closing our wrapper early. */
const safe = (s: string) => s.replace(/<\/script/gi, "<\\/script");

function runtime(token: string, storage: Record<string, string>, quiet: boolean) {
  return `
(function () {
  var TOKEN = ${JSON.stringify(token)};
  function send(msg) { msg.token = TOKEN; parent.postMessage(msg, "*"); }
  function show(v) {
    if (typeof v === "string") return v;
    if (v instanceof Error) return v.name + ": " + v.message;
    if (v instanceof Element) return "<" + v.tagName.toLowerCase() + (v.id ? ' id="' + v.id + '"' : "") + ">";
    try { var s = JSON.stringify(v, null, 1); return s === undefined ? String(v) : s.replace(/\\n\\s*/g, " "); }
    catch (e) { return String(v); }
  }
  ["log", "info", "warn", "error"].forEach(function (level) {
    var orig = console[level];
    console[level] = function () {
      var text = Array.prototype.map.call(arguments, show).join(" ");
      ${quiet ? "" : "send({ type: 'console', level: level, text: text });"}
      orig.apply(console, arguments);
    };
  });
  window.addEventListener("error", function (e) {
    ${quiet ? "" : "var line = window.__jsStart && e.lineno >= window.__jsStart ? ' (JavaScript, Zeile ' + (e.lineno - window.__jsStart + 1) + ')' : ''; send({ type: 'console', level: 'error', text: String(e.message).replace(/^Uncaught /, '') + line });"}
  });
  window.addEventListener("unhandledrejection", function (e) {
    ${quiet ? "" : "send({ type: 'console', level: 'error', text: 'Unbehandelter Fehler: ' + show(e.reason) });"}
  });
  ${quiet ? "window.alert = function () {}; window.confirm = function () { return true; }; window.prompt = function () { return ''; };" : ""}
  var data = ${JSON.stringify(storage)};
  function sync() { ${quiet ? "" : "send({ type: 'storage', data: data });"} }
  var store = {
    getItem: function (k) { k = String(k); return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
    setItem: function (k, v) { data[String(k)] = String(v); sync(); },
    removeItem: function (k) { delete data[String(k)]; sync(); },
    clear: function () { data = {}; sync(); },
    key: function (i) { return Object.keys(data)[i] || null; },
    get length() { return Object.keys(data).length; }
  };
  try { Object.defineProperty(window, "localStorage", { value: store, configurable: true }); } catch (e) {}
})();`;
}

function checksScript(token: string, tests: string[]) {
  const fns = tests.map((t) => `async function () {\n${t}\n}`).join(",\n");
  return `
(function () {
  var tests = [${fns}];
  function report(results) { parent.postMessage({ token: ${JSON.stringify(token)}, type: "checks", results: results }, "*"); }
  window.addEventListener("load", function () {
    setTimeout(async function () {
      var results = [];
      for (var i = 0; i < tests.length; i++) {
        try { results.push({ ok: !!(await tests[i]()) }); }
        catch (e) { results.push({ ok: false, error: e && e.message ? e.message : String(e) }); }
      }
      report(results);
    }, 60);
  });
})();`;
}

export function buildDocument(
  files: CodeFiles,
  opts: { token: string; storage: Record<string, string>; checks?: string[] },
) {
  const quiet = !!opts.checks;
  const html = files.html.trim();
  const isFullDoc = /<html[\s>]|<!doctype/i.test(html);
  const head = `<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<style>body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;margin:12px;line-height:1.5}</style>
<script>${runtime(opts.token, opts.storage, quiet)}</script>
${files.css.trim() ? `<style>${files.css.replace(/<\/style/gi, "<\\/style")}</style>` : ""}`;
  // __JS_START__ is replaced below by the line where the learner's JavaScript begins,
  // so error messages can name the line as the learner sees it in the editor.
  const tail = `${files.js.trim() ? `<script>__JS_START__</script><script>\n${safe(files.js)}\n</script>` : ""}
${opts.checks ? `<script>${checksScript(opts.token, opts.checks.map(safe))}</script>` : ""}`;

  if (isFullDoc) {
    // Learner wrote a complete page: put our head first, our scripts at the end.
    let doc = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (m) => `${m}${head}`) : `${head}${html}`;
    doc = /<\/body>/i.test(doc) ? doc.replace(/<\/body>/i, () => `${tail}</body>`) : `${doc}${tail}`;
    return withLineInfo(doc);
  }
  return withLineInfo(`<!doctype html><html lang="de"><head>${head}</head><body>${html}\n${tail}</body></html>`);
}

function withLineInfo(doc: string) {
  const at = doc.indexOf("__JS_START__");
  if (at === -1) return doc;
  // The learner's code starts one line below the marker (after "<script>\n").
  const line = doc.slice(0, at).split("\n").length + 1;
  return doc.replace("__JS_START__", () => `window.__jsStart=${line}`);
}
