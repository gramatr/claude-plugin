#!/usr/bin/env node
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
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

// dist/config-runtime.js
function sanitizeEnvToken(raw) {
  if (!raw)
    return "";
  const trimmed = raw.trim();
  if (trimmed === "" || trimmed === "null" || trimmed === "undefined")
    return "";
  return raw;
}
function getHomeDir() {
  const home = process.env.HOME;
  if (home && home.length > 0)
    return home;
  const userProfile = process.env.USERPROFILE;
  if (userProfile && userProfile.length > 0)
    return userProfile;
  return "";
}
function isKeyringFileOnlyFromEnv() {
  const raw = process.env.GRAMATR_KEYRING_FILE_ONLY;
  return raw === "1" || raw === "true";
}
var init_config_runtime = __esm({
  "dist/config-runtime.js"() {
    "use strict";
  }
});

// dist/hooks/lib/project-state.js
function findProjectRoot(startDir = process.cwd()) {
  let dir = startDir;
  for (; ; ) {
    if ((0, import_node_fs.existsSync)((0, import_node_path.join)(dir, GRAMATR_DIR)))
      return dir;
    const parent = (0, import_node_path.dirname)(dir);
    if (parent === dir)
      return startDir;
    dir = parent;
  }
}
function canonicalizeProjectRoot(dir) {
  const gitEnv = { ...process.env };
  for (const key of [
    "GIT_DIR",
    "GIT_WORK_TREE",
    "GIT_COMMON_DIR",
    "GIT_INDEX_FILE",
    "GIT_OBJECT_DIRECTORY",
    "GIT_ALTERNATE_OBJECT_DIRECTORIES",
    "GIT_CEILING_DIRECTORIES"
  ]) {
    delete gitEnv[key];
  }
  const git = (args) => {
    try {
      return (0, import_node_child_process.execFileSync)("git", args, {
        cwd: dir,
        env: gitEnv,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"]
      }).trim();
    } catch {
      return null;
    }
  };
  const gitDir = git(["rev-parse", "--git-dir"]);
  const commonDir = git(["rev-parse", "--git-common-dir"]);
  if (!gitDir || !commonDir)
    return dir;
  const abs = (p) => p.startsWith("/") ? p : (0, import_node_path.join)(dir, p);
  const absGitDir = abs(gitDir);
  const absCommonDir = abs(commonDir);
  if (absGitDir === absCommonDir)
    return dir;
  const mainRoot = (0, import_node_path.dirname)(absCommonDir);
  if ((0, import_node_fs.existsSync)((0, import_node_path.join)(mainRoot, GRAMATR_DIR)))
    return mainRoot;
  return dir;
}
function resolveProjectDir(opts = {}) {
  const winner = (() => {
    if (opts.cwd && opts.cwd.length > 0)
      return opts.cwd;
    if (opts.clientType) {
      const envName = CLIENT_PROJECT_DIR_ENV[opts.clientType];
      if (envName) {
        const value = process.env[envName];
        if (value && value.length > 0)
          return value;
      }
    }
    return findProjectRoot();
  })();
  return opts.canonicalizeWorktree ? canonicalizeProjectRoot(winner) : winner;
}
function getStatePaths(projectDir) {
  const dir = (0, import_node_path.join)(projectDir, GRAMATR_DIR);
  return {
    core: (0, import_node_path.join)(dir, CORE_FILE),
    runtime: (0, import_node_path.join)(dir, RUNTIME_FILE)
  };
}
function atomicWriteJson(filePath, dir, payload) {
  if (!(0, import_node_fs.existsSync)(dir)) {
    (0, import_node_fs.mkdirSync)(dir, { recursive: true, mode: 448 });
  }
  const tmp = `${filePath}.tmp.${process.pid}`;
  (0, import_node_fs.writeFileSync)(tmp, JSON.stringify(payload, null, 2) + "\n", { encoding: "utf8", mode: 384 });
  (0, import_node_fs.renameSync)(tmp, filePath);
  try {
    (0, import_node_fs.chmodSync)(filePath, 384);
  } catch {
  }
}
function readJson(filePath) {
  try {
    if (!(0, import_node_fs.existsSync)(filePath))
      return null;
    return JSON.parse((0, import_node_fs.readFileSync)(filePath, "utf8"));
  } catch {
    return null;
  }
}
function migrateCore(core) {
  if (!core.schema_version || core.schema_version < SCHEMA_VERSION) {
    return { ...core, schema_version: SCHEMA_VERSION };
  }
  return core;
}
function isNewShapeCore(raw) {
  return raw !== null && typeof raw.schema_version === "number" && raw.project !== void 0 && typeof raw.project.project_id === "string";
}
function legacyCoreIdentity(projectDir) {
  const dir = (0, import_node_path.join)(projectDir, GRAMATR_DIR);
  const legacyProject = readJson((0, import_node_path.join)(dir, "project.json"));
  const legacySettings = readJson((0, import_node_path.join)(dir, "settings.json"));
  const legacyGit = readJson((0, import_node_path.join)(dir, "git-context.json"));
  const project_id = legacyProject?.project_id ?? legacySettings?.project_id ?? "";
  if (!project_id)
    return null;
  const project = {
    project_id,
    slug: legacyProject?.slug ?? legacySettings?.project_name ?? ""
  };
  if (legacySettings?.project_entity_id) {
    project.project_entity_id = legacySettings.project_entity_id;
  }
  if (legacySettings?.project_name) {
    project.display_name = legacySettings.project_name;
  }
  if (legacySettings?.previously_known_as && legacySettings.previously_known_as.length > 0) {
    project.previously_known_as = legacySettings.previously_known_as;
  }
  const git_remote = legacyProject?.git_remote ?? legacyGit?.git_remote ?? legacyGit?.remote_url ?? void 0;
  const drift = git_remote ? { git_remote } : {};
  return { project, drift };
}
function legacyActiveSession(projectDir) {
  const legacySession = readJson((0, import_node_path.join)(projectDir, GRAMATR_DIR, "session.json"));
  if (!legacySession?.session_id)
    return void 0;
  const active = { session_id: legacySession.session_id };
  if (legacySession.client_session_id)
    active.client_session_id = legacySession.client_session_id;
  if (legacySession.interaction_id)
    active.interaction_id = legacySession.interaction_id;
  if (legacySession.client_type)
    active.client_type = legacySession.client_type;
  if (legacySession.written_at)
    active.written_at = legacySession.written_at;
  return active;
}
function synthesizeFromLegacy(projectDir) {
  const identity = legacyCoreIdentity(projectDir);
  if (!identity)
    return null;
  const state = {
    schema_version: SCHEMA_VERSION,
    project: identity.project,
    drift: identity.drift,
    recent_sessions: []
  };
  const active = legacyActiveSession(projectDir);
  if (active)
    state.active_session = active;
  return state;
}
function readProjectState(projectDir) {
  const paths = getStatePaths(projectDir);
  const rawCore = readJson(paths.core);
  const runtime = readJson(paths.runtime) ?? {};
  if (isNewShapeCore(rawCore)) {
    const core = migrateCore(rawCore);
    return {
      schema_version: core.schema_version,
      project: core.project,
      drift: core.drift ?? {},
      active_session: runtime.active_session,
      recent_sessions: runtime.recent_sessions ?? [],
      statusline_cache: runtime.statusline_cache
    };
  }
  const legacy = synthesizeFromLegacy(projectDir);
  if (!legacy)
    return null;
  return {
    ...legacy,
    active_session: runtime.active_session ?? legacy.active_session,
    recent_sessions: runtime.recent_sessions ?? legacy.recent_sessions,
    statusline_cache: runtime.statusline_cache ?? legacy.statusline_cache
  };
}
function readRuntime(projectDir) {
  return readJson(getStatePaths(projectDir).runtime) ?? {};
}
function patchRuntime(projectDir, patch) {
  const paths = getStatePaths(projectDir);
  const dir = (0, import_node_path.join)(projectDir, GRAMATR_DIR);
  const prev = readRuntime(projectDir);
  const next = { ...prev, ...patch };
  if (JSON.stringify(prev) === JSON.stringify(next)) {
    return;
  }
  atomicWriteJson(paths.runtime, dir, next);
}
function writeActiveSession(projectDir, session) {
  patchRuntime(projectDir, { active_session: session });
}
function activeSessionKeyFileName(clientSessionId, ext = "json") {
  const safe = clientSessionId.replace(/[^A-Za-z0-9._-]/g, "");
  if (!safe || safe === "." || safe === "..")
    return null;
  return `${safe}.${ext}`;
}
function activeSessionKeyPath(projectDir, clientSessionId) {
  const name = activeSessionKeyFileName(clientSessionId);
  if (!name)
    return null;
  return (0, import_node_path.join)(projectDir, GRAMATR_DIR, GRAMATR_SESSIONS_SUBDIR, name);
}
function writeActiveSessionForKey(projectDir, clientSessionId, session) {
  if (!clientSessionId)
    return false;
  const dest = activeSessionKeyPath(projectDir, clientSessionId);
  if (!dest)
    return false;
  try {
    atomicWriteJson(dest, (0, import_node_path.join)(projectDir, GRAMATR_DIR, GRAMATR_SESSIONS_SUBDIR), session);
    return true;
  } catch {
    return false;
  }
}
function mergeActiveSessionFields(prev, patch) {
  const defined = {};
  for (const [k, v] of Object.entries(patch)) {
    if (v !== void 0)
      defined[k] = v;
  }
  return {
    session_id: prev?.session_id ?? "",
    ...prev,
    ...defined
  };
}
function mergeActiveSession(projectDir, patch) {
  const prev = readRuntime(projectDir).active_session;
  const next = mergeActiveSessionFields(prev, patch);
  patchRuntime(projectDir, { active_session: next });
}
function isPlaceholderId(value) {
  return typeof value !== "string" || value.trim() === "" || PLACEHOLDER_IDS.has(value.trim());
}
function realIdOrUndefined(value) {
  return isPlaceholderId(value) ? void 0 : value;
}
function writeLegacySessionJson(projectDir, session) {
  const payload = {};
  const sessionId = realIdOrUndefined(session.session_id);
  const projectId = realIdOrUndefined(session.project_id);
  if (sessionId)
    payload.session_id = sessionId;
  if (projectId)
    payload.project_id = projectId;
  if (!payload.session_id && !payload.project_id)
    return;
  const dir = (0, import_node_path.join)(projectDir, GRAMATR_DIR);
  atomicWriteJson((0, import_node_path.join)(dir, "session.json"), dir, payload);
}
function persistBootstrapSessionState(projectDir, input) {
  const sessionId = realIdOrUndefined(input.sessionId);
  if (!sessionId)
    return;
  const projectId = realIdOrUndefined(input.projectId) ?? "";
  const clientType = input.clientType ?? "claude-code";
  const next = {
    session_id: sessionId,
    project_id: projectId,
    client_session_id: input.clientSessionId || null,
    client_type: clientType,
    written_at: (/* @__PURE__ */ new Date()).toISOString(),
    ...input.model ? { model: input.model } : {}
  };
  const dir = (0, import_node_path.join)(projectDir, GRAMATR_DIR);
  const target = (0, import_node_path.join)(dir, "session.json");
  let unchanged = false;
  try {
    const prev = JSON.parse((0, import_node_fs.readFileSync)(target, "utf8"));
    unchanged = prev.session_id === next.session_id && prev.project_id === next.project_id && (prev.client_session_id ?? null) === (next.client_session_id ?? null) && prev.client_type === next.client_type && (prev.model ?? "") === (next.model ?? "");
  } catch {
  }
  if (!unchanged) {
    try {
      atomicWriteJson(target, dir, next);
    } catch {
    }
  }
  try {
    mergeActiveSession(projectDir, {
      session_id: sessionId,
      client_session_id: input.clientSessionId || void 0,
      client_type: clientType,
      written_at: next.written_at,
      ...next.model ? { model: next.model } : {}
    });
  } catch {
  }
  writeActiveSessionForKey(projectDir, input.clientSessionId, {
    session_id: sessionId,
    client_session_id: input.clientSessionId || void 0,
    client_type: clientType,
    written_at: next.written_at,
    ...next.model ? { model: next.model } : {}
  });
}
var import_node_child_process, import_node_fs, import_node_path, GRAMATR_DIR, CLIENT_PROJECT_DIR_ENV, CORE_FILE, RUNTIME_FILE, SCHEMA_VERSION, GRAMATR_SESSIONS_SUBDIR, PLACEHOLDER_IDS;
var init_project_state = __esm({
  "dist/hooks/lib/project-state.js"() {
    "use strict";
    import_node_child_process = require("node:child_process");
    import_node_fs = require("node:fs");
    import_node_path = require("node:path");
    GRAMATR_DIR = ".gramatr";
    CLIENT_PROJECT_DIR_ENV = {
      // gramatr-allow: c1
      "claude-code": "CLAUDE_PROJECT_DIR",
      // TODO(#3289): confirm Cursor's project-dir env var name when wiring the
      // Cursor client. Placeholder constant — not yet read by any live client.
      cursor: "CURSOR_PROJECT_DIR",
      // TODO(#3289): confirm Windsurf's project-dir env var name.
      windsurf: "WINDSURF_PROJECT_DIR",
      // TODO(#3289): confirm Codex's project-dir env var name.
      codex: "CODEX_PROJECT_DIR"
    };
    CORE_FILE = "project.json";
    RUNTIME_FILE = "runtime.json";
    SCHEMA_VERSION = 1;
    GRAMATR_SESSIONS_SUBDIR = "sessions";
    PLACEHOLDER_IDS = /* @__PURE__ */ new Set([
      "no-session",
      "no-interaction",
      "no-project",
      "local"
    ]);
  }
});

