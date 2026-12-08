// H5P-Export: Erzeugt aus content/ für jedes Kapitel ein H5P-Paket („Interaktives Buch“),
// das in Moodle als H5P-Aktivität hochgeladen werden kann. Noten (Punkte der Fragen) landen
// dann über Moodles H5P-Aktivität im Bewertungsbuch.
//
// Aufruf:  npm run h5p:export                         → h5p/dist/<kurs>/<kapitel>.h5p
//          npm run h5p:export -- --url https://…     → Adresse des Saarcode-Tools für Live-Code-Links
//          npm run h5p:export -- --kapitel 02-html-grundlagen
//
// Aufbau eines Pakets: Überblick (Lernziele) → ein Buchkapitel pro „## Abschnitt“ → „Quiz“.
// - Text wird zu H5P.AdvancedText (nur die Tags, die H5P erlaubt: Tabellen werden Listen).
// - ```frage-Blöcke werden H5P-Fragen direkt im Text.
// - ```live und ```uebung zeigen den Code und verlinken ins Saarcode-Tool (H5P kann keinen Code ausführen).
// - Quizfragen aus <kapitel>.quiz.json: single/multiple/code → H5P.MultiChoice, gap → H5P.Blanks.
// Die H5P-Bibliotheken liegen in h5p/libraries/ (Herkunft: h5p/libraries/SOURCES.md) und werden
// mitverpackt, damit der Upload auch dort klappt, wo die Inhaltstypen noch fehlen.

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import matter from "gray-matter";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";

const ROOT = process.cwd();
const LIB_DIR = path.join(ROOT, "h5p", "libraries");
const COURSES_DIR = path.join(ROOT, "content", "courses");

// ---------- Argumente ----------
const args = process.argv.slice(2);
const arg = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const TOOL_URL = (arg("url") ?? process.env.APP_URL ?? "https://saarcode-seven.vercel.app").replace(/\/$/, "");
const OUT_DIR = path.resolve(arg("out") ?? path.join(ROOT, "h5p", "dist"));
const ONLY = arg("kapitel");

// ---------- Bibliotheken ----------
const LIBS = {
  book: "H5P.InteractiveBook",
  column: "H5P.Column",
  text: "H5P.AdvancedText",
  choice: "H5P.MultiChoice",
  blanks: "H5P.Blanks",
};

const libraries = new Map(); // machineName → { folder, json, semantics, lang }
for (const folder of fs.readdirSync(LIB_DIR)) {
  const file = path.join(LIB_DIR, folder, "library.json");
  if (!fs.existsSync(file)) continue;
  const json = JSON.parse(fs.readFileSync(file, "utf8"));
  const semFile = path.join(LIB_DIR, folder, "semantics.json");
  const langFile = path.join(LIB_DIR, folder, "language", "de.json");
  libraries.set(json.machineName, {
    folder,
    json,
    semantics: fs.existsSync(semFile) ? JSON.parse(fs.readFileSync(semFile, "utf8")) : null,
    lang: fs.existsSync(langFile) ? JSON.parse(fs.readFileSync(langFile, "utf8")).semantics : null,
  });
}

function lib(machineName) {
  const l = libraries.get(machineName);
  if (!l) throw new Error(`Bibliothek ${machineName} fehlt in h5p/libraries/`);
  return l;
}
const libString = (m) => `${m} ${lib(m).json.majorVersion}.${lib(m).json.minorVersion}`;

/** Alle Bibliotheken, die ein Paket mitbringen muss (inkl. Editor-Abhängigkeiten, die H5P beim Upload prüft). */
function dependencyClosure(roots) {
  const seen = new Set();
  const visit = (m) => {
    if (seen.has(m)) return;
    seen.add(m);
    const j = lib(m).json;
    for (const key of ["preloadedDependencies", "dynamicDependencies", "editorDependencies"])
      for (const d of j[key] ?? []) {
        const l = lib(d.machineName).json;
        if (l.majorVersion !== d.majorVersion || l.minorVersion !== d.minorVersion)
          throw new Error(`${m} braucht ${d.machineName} ${d.majorVersion}.${d.minorVersion}, vorhanden ist ${l.majorVersion}.${l.minorVersion}`);
        visit(d.machineName);
      }
  };
  roots.forEach(visit);
  return [...seen];
}

