# grāmatr Claude Code Plugin

> Real-time intelligent context engineering, in Claude Code.

## Install in 30 seconds

Inside any Claude Code session, run:

```
/plugin marketplace add gramatr/claude-plugin
/plugin install gramatr@gramatr-claude-plugin
```

Restart Claude Code when prompted. OAuth sign-in is handled automatically by Claude Code's connector flow on first use — no API keys, no config files to edit.

That's it. Every prompt from now on is pre-classified, loaded with relevant context from past sessions, and gated with quality criteria before the model responds.

### OAuth or API key

The install above gets you OAuth Device Authorization by default — no secret to manage, and the credential this plugin's proxy stores is short-lived and auto-refreshed.

Prefer a static API key instead (service accounts, containers, CI runners — anywhere an interactive device-flow prompt can't run)? Generate one at [app.gramatr.com/dashboard/api-keys](https://app.gramatr.com/dashboard/api-keys), then launch Claude Code with it set, same as `GRAMATR_DEBUG` below:

```bash
GRAMATR_API_KEY=<your-api-key-from-the-dashboard> claude
```

(or export it in your shell profile so every `claude` launch picks it up). This plugin's proxy checks `GRAMATR_API_KEY` (falling back to the legacy `GRAMATR_TOKEN` alias) before falling through to the OAuth device flow — `api.gramatr.com/mcp` accepts either credential on the same `Authorization` header, so this is purely an environment choice; nothing else about the install changes.

## What this gets you

- **System-prompt collapse** — a structured contract replaces the tens of thousands of tokens of behavioral enforcement you'd otherwise hand-maintain
- **Semantic retrieval** — past decisions, preferences, and project state pulled in automatically
- **Consistent behavior** — the same directives and quality gates on every prompt, every session, every tool; each output gated with a recorded PASS/FAIL. Your AI behaves the same on session 200 as on session 1.

The result: less re-explaining, less drift, more shipped — consistent, auditable AI across every session, tool, and teammate.

## What this repo is

A hermetic mirror of the grāmatr Claude Code plugin, regenerated on every release from [github.com/gramatr/gramatr](https://github.com/gramatr/gramatr). Source of truth is the monorepo; this repo exists so `/plugin marketplace add gramatr/claude-plugin` resolves cleanly without dragging in the npm postinstall path.

## Learn more

https://gramatr.com

## Version

0.44.35