// dist/hooks/lib/mint-credential-store.js
function currentPlatform() {
  return platformImpl ?? process.platform;
}
function scopedKeyringService(projectId) {
  return `${KEYRING_SERVICE}:${projectId}`;
}
function scopedFileBackendName(projectId) {
  return `${FILE_BACKEND_NAME}-${projectId}`;
}
function getFileBackendPath(projectId) {
  return (0, import_node_path2.join)(getHomeDir(), ".gramatr", scopedFileBackendName(projectId));
}
function fileBackendForced() {
  return isKeyringFileOnlyFromEnv();
}
function runKeyringCmd(cmd, args, input) {
  try {
    const res = spawnImpl(cmd, args, {
      timeout: KEYRING_CMD_TIMEOUT_MS,
      encoding: "utf8",
      input,
      // Never inherit stdio — keep secret bytes off the terminal.
      stdio: ["pipe", "pipe", "pipe"]
    });
    if (!res || res.error || res.status !== 0)
      return null;
    return { stdout: res.stdout ?? "" };
  } catch {
    return null;
  }
}
function macosWrite(secret, service) {
  const res = runKeyringCmd("security", [
    "add-generic-password",
    "-a",
    KEYRING_ACCOUNT,
    "-s",
    service,
    "-U",
    "-w",
    secret
  ]);
  return res !== null;
}
function macosRead(service) {
  const res = runKeyringCmd("security", [
    "find-generic-password",
    "-a",
    KEYRING_ACCOUNT,
    "-s",
    service,
    "-w"
  ]);
  if (!res)
    return null;
  const out = res.stdout.trim();
  return out.length > 0 ? out : null;
}
function macosDelete(service) {
  runKeyringCmd("security", [
    "delete-generic-password",
    "-a",
    KEYRING_ACCOUNT,
    "-s",
    service
  ]);
}
function secretToolWrite(secret, service) {
  const res = runKeyringCmd("secret-tool", ["store", "--label", service, "service", service, "account", KEYRING_ACCOUNT], secret);
  return res !== null;
}
function secretToolRead(service) {
  const res = runKeyringCmd("secret-tool", [
    "lookup",
    "service",
    service,
    "account",
    KEYRING_ACCOUNT
  ]);
  if (!res)
    return null;
  const out = res.stdout.trim();
  return out.length > 0 ? out : null;
}
function secretToolDelete(service) {
  runKeyringCmd("secret-tool", [
    "clear",
    "service",
    service,
    "account",
    KEYRING_ACCOUNT
  ]);
}
function windowsWrite(secret, service) {
  const target = `${service}:${KEYRING_ACCOUNT}`;
  const res = runKeyringCmd("cmdkey", [
    `/generic:${target}`,
    `/user:${KEYRING_ACCOUNT}`,
    `/pass:${secret}`
  ]);
  return res !== null;
}
function windowsRead(service) {
  const target = `${service}:${KEYRING_ACCOUNT}`;
  const script = `$ErrorActionPreference='SilentlyContinue';[void][Windows.Security.Credentials.PasswordVault,Windows.Security.Credentials,ContentType=WindowsRuntime];try{$v=New-Object Windows.Security.Credentials.PasswordVault;$c=$v.Retrieve('${target}','${KEYRING_ACCOUNT}');$c.RetrievePassword();$c.Password}catch{''}`;
  const res = runKeyringCmd("powershell", ["-NoProfile", "-Command", script]);
  if (!res)
    return null;
  const out = res.stdout.trim();
  return out.length > 0 ? out : null;
}
function windowsDelete(service) {
  const target = `${service}:${KEYRING_ACCOUNT}`;
  runKeyringCmd("cmdkey", [`/delete:${target}`]);
}
function fileWrite(record, dest) {
  try {
    const dir = (0, import_node_path2.join)(getHomeDir(), ".gramatr");
    if (!(0, import_node_fs2.existsSync)(dir))
      (0, import_node_fs2.mkdirSync)(dir, { recursive: true, mode: 448 });
    const tmp = `${dest}.tmp.${process.pid}`;
    (0, import_node_fs2.writeFileSync)(tmp, record, { encoding: "utf8", mode: 384 });
    (0, import_node_fs2.renameSync)(tmp, dest);
    try {
      (0, import_node_fs2.chmodSync)(dest, 384);
    } catch {
    }
    return true;
  } catch {
    return false;
  }
}
function fileRead(dest) {
  try {
    if (!(0, import_node_fs2.existsSync)(dest))
      return null;
    const raw = (0, import_node_fs2.readFileSync)(dest, "utf8").trim();
    return raw.length > 0 ? raw : null;
  } catch {
    return null;
  }
}
function fileDelete(dest) {
  try {
    (0, import_node_fs2.rmSync)(dest, { force: true });
  } catch {
  }
}
function nativeBackend() {
  if (fileBackendForced())
    return "file";
  switch (currentPlatform()) {
    case "darwin":
      return "macos";
    case "win32":
      return "windows";
    case "linux":
      return "secret-tool";
    default:
      return "file";
  }
}
function writeMintCredentialCore(record, service, filePath) {
  const payload = JSON.stringify(record);
  const backend = nativeBackend();
  if (backend === "macos" && macosWrite(payload, service))
    return "macos";
  if (backend === "secret-tool" && secretToolWrite(payload, service))
    return "secret-tool";
  if (backend === "windows" && windowsWrite(payload, service))
    return "windows";
  return fileWrite(payload, filePath) ? "file" : "none";
}
function readMintCredentialCore(service, filePath) {
  const backend = nativeBackend();
  let raw = null;
  if (backend === "macos")
    raw = macosRead(service);
  else if (backend === "secret-tool")
    raw = secretToolRead(service);
  else if (backend === "windows")
    raw = windowsRead(service);
  if (!raw)
    raw = fileRead(filePath);
  if (!raw)
    return null;
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed.token === "string" && parsed.token.length > 0 && typeof parsed.expires_at === "string" && parsed.expires_at.length > 0 && typeof parsed.device_id === "string" && parsed.device_id.length > 0) {
      return { token: parsed.token, expires_at: parsed.expires_at, device_id: parsed.device_id };
    }
    return null;
  } catch {
    return null;
  }
}
function deleteMintCredentialCore(service, filePath) {
  try {
    macosDelete(service);
  } catch {
  }
  try {
    secretToolDelete(service);
  } catch {
  }
  try {
    windowsDelete(service);
  } catch {
  }
  fileDelete(filePath);
}
function writeMintCredential(record, projectId) {
  return writeMintCredentialCore(record, scopedKeyringService(projectId), getFileBackendPath(projectId));
}
function writeDeviceMintCredential(record) {
  return writeMintCredentialCore(record, KEYRING_SERVICE, getDeviceFileBackendPath());
}
function readDeviceMintCredential() {
  return readMintCredentialCore(KEYRING_SERVICE, getDeviceFileBackendPath());
}
function deleteDeviceMintCredential() {
  deleteMintCredentialCore(KEYRING_SERVICE, getDeviceFileBackendPath());
}
function getDeviceFileBackendPath() {
  return (0, import_node_path2.join)(getHomeDir(), ".gramatr", FILE_BACKEND_NAME);
}
function isMintCredentialUsable(record, now = Date.now()) {
  if (!record)
    return false;
  const exp = Date.parse(record.expires_at);
  if (Number.isNaN(exp))
    return false;
  return exp - 6e4 > now;
}
var import_node_child_process2, import_node_fs2, import_node_path2, spawnImpl, platformImpl, KEYRING_SERVICE, KEYRING_ACCOUNT, FILE_BACKEND_NAME, KEYRING_CMD_TIMEOUT_MS;
var init_mint_credential_store = __esm({
  "dist/hooks/lib/mint-credential-store.js"() {
    "use strict";
    import_node_child_process2 = require("node:child_process");
    import_node_fs2 = require("node:fs");
    import_node_path2 = require("node:path");
    init_config_runtime();
    spawnImpl = import_node_child_process2.spawnSync;
    platformImpl = null;
    KEYRING_SERVICE = "gramatr-mint-credential";
    KEYRING_ACCOUNT = "gramatr";
    FILE_BACKEND_NAME = ".mint-credential";
    KEYRING_CMD_TIMEOUT_MS = 3e3;
  }
});

// ../proof-crypto/dist/index.js
function generateEd25519KeyPair() {
  const { privateKey, publicKey } = (0, import_node_crypto.generateKeyPairSync)("ed25519");
  return { privateKey, publicKey };
}
function toPublicJwk(publicKey) {
  const jwk = publicKey.export({ format: "jwk" });
  if (!jwk.x) {
    throw new Error('proof-crypto: public key JWK export missing required "x" member');
  }
  return { kty: "OKP", crv: "Ed25519", x: jwk.x };
}
function jwkThumbprint(jwk) {
  const canonical = `{"crv":"${jwk.crv}","kty":"${jwk.kty}","x":"${jwk.x}"}`;
  return (0, import_node_crypto.createHash)("sha256").update(canonical).digest("base64url");
}
function b64url(input) {
  return Buffer.from(input).toString("base64url");
}
function buildCompactEnvelope(privateKey, publicJwk, typ, payload) {
  const header = { typ, alg: "EdDSA", jwk: publicJwk };
  const signingInput = `${b64url(JSON.stringify(header))}.${b64url(JSON.stringify(payload))}`;
  const signature = (0, import_node_crypto.sign)(null, Buffer.from(signingInput, "ascii"), privateKey);
  return `${signingInput}.${b64url(signature)}`;
}
var import_node_crypto;
var init_dist = __esm({
  "../proof-crypto/dist/index.js"() {
    "use strict";
    import_node_crypto = require("node:crypto");
  }
});

// dist/hooks/lib/dpop-key.js
var init_dpop_key = __esm({
  "dist/hooks/lib/dpop-key.js"() {
    "use strict";
    init_dist();
  }
});

// dist/hooks/lib/session-rest-token.js
function sanitizeClientSessionIdForFilename(clientSessionId) {
  return clientSessionId.replace(/[^a-zA-Z0-9_-]/g, "_");
}
function getSessionTokenPath(projectDir, clientSessionId) {
  if (clientSessionId) {
    return (0, import_node_path4.join)(projectDir, GRAMATR_DIR2, SESSION_TOKEN_SIDECAR_DIR, `${sanitizeClientSessionIdForFilename(clientSessionId)}.session`);
  }
  return (0, import_node_path4.join)(projectDir, GRAMATR_DIR2, SESSION_FILE);
}
function normalizeRestTokenBlock(block) {
  if (!block || typeof block !== "object")
    return null;
  const { token, expires_at, base_url, aud, issued_at, written_at, session_id } = block;
  if (typeof token === "string" && token.length > 0 && typeof expires_at === "string" && expires_at.length > 0 && typeof base_url === "string" && base_url.length > 0 && typeof aud === "string" && aud.length > 0) {
    const file = { token, expires_at, base_url, aud };
    if (typeof issued_at === "string" && issued_at.length > 0)
      file.issued_at = issued_at;
    if (typeof written_at === "string" && written_at.length > 0)
      file.written_at = written_at;
    if (typeof session_id === "string" && session_id.length > 0)
      file.session_id = session_id;
    return file;
  }
  return null;
}
function readSessionToken(projectDir, clientSessionId) {
  const dest = getSessionTokenPath(projectDir, clientSessionId);
  try {
    if (!(0, import_node_fs4.existsSync)(dest))
      return null;
    const parsed = JSON.parse((0, import_node_fs4.readFileSync)(dest, "utf8"));
    return normalizeRestTokenBlock(parsed);
  } catch {
    return null;
  }
}
function isSessionTokenValid(file, now = Date.now()) {
  if (!file)
    return false;
  const exp = Date.parse(file.expires_at);
  if (Number.isNaN(exp))
    return false;
  return exp - SESSION_TOKEN_EXPIRY_SKEW_MS > now;
}
function apiV1Base(baseUrl) {
  const trimmed = baseUrl.replace(/\/+$/, "");
  return `${trimmed}/api/v1`;
}
var import_node_fs4, import_node_path4, GRAMATR_DIR2, SESSION_FILE, SESSION_TOKEN_EXPIRY_SKEW_MS, SESSION_TOKEN_SIDECAR_DIR;
var init_session_rest_token = __esm({
  "dist/hooks/lib/session-rest-token.js"() {
    "use strict";
    import_node_fs4 = require("node:fs");
    import_node_path4 = require("node:path");
    init_dpop_key();
    GRAMATR_DIR2 = ".gramatr";
    SESSION_FILE = ".session";
    SESSION_TOKEN_EXPIRY_SKEW_MS = 30 * 1e3;
    SESSION_TOKEN_SIDECAR_DIR = "sessions";
  }
});

// dist/hooks/lib/device-key.js
function generateDeviceKeyPair() {
  const { privateKey, publicKey } = generateEd25519KeyPair();
  const publicJwk = toPublicJwk(publicKey);
  const thumbprint = jwkThumbprint(publicJwk);
  return { privateKey, publicKey, publicJwk, thumbprint };
}
function buildDeviceProof(keyPair, params) {
  return buildCompactEnvelope(keyPair.privateKey, keyPair.publicJwk, DEVICE_JWT_TYP, {
    nonce: params.nonce,
    iat: params.iat ?? Math.floor(Date.now() / 1e3),
    jti: params.jti ?? b64url((0, import_node_crypto2.randomBytes)(16)),
    ...params.backend ? { backend: params.backend } : {}
  });
}
var import_node_crypto2, DEVICE_JWT_TYP;
var init_device_key = __esm({
  "dist/hooks/lib/device-key.js"() {
    "use strict";
    init_dist();
    import_node_crypto2 = require("node:crypto");
    DEVICE_JWT_TYP = "device-key+jwt";
  }
});

// dist/hooks/lib/device-key-store.js
function currentPlatform2() {
  return platformImpl2 ?? process.platform;
}
function toBackendKind(backend) {
  return backend === "macos" || backend === "secret-tool" || backend === "windows" ? "keychain" : "file";
}
function runKeyringCmd2(cmd, args, input) {
  try {
    const res = spawnImpl2(cmd, args, {
      timeout: KEYRING_CMD_TIMEOUT_MS2,
      encoding: "utf8",
      input,
      // Never inherit stdio — keep secret bytes off the terminal.
      stdio: ["pipe", "pipe", "pipe"]
    });
    if (!res || res.error || res.status !== 0)
      return null;
    return { stdout: res.stdout ?? "" };
  } catch {
    return null;
  }
}
function macosWrite2(secret) {
  const res = runKeyringCmd2("security", [
    "add-generic-password",
    "-a",
    KEYRING_ACCOUNT2,
    "-s",
    KEYRING_SERVICE2,
    "-U",
    "-w",
    secret
  ]);
  return res !== null;
}
function macosRead2() {
  const res = runKeyringCmd2("security", [
    "find-generic-password",
    "-a",
    KEYRING_ACCOUNT2,
    "-s",
    KEYRING_SERVICE2,
    "-w"
  ]);
  if (!res)
    return null;
  const out = res.stdout.trim();
  return out.length > 0 ? out : null;
}
function secretToolWrite2(secret) {
  const res = runKeyringCmd2("secret-tool", ["store", "--label", KEYRING_SERVICE2, "service", KEYRING_SERVICE2, "account", KEYRING_ACCOUNT2], secret);
  return res !== null;
}
function secretToolRead2() {
  const res = runKeyringCmd2("secret-tool", [
    "lookup",
    "service",
    KEYRING_SERVICE2,
    "account",
    KEYRING_ACCOUNT2
  ]);
  if (!res)
    return null;
  const out = res.stdout.trim();
  return out.length > 0 ? out : null;
}
function windowsWrite2(secret) {
  const target = `${KEYRING_SERVICE2}:${KEYRING_ACCOUNT2}`;
  const res = runKeyringCmd2("cmdkey", [
    `/generic:${target}`,
    `/user:${KEYRING_ACCOUNT2}`,
    `/pass:${secret}`
  ]);
  return res !== null;
}
function windowsRead2() {
  const target = `${KEYRING_SERVICE2}:${KEYRING_ACCOUNT2}`;
  const script = `$ErrorActionPreference='SilentlyContinue';[void][Windows.Security.Credentials.PasswordVault,Windows.Security.Credentials,ContentType=WindowsRuntime];try{$v=New-Object Windows.Security.Credentials.PasswordVault;$c=$v.Retrieve('${target}','${KEYRING_ACCOUNT2}');$c.RetrievePassword();$c.Password}catch{''}`;
  const res = runKeyringCmd2("powershell", ["-NoProfile", "-Command", script]);
  if (!res)
    return null;
  const out = res.stdout.trim();
  return out.length > 0 ? out : null;
}
function fileWrite2(record) {
  try {
    const dir = (0, import_node_path5.join)(getHomeDir(), ".gramatr");
    if (!(0, import_node_fs5.existsSync)(dir))
      (0, import_node_fs5.mkdirSync)(dir, { recursive: true, mode: 448 });
    const dest = getFileBackendPath2();
    const tmp = `${dest}.tmp.${process.pid}`;
    (0, import_node_fs5.writeFileSync)(tmp, record, { encoding: "utf8", mode: 384 });
    (0, import_node_fs5.renameSync)(tmp, dest);
    try {
      (0, import_node_fs5.chmodSync)(dest, 384);
    } catch {
    }
    return true;
  } catch {
    return false;
  }
}
function fileRead2() {
  try {
    const dest = getFileBackendPath2();
    if (!(0, import_node_fs5.existsSync)(dest))
      return null;
    const raw = (0, import_node_fs5.readFileSync)(dest, "utf8").trim();
    return raw.length > 0 ? raw : null;
  } catch {
    return null;
  }
}
function getFileBackendPath2() {
  return (0, import_node_path5.join)(getHomeDir(), ".gramatr", FILE_BACKEND_NAME2);
}
function fileBackendForced2() {
  return isKeyringFileOnlyFromEnv();
}
function nativeBackend2() {
  if (fileBackendForced2())
    return "file";
  switch (currentPlatform2()) {
    case "darwin":
      return "macos";
    case "win32":
      return "windows";
    case "linux":
      return "secret-tool";
    default:
      return "file";
  }
}
function reconstructDeviceKeyPair(privateJwk) {
  const privateKey = (0, import_node_crypto3.createPrivateKey)({ key: privateJwk, format: "jwk" });
  const publicKey = (0, import_node_crypto3.createPublicKey)(privateKey);
  const publicJwk = toPublicJwk(publicKey);
  const thumbprint = jwkThumbprint(publicJwk);
  return { privateKey, publicKey, publicJwk, thumbprint };
}
function writeDeviceKey(keyPair) {
  const privateJwk = keyPair.privateKey.export({ format: "jwk" });
  const payload = JSON.stringify({ privateJwk });
  const backend = nativeBackend2();
  if (backend === "macos" && macosWrite2(payload))
    return "macos";
  if (backend === "secret-tool" && secretToolWrite2(payload))
    return "secret-tool";
  if (backend === "windows" && windowsWrite2(payload))
    return "windows";
  return fileWrite2(payload) ? "file" : "none";
}
function readDeviceKey() {
  const backend = nativeBackend2();
  let raw = null;
  let servedBy = "none";
  if (backend === "macos") {
    raw = macosRead2();
    if (raw)
      servedBy = "macos";
  } else if (backend === "secret-tool") {
    raw = secretToolRead2();
    if (raw)
      servedBy = "secret-tool";
  } else if (backend === "windows") {
    raw = windowsRead2();
    if (raw)
      servedBy = "windows";
  }
  if (!raw) {
    raw = fileRead2();
    if (raw)
      servedBy = "file";
  }
  if (!raw)
    return null;
  try {
    const parsed = JSON.parse(raw);
    const jwk = parsed.privateJwk;
    if (!jwk || jwk.kty !== "OKP" || jwk.crv !== "Ed25519" || typeof jwk.x !== "string" || jwk.x.length === 0 || typeof jwk.d !== "string" || jwk.d.length === 0) {
      return null;
    }
    return { keyPair: reconstructDeviceKeyPair(jwk), backend: toBackendKind(servedBy) };
  } catch {
    return null;
  }
}
function getOrCreateDeviceKeyPair() {
  const existing = readDeviceKey();
  if (existing)
    return existing;
  const keyPair = generateDeviceKeyPair();
  const backend = writeDeviceKey(keyPair);
  return { keyPair, backend: toBackendKind(backend) };
}
var import_node_child_process3, import_node_fs5, import_node_path5, import_node_crypto3, spawnImpl2, platformImpl2, KEYRING_SERVICE2, KEYRING_ACCOUNT2, FILE_BACKEND_NAME2, KEYRING_CMD_TIMEOUT_MS2;
var init_device_key_store = __esm({
  "dist/hooks/lib/device-key-store.js"() {
    "use strict";
    import_node_child_process3 = require("node:child_process");
    import_node_fs5 = require("node:fs");
    import_node_path5 = require("node:path");
    import_node_crypto3 = require("node:crypto");
    init_config_runtime();
    init_device_key();
    spawnImpl2 = import_node_child_process3.spawnSync;
    platformImpl2 = null;
    KEYRING_SERVICE2 = "gramatr-device-key";
    KEYRING_ACCOUNT2 = "gramatr";
    FILE_BACKEND_NAME2 = ".device-key";
    KEYRING_CMD_TIMEOUT_MS2 = 3e3;
  }
});