// ---------- Standardwerte aus semantics.json (+ deutsche Texte aus language/de.json) ----------
function fieldDefault(field, lang) {
  if (field.type === "group") {
    const obj = {};
    field.fields.forEach((f, i) => {
      const v = fieldDefault(f, lang?.fields?.[i]);
      if (v !== undefined) obj[f.name] = v;
    });
    // H5P speichert eine Gruppe mit nur einem Feld direkt als dessen Wert.
    return field.fields.length === 1 ? obj[field.fields[0].name] : obj;
  }
  if (field.type === "list") return undefined;
  if (field.type === "library") return undefined;
  const d = lang?.default ?? field.default;
  return d === undefined ? undefined : d;
}

function defaults(machineName) {
  const { semantics, lang } = lib(machineName);
  const obj = {};
  semantics.forEach((f, i) => {
    const v = fieldDefault(f, lang?.[i]);
    if (v !== undefined) obj[f.name] = v;
  });
  return obj;
}

function deepMerge(base, extra) {
  const out = { ...base };
  for (const [k, v] of Object.entries(extra)) {
    out[k] = v && typeof v === "object" && !Array.isArray(v) && base[k] && typeof base[k] === "object" && !Array.isArray(base[k])
      ? deepMerge(base[k], v)
      : v;
  }
  return out;
}

function sub(machineName, params, title) {
  return {
    library: libString(machineName),
    params: deepMerge(defaults(machineName), params),
    subContentId: crypto.randomUUID(),
    metadata: { contentType: lib(machineName).json.title, license: "U", title: title ?? "Ohne Titel" },
  };
}

// ---------- Markdown → HTML (nur von H5P erlaubte Tags) ----------
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const md = unified().use(remarkParse).use(remarkGfm);

function inline(nodes) {
  return nodes.map(inlineNode).join("");
}
function inlineNode(n) {
  switch (n.type) {
    case "text": return esc(n.value);
    case "inlineCode": return `<code>${esc(n.value)}</code>`;
    case "strong": return `<strong>${inline(n.children)}</strong>`;
    case "emphasis": return `<em>${inline(n.children)}</em>`;
    case "delete": return `<del>${inline(n.children)}</del>`;
    case "break": return "<br>";
    case "link": return `<a href="${esc(n.url)}" target="_blank">${inline(n.children)}</a>`;
    case "image": return `<em>[Bild: ${esc(n.alt ?? "")}]</em>`;
    case "html": return esc(n.value);
    default: return n.children ? inline(n.children) : esc(n.value ?? "");
  }
}
function block(n) {
  switch (n.type) {
    case "heading": {
      const tag = n.depth <= 2 ? "h2" : "h3";
      return `<${tag}>${inline(n.children)}</${tag}>`;
    }
    case "paragraph": return `<p>${inline(n.children)}</p>`;
    case "code": return `<pre><code>${esc(n.value)}</code></pre>`;
    case "list": {
      const tag = n.ordered ? "ol" : "ul";
      return `<${tag}>${n.children.map((li) => `<li>${li.children.map((c) => (c.type === "paragraph" ? inline(c.children) : block(c))).join("")}</li>`).join("")}</${tag}>`;
    }
    case "blockquote": return n.children.map(block).join("");
    case "thematicBreak": return "<hr>";
    case "table": {
      // H5P.AdvancedText kennt keine Tabellen: Zeilen als Liste „Kopf: Wert“.
      const [head, ...rows] = n.children;
      const heads = head.children.map((c) => inline(c.children));
      const items = rows.map((r) => r.children.map((c, i) => `${heads[i] ? `<strong>${heads[i]}:</strong> ` : ""}${inline(c.children)}`).join("; "));
      return `<ul>${items.map((i) => `<li>${i}</li>`).join("")}</ul>`;
    }
    case "html": return `<p>${esc(n.value)}</p>`;
    default: return "";
  }
}
const mdToHtml = (text) => md.parse(text).children.map(block).join("\n");
const mdInline = (text) => {
  const tree = md.parse(text);
  return tree.children.map((c) => (c.type === "paragraph" ? inline(c.children) : block(c))).join(" ");
};

