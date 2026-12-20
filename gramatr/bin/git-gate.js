#!/usr/bin/env node
"use strict";

// dist/hooks/git-gate.js
var import_node_fs = require("node:fs");
var import_node_path = require("node:path");

// dist/hooks/generated/hook-timeouts.js
var HOOK_STDIN_DEFAULT_TIMEOUT_MS = 2e3;

// dist/hooks/shell-command-parser.js
var SUBSTITUTION_PLACEHOLDER = "$SUBST";
var MAX_PARSE_DEPTH = 8;
var EXPANSION_START = /^[A-Za-z_{0-9@*#?!$-]$/;
var ANSI_C_SIMPLE = {
  n: "\n",
  t: "	",
  r: "\r",
  a: "\x07",
  b: "\b",
  e: "\x1B",
  E: "\x1B",
  f: "\f",
  v: "\v",
  "\\": "\\",
  "'": "'",
  '"': '"',
  "?": "?"
};
function readAnsiC(src, start) {
  let pos = start;
  let text = "";
  while (pos < src.length && src[pos] !== "'") {
    const c = src[pos];
    if (c !== "\\" || pos + 1 >= src.length) {
      text += c;
      pos++;
      continue;
    }
    const e = src[pos + 1];
    if (e in ANSI_C_SIMPLE) {
      text += ANSI_C_SIMPLE[e];
      pos += 2;
    } else if (e === "x" || e === "u" || e === "U") {
      const max = e === "x" ? 2 : e === "u" ? 4 : 8;
      const m = new RegExp(`^[0-9a-fA-F]{1,${max}}`).exec(src.slice(pos + 2, pos + 2 + max));
      if (m) {
        const cp = Number.parseInt(m[0], 16);
        text += cp <= 1114111 ? String.fromCodePoint(cp) : "";
        pos += 2 + m[0].length;
      } else {
        text += c + e;
        pos += 2;
      }
    } else if (e >= "0" && e <= "7") {
      const m = /^[0-7]{1,3}/.exec(src.slice(pos + 1, pos + 4));
      const digits = m ? m[0] : e;
      text += String.fromCharCode(Number.parseInt(digits, 8) & 255);
      pos += 1 + digits.length;
    } else if (e === "c" && pos + 2 < src.length) {
      text += String.fromCharCode(src.charCodeAt(pos + 2) & 31);
      pos += 3;
    } else {
      text += c + e;
      pos += 2;
    }
  }
  return { text, end: Math.min(pos + 1, src.length) };
}
var REDIRECT_OPERATOR_ONLY = /^(\d*|&)(>>?|<{1,3}|>&|<&)$/;
var HERE_STRING = /^(?:\d*|&)<<<([\s\S]+)$/;
function finalizeWords(toks, inputs) {
  const words = [];
  const expands = [];
  for (let i = 0; i < toks.length; i++) {
    const { t, op, x } = toks[i];
    if (op) {
      if (t === "<<")
        continue;
      if (t === "<<<") {
        const next = toks[i + 1];
        if (next)
          inputs.push(next.t);
        i++;
        continue;
      }
      const here = HERE_STRING.exec(t);
      if (here) {
        inputs.push(here[1]);
        continue;
      }
      if (REDIRECT_OPERATOR_ONLY.test(t))
        i++;
      continue;
    }
    words.push(t);
    expands.push(x);
  }
  return { words, expands };
}
function parseList(state, closer, depth) {
  const { src } = state;
  let toks = [];
  let word = "";
  let inWord = false;
  let wordQuoted = false;
  let wordOp = false;
  let wordExpands = false;
  let inputs = [];
  let pendingHeredocs = [];
  let lastCmd = null;
  let pipePending = false;
  let lastCode = Number.NaN;
  const append = (text) => {
    if (text.length === 0)
      return;
    word += text;
    lastCode = text.charCodeAt(text.length - 1);
  };
  const endWord = () => {
    if (inWord)
      toks.push({ t: word, q: wordQuoted, op: wordOp, x: wordExpands });
    word = "";
    lastCode = Number.NaN;
    inWord = false;
    wordQuoted = false;
    wordOp = false;
    wordExpands = false;
  };
  const endCommand = () => {
    endWord();
    if (toks.length > 0) {
      const fin = finalizeWords(toks, inputs);
      const cmd = {
        words: fin.words,
        inputs,
        expands: fin.expands,
        pipeSrc: pipePending ? lastCmd : null
      };
      pipePending = false;
      if (cmd.words.length > 0) {
        state.commands.push(cmd);
        lastCmd = cmd;
      }
      inputs = [];
    }
    toks = [];
  };
  const nested = (nestedCloser) => {
    if (depth >= MAX_PARSE_DEPTH) {
      state.flags.tooDeep = true;
      state.pos = src.length;
      return;
    }
    parseList(state, nestedCloser, depth + 1);
  };
  const startOp = () => {
    if (inWord && !wordOp && !(word.length <= 3 && !wordQuoted && /^\d+$/.test(word)))
      endWord();
    inWord = true;
    wordOp = true;
  };
  const skipHeredocBodies = () => {
    for (const hd of pendingHeredocs) {
      const lines = [];
      while (state.pos < src.length) {
        let lineEnd = src.indexOf("\n", state.pos);
        if (lineEnd === -1)
          lineEnd = src.length;
        let line = src.slice(state.pos, lineEnd);
        state.pos = Math.min(lineEnd + 1, src.length);
        if (hd.stripTabs)
          line = line.replace(/^\t+/, "");
        if (line === hd.delimiter)
          break;
        lines.push(line);
      }
      hd.sink.push(lines.join("\n"));
    }
    pendingHeredocs = [];
  };
  const readHeredocDelimiter = (stripTabs) => {
    while (src[state.pos] === " " || src[state.pos] === "	")
      state.pos++;
    let delimiter = "";
    while (state.pos < src.length && !/[\s;&|()<>]/.test(src[state.pos])) {
      const c = src[state.pos];
      if (c === "'" || c === '"') {
        const end = src.indexOf(c, state.pos + 1);
        const stop = end === -1 ? src.length : end;
        delimiter += src.slice(state.pos + 1, stop);
        state.pos = Math.min(stop + 1, src.length);
      } else if (c === "\\" && state.pos + 1 < src.length) {
        delimiter += src[state.pos + 1];
        state.pos += 2;
      } else {
        delimiter += c;
        state.pos++;
      }
    }
    pendingHeredocs.push({ delimiter, stripTabs, sink: inputs });
  };
  while (state.pos < src.length) {
    const c = src[state.pos];
    if (closer !== null && c === closer) {
      state.pos++;
      endCommand();
      return;
    }
    switch (c) {
      case " ":
      case "	":
      case "\r":
        endWord();
        state.pos++;
        break;
      case "\n":
        endCommand();
        state.pos++;
        skipHeredocBodies();
        break;
      case "&": {
        if (src[state.pos + 1] === ">") {
          startOp();
          append(c);
          state.pos++;
          break;
        }
        if (inWord && wordOp && (lastCode === 60 || lastCode === 62)) {
          append(c);
          state.pos++;
          break;
        }
        endCommand();
        pipePending = false;
        state.pos++;
        break;
      }
      case "|":
        endCommand();
        state.pos++;
        if (src[state.pos] === "|") {
          state.pos++;
          pipePending = false;
        } else {
          if (src[state.pos] === "&")
            state.pos++;
          pipePending = true;
        }
        break;
      case ";":
        endCommand();
        pipePending = false;
        state.pos++;
        break;
      case "(":
      case ")":
        endCommand();
        state.pos++;
        break;
      case "#":
        if (inWord) {
          append(c);
          state.pos++;
        } else {
          while (state.pos < src.length && src[state.pos] !== "\n")
            state.pos++;
        }
        break;
      case "\\": {
        const next = src[state.pos + 1];
        if (next === void 0) {
          state.pos++;
        } else if (next === "\n") {
          state.pos += 2;
        } else {
          append(next);
          inWord = true;
          wordQuoted = true;
          state.pos += 2;
        }
        break;
      }
      case "'": {
        const end = src.indexOf("'", state.pos + 1);
        const stop = end === -1 ? src.length : end;
        append(src.slice(state.pos + 1, stop));
        inWord = true;
        wordQuoted = true;
        state.pos = Math.min(stop + 1, src.length);
        break;
      }
      case '"': {
        inWord = true;
        wordQuoted = true;
        state.pos++;
        while (state.pos < src.length && src[state.pos] !== '"') {
          const d = src[state.pos];
          if (d === "\\") {
            const next = src[state.pos + 1];
            if (next === void 0) {
              state.pos++;
            } else if (next === "\n") {
              state.pos += 2;
            } else if (next === "$" || next === "`" || next === '"' || next === "\\") {
              append(next);
              state.pos += 2;
            } else {
              append(d);
              state.pos++;
            }
          } else if (d === "$" && src[state.pos + 1] === "(") {
            state.pos += 2;
            append(SUBSTITUTION_PLACEHOLDER);
            wordExpands = true;
            nested(")");
          } else if (d === "`") {
            state.pos++;
            append(SUBSTITUTION_PLACEHOLDER);
            wordExpands = true;
            nested("`");
          } else {
            if (d === "$" && EXPANSION_START.test(src[state.pos + 1] ?? ""))
              wordExpands = true;
            append(d);
            state.pos++;
          }
        }
        state.pos = Math.min(state.pos + 1, src.length);
        break;
      }
      case "$":
        if (src[state.pos + 1] === "(") {
          state.pos += 2;
          append(SUBSTITUTION_PLACEHOLDER);
          inWord = true;
          wordExpands = true;
          nested(")");
        } else if (src[state.pos + 1] === "'") {
          const ansi = readAnsiC(src, state.pos + 2);
          append(ansi.text);
          inWord = true;
          wordQuoted = true;
          state.pos = ansi.end;
        } else if (src[state.pos + 1] === '"') {
          state.pos++;
        } else {
          if (EXPANSION_START.test(src[state.pos + 1] ?? ""))
            wordExpands = true;
          append(c);
          inWord = true;
          state.pos++;
        }
        break;
      case "`":
        state.pos++;
        append(SUBSTITUTION_PLACEHOLDER);
        inWord = true;
        wordExpands = true;
        nested("`");
        break;
      case "<":
        if (src[state.pos + 1] === "<" && src[state.pos + 2] !== "<" && !(inWord && lastCode === 60)) {
          endWord();
          toks.push({ t: "<<", q: false, op: true, x: false });
          state.pos += 2;
          const stripTabs = src[state.pos] === "-";
          if (stripTabs)
            state.pos++;
          readHeredocDelimiter(stripTabs);
        } else {
          startOp();
          append(c);
          state.pos++;
        }
        break;
      case ">":
        startOp();
        append(c);
        state.pos++;
        break;
      default:
        append(c);
        inWord = true;
        state.pos++;
    }
  }
  endCommand();
}
function parseShellCommands(source, flags = { tooDeep: false }) {
  const state = { src: source, pos: 0, commands: [], flags };
  parseList(state, null, 0);
  return state.commands;
}
var RESERVED_PREFIX_WORDS = /* @__PURE__ */ new Set([
  "{",
  "}",
  "!",
  "if",
  "then",
  "else",
  "elif",
  "fi",
  "do",
  "done",
  "while",
  "until",
  "coproc"
]);
var ENV_ASSIGNMENT = /^[A-Za-z_][A-Za-z0-9_]*=/;
var wrapper = (optsWithArg = [], positionals = 0) => ({
  optsWithArg: new Set(optsWithArg),
  positionals
});
var WRAPPERS = {
  sudo: wrapper(["-u", "-g", "-h", "-p", "-C", "-D", "-R", "-T", "-U"]),
  doas: wrapper(["-u", "-C"]),
  env: wrapper(["-u", "-C", "-S"]),
  command: wrapper(),
  builtin: wrapper(),
  exec: wrapper(["-a"]),
  nohup: wrapper(),
  nice: wrapper(["-n"]),
  ionice: wrapper(["-c", "-n", "-p", "-P", "-u"]),
  setsid: wrapper(),
  stdbuf: wrapper(["-i", "-o", "-e"]),
  time: wrapper(["-f", "-o", "--format", "--output"]),
  timeout: wrapper(["-s", "-k", "--signal", "--kill-after"], 1),
  watch: wrapper(["-n", "--interval", "-d"])
};
var SHELLS = /* @__PURE__ */ new Set(["bash", "sh", "zsh", "dash", "ksh"]);
function basename(word) {
  const idx = word.lastIndexOf("/");
  return idx === -1 ? word : word.slice(idx + 1);
}
function stripCommandPrefix(words) {
  let i = 0;
  for (; ; ) {
    const first = words[i];
    if (first === void 0)
      return [];
    if (RESERVED_PREFIX_WORDS.has(first) || ENV_ASSIGNMENT.test(first)) {
      i++;
      continue;
    }
    const spec = WRAPPERS[basename(first)];
    if (spec === void 0)
      return words.slice(i);
    i++;
    while (i < words.length) {
      const w = words[i];
      if (ENV_ASSIGNMENT.test(w)) {
        i++;
      } else if (w === "--") {
        i++;
        break;
      } else if (w.startsWith("-") && w.length > 1) {
        i++;
        if (spec.optsWithArg.has(w))
          i++;
      } else {
        break;
      }
    }
    i += spec.positionals;
  }
}
var SHELL_OPTS_WITH_VALUE = /* @__PURE__ */ new Set(["-o", "+o", "-O", "+O", "--rcfile", "--init-file"]);
function embeddedScript(words) {
  const cmd = basename(words[0] ?? "");
  if (cmd === "eval")
    return words.slice(1).join(" ");
  if (!SHELLS.has(cmd))
    return null;
  for (let i = 1; i < words.length; i++) {
    const w = words[i];
    if (w === "--")
      return null;
    if (SHELL_OPTS_WITH_VALUE.has(w)) {
      i++;
      continue;
    }
    if (/^-[A-Za-z]*c[A-Za-z]*$/.test(w))
      return words[i + 1] ?? "";
    if (!w.startsWith("-") && !w.startsWith("+"))
      return null;
  }
  return null;
}
var STDIN_PATHS = /* @__PURE__ */ new Set(["/dev/stdin", "/dev/fd/0", "/proc/self/fd/0"]);
function readsScriptFromStdin(words) {
  const cmd = basename(words[0] ?? "");
  const rest = words.slice(1);
  if (cmd === "source" || cmd === ".")
    return rest.some((w) => STDIN_PATHS.has(w));
  if (!SHELLS.has(cmd))
    return false;
  if (embeddedScript(words) !== null)
    return false;
  const operands = [];
  let explicitStdin = false;
  for (let i = 0; i < rest.length; i++) {
    const w = rest[i];
    if (SHELL_OPTS_WITH_VALUE.has(w)) {
      i++;
    } else if (w === "-" || /^-[A-Za-z]*s[A-Za-z]*$/.test(w) || STDIN_PATHS.has(w)) {
      explicitStdin = true;
    } else if (!w.startsWith("-") && !w.startsWith("+")) {
      operands.push(w);
    }
  }
  return explicitStdin || operands.length === 0;
}
function pipedText(cmd) {
  const out = [];
  let c = cmd.pipeSrc;
  for (let guard = 0; c !== null && guard < 1e3; guard++) {
    out.push(...c.inputs);
    const run = stripCommandPrefix(c.words);
    const name = basename(run[0] ?? "");
    if (name === "echo" || name === "printf") {
      const args = run.slice(1).filter((w) => !/^-[neE]+$/.test(w));
      out.push(args.join(" ").replace(/\\n/g, "\n"));
    }
    c = c.pipeSrc;
  }
  return out;
}
function collect(source, depth, acc) {
  const flags = { tooDeep: false };
  const parsed = parseShellCommands(source, flags);
  if (flags.tooDeep)
    acc.tooDeep = true;
  for (const cmd of parsed) {
    const runnable = stripCommandPrefix(cmd.words);
    if (runnable.length === 0)
      continue;
    acc.commands.push(runnable);
    acc.expansions.push(cmd.expands.slice(cmd.words.length - runnable.length));
    let scripts = [];
    const embedded = embeddedScript(runnable);
    if (embedded !== null)
      scripts = [embedded];
    else if (readsScriptFromStdin(runnable))
      scripts = [...cmd.inputs, ...pipedText(cmd)];
    for (const script of scripts) {
      if (depth >= MAX_PARSE_DEPTH)
        acc.tooDeep = true;
      else
        collect(script, depth + 1, acc);
    }
  }
}
function analyzeShell(source) {
  const acc = { commands: [], expansions: [], tooDeep: false };
  collect(source, 0, acc);
  return acc;
}

// dist/hooks/git-gate.js
function readStdin(timeoutMs) {
  return new Promise((resolve) => {
    let data = "";
    const timer = setTimeout(() => resolve(data), timeoutMs);
    process.stdin.setEncoding("utf-8");
    process.stdin.on("data", (chunk) => {
      data += chunk;
    });
    process.stdin.on("end", () => {
      clearTimeout(timer);
      resolve(data);
    });
    process.stdin.on("error", () => {
      clearTimeout(timer);
      resolve(data);
    });
    process.stdin.resume();
  });
}
function buildPreToolUseOutput(allow, reason) {
  if (allow) {
    return { hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "allow" } };
  }
  return {
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: reason || "Bash command blocked by gramatr git gate."
    }
  };
}
function isMonorepo(workDir) {
  if ((0, import_node_fs.existsSync)((0, import_node_path.join)(workDir, "pnpm-workspace.yaml")))
    return true;
  try {
    const pkg = JSON.parse((0, import_node_fs.readFileSync)((0, import_node_path.join)(workDir, "package.json"), "utf8"));
    if (Array.isArray(pkg.workspaces) && pkg.workspaces.length > 0)
      return true;
    if (pkg.workspaces && typeof pkg.workspaces === "object" && Array.isArray(pkg.workspaces.packages) && (pkg.workspaces.packages.length ?? 0) > 0) {
      return true;
    }
  } catch {
  }
  return false;
}
function readPnpmWorkspacePatterns(workDir) {
  const yamlPath = (0, import_node_path.join)(workDir, "pnpm-workspace.yaml");
  if (!(0, import_node_fs.existsSync)(yamlPath))
    return null;
  let body;
  try {
    body = (0, import_node_fs.readFileSync)(yamlPath, "utf8");
  } catch {
    return null;
  }
  const lines = body.split(/\r?\n/);
  const patterns = [];
  let inPackages = false;
  for (const raw of lines) {
    const line = raw.replace(/#.*$/, "").trimEnd();
    if (!line.trim())
      continue;
    if (/^packages\s*:/.test(line)) {
      inPackages = true;
      continue;
    }
    if (inPackages) {
      if (/^[A-Za-z0-9_-]+\s*:/.test(line)) {
        inPackages = false;
        continue;
      }
      const m = line.match(/^\s*-\s*(?:"([^"]+)"|'([^']+)'|(\S+))\s*$/);
      if (m) {
        patterns.push(m[1] ?? m[2] ?? m[3] ?? "");
      } else {
        return null;
      }
    }
  }
  return patterns;
}
function expandSimpleGlob(workDir, pattern) {
  if (pattern.includes("**") || /[\[\]{}]/.test(pattern))
    return null;
  const segments = pattern.split("/").filter((s) => s.length > 0);
  let current = [workDir];
  for (const seg of segments) {
    const next = [];
    if (seg === "*") {
      for (const dir of current) {
        let entries;
        try {
          entries = (0, import_node_fs.readdirSync)(dir);
        } catch {
          continue;
        }
        for (const entry of entries) {
          const full = (0, import_node_path.join)(dir, entry);
          try {
            if ((0, import_node_fs.statSync)(full).isDirectory())
              next.push(full);
          } catch {
          }
        }
      }
    } else if (seg.includes("*")) {
      return null;
    } else {
      for (const dir of current) {
        const full = (0, import_node_path.join)(dir, seg);
        try {
          if ((0, import_node_fs.statSync)(full).isDirectory())
            next.push(full);
        } catch {
        }
      }
    }
    current = next;
  }
  return current;
}
function listWorkspacePackages(workDir) {
  let patterns = readPnpmWorkspacePatterns(workDir);
  if (!patterns) {
    try {
      const pkg = JSON.parse((0, import_node_fs.readFileSync)((0, import_node_path.join)(workDir, "package.json"), "utf8"));
      if (Array.isArray(pkg.workspaces)) {
        patterns = pkg.workspaces.filter((p) => typeof p === "string");
      } else if (pkg.workspaces && typeof pkg.workspaces === "object" && Array.isArray(pkg.workspaces.packages)) {
        patterns = pkg.workspaces.packages.filter((p) => typeof p === "string");
      }
    } catch {
      patterns = null;
    }
  }
  if (!patterns || patterns.length === 0)
    return [];
  const out = /* @__PURE__ */ new Set();
  for (const pat of patterns) {
    const expanded = expandSimpleGlob(workDir, pat);
    if (expanded === null) {
      process.stderr.write(`[git-gate] complex glob "${pat}" \u2014 falling back to single-package check
`);
      return [];
    }
    for (const dir of expanded) {
      if ((0, import_node_fs.existsSync)((0, import_node_path.join)(dir, "package.json")))
        out.add(dir);
    }
  }
  return Array.from(out);
}
function exportsReferenceDist(value) {
  if (typeof value === "string") {
    return /(^|\/)dist\//.test(value);
  }
  if (Array.isArray(value)) {
    return value.some(exportsReferenceDist);
  }
  if (value && typeof value === "object") {
    return Object.values(value).some(exportsReferenceDist);
  }
  return false;
}
function packageDeclaresDistEntry(pkgJson) {
  for (const field of ["main", "module", "types", "typings"]) {
    const v = pkgJson[field];
    if (typeof v === "string" && /(^|\/)dist\//.test(v))
      return true;
  }
  if (exportsReferenceDist(pkgJson.exports))
    return true;
  if (exportsReferenceDist(pkgJson.bin))
    return true;
  return false;
}
function newestMtimeUnder(dir, predicate, acc = { mtime: 0, path: "" }) {
  let entries;
  try {
    entries = (0, import_node_fs.readdirSync)(dir);
  } catch {
    return acc;
  }
  for (const entry of entries) {
    const full = (0, import_node_path.join)(dir, entry);
    let s;
    try {
      s = (0, import_node_fs.statSync)(full);
    } catch {
      continue;
    }
    if (s.isDirectory()) {
      if (entry === "node_modules")
        continue;
      newestMtimeUnder(full, predicate, acc);
    } else if (s.isFile() && predicate(full)) {
      const m = s.mtimeMs;
      if (m > acc.mtime) {
        acc.mtime = m;
        acc.path = full;
      }
    }
  }
  return acc;
}
function verifyPackageBuilt(pkgPath) {
  const pkgJsonPath = (0, import_node_path.join)(pkgPath, "package.json");
  let pkgJson;
  try {
    pkgJson = JSON.parse((0, import_node_fs.readFileSync)(pkgJsonPath, "utf8"));
  } catch {
    return { ok: true };
  }
  if (!packageDeclaresDistEntry(pkgJson))
    return { ok: true };
  const pkgName = typeof pkgJson.name === "string" && pkgJson.name.length > 0 ? pkgJson.name : pkgPath;
  const distDir = (0, import_node_path.join)(pkgPath, "dist");
  if (!(0, import_node_fs.existsSync)(distDir)) {
    return {
      ok: false,
      reason: `Run pnpm build before tagging. No dist/ directory in ${pkgName}.`
    };
  }
  const newestDist = newestMtimeUnder(distDir, (p) => p.endsWith(".js"));
  if (newestDist.mtime === 0) {
    return {
      ok: false,
      reason: `Run pnpm build before tagging. No .js files in dist/ for ${pkgName}.`
    };
  }
  const srcDir = (0, import_node_path.join)(pkgPath, "src");
  if ((0, import_node_fs.existsSync)(srcDir)) {
    const newestSrc = newestMtimeUnder(srcDir, (p) => (p.endsWith(".ts") || p.endsWith(".tsx")) && !p.endsWith(".d.ts") && !p.endsWith(".test.ts") && !p.endsWith(".test.tsx") && !p.endsWith(".spec.ts") && !p.endsWith(".spec.tsx") && !p.includes("/__tests__/") && !p.includes("/test/"));
    if (newestSrc.mtime > newestDist.mtime) {
      return {
        ok: false,
        reason: `Stale build for ${pkgName}: ${newestSrc.path} newer than dist/. Re-run pnpm build.`
      };
    }
  }
  return { ok: true };
}
function verifyBuildBeforeTag(workDir, version) {
  if (!version) {
    return {
      ok: false,
      reason: "Cannot read version from package.json. Run pnpm build before tagging."
    };
  }
  if (isMonorepo(workDir)) {
    const pkgs = listWorkspacePackages(workDir);
    if (pkgs.length === 0) {
      return verifyPackageBuilt(workDir);
    }
    for (const pkg of pkgs) {
      const r = verifyPackageBuilt(pkg);
      if (!r.ok)
        return r;
    }
    return { ok: true };
  }
  return verifyPackageBuilt(workDir);
}
var ALLOW = { allow: true };
var GIT_GLOBAL_FLAGS_WITH_SEPARATE_ARG = /* @__PURE__ */ new Set([
  "-C",
  "-c",
  "--git-dir",
  "--work-tree",
  "--namespace",
  "--super-prefix",
  "--exec-path",
  "--config-env",
  "--attr-source"
]);
function parseGitInvocation(words) {
  const first = words[0];
  if (first === void 0)
    return null;
  const slash = first.lastIndexOf("/");
  if ((slash === -1 ? first : first.slice(slash + 1)) !== "git")
    return null;
  let i = 1;
  while (i < words.length && words[i].startsWith("-") && words[i] !== "-") {
    i += GIT_GLOBAL_FLAGS_WITH_SEPARATE_ARG.has(words[i]) ? 2 : 1;
  }
  if (i >= words.length)
    return null;
  return { subcommand: words[i], args: words.slice(i + 1), subIndex: i };
}
function scanArgs(args, spec = {}) {
  const long = [];
  const short = /* @__PURE__ */ new Set();
  const positionals = [];
  let afterDoubleDash = false;
  let skipNext = false;
  for (const arg of args) {
    if (skipNext) {
      skipNext = false;
      continue;
    }
    if (afterDoubleDash) {
      positionals.push(arg);
      continue;
    }
    if (arg === "--") {
      afterDoubleDash = true;
      continue;
    }
    if (arg.startsWith("--")) {
      const eq = arg.indexOf("=");
      const name = eq === -1 ? arg : arg.slice(0, eq);
      long.push(name);
      if (eq === -1 && spec.longWithValue?.includes(name))
        skipNext = true;
      continue;
    }
    if (arg.startsWith("-") && arg.length > 1) {
      for (let i = 1; i < arg.length; i++) {
        const letter = arg[i];
        short.add(letter);
        if (spec.shortWithValue?.includes(letter)) {
          if (i === arg.length - 1)
            skipNext = true;
          break;
        }
      }
      continue;
    }
    positionals.push(arg);
  }
  return { long, short, positionals };
}
function hasLong(scanned, full, minLength = full.length) {
  return scanned.long.some((name) => name.length >= minLength && full.startsWith(name));
}
function blocked(detail, allowedInstead, fullCommand) {
  return {
    allow: false,
    reason: `Destructive git command blocked by the gramatr git gate: ${detail} ${allowedInstead} If the operation is really needed, ask the user to confirm it; they can run the command directly by typing \`! ${fullCommand}\` in the prompt.`
  };
}
var WHOLE_TREE_PATHSPEC = /^(\.\/*|:\/\.?|:\(top\)\.?)$/;
function isProtectedBranchRef(ref) {
  return ref === "main" || ref === "master" || ref === "refs/heads/main" || ref === "refs/heads/master";
}
function checkReset(args, full) {
  if (args.some((a) => /^--ha(r(d)?)?$/.test(a))) {
    return blocked("git reset --hard discards uncommitted changes and moves the branch.", "Allowed instead: `git reset --soft`, `git reset --mixed`, `git stash`, or `git restore <path>`.", full);
  }
  return ALLOW;
}
function checkPush(args, full) {
  const scanned = scanArgs(args, {
    longWithValue: ["--push-option", "--receive-pack", "--exec", "--repo"],
    shortWithValue: ["o"]
  });
  const pushesToProtected = scanned.positionals.some((tok) => {
    const ref = tok.startsWith("+") ? tok.slice(1) : tok;
    const colon = ref.indexOf(":");
    return isProtectedBranchRef(colon === -1 ? ref : ref.slice(colon + 1));
  });
  if (pushesToProtected) {
    return {
      allow: false,
      reason: "Use a PR to push to main. Direct pushes to main/master are not allowed. If this is confirmed deliberate, run the command directly by typing `! " + full + "` in the prompt."
    };
  }
  const forced = scanned.short.has("f") || hasLong(scanned, "--force-with-lease", "--for".length) || scanned.positionals.some((p) => p.startsWith("+"));
  if (forced) {
    return blocked("force-pushing (--force, -f, --force-with-lease, or a +refspec) rewrites history on the remote.", "A normal `git push origin <branch>` or `git push -u origin <branch>` is allowed.", full);
  }
  return ALLOW;
}
function checkClean(args, full) {
  const scanned = scanArgs(args, { shortWithValue: ["e"] });
  const force = scanned.short.has("f") || hasLong(scanned, "--force");
  const dryRun = scanned.short.has("n") || hasLong(scanned, "--dry-run", "--dry".length);
  const interactive = scanned.short.has("i") || hasLong(scanned, "--interactive");
  if (force && !dryRun && !interactive) {
    return blocked("git clean with force permanently deletes untracked files.", "Allowed instead: `git clean -n` (dry run) to list what would be removed, or remove specific files by path.", full);
  }
  return ALLOW;
}
function checkBranch(args, full) {
  const scanned = scanArgs(args);
  const forceDelete = scanned.short.has("D") || (scanned.short.has("d") || hasLong(scanned, "--delete", "--del".length)) && (scanned.short.has("f") || hasLong(scanned, "--force"));
  if (forceDelete) {
    return blocked("git branch -D (or --delete --force) deletes a branch even when it has unmerged commits.", "Allowed instead: `git branch -d <branch>`, which refuses to delete an unmerged branch.", full);
  }
  return ALLOW;
}
var WHOLE_TREE_ALTERNATIVES = "Allowed instead: `git restore <path>` (or `git checkout -- <path>`) for specific files, `git restore --staged .` to unstage, or `git stash` to set changes aside first.";
function checkCheckout(args, full) {
  const scanned = scanArgs(args, { shortWithValue: ["b", "B"], longWithValue: ["--orphan"] });
  if (scanned.short.has("f") || hasLong(scanned, "--force")) {
    return blocked("git checkout -f (--force) throws away local changes when switching or restoring.", "Allowed instead: `git checkout <branch>` (refuses to overwrite local changes), `git stash` to set changes aside first, or `git restore <path>` for specific files.", full);
  }
  const interactive = scanned.short.has("p") || hasLong(scanned, "--patch");
  if (!interactive && scanned.positionals.some((p) => WHOLE_TREE_PATHSPEC.test(p))) {
    return blocked("git checkout of `.` overwrites every uncommitted change in the working tree.", WHOLE_TREE_ALTERNATIVES, full);
  }
  return ALLOW;
}
function checkRestore(args, full) {
  const scanned = scanArgs(args, {
    shortWithValue: ["s"],
    longWithValue: ["--source", "--pathspec-from-file"]
  });
  const interactive = scanned.short.has("p") || hasLong(scanned, "--patch");
  const staged = scanned.short.has("S") || hasLong(scanned, "--staged");
  const worktree = scanned.short.has("W") || hasLong(scanned, "--worktree");
  const touchesWorktree = worktree || !staged;
  if (!interactive && touchesWorktree && scanned.positionals.some((p) => WHOLE_TREE_PATHSPEC.test(p))) {
    return blocked("git restore of `.` overwrites every uncommitted change in the working tree.", WHOLE_TREE_ALTERNATIVES, full);
  }
  return ALLOW;
}
var TAG_READ_ONLY_FLAG = /^(-l|--list|-v|--verify|-n|--contains|--points-at)$/;
function checkTag(tagArgs, cwd) {
  const hasOnlyReadOnlyFlags = tagArgs.every((arg) => TAG_READ_ONLY_FLAG.test(arg) || !arg.startsWith("-"));
  const hasReadOnlyFlag = tagArgs.some((arg) => TAG_READ_ONLY_FLAG.test(arg));
  if (hasOnlyReadOnlyFlags && hasReadOnlyFlag)
    return ALLOW;
  const workDir = cwd || process.cwd();
  const isRust = (0, import_node_fs.existsSync)((0, import_node_path.join)(workDir, "Cargo.toml"));
  const isNode = !isRust && (0, import_node_fs.existsSync)((0, import_node_path.join)(workDir, "package.json"));
  if (isRust) {
    return ALLOW;
  }
  if (!isNode) {
    return ALLOW;
  }
  let version;
  try {
    const pkg = JSON.parse((0, import_node_fs.readFileSync)((0, import_node_path.join)(workDir, "package.json"), "utf8"));
    version = pkg.version;
  } catch {
    return {
      allow: false,
      reason: "Run pnpm build and build-all-targets before tagging. Could not verify build artifacts."
    };
  }
  if (!version) {
    return {
      allow: false,
      reason: "Cannot read version from package.json. Run pnpm build before tagging."
    };
  }
  const result = verifyBuildBeforeTag(workDir, version);
  return result.ok ? ALLOW : { allow: false, reason: result.reason };
}
function runGitGatesOnInvocation(git, fullCommandForMessage, cwd) {
  switch (git.subcommand) {
    case "reset":
      return checkReset(git.args, fullCommandForMessage);
    case "push":
      return checkPush(git.args, fullCommandForMessage);
    case "clean":
      return checkClean(git.args, fullCommandForMessage);
    case "branch":
      return checkBranch(git.args, fullCommandForMessage);
    case "checkout":
      return checkCheckout(git.args, fullCommandForMessage);
    case "restore":
      return checkRestore(git.args, fullCommandForMessage);
    case "tag":
      return checkTag(git.args, cwd);
    default:
      return ALLOW;
  }
}
var EXPANSION_THEN_DASH = /^(?:\$\{[^}]*\}|\$[A-Za-z_][A-Za-z0-9_]*|\$SUBST)+-/;
function findUnresolvedExpansion(words, expands, subIndex) {
  if (expands[subIndex])
    return words[subIndex];
  for (let i = subIndex + 1; i < words.length; i++) {
    if (!expands[i])
      continue;
    const name = words[i].split("=")[0];
    if (name.includes("$") && (name.startsWith("-") || EXPANSION_THEN_DASH.test(name)))
      return words[i];
  }
  return null;
}
function checkGitCommand(command, cwd) {
  const trimmed = command.trim();
  const analysis = analyzeShell(trimmed);
  for (const [index, words] of analysis.commands.entries()) {
    const git = parseGitInvocation(words);
    if (!git)
      continue;
    const unresolved = findUnresolvedExpansion(words, analysis.expansions[index] ?? [], git.subIndex);
    if (unresolved !== null) {
      return {
        allow: false,
        reason: "The gramatr git gate cannot tell what `" + unresolved + "` expands to, and it decides which git subcommand or option this is. Write the subcommand and options out literally (variables are fine for values such as branch names), or ask the user to run it directly by typing `! " + trimmed + "` in the prompt."
      };
    }
    const result = runGitGatesOnInvocation(git, trimmed, cwd);
    if (!result.allow)
      return result;
  }
  if (analysis.tooDeep && /git/i.test(trimmed)) {
    return {
      allow: false,
      reason: "The gramatr git gate could not check this command because it is too deeply nested (command substitutions or shell -c scripts inside one another). Please split it into separate commands and run them one at a time; if it is really needed as written, ask the user to run it directly by typing `! " + trimmed + "` in the prompt."
    };
  }
  return ALLOW;
}
async function runGitGateHook(_args = []) {
  const raw = await readStdin(HOOK_STDIN_DEFAULT_TIMEOUT_MS);
  if (!raw.trim()) {
    process.stdout.write(JSON.stringify(buildPreToolUseOutput(true)));
    return 0;
  }
  try {
    const input = JSON.parse(raw);
    if (!input.tool_name || input.tool_name !== "Bash") {
      process.stdout.write(JSON.stringify(buildPreToolUseOutput(true)));
      return 0;
    }
    const command = input.tool_input?.command || "";
    if (!command) {
      process.stdout.write(JSON.stringify(buildPreToolUseOutput(true)));
      return 0;
    }
    const result = checkGitCommand(command);
    process.stdout.write(JSON.stringify(buildPreToolUseOutput(result.allow, result.reason)));
  } catch {
    process.stdout.write(JSON.stringify(buildPreToolUseOutput(true)));
  }
  return 0;
}

// dist/bin/git-gate.js
if (process.env.GRAMATR_GIT_GATE_NO_AUTOSTART !== "1") {
  runGitGateHook(process.argv.slice(2)).then((code) => process.exit(code)).catch(() => process.exit(0));
}