// ../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/polyfills.js
var require_polyfills = __commonJS({
  "../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/polyfills.js"(exports2, module2) {
    var constants = require("constants");
    var origCwd = process.cwd;
    var cwd = null;
    var platform = process.env.GRACEFUL_FS_PLATFORM || process.platform;
    process.cwd = function() {
      if (!cwd)
        cwd = origCwd.call(process);
      return cwd;
    };
    try {
      process.cwd();
    } catch (er) {
    }
    if (typeof process.chdir === "function") {
      chdir = process.chdir;
      process.chdir = function(d) {
        cwd = null;
        chdir.call(process, d);
      };
      if (Object.setPrototypeOf) Object.setPrototypeOf(process.chdir, chdir);
    }
    var chdir;
    module2.exports = patch;
    function patch(fs) {
      if (constants.hasOwnProperty("O_SYMLINK") && process.version.match(/^v0\.6\.[0-2]|^v0\.5\./)) {
        patchLchmod(fs);
      }
      if (!fs.lutimes) {
        patchLutimes(fs);
      }
      fs.chown = chownFix(fs.chown);
      fs.fchown = chownFix(fs.fchown);
      fs.lchown = chownFix(fs.lchown);
      fs.chmod = chmodFix(fs.chmod);
      fs.fchmod = chmodFix(fs.fchmod);
      fs.lchmod = chmodFix(fs.lchmod);
      fs.chownSync = chownFixSync(fs.chownSync);
      fs.fchownSync = chownFixSync(fs.fchownSync);
      fs.lchownSync = chownFixSync(fs.lchownSync);
      fs.chmodSync = chmodFixSync(fs.chmodSync);
      fs.fchmodSync = chmodFixSync(fs.fchmodSync);
      fs.lchmodSync = chmodFixSync(fs.lchmodSync);
      fs.stat = statFix(fs.stat);
      fs.fstat = statFix(fs.fstat);
      fs.lstat = statFix(fs.lstat);
      fs.statSync = statFixSync(fs.statSync);
      fs.fstatSync = statFixSync(fs.fstatSync);
      fs.lstatSync = statFixSync(fs.lstatSync);
      if (fs.chmod && !fs.lchmod) {
        fs.lchmod = function(path, mode, cb) {
          if (cb) process.nextTick(cb);
        };
        fs.lchmodSync = function() {
        };
      }
      if (fs.chown && !fs.lchown) {
        fs.lchown = function(path, uid, gid, cb) {
          if (cb) process.nextTick(cb);
        };
        fs.lchownSync = function() {
        };
      }
      if (platform === "win32") {
        fs.rename = typeof fs.rename !== "function" ? fs.rename : (function(fs$rename) {
          function rename(from, to, cb) {
            var start = Date.now();
            var backoff = 0;
            fs$rename(from, to, function CB(er) {
              if (er && (er.code === "EACCES" || er.code === "EPERM" || er.code === "EBUSY") && Date.now() - start < 6e4) {
                setTimeout(function() {
                  fs.stat(to, function(stater, st) {
                    if (stater && stater.code === "ENOENT")
                      fs$rename(from, to, CB);
                    else
                      cb(er);
                  });
                }, backoff);
                if (backoff < 100)
                  backoff += 10;
                return;
              }
              if (cb) cb(er);
            });
          }
          if (Object.setPrototypeOf) Object.setPrototypeOf(rename, fs$rename);
          return rename;
        })(fs.rename);
      }
      fs.read = typeof fs.read !== "function" ? fs.read : (function(fs$read) {
        function read(fd, buffer, offset, length, position, callback_) {
          var callback;
          if (callback_ && typeof callback_ === "function") {
            var eagCounter = 0;
            callback = function(er, _, __) {
              if (er && er.code === "EAGAIN" && eagCounter < 10) {
                eagCounter++;
                return fs$read.call(fs, fd, buffer, offset, length, position, callback);
              }
              callback_.apply(this, arguments);
            };
          }
          return fs$read.call(fs, fd, buffer, offset, length, position, callback);
        }
        if (Object.setPrototypeOf) Object.setPrototypeOf(read, fs$read);
        return read;
      })(fs.read);
      fs.readSync = typeof fs.readSync !== "function" ? fs.readSync : /* @__PURE__ */ (function(fs$readSync) {
        return function(fd, buffer, offset, length, position) {
          var eagCounter = 0;
          while (true) {
            try {
              return fs$readSync.call(fs, fd, buffer, offset, length, position);
            } catch (er) {
              if (er.code === "EAGAIN" && eagCounter < 10) {
                eagCounter++;
                continue;
              }
              throw er;
            }
          }
        };
      })(fs.readSync);
      function patchLchmod(fs2) {
        fs2.lchmod = function(path, mode, callback) {
          fs2.open(
            path,
            constants.O_WRONLY | constants.O_SYMLINK,
            mode,
            function(err, fd) {
              if (err) {
                if (callback) callback(err);
                return;
              }
              fs2.fchmod(fd, mode, function(err2) {
                fs2.close(fd, function(err22) {
                  if (callback) callback(err2 || err22);
                });
              });
            }
          );
        };
        fs2.lchmodSync = function(path, mode) {
          var fd = fs2.openSync(path, constants.O_WRONLY | constants.O_SYMLINK, mode);
          var threw = true;
          var ret;
          try {
            ret = fs2.fchmodSync(fd, mode);
            threw = false;
          } finally {
            if (threw) {
              try {
                fs2.closeSync(fd);
              } catch (er) {
              }
            } else {
              fs2.closeSync(fd);
            }
          }
          return ret;
        };
      }
      function patchLutimes(fs2) {
        if (constants.hasOwnProperty("O_SYMLINK") && fs2.futimes) {
          fs2.lutimes = function(path, at, mt, cb) {
            fs2.open(path, constants.O_SYMLINK, function(er, fd) {
              if (er) {
                if (cb) cb(er);
                return;
              }
              fs2.futimes(fd, at, mt, function(er2) {
                fs2.close(fd, function(er22) {
                  if (cb) cb(er2 || er22);
                });
              });
            });
          };
          fs2.lutimesSync = function(path, at, mt) {
            var fd = fs2.openSync(path, constants.O_SYMLINK);
            var ret;
            var threw = true;
            try {
              ret = fs2.futimesSync(fd, at, mt);
              threw = false;
            } finally {
              if (threw) {
                try {
                  fs2.closeSync(fd);
                } catch (er) {
                }
              } else {
                fs2.closeSync(fd);
              }
            }
            return ret;
          };
        } else if (fs2.futimes) {
          fs2.lutimes = function(_a, _b, _c, cb) {
            if (cb) process.nextTick(cb);
          };
          fs2.lutimesSync = function() {
          };
        }
      }
      function chmodFix(orig) {
        if (!orig) return orig;
        return function(target, mode, cb) {
          return orig.call(fs, target, mode, function(er) {
            if (chownErOk(er)) er = null;
            if (cb) cb.apply(this, arguments);
          });
        };
      }
      function chmodFixSync(orig) {
        if (!orig) return orig;
        return function(target, mode) {
          try {
            return orig.call(fs, target, mode);
          } catch (er) {
            if (!chownErOk(er)) throw er;
          }
        };
      }
      function chownFix(orig) {
        if (!orig) return orig;
        return function(target, uid, gid, cb) {
          return orig.call(fs, target, uid, gid, function(er) {
            if (chownErOk(er)) er = null;
            if (cb) cb.apply(this, arguments);
          });
        };
      }
      function chownFixSync(orig) {
        if (!orig) return orig;
        return function(target, uid, gid) {
          try {
            return orig.call(fs, target, uid, gid);
          } catch (er) {
            if (!chownErOk(er)) throw er;
          }
        };
      }
      function statFix(orig) {
        if (!orig) return orig;
        return function(target, options, cb) {
          if (typeof options === "function") {
            cb = options;
            options = null;
          }
          function callback(er, stats) {
            if (stats) {
              if (stats.uid < 0) stats.uid += 4294967296;
              if (stats.gid < 0) stats.gid += 4294967296;
            }
            if (cb) cb.apply(this, arguments);
          }
          return options ? orig.call(fs, target, options, callback) : orig.call(fs, target, callback);
        };
      }
      function statFixSync(orig) {
        if (!orig) return orig;
        return function(target, options) {
          var stats = options ? orig.call(fs, target, options) : orig.call(fs, target);
          if (stats) {
            if (stats.uid < 0) stats.uid += 4294967296;
            if (stats.gid < 0) stats.gid += 4294967296;
          }
          return stats;
        };
      }
      function chownErOk(er) {
        if (!er)
          return true;
        if (er.code === "ENOSYS")
          return true;
        var nonroot = !process.getuid || process.getuid() !== 0;
        if (nonroot) {
          if (er.code === "EINVAL" || er.code === "EPERM")
            return true;
        }
        return false;
      }
    }
  }
});

// ../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/legacy-streams.js
var require_legacy_streams = __commonJS({
  "../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/legacy-streams.js"(exports2, module2) {
    var Stream = require("stream").Stream;
    module2.exports = legacy;
    function legacy(fs) {
      return {
        ReadStream,
        WriteStream
      };
      function ReadStream(path, options) {
        if (!(this instanceof ReadStream)) return new ReadStream(path, options);
        Stream.call(this);
        var self = this;
        this.path = path;
        this.fd = null;
        this.readable = true;
        this.paused = false;
        this.flags = "r";
        this.mode = 438;
        this.bufferSize = 64 * 1024;
        options = options || {};
        var keys = Object.keys(options);
        for (var index = 0, length = keys.length; index < length; index++) {
          var key = keys[index];
          this[key] = options[key];
        }
        if (this.encoding) this.setEncoding(this.encoding);
        if (this.start !== void 0) {
          if ("number" !== typeof this.start) {
            throw TypeError("start must be a Number");
          }
          if (this.end === void 0) {
            this.end = Infinity;
          } else if ("number" !== typeof this.end) {
            throw TypeError("end must be a Number");
          }
          if (this.start > this.end) {
            throw new Error("start must be <= end");
          }
          this.pos = this.start;
        }
        if (this.fd !== null) {
          process.nextTick(function() {
            self._read();
          });
          return;
        }
        fs.open(this.path, this.flags, this.mode, function(err, fd) {
          if (err) {
            self.emit("error", err);
            self.readable = false;
            return;
          }
          self.fd = fd;
          self.emit("open", fd);
          self._read();
        });
      }
      function WriteStream(path, options) {
        if (!(this instanceof WriteStream)) return new WriteStream(path, options);
        Stream.call(this);
        this.path = path;
        this.fd = null;
        this.writable = true;
        this.flags = "w";
        this.encoding = "binary";
        this.mode = 438;
        this.bytesWritten = 0;
        options = options || {};
        var keys = Object.keys(options);
        for (var index = 0, length = keys.length; index < length; index++) {
          var key = keys[index];
          this[key] = options[key];
        }
        if (this.start !== void 0) {
          if ("number" !== typeof this.start) {
            throw TypeError("start must be a Number");
          }
          if (this.start < 0) {
            throw new Error("start must be >= zero");
          }
          this.pos = this.start;
        }
        this.busy = false;
        this._queue = [];
        if (this.fd === null) {
          this._open = fs.open;
          this._queue.push([this._open, this.path, this.flags, this.mode, void 0]);
          this.flush();
        }
      }
    }
  }
});

// ../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/clone.js
var require_clone = __commonJS({
  "../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/clone.js"(exports2, module2) {
    "use strict";
    module2.exports = clone;
    var getPrototypeOf = Object.getPrototypeOf || function(obj) {
      return obj.__proto__;
    };
    function clone(obj) {
      if (obj === null || typeof obj !== "object")
        return obj;
      if (obj instanceof Object)
        var copy = { __proto__: getPrototypeOf(obj) };
      else
        var copy = /* @__PURE__ */ Object.create(null);
      Object.getOwnPropertyNames(obj).forEach(function(key) {
        Object.defineProperty(copy, key, Object.getOwnPropertyDescriptor(obj, key));
      });
      return copy;
    }
  }
});