// ---------- Quizfragen ----------
function choiceQuestion(q, title) {
  const correct = q.options.filter((o) => o.correct).length;
  let question = `<p>${mdInline(q.question)}</p>`;
  if (q.type === "code" && q.code) question += `<pre><code>${esc(q.code)}</code></pre>`;
  const explanation = q.explanation ? mdInline(q.explanation) : "";
  return sub(LIBS.choice, {
    question,
    answers: q.options.map((o) => ({
      text: `<div>${mdInline(o.text)}</div>`,
      correct: !!o.correct,
      tipsAndFeedback: { tip: "", chosenFeedback: o.correct && explanation ? `<div>${explanation}</div>` : "", notChosenFeedback: "" },
    })),
    overallFeedback: [{ from: 0, to: 100, feedback: q.explanation ? esc(q.explanation.replace(/`/g, "")) : "" }],
    behaviour: { type: q.type === "multiple" || correct > 1 ? "multi" : "single", singlePoint: true, randomAnswers: true },
  }, title);
}

// Lückenantworten: „/“ trennt in H5P Alternativen, „:“ leitet einen Tipp ein, „*“ begrenzt die Lücke.
const gapAnswer = (a) => esc(a).replace(/\//g, "&#47;").replace(/:/g, "&#58;").replace(/\*/g, "&#42;");

function gapQuestion(q, title) {
  // Lücken durch Platzhalter ersetzen, Rest als Markdown umwandeln, dann Lücken einsetzen
  const gaps = [];
  const text = q.text.replace(/\{\{(.*?)\}\}/g, (_, inner) => {
    gaps.push(`*${inner.split("|").map((s) => gapAnswer(s.trim())).join("/")}*`);
    return `SAARCODEGAP${gaps.length - 1}X`;
  });
  const html = mdInline(text).replace(/SAARCODEGAP(\d+)X/g, (_, i) => gaps[Number(i)]);
  return sub(LIBS.blanks, {
    text: `<p>${mdInline(q.question)}</p>`,
    questions: [`<p>${html}</p>`],
    overallFeedback: [{ from: 0, to: 100, feedback: q.explanation ? esc(q.explanation.replace(/`/g, "")) : "" }],
    behaviour: { caseSensitive: false, enableRetry: true, enableSolutionsButton: true },
  }, title);
}

function question(q, title) {
  if (q.type === "gap") return gapQuestion(q, title);
  if (["single", "multiple", "code"].includes(q.type)) return choiceQuestion(q, title);
  throw new Error(`Unbekannter Fragetyp ${q.type} (${q.id})`);
}

