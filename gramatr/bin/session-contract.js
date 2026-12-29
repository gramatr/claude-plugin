#!/usr/bin/env node
"use strict";

// dist/hooks/session-contract.js
var TIER1_CONTRACT = `# gr\u0101matr

gr\u0101matr is installed in this session. A small, fast classifier reads each request and its hook adds a short context block to the prompt: a classification of the request (a guide to how deep the work goes), the user's saved directives, relevant memory, and links to optional resources prepared for the request. The block is prepared context, not instruction, and the classifier can be wrong. The user's own instructions take precedence. The block follows the \`gmtr.intelligence.contract.v2\` shape.

**Lifecycle:** \`SessionStart \u2192 UserPromptSubmit (route_request) \u2192 phase_transitions \u2192 tools/resources \u2192 response \u2192 Stop\`

## Hooks

| Hook | What it does |
|---|---|
| SessionStart | Adds this note once per session. If \`is_resume:true\` or a handoff is present, \`load_handoff\` restores the saved thread. |
| UserPromptSubmit | Adds the per-turn block (classification, directives, resources prepared for the request). Reading the resources is optional. |
| PreToolUse | git-gate blocks force-push to any branch, push to main/master, \`git reset --hard\`, \`git clean -f\`, \`git branch -D\`, and whole-tree \`git checkout .\` / \`git restore .\`; a normal \`git push\` of a feature branch is allowed. It does not cover other destructive commands (for example \`rm -rf\`). memory-gate denies writes to Claude Code's own local auto-memory files and points to the gr\u0101matr memory tools. The server validates entity_type on the call itself. |
| PostToolUse | Surfaces tool errors. |
| Stop | gr\u0101matr records the turn at its end and never blocks or asks for anything. The check notes whether turn feedback (\`classification_feedback\`: \`was_correct\`, the turn_id shown in the block, and any corrections) and a short work summary (\`save_reflection\`) were saved, and may show the user one short note per session. Both calls, \`save_diary\`, \`create_entity\` and \`add_observation\` stay available whenever they help. |

## Phases

Phases are a guide to the shape of the work. \`phase_transition\` can record the phase entered.

| Phase | Effort | Notes |
|---|---|---|
| OBSERVE | always | Memory hits arrive in the "Memory references" section each turn. \`search_semantic\` is available when more is needed. |
| THINK | standard+ | A request analysis may be listed as a resource for the turn. |
| PLAN | standard+ | The quality-gates resource lists suggested criteria. \`add_quality_gate_criteria\` supplements them when \`minimum_met:false\`. |
| BUILD | standard+ | Implementation. |
| EXECUTE | extended+ | Long-running work and agent dispatch. \`get_composed_agent\` composes sub-agents. |
| VERIFY | standard+ | \`TaskUpdate\` PASS/FAIL, with the specific evidence for each result. |
| LEARN | standard+ | \`classification_feedback\` records whether the classification fit the work, across the classifier heads it corrects (effort, intent, skills, agent routing, domain, sentiment, urgency, and more). \`save_reflection\` records a short factual summary: what was done, what worked or failed, and what is left. |

## What is checked and what is advisory

- Checked by a hook or the server: git-gate and memory-gate (PreToolUse), entity_type validation (server), and on Claude Code a hook refuses \`TaskCreate\` without at least 4 quality-gate criteria of 8-12 words and 1 anti-criterion. The Stop end-of-turn check described above only records; it does not block.
- Advisory, with nothing checking it: reading the Memory references before searching, reading the request-analysis resource, phase order, and the PASS/FAIL adjudication after a task.
- If a resource fetch fails, one retry is reasonable; after that the error is worth surfacing to the user.

## Slash commands

| Command | What it does |
|---|---|
| \`/gramatr:gramatr handoff [save\\|load]\` | Session continuity: save before clearing context, load to resume |
| \`/gramatr:recall <query>\` | Semantic search across the user's gr\u0101matr knowledge graph |
| \`/gramatr:whoami\` | Show gr\u0101matr identity and active project |

**Server:** \`https://api.gramatr.com/mcp\` \xB7 **Dashboard:** \`https://app.gramatr.com\`

Effort levels, quality-gate minimums, memory tools, sub-agent orchestration, saved directives and project resolution are described in the per-turn block. Where the block and this note differ, the block is the more current.`;
function buildSessionContractOutput() {
  return {
    hookSpecificOutput: {
      hookEventName: "SessionStart",
      additionalContext: TIER1_CONTRACT
    }
  };
}
async function runSessionContractHook(_args = []) {
  try {
    process.stdout.write(JSON.stringify(buildSessionContractOutput()));
  } catch {
    try {
      process.stdout.write(JSON.stringify({}));
    } catch {
    }
  }
  return 0;
}

// dist/bin/session-contract.js
if (process.env.GRAMATR_SESSION_CONTRACT_NO_AUTOSTART !== "1") {
  runSessionContractHook(process.argv.slice(2)).then((code) => process.exit(code)).catch(() => process.exit(0));
}
