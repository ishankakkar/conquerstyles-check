var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/github.mjs
var github_exports = {};
__export(github_exports, {
  upsertComment: () => upsertComment
});
module.exports = __toCommonJS(github_exports);
var import_node_fs2 = __toESM(require("node:fs"), 1);

// src/lib.mjs
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var MARKER = "<!-- conquerstyles-check -->";
var DEFAULT_URL = "https://mcp.conquerstyles.com/mcp";
var MAX_BYTES = 2 * 1024 * 1024;
async function openMcp({ key, url, fetchImpl = fetch, timeoutMs = 12e4 }) {
  url = url || DEFAULT_URL;
  const post = async (body, sid2) => {
    const headers = { "Content-Type": "application/json", Accept: "application/json, text/event-stream", Authorization: "Bearer " + key };
    if (sid2) headers["Mcp-Session-Id"] = sid2;
    const r = await fetchImpl(url, { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(timeoutMs) });
    return { r, t: await r.text() };
  };
  const parse = (t) => {
    try {
      return JSON.parse(t);
    } catch {
    }
    const m = t.match(/^data: (.*)$/gm);
    if (m) {
      try {
        return JSON.parse(m[m.length - 1].slice(6));
      } catch {
      }
    }
    return null;
  };
  const init = await post({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "conquerstyles-check", version: "1" } } });
  if (init.r.status === 401 || init.r.status === 403) throw new Error("The ConquerStyles key was not accepted.");
  const sid = init.r.headers.get("mcp-session-id");
  if (!sid) throw new Error(`Could not open a session with ConquerStyles (status ${init.r.status}).`);
  await post({ jsonrpc: "2.0", method: "notifications/initialized" }, sid);
  let n = 2;
  return {
    async call(tool, args) {
      const { r, t } = await post({ jsonrpc: "2.0", id: n++, method: "tools/call", params: { name: tool, arguments: args } }, sid);
      const j = parse(t);
      if (!j) throw new Error(`${tool}: unreadable reply (status ${r.status}).`);
      if (j.error) throw new Error(`${tool}: ${j.error.message || "error"}`);
      const text = j.result?.content?.[0]?.text;
      let result = j.result;
      if (typeof text === "string") {
        try {
          result = JSON.parse(text);
        } catch {
          result = text;
        }
      }
      if (j.result?.isError) throw new Error(typeof result === "string" ? result.slice(0, 300) : result?.message || JSON.stringify(result).slice(0, 300));
      return result;
    }
  };
}
function expandPaths(spec, cwd = process.cwd()) {
  const pats = String(spec || "").split(/[\n,]/).map((s) => s.trim()).filter(Boolean);
  const out = /* @__PURE__ */ new Set();
  const walk = (dir, acc) => {
    for (const e of import_node_fs.default.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === "node_modules" || e.name === ".git") continue;
      const p = import_node_path.default.join(dir, e.name);
      if (e.isDirectory()) walk(p, acc);
      else acc.push(p);
    }
  };
  let all = null;
  for (const p of pats) {
    if (!/[*?]/.test(p)) {
      if (import_node_fs.default.existsSync(import_node_path.default.resolve(cwd, p))) out.add(p);
      continue;
    }
    if (!all) {
      all = [];
      walk(cwd, all);
      all = all.map((f) => import_node_path.default.relative(cwd, f).split(import_node_path.default.sep).join("/"));
    }
    const re = new RegExp("^" + p.replace(/\\/g, "/").replace(/\*\*\/|\*\*|\*|\?|[.+^${}()|[\]]/g, (c) => ({ "**/": "(?:.*/)?", "**": ".*", "*": "[^/]*", "?": "[^/]" })[c] || "\\" + c) + "$");
    for (const f of all) if (re.test(f)) out.add(f);
  }
  return [...out].sort();
}
function readPage(file, cwd = process.cwd()) {
  const buf = import_node_fs.default.readFileSync(import_node_path.default.resolve(cwd, file));
  if (buf.length > MAX_BYTES) return { file, tooBig: true };
  return { file, html: buf.toString("utf8") };
}
var esc = (s) => String(s ?? "").replace(/</g, "&lt;").replace(/\|/g, "\\|").replace(/\r?\n/g, " ").trim();
function launchFindings(r) {
  const fails = [];
  const confirm = [];
  for (const g of r?.groups || []) {
    for (const c of g.checks || []) {
      if (c.status === "fail") fails.push({ where: `${g.group}${c.element ? ": " + c.element : ""}`, what: c.check, fix: [c.fix, c.fixed_by ? `(${c.fixed_by})` : ""].filter(Boolean).join(" ") });
      else if (c.status === "ask_your_ai") confirm.push({ where: g.group, what: c.check, fix: c.ask });
    }
  }
  return { fails, confirm };
}
function pageFindings(r) {
  if (!r?.failures && !r?.findings) throw new Error("check_page: the reply has no list of failures, so nothing can be said about this page.");
  return (r.failures || r.findings).filter((f) => (f.status || f.severity || "fail") === "fail").map((f) => {
    const seen = f.elements || [];
    return { where: f.element || f.where || seen[0]?.element || "", what: [f.rule, f.measure || seen[0]?.measure].filter(Boolean).join(": ") + (seen.length > 1 ? ` (and ${seen.length - 1} more)` : ""), fix: f.fix || "" };
  });
}
function buildSummary({ launch, pages = [], failOn = "none" }) {
  const L = [MARKER, "## ConquerStyles check", ""];
  let total = 0;
  if (launch) {
    L.push(`### Launch check: ${esc(launch.url)}`, "");
    if (launch.error) L.push(`Could not run this check: ${esc(launch.error)}`);
    else {
      const { fails, confirm } = launchFindings(launch.result);
      total += fails.length;
      const sum = launch.result?.summary;
      L.push(`Score: **${launch.result?.score ?? "?"} / 100**${sum ? ". " + esc(typeof sum === "string" ? sum : JSON.stringify(sum)) : ""}`, "");
      if (fails.length) L.push("| Where | What we found | How to fix it |", "|---|---|---|", ...fails.map((f) => `| ${esc(f.where)} | ${esc(f.what)} | ${esc(f.fix)} |`));
      else L.push("Nothing to fix here.");
      if (confirm.length) L.push("", `<details><summary>${confirm.length} to confirm in the code</summary>`, "", ...confirm.map((c) => `- **${esc(c.what)}** (${esc(c.where)}): ${esc(c.fix)}`), "", "</details>");
    }
    L.push("");
  }
  if (pages.length) {
    L.push("### Built pages", "");
    const all = [];
    const notes = [];
    for (const p of pages) {
      if (p.error) {
        notes.push(`- \`${p.file}\`: could not be checked (${esc(p.error)})`);
        continue;
      }
      if (p.skipped) {
        notes.push(`- \`${p.file}\`: skipped (${esc(p.skipped)})`);
        continue;
      }
      try {
        for (const f of pageFindings(p.result)) all.push({ ...f, file: p.file });
      } catch (e) {
        notes.push(`- \`${p.file}\`: could not be read (${esc(e.message)})`);
        p.result = null;
      }
    }
    total += all.length;
    if (all.length) L.push("| File | Where | What we found | How to fix it |", "|---|---|---|---|", ...all.map((f) => `| \`${esc(f.file)}\` | ${esc(f.where)} | ${esc(f.what)} | ${esc(f.fix)} |`));
    else if (pages.some((p) => p.result)) L.push("Nothing to fix in the pages checked.");
    if (notes.length) L.push("", ...notes);
    L.push("");
  }
  if (!launch && !pages.length) L.push("Nothing was checked: give `url` or `paths`.", "");
  L.push(`${total} thing${total === 1 ? "" : "s"} to fix. This is advice${failOn === "fail" ? "; this run is set to fail when something is found" : ", never a gate"}.`);
  return { markdown: L.join("\n") + "\n", total };
}
async function runChecks({ client, url, files, cwd, readFile = readPage }) {
  const out = { pages: [] };
  if (url) {
    try {
      out.launch = { url, result: await client.call("launch_check", { url }) };
    } catch (e) {
      out.launch = { url, error: e.message };
    }
  }
  for (const f of files || []) {
    const p = readFile(f, cwd);
    if (p.tooBig) {
      out.pages.push({ file: f, skipped: "over 2 MB" });
      continue;
    }
    try {
      out.pages.push({ file: f, result: await client.call("check_page", { html: p.html }) });
    } catch (e) {
      out.pages.push({ file: f, error: e.message });
    }
  }
  return out;
}