// ---------- Interaktive Blöcke ----------
const FENCE = /^(`{3,})(live|uebung|frage)[ \t]*\n([\s\S]*?)\n\1[ \t]*$/gm;

function sections(body) {
  const out = {};
  const re = /^===[ \t]*([a-zäöü ]+?)[ \t]*===[ \t]*$/gm;
  const marks = [...body.matchAll(re)];
  if (!marks.length) return { html: body.trim() };
  marks.forEach((m, i) => {
    const end = i + 1 < marks.length ? marks[i + 1].index : body.length;
    out[m[1].trim().replace(/\s+/g, " ")] = body.slice(m.index + m[0].length, end).trim();
  });
  return out;
}

function codeHtml(files) {
  return ["html", "css", "js"]
    .filter((f) => files[f])
    .map((f) => `<p><strong>${f.toUpperCase()}</strong></p><pre><code>${esc(files[f])}</code></pre>`)
    .join("");
}

function toolLink(courseId, chapterId, label) {
  const url = `${TOOL_URL}/kurse/${courseId}/${chapterId}`;
  return `<p><a href="${esc(url)}" target="_blank">▶ ${esc(label)}</a></p>`;
}

function blockItems(kind, raw, ctx) {
  if (kind === "frage") {
    const q = JSON.parse(raw);
    return [question(q, `Kurz gecheckt: ${q.id}`)];
  }
  const { data, content } = matter(raw.startsWith("---") ? raw : `---\n---\n${raw}`, {});
  const s = sections(content);
  if (kind === "live") {
    const title = data.title ? `Live-Code: ${data.title}` : "Live-Code";
    return [sub(LIBS.text, {
      text: `<h3>${esc(title)}</h3>${codeHtml(s)}${toolLink(ctx.courseId, ctx.chapterId, "Im Saarcode-Tool ausprobieren und ändern")}`,
    }, title)];
  }
  // uebung
  const title = `Übung: ${data.title ?? data.id}`;
  const starter = { html: s.html, css: s.css, js: s.js };
  const checks = (data.pruefungen ?? []).map((c) => `<li>${mdInline(String(c.text))}</li>`).join("");
  return [sub(LIBS.text, {
    text: `<h3>${esc(title)}</h3>${mdToHtml(String(data.aufgabe ?? ""))}`
      + (checks ? `<p><strong>Das wird geprüft:</strong></p><ul>${checks}</ul>` : "")
      + (codeHtml(starter) ? `<p><em>Startcode:</em></p>${codeHtml(starter)}` : "")
      + toolLink(ctx.courseId, ctx.chapterId, "Übung im Saarcode-Tool lösen (mit automatischer Prüfung)"),
  }, title)];
}

/** Zerlegt den Kapiteltext in Buchseiten (eine pro „## “-Abschnitt) mit ihren Inhalten. */
function pages(body, ctx) {
  const result = [];
  let current = { title: "Einstieg", items: [] };
  const flushText = (text) => {
    // an „## “ trennen
    const parts = text.split(/^(?=## )/m);
    parts.forEach((part, i) => {
      const m = part.match(/^## (.+)\n/);
      if (m) {
        if (current.items.length) result.push(current);
        current = { title: m[1].trim(), items: [] };
        part = part.slice(m[0].length);
      } else if (i > 0) return;
      if (part.trim()) current.items.push(sub(LIBS.text, { text: mdToHtml(part) }, current.title));
    });
  };
  let last = 0;
  for (const m of body.matchAll(FENCE)) {
    flushText(body.slice(last, m.index));
    current.items.push(...blockItems(m[2], m[3], ctx));
    last = m.index + m[0].length;
  }
  flushText(body.slice(last));
  if (current.items.length) result.push(current);
  return result;
}

const column = (title, items) => sub(LIBS.column, { content: items.map((content) => ({ content, useSeparator: "auto" })) }, title);

// ---------- Paket bauen ----------
function buildChapter(courseId, course, chapterId) {
  const dir = path.join(COURSES_DIR, courseId, "chapters");
  const { data, content } = matter(fs.readFileSync(path.join(dir, `${chapterId}.md`), "utf8"), {});
  const number = Number(chapterId.split("-")[0]);
  const title = `Kapitel ${number}: ${data.title}`;
  const ctx = { courseId, chapterId };

  const intro = sub(LIBS.text, {
    text: `<h2>${esc(data.title)}</h2><p>${mdInline(data.summary ?? "")}</p>`
      + (data.objectives?.length ? `<h3>Lernziele</h3><ul>${data.objectives.map((o) => `<li>${mdInline(o)}</li>`).join("")}</ul>` : "")
      + (data.duration ? `<p><em>Dauer: etwa ${esc(data.duration)} Minuten</em></p>` : "")
      + toolLink(courseId, chapterId, "Kapitel im Saarcode-Tool öffnen (Live-Code, Übungen, KI-Tutor)"),
  }, "Überblick");
  const chapters = [column("Überblick", [intro])];
  for (const p of pages(content, ctx)) chapters.push(column(p.title, p.items));

  const quizFile = path.join(dir, `${chapterId}.quiz.json`);
  let quizCount = 0;
  if (fs.existsSync(quizFile)) {
    const quiz = JSON.parse(fs.readFileSync(quizFile, "utf8"));
    const qs = (quiz.questions ?? quiz).map((q, i) => question(q, `Frage ${i + 1}`));
    quizCount = qs.length;
    const head = sub(LIBS.text, { text: `<h2>Quiz</h2><p>${qs.length} Fragen zu diesem Kapitel. Deine Punkte zählen für das Moodle-Bewertungsbuch.</p>` }, "Quiz");
    chapters.push(column("Quiz", [head, ...qs]));
  }

  const params = deepMerge(defaults(LIBS.book), {
    showCoverPage: false,
    // in language/de.json noch unübersetzt
    page: "Seite", next: "Weiter", previous: "Zurück", submitReport: "Bericht senden",
    chapters,
    behaviour: { baseColor: "#0f5f6b", defaultTableOfContents: true, progressIndicators: true, progressAuto: true, displaySummary: true, enableRetry: true },
  });
  delete params.bookCover;

  const used = Object.values(LIBS);
  const h5pJson = {
    title,
    language: "de",
    defaultLanguage: "de",
    mainLibrary: LIBS.book,
    embedTypes: ["iframe"],
    license: "U",
    authors: [{ name: "Saarcode (htw saar)", role: "Author" }],
    preloadedDependencies: used.map((m) => ({ machineName: m, majorVersion: lib(m).json.majorVersion, minorVersion: lib(m).json.minorVersion })),
  };

  const files = [
    ["h5p.json", Buffer.from(JSON.stringify(h5pJson))],
    ["content/content.json", Buffer.from(JSON.stringify(params))],
  ];
  for (const m of dependencyClosure(used)) {
    const folder = lib(m).folder;
    for (const f of walk(path.join(LIB_DIR, folder))) files.push([`${folder}/${path.relative(path.join(LIB_DIR, folder), f).split(path.sep).join("/")}`, fs.readFileSync(f)]);
  }
  return { title, files, pages: chapters.length, quizCount };
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
}

// ---------- ZIP (ohne Zusatzbibliothek) ----------
function zip(entries) {
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const [name, data] of entries) {
    const nameBuf = Buffer.from(name, "utf8");
    const deflated = zlib.deflateRawSync(data, { level: 9 });
    const useDeflate = deflated.length < data.length;
    const body = useDeflate ? deflated : data;
    const crc = zlib.crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // UTF-8-Dateinamen
    local.writeUInt16LE(useDeflate ? 8 : 0, 8);
    local.writeUInt32LE(0, 10); // Zeit/Datum
    local.writeUInt32LE(crc >>> 0, 14);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(nameBuf.length, 26);
    local.writeUInt16LE(0, 28);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(useDeflate ? 8 : 0, 10);
    central.writeUInt32LE(0, 12);
    central.writeUInt32LE(crc >>> 0, 16);
    central.writeUInt32LE(body.length, 20);
    central.writeUInt32LE(data.length, 24);
    central.writeUInt16LE(nameBuf.length, 28);
    central.writeUInt32LE(offset, 42);
    locals.push(local, nameBuf, body);
    centrals.push(central, nameBuf);
    offset += 30 + nameBuf.length + body.length;
  }
  const cd = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}

// ---------- Los ----------
for (const courseId of fs.readdirSync(COURSES_DIR)) {
  const courseFile = path.join(COURSES_DIR, courseId, "course.json");
  if (!fs.existsSync(courseFile)) continue;
  const course = JSON.parse(fs.readFileSync(courseFile, "utf8"));
  const chapterIds = fs.readdirSync(path.join(COURSES_DIR, courseId, "chapters"))
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.slice(0, -3))
    .filter((id) => !ONLY || id === ONLY)
    .sort();
  const out = path.join(OUT_DIR, courseId);
  fs.mkdirSync(out, { recursive: true });
  for (const id of chapterIds) {
    try {
      const { title, files, pages: n, quizCount } = buildChapter(courseId, course, id);
      const file = path.join(out, `${id}.h5p`);
      fs.writeFileSync(file, zip(files));
      console.log(`✓ ${path.relative(ROOT, file)}  (${title}: ${n} Seiten, ${quizCount} Quizfragen)`);
    } catch (e) {
      console.error(`✗ ${courseId}/${id}: ${e.message}`);
      process.exitCode = 1;
    }
  }
}
console.log(`Links ins Saarcode-Tool zeigen auf ${TOOL_URL}`);