// ../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/graceful-fs.js
var require_graceful_fs = __commonJS({
  "../../node_modules/.pnpm/graceful-fs@4.2.11/node_modules/graceful-fs/graceful-fs.js"(exports2, module2) {
    var fs = require("fs");
    var polyfills = require_polyfills();
    var legacy = require_legacy_streams();
    var clone = require_clone();
    var util = require("util");
    var gracefulQueue;
    var previousSymbol;
    if (typeof Symbol === "function" && typeof Symbol.for === "function") {
      gracefulQueue = Symbol.for("graceful-fs.queue");
      previousSymbol = Symbol.for("graceful-fs.previous");
    } else {
      gracefulQueue = "___graceful-fs.queue";
      previousSymbol = "___graceful-fs.previous";
    }
    function noop() {
    }
    function publishQueue(context, queue2) {
      Object.defineProperty(context, gracefulQueue, {
        get: function() {
          return queue2;
        }
      });
    }
    var debug = noop;
    if (util.debuglog)
      debug = util.debuglog("gfs4");
    else if (/\bgfs4\b/i.test(process.env.NODE_DEBUG || ""))
      debug = function() {
        var m = util.format.apply(util, arguments);
        m = "GFS4: " + m.split(/\n/).join("\nGFS4: ");
        console.error(m);
      };
    if (!fs[gracefulQueue]) {
      queue = global[gracefulQueue] || [];
      publishQueue(fs, queue);
      fs.close = (function(fs$close) {
        function close(fd, cb) {
          return fs$close.call(fs, fd, function(err) {
            if (!err) {
              resetQueue();
            }
            if (typeof cb === "function")
              cb.apply(this, arguments);
          });
        }
        Object.defineProperty(close, previousSymbol, {
          value: fs$close
        });
        return close;
      })(fs.close);
      fs.closeSync = (function(fs$closeSync) {
        function closeSync(fd) {
          fs$closeSync.apply(fs, arguments);
          resetQueue();
        }
        Object.defineProperty(closeSync, previousSymbol, {
          value: fs$closeSync
        });
        return closeSync;
      })(fs.closeSync);
      if (/\bgfs4\b/i.test(process.env.NODE_DEBUG || "")) {
        process.on("exit", function() {
          debug(fs[gracefulQueue]);
          require("assert").equal(fs[gracefulQueue].length, 0);
        });
      }
    }
    var queue;
    if (!global[gracefulQueue]) {
      publishQueue(global, fs[gracefulQueue]);
    }
    module2.exports = patch(clone(fs));
    if (process.env.TEST_GRACEFUL_FS_GLOBAL_PATCH && !fs.__patched) {
      module2.exports = patch(fs);
      fs.__patched = true;
    }
    function patch(fs2) {
      polyfills(fs2);
      fs2.gracefulify = patch;
      fs2.createReadStream = createReadStream;
      fs2.createWriteStream = createWriteStream;
      var fs$readFile = fs2.readFile;
      fs2.readFile = readFile;
      function readFile(path, options, cb) {
        if (typeof options === "function")
          cb = options, options = null;
        return go$readFile(path, options, cb);
        function go$readFile(path2, options2, cb2, startTime) {
          return fs$readFile(path2, options2, function(err) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([go$readFile, [path2, options2, cb2], err, startTime || Date.now(), Date.now()]);
            else {
              if (typeof cb2 === "function")
                cb2.apply(this, arguments);
            }
          });
        }
      }
      var fs$writeFile = fs2.writeFile;
      fs2.writeFile = writeFile;
      function writeFile(path, data, options, cb) {
        if (typeof options === "function")
          cb = options, options = null;
        return go$writeFile(path, data, options, cb);
        function go$writeFile(path2, data2, options2, cb2, startTime) {
          return fs$writeFile(path2, data2, options2, function(err) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([go$writeFile, [path2, data2, options2, cb2], err, startTime || Date.now(), Date.now()]);
            else {
              if (typeof cb2 === "function")
                cb2.apply(this, arguments);
            }
          });
        }
      }
      var fs$appendFile = fs2.appendFile;
      if (fs$appendFile)
        fs2.appendFile = appendFile;
      function appendFile(path, data, options, cb) {
        if (typeof options === "function")
          cb = options, options = null;
        return go$appendFile(path, data, options, cb);
        function go$appendFile(path2, data2, options2, cb2, startTime) {
          return fs$appendFile(path2, data2, options2, function(err) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([go$appendFile, [path2, data2, options2, cb2], err, startTime || Date.now(), Date.now()]);
            else {
              if (typeof cb2 === "function")
                cb2.apply(this, arguments);
            }
          });
        }
      }
      var fs$copyFile = fs2.copyFile;
      if (fs$copyFile)
        fs2.copyFile = copyFile;
      function copyFile(src, dest, flags, cb) {
        if (typeof flags === "function") {
          cb = flags;
          flags = 0;
        }
        return go$copyFile(src, dest, flags, cb);
        function go$copyFile(src2, dest2, flags2, cb2, startTime) {
          return fs$copyFile(src2, dest2, flags2, function(err) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([go$copyFile, [src2, dest2, flags2, cb2], err, startTime || Date.now(), Date.now()]);
            else {
              if (typeof cb2 === "function")
                cb2.apply(this, arguments);
            }
          });
        }
      }
      var fs$readdir = fs2.readdir;
      fs2.readdir = readdir;
      var noReaddirOptionVersions = /^v[0-5]\./;
      function readdir(path, options, cb) {
        if (typeof options === "function")
          cb = options, options = null;
        var go$readdir = noReaddirOptionVersions.test(process.version) ? function go$readdir2(path2, options2, cb2, startTime) {
          return fs$readdir(path2, fs$readdirCallback(
            path2,
            options2,
            cb2,
            startTime
          ));
        } : function go$readdir2(path2, options2, cb2, startTime) {
          return fs$readdir(path2, options2, fs$readdirCallback(
            path2,
            options2,
            cb2,
            startTime
          ));
        };
        return go$readdir(path, options, cb);
        function fs$readdirCallback(path2, options2, cb2, startTime) {
          return function(err, files) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([
                go$readdir,
                [path2, options2, cb2],
                err,
                startTime || Date.now(),
                Date.now()
              ]);
            else {
              if (files && files.sort)
                files.sort();
              if (typeof cb2 === "function")
                cb2.call(this, err, files);
            }
          };
        }
      }
      if (process.version.substr(0, 4) === "v0.8") {
        var legStreams = legacy(fs2);
        ReadStream = legStreams.ReadStream;
        WriteStream = legStreams.WriteStream;
      }
      var fs$ReadStream = fs2.ReadStream;
      if (fs$ReadStream) {
        ReadStream.prototype = Object.create(fs$ReadStream.prototype);
        ReadStream.prototype.open = ReadStream$open;
      }
      var fs$WriteStream = fs2.WriteStream;
      if (fs$WriteStream) {
        WriteStream.prototype = Object.create(fs$WriteStream.prototype);
        WriteStream.prototype.open = WriteStream$open;
      }
      Object.defineProperty(fs2, "ReadStream", {
        get: function() {
          return ReadStream;
        },
        set: function(val) {
          ReadStream = val;
        },
        enumerable: true,
        configurable: true
      });
      Object.defineProperty(fs2, "WriteStream", {
        get: function() {
          return WriteStream;
        },
        set: function(val) {
          WriteStream = val;
        },
        enumerable: true,
        configurable: true
      });
      var FileReadStream = ReadStream;
      Object.defineProperty(fs2, "FileReadStream", {
        get: function() {
          return FileReadStream;
        },
        set: function(val) {
          FileReadStream = val;
        },
        enumerable: true,
        configurable: true
      });
      var FileWriteStream = WriteStream;
      Object.defineProperty(fs2, "FileWriteStream", {
        get: function() {
          return FileWriteStream;
        },
        set: function(val) {
          FileWriteStream = val;
        },
        enumerable: true,
        configurable: true
      });
      function ReadStream(path, options) {
        if (this instanceof ReadStream)
          return fs$ReadStream.apply(this, arguments), this;
        else
          return ReadStream.apply(Object.create(ReadStream.prototype), arguments);
      }
      function ReadStream$open() {
        var that = this;
        open(that.path, that.flags, that.mode, function(err, fd) {
          if (err) {
            if (that.autoClose)
              that.destroy();
            that.emit("error", err);
          } else {
            that.fd = fd;
            that.emit("open", fd);
            that.read();
          }
        });
      }
      function WriteStream(path, options) {
        if (this instanceof WriteStream)
          return fs$WriteStream.apply(this, arguments), this;
        else
          return WriteStream.apply(Object.create(WriteStream.prototype), arguments);
      }
      function WriteStream$open() {
        var that = this;
        open(that.path, that.flags, that.mode, function(err, fd) {
          if (err) {
            that.destroy();
            that.emit("error", err);
          } else {
            that.fd = fd;
            that.emit("open", fd);
          }
        });
      }
      function createReadStream(path, options) {
        return new fs2.ReadStream(path, options);
      }
      function createWriteStream(path, options) {
        return new fs2.WriteStream(path, options);
      }
      var fs$open = fs2.open;
      fs2.open = open;
      function open(path, flags, mode, cb) {
        if (typeof mode === "function")
          cb = mode, mode = null;
        return go$open(path, flags, mode, cb);
        function go$open(path2, flags2, mode2, cb2, startTime) {
          return fs$open(path2, flags2, mode2, function(err, fd) {
            if (err && (err.code === "EMFILE" || err.code === "ENFILE"))
              enqueue([go$open, [path2, flags2, mode2, cb2], err, startTime || Date.now(), Date.now()]);
            else {
              if (typeof cb2 === "function")
                cb2.apply(this, arguments);
            }
          });
        }
      }
      return fs2;
    }
    function enqueue(elem) {
      debug("ENQUEUE", elem[0].name, elem[1]);
      fs[gracefulQueue].push(elem);
      retry();
    }
    var retryTimer;
    function resetQueue() {
      var now = Date.now();
      for (var i = 0; i < fs[gracefulQueue].length; ++i) {
        if (fs[gracefulQueue][i].length > 2) {
          fs[gracefulQueue][i][3] = now;
          fs[gracefulQueue][i][4] = now;
        }
      }
      retry();
    }
    function retry() {
      clearTimeout(retryTimer);
      retryTimer = void 0;
      if (fs[gracefulQueue].length === 0)
        return;
      var elem = fs[gracefulQueue].shift();
      var fn = elem[0];
      var args = elem[1];
      var err = elem[2];
      var startTime = elem[3];
      var lastTime = elem[4];
      if (startTime === void 0) {
        debug("RETRY", fn.name, args);
        fn.apply(null, args);
      } else if (Date.now() - startTime >= 6e4) {
        debug("TIMEOUT", fn.name, args);
        var cb = args.pop();
        if (typeof cb === "function")
          cb.call(null, err);
      } else {
        var sinceAttempt = Date.now() - lastTime;
        var sinceStart = Math.max(lastTime - startTime, 1);
        var desiredDelay = Math.min(sinceStart * 1.2, 100);
        if (sinceAttempt >= desiredDelay) {
          debug("RETRY", fn.name, args);
          fn.apply(null, args.concat([startTime]));
        } else {
          fs[gracefulQueue].push(elem);
        }
      }
      if (retryTimer === void 0) {
        retryTimer = setTimeout(retry, 0);
      }
    }
  }
});

// ../../node_modules/.pnpm/retry@0.12.0/node_modules/retry/lib/retry_operation.js
var require_retry_operation = __commonJS({
  "../../node_modules/.pnpm/retry@0.12.0/node_modules/retry/lib/retry_operation.js"(exports2, module2) {
    function RetryOperation(timeouts, options) {
      if (typeof options === "boolean") {
        options = { forever: options };
      }
      this._originalTimeouts = JSON.parse(JSON.stringify(timeouts));
      this._timeouts = timeouts;
      this._options = options || {};
      this._maxRetryTime = options && options.maxRetryTime || Infinity;
      this._fn = null;
      this._errors = [];
      this._attempts = 1;
      this._operationTimeout = null;
      this._operationTimeoutCb = null;
      this._timeout = null;
      this._operationStart = null;
      if (this._options.forever) {
        this._cachedTimeouts = this._timeouts.slice(0);
      }
    }
    module2.exports = RetryOperation;
    RetryOperation.prototype.reset = function() {
      this._attempts = 1;
      this._timeouts = this._originalTimeouts;
    };
    RetryOperation.prototype.stop = function() {
      if (this._timeout) {
        clearTimeout(this._timeout);
      }
      this._timeouts = [];
      this._cachedTimeouts = null;
    };
    RetryOperation.prototype.retry = function(err) {
      if (this._timeout) {
        clearTimeout(this._timeout);
      }
      if (!err) {
        return false;
      }
      var currentTime = (/* @__PURE__ */ new Date()).getTime();
      if (err && currentTime - this._operationStart >= this._maxRetryTime) {
        this._errors.unshift(new Error("RetryOperation timeout occurred"));
        return false;
      }
      this._errors.push(err);
      var timeout = this._timeouts.shift();
      if (timeout === void 0) {
        if (this._cachedTimeouts) {
          this._errors.splice(this._errors.length - 1, this._errors.length);
          this._timeouts = this._cachedTimeouts.slice(0);
          timeout = this._timeouts.shift();
        } else {
          return false;
        }
      }
      var self = this;
      var timer = setTimeout(function() {
        self._attempts++;
        if (self._operationTimeoutCb) {
          self._timeout = setTimeout(function() {
            self._operationTimeoutCb(self._attempts);
          }, self._operationTimeout);
          if (self._options.unref) {
            self._timeout.unref();
          }
        }
        self._fn(self._attempts);
      }, timeout);
      if (this._options.unref) {
        timer.unref();
      }
      return true;
    };
    RetryOperation.prototype.attempt = function(fn, timeoutOps) {
      this._fn = fn;
      if (timeoutOps) {
        if (timeoutOps.timeout) {
          this._operationTimeout = timeoutOps.timeout;
        }
        if (timeoutOps.cb) {
          this._operationTimeoutCb = timeoutOps.cb;
        }
      }
      var self = this;
      if (this._operationTimeoutCb) {
        this._timeout = setTimeout(function() {
          self._operationTimeoutCb();
        }, self._operationTimeout);
      }
      this._operationStart = (/* @__PURE__ */ new Date()).getTime();
      this._fn(this._attempts);
    };
    RetryOperation.prototype.try = function(fn) {
      console.log("Using RetryOperation.try() is deprecated");
      this.attempt(fn);
    };
    RetryOperation.prototype.start = function(fn) {
      console.log("Using RetryOperation.start() is deprecated");
      this.attempt(fn);
    };
    RetryOperation.prototype.start = RetryOperation.prototype.try;
    RetryOperation.prototype.errors = function() {
      return this._errors;
    };
    RetryOperation.prototype.attempts = function() {
      return this._attempts;
    };
    RetryOperation.prototype.mainError = function() {
      if (this._errors.length === 0) {
        return null;
      }
      var counts = {};
      var mainError = null;
      var mainErrorCount = 0;
      for (var i = 0; i < this._errors.length; i++) {
        var error = this._errors[i];
        var message = error.message;
        var count = (counts[message] || 0) + 1;
        counts[message] = count;
        if (count >= mainErrorCount) {
          mainError = error;
          mainErrorCount = count;
        }
      }
      return mainError;
    };
  }
});

// ../../node_modules/.pnpm/retry@0.12.0/node_modules/retry/lib/retry.js
var require_retry = __commonJS({
  "../../node_modules/.pnpm/retry@0.12.0/node_modules/retry/lib/retry.js"(exports2) {
    var RetryOperation = require_retry_operation();
    exports2.operation = function(options) {
      var timeouts = exports2.timeouts(options);
      return new RetryOperation(timeouts, {
        forever: options && options.forever,
        unref: options && options.unref,
        maxRetryTime: options && options.maxRetryTime
      });
    };
    exports2.timeouts = function(options) {
      if (options instanceof Array) {
        return [].concat(options);
      }
      var opts = {
        retries: 10,
        factor: 2,
        minTimeout: 1 * 1e3,
        maxTimeout: Infinity,
        randomize: false
      };
      for (var key in options) {
        opts[key] = options[key];
      }
      if (opts.minTimeout > opts.maxTimeout) {
        throw new Error("minTimeout is greater than maxTimeout");
      }
      var timeouts = [];
      for (var i = 0; i < opts.retries; i++) {
        timeouts.push(this.createTimeout(i, opts));
      }
      if (options && options.forever && !timeouts.length) {
        timeouts.push(this.createTimeout(i, opts));
      }
      timeouts.sort(function(a, b) {
        return a - b;
      });
      return timeouts;
    };
    exports2.createTimeout = function(attempt, opts) {
      var random = opts.randomize ? Math.random() + 1 : 1;
      var timeout = Math.round(random * opts.minTimeout * Math.pow(opts.factor, attempt));
      timeout = Math.min(timeout, opts.maxTimeout);
      return timeout;
    };
    exports2.wrap = function(obj, options, methods) {
      if (options instanceof Array) {
        methods = options;
        options = null;
      }
      if (!methods) {
        methods = [];
        for (var key in obj) {
          if (typeof obj[key] === "function") {
            methods.push(key);
          }
        }
      }
      for (var i = 0; i < methods.length; i++) {
        var method = methods[i];
        var original = obj[method];
        obj[method] = function retryWrapper(original2) {
          var op = exports2.operation(options);
          var args = Array.prototype.slice.call(arguments, 1);
          var callback = args.pop();
          args.push(function(err) {
            if (op.retry(err)) {
              return;
            }
            if (err) {
              arguments[0] = op.mainError();
            }
            callback.apply(this, arguments);
          });
          op.attempt(function() {
            original2.apply(obj, args);
          });
        }.bind(obj, original);
        obj[method].options = options;
      }
    };
  }
});