// src/github.mjs
var input = (n) => (process.env["INPUT_" + n.toUpperCase()] || "").trim();
async function upsertComment({ token, repo, number, body, fetchImpl = fetch, api = "https://api.github.com" }) {
  const h = { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "Content-Type": "application/json", "User-Agent": "conquerstyles-check" };
  const list = await (await fetchImpl(`${api}/repos/${repo}/issues/${number}/comments?per_page=100`, { headers: h })).json();
  const mine = Array.isArray(list) ? list.find((c) => String(c.body || "").includes(MARKER)) : null;
  const r = mine ? await fetchImpl(`${api}/repos/${repo}/issues/comments/${mine.id}`, { method: "PATCH", headers: h, body: JSON.stringify({ body }) }) : await fetchImpl(`${api}/repos/${repo}/issues/${number}/comments`, { method: "POST", headers: h, body: JSON.stringify({ body }) });
  return r.status;
}
async function main() {
  const key = input("key");
  const url = input("url");
  const paths = input("paths");
  const failOn = input("fail_on") || "none";
  if (!key) {
    console.log("::error::Give the ConquerStyles key as the key input.");
    process.exit(1);
  }
  if (!url && !paths) {
    console.log("::error::Give url, paths, or both.");
    process.exit(1);
  }
  console.log("::add-mask::" + key);
  const client = await openMcp({ key, url: process.env.CS_MCP_URL });
  const files = paths ? expandPaths(paths) : [];
  const res = await runChecks({ client, url, files });
  const { markdown, total } = buildSummary({ ...res, failOn });
  if (process.env.GITHUB_STEP_SUMMARY) import_node_fs2.default.appendFileSync(process.env.GITHUB_STEP_SUMMARY, markdown);
  else console.log(markdown);
  if (process.env.GITHUB_OUTPUT) import_node_fs2.default.appendFileSync(process.env.GITHUB_OUTPUT, `findings=${total}
score=${res.launch?.result?.score ?? ""}
`);
  const token = input("github_token") || process.env.GITHUB_TOKEN;
  if (process.env.GITHUB_EVENT_NAME === "pull_request" && token && process.env.GITHUB_EVENT_PATH) {
    try {
      const number = JSON.parse(import_node_fs2.default.readFileSync(process.env.GITHUB_EVENT_PATH, "utf8")).pull_request?.number;
      if (number) await upsertComment({ token, repo: process.env.GITHUB_REPOSITORY, number, body: markdown });
    } catch (e) {
      console.log("::warning::Could not update the pull request comment: " + e.message);
    }
  }
  if (failOn === "fail" && total > 0) {
    console.log(`::error::ConquerStyles found ${total} thing(s) to fix.`);
    process.exit(1);
  }
}
if (!process.env.CS_NO_MAIN) main().catch((e) => {
  console.log("::error::" + e.message);
  process.exit(1);
});
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  upsertComment
});