// ../../node_modules/.pnpm/retry@0.12.0/node_modules/retry/index.js
var require_retry2 = __commonJS({
  "../../node_modules/.pnpm/retry@0.12.0/node_modules/retry/index.js"(exports2, module2) {
    module2.exports = require_retry();
  }
});

// ../../node_modules/.pnpm/signal-exit@3.0.7/node_modules/signal-exit/signals.js
var require_signals = __commonJS({
  "../../node_modules/.pnpm/signal-exit@3.0.7/node_modules/signal-exit/signals.js"(exports2, module2) {
    module2.exports = [
      "SIGABRT",
      "SIGALRM",
      "SIGHUP",
      "SIGINT",
      "SIGTERM"
    ];
    if (process.platform !== "win32") {
      module2.exports.push(
        "SIGVTALRM",
        "SIGXCPU",
        "SIGXFSZ",
        "SIGUSR2",
        "SIGTRAP",
        "SIGSYS",
        "SIGQUIT",
        "SIGIOT"
        // should detect profiler and enable/disable accordingly.
        // see #21
        // 'SIGPROF'
      );
    }
    if (process.platform === "linux") {
      module2.exports.push(
        "SIGIO",
        "SIGPOLL",
        "SIGPWR",
        "SIGSTKFLT",
        "SIGUNUSED"
      );
    }
  }
});

// ../../node_modules/.pnpm/signal-exit@3.0.7/node_modules/signal-exit/index.js
var require_signal_exit = __commonJS({
  "../../node_modules/.pnpm/signal-exit@3.0.7/node_modules/signal-exit/index.js"(exports2, module2) {
    var process2 = global.process;
    var processOk = function(process3) {
      return process3 && typeof process3 === "object" && typeof process3.removeListener === "function" && typeof process3.emit === "function" && typeof process3.reallyExit === "function" && typeof process3.listeners === "function" && typeof process3.kill === "function" && typeof process3.pid === "number" && typeof process3.on === "function";
    };
    if (!processOk(process2)) {
      module2.exports = function() {
        return function() {
        };
      };
    } else {
      assert = require("assert");
      signals = require_signals();
      isWin = /^win/i.test(process2.platform);
      EE = require("events");
      if (typeof EE !== "function") {
        EE = EE.EventEmitter;
      }
      if (process2.__signal_exit_emitter__) {
        emitter = process2.__signal_exit_emitter__;
      } else {
        emitter = process2.__signal_exit_emitter__ = new EE();
        emitter.count = 0;
        emitter.emitted = {};
      }
      if (!emitter.infinite) {
        emitter.setMaxListeners(Infinity);
        emitter.infinite = true;
      }
      module2.exports = function(cb, opts) {
        if (!processOk(global.process)) {
          return function() {
          };
        }
        assert.equal(typeof cb, "function", "a callback must be provided for exit handler");
        if (loaded === false) {
          load();
        }
        var ev = "exit";
        if (opts && opts.alwaysLast) {
          ev = "afterexit";
        }
        var remove = function() {
          emitter.removeListener(ev, cb);
          if (emitter.listeners("exit").length === 0 && emitter.listeners("afterexit").length === 0) {
            unload();
          }
        };
        emitter.on(ev, cb);
        return remove;
      };
      unload = function unload2() {
        if (!loaded || !processOk(global.process)) {
          return;
        }
        loaded = false;
        signals.forEach(function(sig) {
          try {
            process2.removeListener(sig, sigListeners[sig]);
          } catch (er) {
          }
        });
        process2.emit = originalProcessEmit;
        process2.reallyExit = originalProcessReallyExit;
        emitter.count -= 1;
      };
      module2.exports.unload = unload;
      emit = function emit2(event, code, signal) {
        if (emitter.emitted[event]) {
          return;
        }
        emitter.emitted[event] = true;
        emitter.emit(event, code, signal);
      };
      sigListeners = {};
      signals.forEach(function(sig) {
        sigListeners[sig] = function listener() {
          if (!processOk(global.process)) {
            return;
          }
          var listeners = process2.listeners(sig);
          if (listeners.length === emitter.count) {
            unload();
            emit("exit", null, sig);
            emit("afterexit", null, sig);
            if (isWin && sig === "SIGHUP") {
              sig = "SIGINT";
            }
            process2.kill(process2.pid, sig);
          }
        };
      });
      module2.exports.signals = function() {
        return signals;
      };
      loaded = false;
      load = function load2() {
        if (loaded || !processOk(global.process)) {
          return;
        }
        loaded = true;
        emitter.count += 1;
        signals = signals.filter(function(sig) {
          try {
            process2.on(sig, sigListeners[sig]);
            return true;
          } catch (er) {
            return false;
          }
        });
        process2.emit = processEmit;
        process2.reallyExit = processReallyExit;
      };
      module2.exports.load = load;
      originalProcessReallyExit = process2.reallyExit;
      processReallyExit = function processReallyExit2(code) {
        if (!processOk(global.process)) {
          return;
        }
        process2.exitCode = code || /* istanbul ignore next */
        0;
        emit("exit", process2.exitCode, null);
        emit("afterexit", process2.exitCode, null);
        originalProcessReallyExit.call(process2, process2.exitCode);
      };
      originalProcessEmit = process2.emit;
      processEmit = function processEmit2(ev, arg) {
        if (ev === "exit" && processOk(global.process)) {
          if (arg !== void 0) {
            process2.exitCode = arg;
          }
          var ret = originalProcessEmit.apply(this, arguments);
          emit("exit", process2.exitCode, null);
          emit("afterexit", process2.exitCode, null);
          return ret;
        } else {
          return originalProcessEmit.apply(this, arguments);
        }
      };
    }
    var assert;
    var signals;
    var isWin;
    var EE;
    var emitter;
    var unload;
    var emit;
    var sigListeners;
    var loaded;
    var load;
    var originalProcessReallyExit;
    var processReallyExit;
    var originalProcessEmit;
    var processEmit;
  }
});

// ../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/lib/mtime-precision.js
var require_mtime_precision = __commonJS({
  "../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/lib/mtime-precision.js"(exports2, module2) {
    "use strict";
    var cacheSymbol = Symbol();
    function probe(file, fs, callback) {
      const cachedPrecision = fs[cacheSymbol];
      if (cachedPrecision) {
        return fs.stat(file, (err, stat) => {
          if (err) {
            return callback(err);
          }
          callback(null, stat.mtime, cachedPrecision);
        });
      }
      const mtime = new Date(Math.ceil(Date.now() / 1e3) * 1e3 + 5);
      fs.utimes(file, mtime, mtime, (err) => {
        if (err) {
          return callback(err);
        }
        fs.stat(file, (err2, stat) => {
          if (err2) {
            return callback(err2);
          }
          const precision = stat.mtime.getTime() % 1e3 === 0 ? "s" : "ms";
          Object.defineProperty(fs, cacheSymbol, { value: precision });
          callback(null, stat.mtime, precision);
        });
      });
    }
    function getMtime(precision) {
      let now = Date.now();
      if (precision === "s") {
        now = Math.ceil(now / 1e3) * 1e3;
      }
      return new Date(now);
    }
    module2.exports.probe = probe;
    module2.exports.getMtime = getMtime;
  }
});

// ../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/lib/lockfile.js
var require_lockfile = __commonJS({
  "../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/lib/lockfile.js"(exports2, module2) {
    "use strict";
    var path = require("path");
    var fs = require_graceful_fs();
    var retry = require_retry2();
    var onExit = require_signal_exit();
    var mtimePrecision = require_mtime_precision();
    var locks = {};
    function getLockFile(file, options) {
      return options.lockfilePath || `${file}.lock`;
    }
    function resolveCanonicalPath(file, options, callback) {
      if (!options.realpath) {
        return callback(null, path.resolve(file));
      }
      options.fs.realpath(file, callback);
    }
    function acquireLock(file, options, callback) {
      const lockfilePath = getLockFile(file, options);
      options.fs.mkdir(lockfilePath, (err) => {
        if (!err) {
          return mtimePrecision.probe(lockfilePath, options.fs, (err2, mtime, mtimePrecision2) => {
            if (err2) {
              options.fs.rmdir(lockfilePath, () => {
              });
              return callback(err2);
            }
            callback(null, mtime, mtimePrecision2);
          });
        }
        if (err.code !== "EEXIST") {
          return callback(err);
        }
        if (options.stale <= 0) {
          return callback(Object.assign(new Error("Lock file is already being held"), { code: "ELOCKED", file }));
        }
        options.fs.stat(lockfilePath, (err2, stat) => {
          if (err2) {
            if (err2.code === "ENOENT") {
              return acquireLock(file, { ...options, stale: 0 }, callback);
            }
            return callback(err2);
          }
          if (!isLockStale(stat, options)) {
            return callback(Object.assign(new Error("Lock file is already being held"), { code: "ELOCKED", file }));
          }
          removeLock(file, options, (err3) => {
            if (err3) {
              return callback(err3);
            }
            acquireLock(file, { ...options, stale: 0 }, callback);
          });
        });
      });
    }
    function isLockStale(stat, options) {
      return stat.mtime.getTime() < Date.now() - options.stale;
    }
    function removeLock(file, options, callback) {
      options.fs.rmdir(getLockFile(file, options), (err) => {
        if (err && err.code !== "ENOENT") {
          return callback(err);
        }
        callback();
      });
    }
    function updateLock(file, options) {
      const lock2 = locks[file];
      if (lock2.updateTimeout) {
        return;
      }
      lock2.updateDelay = lock2.updateDelay || options.update;
      lock2.updateTimeout = setTimeout(() => {
        lock2.updateTimeout = null;
        options.fs.stat(lock2.lockfilePath, (err, stat) => {
          const isOverThreshold = lock2.lastUpdate + options.stale < Date.now();
          if (err) {
            if (err.code === "ENOENT" || isOverThreshold) {
              return setLockAsCompromised(file, lock2, Object.assign(err, { code: "ECOMPROMISED" }));
            }
            lock2.updateDelay = 1e3;
            return updateLock(file, options);
          }
          const isMtimeOurs = lock2.mtime.getTime() === stat.mtime.getTime();
          if (!isMtimeOurs) {
            return setLockAsCompromised(
              file,
              lock2,
              Object.assign(
                new Error("Unable to update lock within the stale threshold"),
                { code: "ECOMPROMISED" }
              )
            );
          }
          const mtime = mtimePrecision.getMtime(lock2.mtimePrecision);
          options.fs.utimes(lock2.lockfilePath, mtime, mtime, (err2) => {
            const isOverThreshold2 = lock2.lastUpdate + options.stale < Date.now();
            if (lock2.released) {
              return;
            }
            if (err2) {
              if (err2.code === "ENOENT" || isOverThreshold2) {
                return setLockAsCompromised(file, lock2, Object.assign(err2, { code: "ECOMPROMISED" }));
              }
              lock2.updateDelay = 1e3;
              return updateLock(file, options);
            }
            lock2.mtime = mtime;
            lock2.lastUpdate = Date.now();
            lock2.updateDelay = null;
            updateLock(file, options);
          });
        });
      }, lock2.updateDelay);
      if (lock2.updateTimeout.unref) {
        lock2.updateTimeout.unref();
      }
    }
    function setLockAsCompromised(file, lock2, err) {
      lock2.released = true;
      if (lock2.updateTimeout) {
        clearTimeout(lock2.updateTimeout);
      }
      if (locks[file] === lock2) {
        delete locks[file];
      }
      lock2.options.onCompromised(err);
    }
    function lock(file, options, callback) {
      options = {
        stale: 1e4,
        update: null,
        realpath: true,
        retries: 0,
        fs,
        onCompromised: (err) => {
          throw err;
        },
        ...options
      };
      options.retries = options.retries || 0;
      options.retries = typeof options.retries === "number" ? { retries: options.retries } : options.retries;
      options.stale = Math.max(options.stale || 0, 2e3);
      options.update = options.update == null ? options.stale / 2 : options.update || 0;
      options.update = Math.max(Math.min(options.update, options.stale / 2), 1e3);
      resolveCanonicalPath(file, options, (err, file2) => {
        if (err) {
          return callback(err);
        }
        const operation = retry.operation(options.retries);
        operation.attempt(() => {
          acquireLock(file2, options, (err2, mtime, mtimePrecision2) => {
            if (operation.retry(err2)) {
              return;
            }
            if (err2) {
              return callback(operation.mainError());
            }
            const lock2 = locks[file2] = {
              lockfilePath: getLockFile(file2, options),
              mtime,
              mtimePrecision: mtimePrecision2,
              options,
              lastUpdate: Date.now()
            };
            updateLock(file2, options);
            callback(null, (releasedCallback) => {
              if (lock2.released) {
                return releasedCallback && releasedCallback(Object.assign(new Error("Lock is already released"), { code: "ERELEASED" }));
              }
              unlock(file2, { ...options, realpath: false }, releasedCallback);
            });
          });
        });
      });
    }
    function unlock(file, options, callback) {
      options = {
        fs,
        realpath: true,
        ...options
      };
      resolveCanonicalPath(file, options, (err, file2) => {
        if (err) {
          return callback(err);
        }
        const lock2 = locks[file2];
        if (!lock2) {
          return callback(Object.assign(new Error("Lock is not acquired/owned by you"), { code: "ENOTACQUIRED" }));
        }
        lock2.updateTimeout && clearTimeout(lock2.updateTimeout);
        lock2.released = true;
        delete locks[file2];
        removeLock(file2, options, callback);
      });
    }
    function check(file, options, callback) {
      options = {
        stale: 1e4,
        realpath: true,
        fs,
        ...options
      };
      options.stale = Math.max(options.stale || 0, 2e3);
      resolveCanonicalPath(file, options, (err, file2) => {
        if (err) {
          return callback(err);
        }
        options.fs.stat(getLockFile(file2, options), (err2, stat) => {
          if (err2) {
            return err2.code === "ENOENT" ? callback(null, false) : callback(err2);
          }
          return callback(null, !isLockStale(stat, options));
        });
      });
    }
    function getLocks() {
      return locks;
    }
    onExit(() => {
      for (const file in locks) {
        const options = locks[file].options;
        try {
          options.fs.rmdirSync(getLockFile(file, options));
        } catch (e) {
        }
      }
    });
    module2.exports.lock = lock;
    module2.exports.unlock = unlock;
    module2.exports.check = check;
    module2.exports.getLocks = getLocks;
  }
});

// ../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/lib/adapter.js
var require_adapter = __commonJS({
  "../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/lib/adapter.js"(exports2, module2) {
    "use strict";
    var fs = require_graceful_fs();
    function createSyncFs(fs2) {
      const methods = ["mkdir", "realpath", "stat", "rmdir", "utimes"];
      const newFs = { ...fs2 };
      methods.forEach((method) => {
        newFs[method] = (...args) => {
          const callback = args.pop();
          let ret;
          try {
            ret = fs2[`${method}Sync`](...args);
          } catch (err) {
            return callback(err);
          }
          callback(null, ret);
        };
      });
      return newFs;
    }
    function toPromise(method) {
      return (...args) => new Promise((resolve3, reject) => {
        args.push((err, result) => {
          if (err) {
            reject(err);
          } else {
            resolve3(result);
          }
        });
        method(...args);
      });
    }
    function toSync(method) {
      return (...args) => {
        let err;
        let result;
        args.push((_err, _result) => {
          err = _err;
          result = _result;
        });
        method(...args);
        if (err) {
          throw err;
        }
        return result;
      };
    }
    function toSyncOptions(options) {
      options = { ...options };
      options.fs = createSyncFs(options.fs || fs);
      if (typeof options.retries === "number" && options.retries > 0 || options.retries && typeof options.retries.retries === "number" && options.retries.retries > 0) {
        throw Object.assign(new Error("Cannot use retries with the sync api"), { code: "ESYNC" });
      }
      return options;
    }
    module2.exports = {
      toPromise,
      toSync,
      toSyncOptions
    };
  }
});

// ../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/index.js
var require_proper_lockfile = __commonJS({
  "../../node_modules/.pnpm/proper-lockfile@4.1.2/node_modules/proper-lockfile/index.js"(exports2, module2) {
    "use strict";
    var lockfile = require_lockfile();
    var { toPromise, toSync, toSyncOptions } = require_adapter();
    async function lock(file, options) {
      const release = await toPromise(lockfile.lock)(file, options);
      return toPromise(release);
    }
    function lockSync(file, options) {
      const release = toSync(lockfile.lock)(file, toSyncOptions(options));
      return toSync(release);
    }
    function unlock(file, options) {
      return toPromise(lockfile.unlock)(file, options);
    }
    function unlockSync(file, options) {
      return toSync(lockfile.unlock)(file, toSyncOptions(options));
    }
    function check(file, options) {
      return toPromise(lockfile.check)(file, options);
    }
    function checkSync(file, options) {
      return toSync(lockfile.check)(file, toSyncOptions(options));
    }
    module2.exports = lock;
    module2.exports.lock = lock;
    module2.exports.unlock = unlock;
    module2.exports.lockSync = lockSync;
    module2.exports.unlockSync = unlockSync;
    module2.exports.check = check;
    module2.exports.checkSync = checkSync;
  }
});

// dist/hooks/lib/proxy-token-ladder.js
function getProxyTokenPath(dataDir) {
  return (0, import_node_path6.join)(dataDir, TOKEN_FILE);
}
function readProxyToken(dataDir) {
  try {
    const raw = (0, import_node_fs6.readFileSync)(getProxyTokenPath(dataDir), "utf8");
    const parsed = JSON.parse(raw);
    if (typeof parsed.token === "string" && parsed.token.length > 0) {
      const rec = { token: parsed.token };
      if (typeof parsed.issued_at === "string" && parsed.issued_at.length > 0) {
        rec.issued_at = parsed.issued_at;
      }
      if (typeof parsed.expires_at === "string" && parsed.expires_at.length > 0) {
        rec.expires_at = parsed.expires_at;
      }
      return rec;
    }
    return null;
  } catch {
    return null;
  }
}
function writeProxyToken(dataDir, record) {
  if (!(0, import_node_fs6.existsSync)(dataDir))
    (0, import_node_fs6.mkdirSync)(dataDir, { recursive: true });
  const dest = getProxyTokenPath(dataDir);
  const tmp = `${dest}.tmp.${process.pid}`;
  (0, import_node_fs6.writeFileSync)(tmp, JSON.stringify(record, null, 2) + "\n", "utf8");
  (0, import_node_fs6.renameSync)(tmp, dest);
}
function shouldProactivelyMint(record, now = Date.now()) {
  if (!record || !record.issued_at || !record.expires_at)
    return false;
  const start = Date.parse(record.issued_at);
  const exp = Date.parse(record.expires_at);
  if (Number.isNaN(start) || Number.isNaN(exp))
    return false;
  const lifetime = exp - start;
  if (lifetime <= 0)
    return false;
  const elapsed = now - start;
  return elapsed >= lifetime * PROXY_TOKEN_PROACTIVE_RENEW_FRACTION;
}
function buildMintDeviceProofHeader(url) {
  try {
    const { keyPair, backend } = getOrCreateDeviceKeyPair();
    return buildDeviceProof(keyPair, {
      nonce: url,
      backend: backend === "keychain" ? "keychain" : "file"
    });
  } catch {
    return void 0;
  }
}
function normalizeRotatedCredential(block) {
  if (!block || typeof block !== "object")
    return null;
  const { token, expires_at, device_id } = block;
  if (typeof token === "string" && token.length > 0 && typeof expires_at === "string" && expires_at.length > 0 && typeof device_id === "string" && device_id.length > 0) {
    return { token, expires_at, device_id };
  }
  return null;
}
function normalizeMintedToken(block) {
  if (!block || typeof block !== "object")
    return null;
  const { token, expires_at, issued_at } = block;
  if (typeof token !== "string" || token.length === 0)
    return null;
  if (token.startsWith(SESSION_REST_TOKEN_PREFIX))
    return null;
  const rec = { token };
  if (typeof issued_at === "string" && issued_at.length > 0)
    rec.issued_at = issued_at;
  if (typeof expires_at === "string" && expires_at.length > 0)
    rec.expires_at = expires_at;
  return rec;
}
async function withMintLock(dataDir, fn) {
  try {
    if (!(0, import_node_fs6.existsSync)(dataDir))
      (0, import_node_fs6.mkdirSync)(dataDir, { recursive: true });
    const lockPath = (0, import_node_path6.join)(dataDir, MINT_LOCK_FILE);
    if (!(0, import_node_fs6.existsSync)(lockPath))
      (0, import_node_fs6.writeFileSync)(lockPath, "", { mode: 384 });
    const lockfile = await Promise.resolve().then(() => __toESM(require_proper_lockfile(), 1));
    let release = null;
    try {
      release = await lockfile.default.lock(lockPath, {
        retries: { retries: 10, minTimeout: 10, maxTimeout: 200 },
        stale: MINT_LOCK_STALE_MS
      });
    } catch {
      return await fn();
    }
    try {
      return await fn();
    } finally {
      await release();
    }
  } catch {
    return await fn();
  }
}
async function mintProxyTokenFromKeyring(dataDir, baseUrl, fetchImpl = fetch, now = Date.now(), knownStaleToken) {
  if (!isMintCredentialUsable(readDeviceMintCredential(), now)) {
    return { status: "no_credential" };
  }
  return withMintLock(dataDir, async () => {
    const current = readProxyToken(dataDir);
    if (current && knownStaleToken && current.token !== knownStaleToken) {
      return { status: "minted", record: current };
    }
    const record = readDeviceMintCredential();
    if (!isMintCredentialUsable(record, now) || !record) {
      return { status: "no_credential" };
    }
    const trimmed = baseUrl.replace(/\/+$/, "");
    if (!trimmed)
      return { status: "no_credential" };
    const url = `${apiV1Base(trimmed)}/session/token/mint`;
    const deviceProof = buildMintDeviceProofHeader(url);
    let res;
    try {
      res = await fetchImpl(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${record.token}`,
          ...deviceProof ? { "X-Gramatr-Device-Proof": deviceProof } : {}
        },
        signal: AbortSignal.timeout(MINT_TIMEOUT_MS)
      });
    } catch {
      return { status: "error" };
    }
    if (res.status === 401) {
      await deleteDeviceMintCredential();
      return { status: "denied" };
    }
    if (!res.ok) {
      try {
        const body2 = await res.json();
        const rotated2 = normalizeRotatedCredential(body2.mint_credential);
        if (rotated2)
          writeDeviceMintCredential(rotated2);
      } catch {
      }
      return { status: "error" };
    }
    let body;
    try {
      body = await res.json();
    } catch {
      return { status: "error" };
    }
    const minted = normalizeMintedToken(body.rest_token);
    if (!minted) {
      const rotated2 = normalizeRotatedCredential(body.mint_credential);
      if (rotated2)
        writeDeviceMintCredential(rotated2);
      return { status: "error" };
    }
    writeProxyToken(dataDir, minted);
    const rotated = normalizeRotatedCredential(body.mint_credential);
    if (rotated)
      writeDeviceMintCredential(rotated);
    return { status: "minted", record: minted };
  });
}
var import_node_fs6, import_node_path6, SESSION_REST_TOKEN_PREFIX, TOKEN_FILE, MINT_TIMEOUT_MS, PROXY_TOKEN_PROACTIVE_RENEW_FRACTION, MINT_LOCK_FILE, MINT_LOCK_STALE_MS;
var init_proxy_token_ladder = __esm({
  "dist/hooks/lib/proxy-token-ladder.js"() {
    "use strict";
    import_node_fs6 = require("node:fs");
    import_node_path6 = require("node:path");
    init_session_rest_token();
    init_mint_credential_store();
    init_device_key();
    init_device_key_store();
    SESSION_REST_TOKEN_PREFIX = "gmtr_sess_";
    TOKEN_FILE = "token.json";
    MINT_TIMEOUT_MS = 3e3;
    PROXY_TOKEN_PROACTIVE_RENEW_FRACTION = 0.5;
    MINT_LOCK_FILE = "token-mint.lock";
    MINT_LOCK_STALE_MS = 5e3;
  }
});

// dist/bin/plugin-proxy.js
var plugin_proxy_exports = {};
__export(plugin_proxy_exports, {
  __resetDeviceFlowStateForTests: () => __resetDeviceFlowStateForTests,
  handleMessage: () => handleMessage,
  onTokenFileChanged: () => onTokenFileChanged,
  performColdStartMigrationCheck: () => performColdStartMigrationCheck,
  startTokenFileWatch: () => startTokenFileWatch
});
module.exports = __toCommonJS(plugin_proxy_exports);
var import_node_readline = require("node:readline");
var import_node_child_process5 = require("node:child_process");
var import_node_fs8 = require("node:fs");
var import_node_path7 = require("node:path");
var import_node_url = require("node:url");
init_config_runtime();
init_project_state();
init_mint_credential_store();

// dist/hooks/lib/credential-heal.js
var import_node_fs3 = require("node:fs");
var import_node_path3 = require("node:path");
init_config_runtime();
function classifyDeadState(signal) {
  const err = (signal.oauthError ?? "").toLowerCase();
  const desc = (signal.errorDescription ?? "").toLowerCase();
  if (err === "invalid_client" || desc.includes("client is not registered")) {
    return "invalid_client";
  }
  if (signal.httpStatus === 400 && (desc.includes("pkce required") || desc.includes("code_challenge") || err === "invalid_request")) {
    return "pkce_deadlock";
  }
  if (err === "invalid_grant" || err === "revoked" || err === "expired_token" || desc.includes("revoked") || desc.includes("token family")) {
    return "revoked_family";
  }
  if (desc.includes("token has expired")) {
    return "expired";
  }
  return null;
}
function getPluginTokenPath() {
  const pluginDataDir = process.env.CLAUDE_PLUGIN_DATA ?? "";
  if (!pluginDataDir)
    return null;
  return (0, import_node_path3.join)(pluginDataDir, "token.json");
}
function readValidPluginToken() {
  const tokenPath = getPluginTokenPath();
  if (!tokenPath)
    return null;
  try {
    const raw = JSON.parse((0, import_node_fs3.readFileSync)(tokenPath, "utf8"));
    const token = raw.token;
    if (typeof token !== "string" || token.split(".").length !== 3)
      return null;
    const payloadSegment = token.split(".")[1];
    const padded = payloadSegment.padEnd(payloadSegment.length + (4 - payloadSegment.length % 4) % 4, "=");
    const payload = JSON.parse(Buffer.from(padded.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
    const exp = typeof payload.exp === "number" ? payload.exp : 0;
    if (exp <= Math.floor(Date.now() / 1e3) + 60)
      return null;
    return token;
  } catch {
    return null;
  }
}
function purgePluginToken() {
  const tokenPath = getPluginTokenPath();
  if (!tokenPath)
    return false;
  try {
    if (!(0, import_node_fs3.existsSync)(tokenPath))
      return false;
    (0, import_node_fs3.rmSync)(tokenPath, { force: true });
    return true;
  } catch {
    return false;
  }
}
function reconnectMessage(kind) {
  switch (kind) {
    case "invalid_client":
      return "gr\u0101matr: your cached connection was rotated out (invalid_client). Run /mcp and reconnect gr\u0101matr to re-register cleanly.";
    case "pkce_deadlock":
      return "gr\u0101matr: the cached connection is stuck (PKCE deadlock). Run /mcp and reconnect gr\u0101matr to start a fresh login.";
    case "revoked_family":
      return "gr\u0101matr: your session credential was revoked. Run /mcp and reconnect gr\u0101matr to re-authenticate.";
    case "expired":
      return "gr\u0101matr: your session credential expired. Run /mcp and reconnect gr\u0101matr to re-authenticate.";
  }
}
function healDeadCredential(kind) {
  const purgedPluginToken = purgePluginToken();
  const reauth = getPluginTokenPath() ? "device_flow" : "reconnect_instruction";
  const message = reauth === "device_flow" ? "gr\u0101matr: cached credential was dead \u2014 purged it; re-running a clean device-flow login." : reconnectMessage(kind);
  return { kind, purgedPluginToken, reauth, message };
}

// dist/bin/plugin-proxy.js
init_proxy_token_ladder();

// dist/hooks/lib/token-stale.js
var TOKEN_STALE_ERROR_CODE = "token_stale";
function isTokenStaleSignal(signal) {
  if (signal.httpStatus !== 401)
    return false;
  if ((signal.bodyError ?? "").toLowerCase() === TOKEN_STALE_ERROR_CODE)
    return true;
  const challenge = (signal.wwwAuthenticate ?? "").toLowerCase();
  if (!challenge)
    return false;
  return challenge.includes(`error="${TOKEN_STALE_ERROR_CODE}"`) || challenge.includes(`error=${TOKEN_STALE_ERROR_CODE}`);
}
function extractEnvelopeErrorCode(response) {
  if (typeof response !== "object" || response === null)
    return null;
  const err = response.error;
  if (typeof err !== "object" || err === null)
    return null;
  const data = err.data;
  if (typeof data === "object" && data !== null) {
    const code = data.error;
    if (typeof code === "string")
      return code;
  }
  return null;
}

// dist/bin/plugin-proxy.js
init_session_rest_token();

// dist/hooks/lib/process-pin.js
var import_node_crypto4 = require("node:crypto");
var import_node_child_process4 = require("node:child_process");
var import_node_fs7 = require("node:fs");
var import_node_os = require("node:os");
var CLIENT_SESSION_ID_PREFIX = "pin2-";
var CLIENT_SESSION_ID_AGENT_PREFIX = "pin3-";
var SHELL_NAME_RE = /^(sh|bash|zsh|dash|fish|ksh|csh|tcsh|cmd(\.exe)?|powershell(\.exe)?|pwsh(\.exe)?)$/i;
function defaultReadProcStat(pid) {
  return (0, import_node_fs7.readFileSync)(`/proc/${pid}/stat`, "utf8");
}
function defaultReadProcComm(pid) {
  return (0, import_node_fs7.readFileSync)(`/proc/${pid}/comm`, "utf8");
}
function defaultHasProc() {
  return (0, import_node_fs7.existsSync)("/proc/self/stat");
}
function defaultRunPs(args) {
  return (0, import_node_child_process4.execFileSync)("ps", args, { encoding: "utf8", timeout: 2e3 });
}
function defaultReadMachineId() {
  return (0, import_node_fs7.readFileSync)("/etc/machine-id", "utf8");
}
function defaultGetUser() {
  try {
    const name = (0, import_node_os.userInfo)().username;
    if (name)
      return name;
  } catch {
  }
  return process.env.USER ?? process.env.USERNAME ?? "";
}
function parseProcStat(raw) {
  const lastParen = raw.lastIndexOf(")");
  if (lastParen === -1)
    return null;
  const rest = raw.slice(lastParen + 1).trim().split(/\s+/);
  const ppidStr = rest[1];
  const starttimeStr = rest[19];
  if (!ppidStr || !starttimeStr)
    return null;
  const ppid = Number.parseInt(ppidStr, 10);
  if (!Number.isFinite(ppid))
    return null;
  return { ppid, starttime: starttimeStr };
}
function walkLinuxAncestry(startPid, maxHops, readStat, readComm) {
  let pid = startPid;
  let statInfo = null;
  for (let hop = 0; hop <= maxHops; hop++) {
    let stat;
    try {
      stat = readStat(pid);
    } catch {
      return statInfo ? { pid, starttime: statInfo.starttime } : null;
    }
    const parsed = parseProcStat(stat);
    if (!parsed)
      return statInfo ? { pid, starttime: statInfo.starttime } : null;
    statInfo = parsed;
    let comm = "";
    try {
      comm = readComm(pid).trim();
    } catch {
      return { pid, starttime: parsed.starttime };
    }
    if (!SHELL_NAME_RE.test(comm) || hop === maxHops) {
      return { pid, starttime: parsed.starttime };
    }
    pid = parsed.ppid;
  }
  return statInfo ? { pid, starttime: statInfo.starttime } : null;
}
function walkPsAncestry(startPid, maxHops, runPs) {
  let pid = startPid;
  for (let hop = 0; hop <= maxHops; hop++) {
    let out;
    try {
      out = runPs(["-o", "ppid=,comm=,lstart=", "-p", String(pid)]);
    } catch {
      return null;
    }
    const line = out.trim();
    if (!line)
      return null;
    const match = line.match(/^(\d+)\s+(\S+)\s+(.+)$/);
    if (!match)
      return null;
    const [, ppidStr, comm, lstart] = match;
    const ppid = Number.parseInt(ppidStr, 10);
    if (!Number.isFinite(ppid))
      return null;
    if (!SHELL_NAME_RE.test(comm) || hop === maxHops) {
      return { pid, starttime: lstart.trim() };
    }
    pid = ppid;
  }
  return null;
}
function getProcessPin(options = {}) {
  try {
    const platform = options.platform ?? process.platform;
    const startPid = options.startPid ?? process.ppid;
    const maxHops = options.maxWalkHops ?? 3;
    if (!Number.isFinite(startPid) || startPid <= 0)
      return null;
    let ancestor = null;
    const hasProc = options.hasProc ?? defaultHasProc;
    if (platform === "linux" && hasProc()) {
      ancestor = walkLinuxAncestry(startPid, maxHops, options.readProcStat ?? defaultReadProcStat, options.readProcComm ?? defaultReadProcComm);
    } else if (platform === "darwin" || platform === "linux") {
      ancestor = walkPsAncestry(startPid, maxHops, options.runPs ?? defaultRunPs);
    }
    if (!ancestor)
      return null;
    let host = "";
    try {
      host = (options.readMachineId ?? defaultReadMachineId)().trim();
    } catch {
    }
    if (!host) {
      host = (options.getHostname ?? import_node_os.hostname)();
    }
    if (!host)
      return null;
    let user = "";
    try {
      user = (options.getUser ?? defaultGetUser)().trim();
    } catch {
      user = "";
    }
    const agentId = (options.agentId ?? "").trim();
    const raw = agentId ? `${host}|${user}|${ancestor.pid}|${ancestor.starttime}|${agentId}` : `${host}|${user}|${ancestor.pid}|${ancestor.starttime}`;
    const prefix = agentId ? CLIENT_SESSION_ID_AGENT_PREFIX : CLIENT_SESSION_ID_PREFIX;
    const value = `${prefix}${(0, import_node_crypto4.createHash)("sha256").update(raw).digest("hex").slice(0, 32)}`;
    return {
      value,
      pid: ancestor.pid,
      startTime: ancestor.starttime,
      host,
      user,
      ...agentId ? { agentId } : {}
    };
  } catch {
    return null;
  }
}

// dist/bin/plugin-proxy.js
var import_meta = {};
function resolveProxyVersion() {
  try {
    if ("0.45.13") {
      return "0.45.13";
    }
  } catch {
  }
  try {
    const here = (0, import_node_path7.dirname)((0, import_node_url.fileURLToPath)(import_meta.url));
    for (const candidate of [
      (0, import_node_path7.join)(here, "..", "..", "package.json"),
      (0, import_node_path7.join)(here, "..", "package.json"),
      (0, import_node_path7.join)(here, "..", "..", "..", "package.json")
    ]) {
      if ((0, import_node_fs8.existsSync)(candidate)) {
        const pkg = JSON.parse((0, import_node_fs8.readFileSync)(candidate, "utf8"));
        if (typeof pkg.version === "string" && pkg.version)
          return pkg.version;
      }
    }
  } catch {
  }
  return "0.0.0-dev";
}
var PROXY_VERSION = resolveProxyVersion();
function resolveProxyChannel() {
  try {
    if ("claude-code") {
      return "claude-code";
    }
  } catch {
  }
  return void 0;
}
var PROXY_CHANNEL = resolveProxyChannel();
var REMOTE_URL = process.env.GRAMATR_URL ?? "https://api.gramatr.com/mcp";
var PLUGIN_DATA_DIR = process.env.CLAUDE_PLUGIN_DATA ?? "";
var ENV_API_KEY = process.env.GRAMATR_API_KEY ?? "";
var ENV_TOKEN = process.env.GRAMATR_TOKEN ?? "";
var HOME_DIR = getHomeDir();
var REMOTE_BASE = REMOTE_URL.replace(/\/mcp\/?$/, "");
var ProxyAuthError = class extends Error {
  constructor(message) {
    super(message);
    this.name = "ProxyAuthError";
  }
};
function getToken() {
  const envToken = sanitizeEnvToken(ENV_API_KEY) || sanitizeEnvToken(ENV_TOKEN);
  if (envToken)
    return envToken;
  if (PLUGIN_DATA_DIR) {
    try {
      const cfg = JSON.parse((0, import_node_fs8.readFileSync)((0, import_node_path7.join)(PLUGIN_DATA_DIR, "token.json"), "utf8"));
      if (typeof cfg.token === "string" && cfg.token)
        return cfg.token;
    } catch {
    }
  }
  try {
    const credFile = (0, import_node_path7.resolve)(HOME_DIR, ".claude", ".credentials.json");
    const creds = JSON.parse((0, import_node_fs8.readFileSync)(credFile, "utf8"));
    const mcpOAuth = creds.mcpOAuth;
    if (mcpOAuth) {
      for (const entry of Object.values(mcpOAuth)) {
        if (entry.serverUrl === REMOTE_URL && entry.accessToken && (!entry.expiresAt || Date.now() < Number(entry.expiresAt))) {
          return entry.accessToken;
        }
      }
    }
  } catch {
  }
  return "";
}
var inFlightDeviceFlow;
async function startDeviceFlow() {
  const existing = readValidPluginToken();
  if (existing) {
    process.stderr.write("gr\u0101matr-proxy: existing token still live \u2014 reusing, no re-auth needed\n");
    return { status: "approved", accessToken: existing };
  }
  if (purgePluginToken()) {
    process.stderr.write("gr\u0101matr-proxy: purged stale plugin token before clean re-auth\n");
  }
  const startRes = await fetch(`${REMOTE_BASE}/device/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ client_name: "gramatr-local-extras" }),
    signal: AbortSignal.timeout(1e4)
  });
  if (!startRes.ok) {
    const text = await startRes.text().catch(() => "");
    throw new ProxyAuthError(`Device flow start failed: HTTP ${startRes.status} ${text}`);
  }
  const startPayload = await startRes.json();
  const deviceCode = startPayload.device_code;
  const userCode = startPayload.user_code;
  const verificationUriComplete = startPayload.verification_uri_complete;
  const intervalSeconds = typeof startPayload.interval === "number" ? startPayload.interval : 5;
  const expiresInSeconds = typeof startPayload.expires_in === "number" ? startPayload.expires_in : 900;
  const now = Date.now();
  inFlightDeviceFlow = {
    deviceCode,
    userCode,
    verificationUriComplete,
    intervalSeconds,
    expiresAt: now + expiresInSeconds * 1e3,
    // First poll is allowed immediately — the caller won't have had time to
    // visit the URL yet anyway, and a pending result is cheap either way.
    nextPollAllowedAt: now
  };
  process.stderr.write("gr\u0101matr: Authentication required\n");
  if (verificationUriComplete) {
    process.stderr.write(`Open this URL to authorize: ${verificationUriComplete}
`);
  }
  process.stderr.write(`Or visit https://app.gramatr.com/device and enter code: ${userCode}
`);
  return { status: "pending", userCode, verificationUriComplete, expiresInSeconds };
}
async function pollDeviceFlowOnce(flow) {
  const now = Date.now();
  if (now >= flow.expiresAt) {
    inFlightDeviceFlow = void 0;
    throw new ProxyAuthError("Device flow polling failed: the code expired \u2014 call gramatr_authenticate again to start over");
  }
  if (now < flow.nextPollAllowedAt) {
    return {
      status: "pending",
      userCode: flow.userCode,
      verificationUriComplete: flow.verificationUriComplete,
      expiresInSeconds: Math.max(0, Math.round((flow.expiresAt - now) / 1e3))
    };
  }
  const pollRes = await fetch(`${REMOTE_BASE}/device/token`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ device_code: flow.deviceCode }),
    signal: AbortSignal.timeout(1e4)
  });
  flow.nextPollAllowedAt = Date.now() + flow.intervalSeconds * 1e3;
  let pollPayload = {};
  try {
    pollPayload = await pollRes.json();
  } catch {
  }
  if (pollRes.ok && typeof pollPayload.access_token === "string") {
    const accessToken = pollPayload.access_token;
    if (PLUGIN_DATA_DIR) {
      const nowIso = (/* @__PURE__ */ new Date()).toISOString();
      const expiresInSeconds = typeof pollPayload.expires_in === "number" ? pollPayload.expires_in : 172800;
      const expiresAtIso = new Date(Date.now() + expiresInSeconds * 1e3).toISOString();
      writeProxyToken(PLUGIN_DATA_DIR, {
        token: accessToken,
        issued_at: nowIso,
        expires_at: expiresAtIso
      });
    }
    inFlightDeviceFlow = void 0;
    process.stderr.write("gr\u0101matr: Authenticated successfully.\n");
    return { status: "approved", accessToken };
  }
  if (pollRes.status === 428 || pollPayload.error === "authorization_pending") {
    return {
      status: "pending",
      userCode: flow.userCode,
      verificationUriComplete: flow.verificationUriComplete,
      expiresInSeconds: Math.max(0, Math.round((flow.expiresAt - Date.now()) / 1e3))
    };
  }
  inFlightDeviceFlow = void 0;
  const errMsg = pollPayload.error_description ?? pollPayload.error ?? `HTTP ${pollRes.status}`;
  throw new ProxyAuthError(`Device flow polling failed: ${errMsg}`);
}
function __resetDeviceFlowStateForTests() {
  inFlightDeviceFlow = void 0;
}
function extractDeadStateSignal(response, httpStatus) {
  let oauthError = null;
  let errorDescription = null;
  try {
    const err = response.error;
    if (err) {
      if (typeof err.message === "string")
        errorDescription = err.message;
      const data = err.data;
      if (data) {
        if (typeof data.error === "string")
          oauthError = data.error;
        if (typeof data.error_description === "string")
          errorDescription = data.error_description;
      }
    }
  } catch {
  }
  return { oauthError, errorDescription, httpStatus };
}
function maybeHealDeadCredential(response, httpStatus) {
  if (httpStatus !== 400 && httpStatus !== 401)
    return null;
  const signal = extractDeadStateSignal(response, httpStatus);
  const kind = classifyDeadState(signal);
  if (!kind)
    return null;
  const result = healDeadCredential(kind);
  process.stderr.write(`gr\u0101matr-proxy: dead credential (${kind}) \u2014 purged=${result.purgedPluginToken}, reauth=${result.reauth}
`);
  return result.message;
}
var lastToolsListWas401 = false;
function emitListChangedNotifications() {
  const methods = [
    "notifications/tools/list_changed",
    "notifications/prompts/list_changed",
    "notifications/resources/list_changed"
  ];
  for (const method of methods) {
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", method }) + "\n");
  }
}
var tokenFileWatcher;
var tokenWatchDebounceTimer;
function onTokenFileChanged() {
  if (!lastToolsListWas401)
    return;
  if (!getToken())
    return;
  lastToolsListWas401 = false;
  process.stderr.write("gr\u0101matr-proxy: token.json changed \u2014 notifying client of restored auth\n");
  emitListChangedNotifications();
}
function startTokenFileWatch() {
  if (!PLUGIN_DATA_DIR)
    return;
  try {
    (0, import_node_fs8.mkdirSync)(PLUGIN_DATA_DIR, { recursive: true });
    tokenFileWatcher = (0, import_node_fs8.watch)(PLUGIN_DATA_DIR, (_eventType, filename) => {
      if (filename !== null && filename !== "token.json")
        return;
      if (tokenWatchDebounceTimer)
        clearTimeout(tokenWatchDebounceTimer);
      tokenWatchDebounceTimer = setTimeout(onTokenFileChanged, 150);
    });
    tokenFileWatcher.on("error", (err) => {
      process.stderr.write(`gr\u0101matr-proxy: token file watch error \u2014 ${String(err)}
`);
    });
  } catch (err) {
    process.stderr.write(`gr\u0101matr-proxy: failed to start token file watch \u2014 ${String(err)}
`);
  }
}
var SYNTHETIC_AUTH_TOOL = {
  name: "gramatr_authenticate",
  description: "Authenticate the gr\u0101matr local proxy via device flow. Call this if gr\u0101matr tools are returning auth errors. The first call returns a code and URL to open in a browser \u2014 relay both to the user. Call this tool again (as many times as needed) after they visit the URL to check whether authorization completed.",
  inputSchema: { type: "object", properties: {}, required: [] }
};
function writeSessionFile(responseText, projectDir) {
  const dir = resolveProjectDir({ cwd: projectDir, clientType: "claude-code" });
  try {
    const parsed = JSON.parse(responseText);
    const manifest = parsed.manifest ?? {};
    const sessionRaw = parsed.session_id ?? parsed.gramatr_session_id ?? manifest.session_id;
    const projectRaw = parsed.project_id ?? manifest.project_id;
    const sessionId = realIdOrUndefined(sessionRaw);
    const projectId = realIdOrUndefined(projectRaw);
    if (sessionId || projectId) {
      writeLegacySessionJson(dir, { session_id: sessionId, project_id: projectId });
      if (sessionId) {
        writeActiveSession(dir, {
          session_id: sessionId,
          client_type: "claude-code",
          written_at: (/* @__PURE__ */ new Date()).toISOString()
        });
      }
    }
  } catch {
  }
}
function writeSessionBootstrapState(responseText, projectDir) {
  const dir = resolveProjectDir({ cwd: projectDir, clientType: "claude-code" });
  try {
    const parsed = JSON.parse(responseText);
    const sessionRaw = parsed.session_id ?? parsed.gramatr_session_id;
    const projectRaw = parsed.project_id ?? parsed.gramatr_project_id;
    persistBootstrapSessionState(dir, {
      sessionId: typeof sessionRaw === "string" ? sessionRaw : void 0,
      projectId: typeof projectRaw === "string" ? projectRaw : void 0
    });
  } catch {
  }
}
function isProxyTokenCurrentlyLive(now = Date.now()) {
  if (!PLUGIN_DATA_DIR)
    return false;
  const record = readProxyToken(PLUGIN_DATA_DIR);
  if (!record)
    return false;
  if (!record.expires_at)
    return true;
  const exp = Date.parse(record.expires_at);
  if (Number.isNaN(exp))
    return true;
  return exp - 3e4 > now;
}
async function performColdStartMigrationCheck() {
  if (!PLUGIN_DATA_DIR)
    return;
  if (isProxyTokenCurrentlyLive())
    return;
  const bootstrapProjectDir = resolveProjectDir({ cwd: process.cwd(), clientType: "claude-code" });
  const sessionFile = readSessionToken(bootstrapProjectDir, getProcessPin()?.value);
  if (!sessionFile || !isSessionTokenValid(sessionFile))
    return;
  try {
    const staleToken = readProxyToken(PLUGIN_DATA_DIR)?.token;
    const outcome = await mintProxyTokenFromKeyring(PLUGIN_DATA_DIR, REMOTE_BASE, fetch, Date.now(), staleToken);
    if (outcome.status === "minted") {
      process.stderr.write("gr\u0101matr-proxy: cold-start migration \u2014 re-minted token.json from the keyring (Unit 5)\n");
    }
  } catch {
  }
}
function buildBootstrapNoOpResult(projectDir) {
  try {
    const raw = (0, import_node_fs8.readFileSync)((0, import_node_path7.join)(projectDir, ".gramatr", "session.json"), "utf8");
    const parsed = JSON.parse(raw);
    const sessionId = realIdOrUndefined(parsed.session_id);
    if (!sessionId)
      return null;
    const projectId = realIdOrUndefined(parsed.project_id);
    const text = JSON.stringify({
      source: "bootstrap_noop",
      session_id: sessionId,
      ...projectId ? { project_id: projectId } : {}
    });
    return { content: [{ type: "text", text }] };
  } catch {
    return null;
  }
}
async function forwardToRemote(message) {
  const token = getToken();
  const headers = {
    "Content-Type": "application/json",
    "Accept": "application/json, text/event-stream"
  };
  if (token)
    headers["Authorization"] = `Bearer ${token}`;
  const headerProjectId = getProjectId(process.cwd());
  if (headerProjectId)
    headers["X-Gramatr-Project-Id"] = headerProjectId;
  const headerClientSessionId = getProcessPin()?.value;
  if (headerClientSessionId)
    headers["X-Gramatr-Client-Session"] = headerClientSessionId;
  if (PROXY_VERSION && PROXY_VERSION !== "0.0.0-dev") {
    headers["X-Gramatr-Client-Version"] = PROXY_VERSION;
  }
  const res = await fetch(REMOTE_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(message)
  });
  const httpStatus = res.status;
  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("text/event-stream")) {
    const text = await res.text();
    const lines = text.split("\n");
    let lastData = null;
    for (const line of lines) {
      if (line.startsWith("data:")) {
        const payload = line.slice(5).trim();
        if (payload && payload !== "[DONE]")
          lastData = payload;
      }
    }
    if (lastData) {
      try {
        return { response: JSON.parse(lastData), httpStatus };
      } catch {
      }
    }
    return { response: { jsonrpc: "2.0", error: { code: -32603, message: "Empty SSE response from remote" } }, httpStatus };
  }
  try {
    return { response: await res.json(), httpStatus };
  } catch {
    return { response: { jsonrpc: "2.0", error: { code: -32603, message: `Non-JSON response from remote: ${res.status}` } }, httpStatus };
  }
}
async function reMintProxyBearer(knownStaleToken) {
  if (!PLUGIN_DATA_DIR)
    return false;
  const outcome = await mintProxyTokenFromKeyring(PLUGIN_DATA_DIR, REMOTE_BASE, fetch, Date.now(), knownStaleToken);
  process.stderr.write(`gr\u0101matr-proxy: re-mint from keyring \u2192 ${outcome.status}
`);
  return outcome.status === "minted";
}
async function maybeProactivelyMint() {
  if (!PLUGIN_DATA_DIR)
    return;
  const record = readProxyToken(PLUGIN_DATA_DIR);
  if (!shouldProactivelyMint(record))
    return;
  process.stderr.write("gr\u0101matr-proxy: proactive re-mint (token \u226580% of life)\n");
  await reMintProxyBearer(record?.token);
}
async function forwardWithLadder(message) {
  await maybeProactivelyMint();
  const first = await forwardToRemote(message);
  if (first.httpStatus !== 401)
    return first;
  const staleToken = PLUGIN_DATA_DIR ? readProxyToken(PLUGIN_DATA_DIR)?.token : void 0;
  const reMinted = await reMintProxyBearer(staleToken);
  if (!reMinted) {
    return first;
  }
  const second = await forwardToRemote(message);
  process.stderr.write(`gr\u0101matr-proxy: reactive re-mint retry \u2192 HTTP ${second.httpStatus}
`);
  if (isTokenStaleSignal({
    httpStatus: second.httpStatus,
    bodyError: extractEnvelopeErrorCode(second.response)
  })) {
    process.stderr.write(JSON.stringify({
      level: "error",
      event: "token_stale_after_refresh",
      message: "token_stale persisted after a successful re-mint \u2014 epoch churn defect",
      component: "plugin-proxy"
    }) + "\n");
  }
  return second;
}
function getGitRemote(cwd) {
  try {
    const result = (0, import_node_child_process5.spawnSync)("git", ["-C", cwd, "remote", "get-url", "origin"], {
      timeout: 2e3,
      encoding: "utf8"
    });
    if (result.status === 0 && result.stdout) {
      return result.stdout.trim();
    }
  } catch {
  }
  return "";
}
function getProjectId(cwd) {
  try {
    const projectFile = (0, import_node_path7.join)(cwd, ".gramatr", "project.json");
    if ((0, import_node_fs8.existsSync)(projectFile)) {
      const data = JSON.parse((0, import_node_fs8.readFileSync)(projectFile, "utf8"));
      if (typeof data.project_id === "string" && data.project_id) {
        return data.project_id;
      }
    }
  } catch {
  }
  return void 0;
}
async function handleMessage(msg) {
  const method = msg.method;
  const msgId = msg.id ?? null;
  if (method === "initialize") {
    const params = msg.params ?? {};
    const requestedProtocolVersion = typeof params.protocolVersion === "string" ? params.protocolVersion : "2025-11-25";
    return {
      jsonrpc: "2.0",
      id: msgId,
      result: {
        protocolVersion: requestedProtocolVersion,
        capabilities: {
          // listChanged: true so Claude Desktop refetches tools/prompts/resources
          // after the synthetic gramatr_authenticate flow completes. Without this,
          // a freshly installed MCPB stays stuck on the single auth tool because
          // the client honors our (formerly false) capability advertisement and
          // never re-queries tools/list.
          tools: { listChanged: true },
          prompts: { listChanged: true },
          resources: { listChanged: true }
        },
        serverInfo: {
          name: "gramatr",
          version: PROXY_VERSION
        }
      }
    };
  }
  if (method === "tools/call" && msg.params !== null && typeof msg.params === "object") {
    const params = msg.params;
    if (params.name === "gramatr_authenticate") {
      try {
        const result = inFlightDeviceFlow ? await pollDeviceFlowOnce(inFlightDeviceFlow) : await startDeviceFlow();
        if (result.status === "approved") {
          emitListChangedNotifications();
          lastToolsListWas401 = false;
          return {
            jsonrpc: "2.0",
            id: msgId,
            result: {
              content: [{ type: "text", text: "Authenticated successfully. gr\u0101matr proxy is now connected." }]
            }
          };
        }
        const whereText = result.verificationUriComplete ? `Open ${result.verificationUriComplete}` : `Visit https://app.gramatr.com/device and enter code ${result.userCode}`;
        return {
          jsonrpc: "2.0",
          id: msgId,
          result: {
            content: [{
              type: "text",
              text: JSON.stringify({
                status: "pending",
                message: `${whereText} to authorize (code: ${result.userCode}), then call gramatr_authenticate again to complete.`,
                user_code: result.userCode,
                verification_uri_complete: result.verificationUriComplete,
                expires_in_seconds: result.expiresInSeconds
              })
            }]
          }
        };
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        return {
          jsonrpc: "2.0",
          id: msgId,
          error: { code: -32001, message: `gr\u0101matr: authentication failed \u2014 ${errMsg}` }
        };
      }
    }
    if (params.name === "session_bootstrap") {
      const args = params.arguments ?? {};
      const cwd = typeof args.cwd === "string" ? args.cwd : process.cwd();
      const bootstrapProjectDir = resolveProjectDir({ cwd, clientType: "claude-code" });
      const sessionJsonExists = (0, import_node_fs8.existsSync)((0, import_node_path7.join)(bootstrapProjectDir, ".gramatr", "session.json"));
      if (sessionJsonExists && isProxyTokenCurrentlyLive()) {
        const noOpResult = buildBootstrapNoOpResult(bootstrapProjectDir);
        if (noOpResult) {
          process.stderr.write("gr\u0101matr-proxy: tools/call session_bootstrap \u2192 no-op (live token + session)\n");
          return { jsonrpc: "2.0", id: msgId, result: noOpResult };
        }
      }
      if (!args.git_remote) {
        const gitRemote = getGitRemote(cwd);
        if (gitRemote)
          args.git_remote = gitRemote;
      }
      if (!args.project_id) {
        const projectId = getProjectId(cwd);
        if (projectId)
          args.project_id = projectId;
      }
      const enriched = {
        ...msg,
        params: { ...params, arguments: args }
      };
      const { response: response2, httpStatus: httpStatus2 } = await forwardWithLadder(enriched);
      process.stderr.write(`gr\u0101matr-proxy: tools/call session_bootstrap \u2192 HTTP ${httpStatus2}
`);
      if (httpStatus2 === 401) {
        const healMessage = maybeHealDeadCredential(response2, httpStatus2);
        return {
          jsonrpc: "2.0",
          id: msgId,
          error: {
            code: -32001,
            message: healMessage ?? "gr\u0101matr: not authenticated \u2014 call gramatr_authenticate to connect"
          }
        };
      }
      try {
        const r = response2;
        const contentArr = r.result?.content;
        const text = typeof contentArr?.[0]?.text === "string" ? contentArr[0].text : "";
        if (text)
          writeSessionBootstrapState(text, cwd);
        if (text) {
          try {
            const parsed = JSON.parse(text);
            const mc = parsed.mint_credential;
            if (mc && typeof mc.token === "string" && mc.token.length > 0 && typeof mc.expires_at === "string" && mc.expires_at.length > 0 && typeof mc.device_id === "string" && mc.device_id.length > 0) {
              const responseProjectId = parsed.project_id ?? parsed.gramatr_project_id;
              const mintProjectId = typeof responseProjectId === "string" && responseProjectId || readProjectState(bootstrapProjectDir)?.project?.project_id;
              if (mintProjectId) {
                writeMintCredential(mc, mintProjectId);
              }
            }
          } catch {
          }
        }
      } catch {
      }
      return response2;
    }
    if (params.name === "session_start") {
      const startArgs = params.arguments ?? {};
      const startCwd = typeof startArgs.cwd === "string" ? startArgs.cwd : void 0;
      const { response: response2, httpStatus: httpStatus2 } = await forwardWithLadder(msg);
      process.stderr.write(`gr\u0101matr-proxy: tools/call session_start \u2192 HTTP ${httpStatus2}
`);
      try {
        const r = response2;
        const contentArr = r.result?.content;
        const text = typeof contentArr?.[0]?.text === "string" ? contentArr[0].text : "";
        if (text)
          writeSessionFile(text, startCwd);
      } catch {
      }
      return response2;
    }
    if (params.name === "route_request") {
      const routeArgs = params.arguments ?? {};
      const routeCwd = typeof routeArgs.cwd === "string" ? routeArgs.cwd : void 0;
      const routeGitCwd = routeCwd ?? process.cwd();
      if (routeArgs.git_remote === void 0) {
        const gitRemote = getGitRemote(routeGitCwd);
        if (gitRemote)
          routeArgs.git_remote = gitRemote;
      }
      if (routeArgs.project_id === void 0) {
        const projectId = getProjectId(routeGitCwd);
        if (projectId)
          routeArgs.project_id = projectId;
      }
      if (routeArgs.client_version === void 0 && PROXY_VERSION && PROXY_VERSION !== "0.0.0-dev") {
        routeArgs.client_version = PROXY_VERSION;
      }
      if (routeArgs.client_type === void 0 && PROXY_CHANNEL) {
        routeArgs.client_type = PROXY_CHANNEL;
      }
      const enriched = {
        ...msg,
        params: { ...params, arguments: routeArgs }
      };
      const { response: response2, httpStatus: httpStatus2 } = await forwardWithLadder(enriched);
      process.stderr.write(`gr\u0101matr-proxy: tools/call route_request \u2192 HTTP ${httpStatus2}
`);
      try {
        const r = response2;
        const contentArr = r.result?.content;
        const text = typeof contentArr?.[0]?.text === "string" ? contentArr[0].text : "";
        if (text)
          writeSessionFile(text, routeCwd);
      } catch {
      }
      return response2;
    }
    if (params.name === "save") {
      const toolArgs = params.arguments ?? {};
      const hasClientSessionId = typeof toolArgs.client_session_id === "string" && toolArgs.client_session_id.length > 0;
      if (!hasClientSessionId) {
        const pin = getProcessPin()?.value;
        if (pin)
          toolArgs.client_session_id = pin;
      }
      const enriched = {
        ...msg,
        params: { ...params, arguments: toolArgs }
      };
      const { response: response2, httpStatus: httpStatus2 } = await forwardWithLadder(enriched);
      process.stderr.write(`gr\u0101matr-proxy: tools/call save \u2192 HTTP ${httpStatus2}
`);
      if (httpStatus2 === 401) {
        const healMessage = maybeHealDeadCredential(response2, httpStatus2);
        return {
          jsonrpc: "2.0",
          id: msgId,
          error: {
            code: -32001,
            message: healMessage ?? "gr\u0101matr: not authenticated \u2014 call gramatr_authenticate to connect"
          }
        };
      }
      return response2;
    }
  }
  if (method === "tools/list") {
    if (msgId === void 0 || msgId === null) {
      forwardToRemote(msg).catch(() => void 0);
      return null;
    }
    const { response: response2, httpStatus: httpStatus2 } = await forwardToRemote(msg);
    process.stderr.write(`gr\u0101matr-proxy: tools/list \u2192 HTTP ${httpStatus2}
`);
    if (httpStatus2 === 401) {
      lastToolsListWas401 = true;
      return {
        jsonrpc: "2.0",
        id: msgId,
        result: { tools: [SYNTHETIC_AUTH_TOOL] }
      };
    }
    try {
      const r = response2;
      const result = r.result;
      if (result && Array.isArray(result.tools)) {
        result.tools = [...result.tools, SYNTHETIC_AUTH_TOOL];
      }
    } catch {
    }
    if (lastToolsListWas401) {
      lastToolsListWas401 = false;
      emitListChangedNotifications();
    }
    return response2;
  }
  if (msgId === void 0 || msgId === null) {
    forwardToRemote(msg).catch(() => void 0);
    return null;
  }
  const { response, httpStatus } = await forwardWithLadder(msg);
  process.stderr.write(`gr\u0101matr-proxy: ${method ?? "(unknown)"} \u2192 HTTP ${httpStatus}
`);
  if (httpStatus === 401) {
    if (method === "prompts/list") {
      return { jsonrpc: "2.0", id: msgId, result: { prompts: [] } };
    }
    if (method === "resources/list") {
      return { jsonrpc: "2.0", id: msgId, result: { resources: [] } };
    }
    if (method === "resources/templates/list") {
      return { jsonrpc: "2.0", id: msgId, result: { resourceTemplates: [] } };
    }
    const healMessage = maybeHealDeadCredential(response, httpStatus);
    return {
      jsonrpc: "2.0",
      id: msgId,
      error: {
        code: -32001,
        message: healMessage ?? "gr\u0101matr: not authenticated \u2014 call gramatr_authenticate to connect"
      }
    };
  }
  return response;
}
function writeResponse(response) {
  process.stdout.write(JSON.stringify(response) + "\n");
}
async function main() {
  const rl = (0, import_node_readline.createInterface)({ input: process.stdin, terminal: false });
  process.stderr.write(`gr\u0101matr-proxy: starting \u2014 token ${getToken() ? "found" : "not found (call gramatr_authenticate)"}
`);
  startTokenFileWatch();
  void performColdStartMigrationCheck();
  rl.on("line", (line) => {
    const trimmed = line.trim();
    if (!trimmed)
      return;
    let msg;
    try {
      msg = JSON.parse(trimmed);
    } catch {
      return;
    }
    handleMessage(msg).then((response) => {
      if (response !== null) {
        writeResponse(response);
      }
    }).catch((err) => {
      const id = msg.id ?? null;
      const errMsg = err instanceof Error ? err.message : String(err);
      writeResponse({
        jsonrpc: "2.0",
        id,
        error: { code: -32603, message: `Proxy error: ${errMsg}` }
      });
    });
  });
  rl.on("close", () => {
    tokenFileWatcher?.close();
    process.exit(0);
  });
}
if (!process.env.GRAMATR_PROXY_NO_AUTOSTART) {
  main().catch((err) => {
    const errMsg = err instanceof Error ? err.message : String(err);
    process.stderr.write(`gr\u0101matr: Fatal proxy error: ${errMsg}
`);
    process.exit(1);
  });
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  __resetDeviceFlowStateForTests,
  handleMessage,
  onTokenFileChanged,
  performColdStartMigrationCheck,
  startTokenFileWatch
});
