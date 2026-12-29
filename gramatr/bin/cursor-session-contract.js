#!/usr/bin/env node
"use strict";

// dist/setup/generated/instruction-blocks.js
var CONTRACT_RULES = "**Contract fields \u2014 act on these, don't just read them:**\n- `directives.hard_gates` \u2014 constraints that take precedence over other guidance\n- `directives.behavioral_rules` \u2014 algorithm phases, code rules, safety rules\n- `directives.behavioral_directives` \u2014 per-turn instructions\n- `directives.required_actions` \u2014 actions listed per phase (resources to read, tools to call)\n- `process.phase_template.phase_description` \u2014 instruction set for current phase\n- `process.quality_gate_config` \u2014 Quality Gate rules: criteria are adjudicated PASS/FAIL before the work is called done\n- `manifest.ref_id` \u2014 keys `gramatr://enrichment/<ref_id>/quality-gates`, which suggests criteria";
var MEMORY_RULES = "**Memory:** Use gramatr MCP tools (`search_semantic`, `create_entity`,\n`add_observation`), not local markdown files. Never write to MEMORY.md.";
var REQUIRED_FIELDS = "**Required fields:** task/milestone: status (open|in_progress|blocked|review|done).\nDecision: status + project_id. Session: status + project_id.";
var QUALITY_GATE_REQUIREMENT = "**Quality Gates:**\nA hook refuses a task that has fewer than 4 Quality Gate criteria of 8-12\nwords each (state, not action) or no anti-criterion (QG-A). After work,\nmark each criterion PASS or FAIL with specific evidence.";
var FEEDBACK_RULES = "**Feedback loop (trains the classifier flywheel):**\n1. Call `classification_feedback` after non-trivial work \u2014 evaluates\n   if effort, intent, and skills were classified correctly.\n2. Call `save_reflection` in LEARN phase \u2014 saves a short factual summary:\n   what was done, what worked or failed, and what is left.\nBoth calls feed the training flywheel.";
var SUBAGENT_RULES = '**Sub-agents:** the prompt you write for a sub-agent is its brief.\n`get_composed_agent(ref_id, decision)` can supply a specialist system\nprompt. Use `isolation: "worktree"` for code-modifying agents.\n\n**Sub-agent audit briefs must include:**\n1. Static check \u2014 is the config/code correct?\n2. Runtime check \u2014 does it actually execute successfully?\n3. State check \u2014 did expected side effects happen (DB writes, API calls)?\n4. Error check \u2014 capture stderr, don\'t trust silent success';
var EFFORT_PHASES = "**Effort-gated phases:**\n- instant: RESPOND only\n- fast: OBSERVE \u2192 RESPOND\n- standard: OBSERVE \u2192 PLAN \u2192 BUILD \u2192 VERIFY\n- extended+: OBSERVE \u2192 THINK \u2192 PLAN \u2192 BUILD \u2192 EXECUTE \u2192 VERIFY \u2192 LEARN";
var CLASSIFICATION_SUMMARY = "**Update notice:** while manifest.update_available is set, a newer version\nis available. The user can be told once per session with\n`\u26A0 update \u2192 v{latest}: {install_cmd}`.";

// dist/hooks/generated/schema-constants.js
var EFFORT_LEVELS = ["instant", "fast", "standard", "extended", "deep", "advanced", "comprehensive"];
var INTENT_TYPES = ["search", "retrieve", "create", "update", "analyze", "generate"];
var ENTITY_TYPES = ["profile", "voice", "craft", "work_style", "memory", "relationship", "preference", "access_grant", "team_identity", "org_identity", "task", "milestone", "prd", "decision", "quality_gate", "qg_criterion", "steering_rule", "directive", "skill", "agent_definition", "agent", "playbook", "workflow", "standard", "guideline", "principle", "runbook", "reference", "blog_idea", "strategy", "pattern", "tool", "example", "template", "atom_knowledge", "agent_diary", "session", "conversation", "turn", "classification_record", "classification_telemetry", "reasoning_usage", "agent_execution", "intelligence_packet", "learning_signal", "learning_reflection", "usage_pattern", "learning_correction", "attachment", "execution_record", "model_evaluation", "benchmark", "external_connection", "infrastructure", "audit_log", "brand", "presentation", "slide_template", "email_template", "social_campaign", "content_asset", "cluster_label", "taxonomy_proposal"];
var WORK_STATUSES = ["open", "in_progress", "blocked", "review", "done"];
var EFFORT_LEVEL_SET = new Set(EFFORT_LEVELS);
var INTENT_TYPE_SET = new Set(INTENT_TYPES);
var ENTITY_TYPE_SET = new Set(ENTITY_TYPES);
var WORK_STATUS_SET = new Set(WORK_STATUSES);

// dist/hooks/cursor-session-contract.js
var ENTITY_TYPES2 = `**Entity types (${ENTITY_TYPES.length}-type taxonomy):** \`create_entity\` requires \`entity_type\`
from: ${ENTITY_TYPES.join(", ")}.
Invalid types are blocked server-side.`;
var CURSOR_PER_TURN_ROUTING = `**Per-turn routing (still manual \u2014 Cursor's \`beforeSubmitPrompt\` hook can block a prompt but cannot inject context):**

Before responding to any non-trivial request, call \`route_request\` with the
user's prompt. Treat the response as a \`gmtr.intelligence.contract.v2\` packet:
- \`orchestration.agents.suggested[]\` \u2014 top agent matches; \`get_composed_agent(ref_id, decision)\`
  returns a composed system prompt that can be passed to a sub-agent as returned
- \`process.phase_template\` \u2014 effort-gated phase sequence to follow
- \`directives.hard_gates\` \u2014 constraints that take precedence over other guidance
- \`directives.behavioral_directives\` \u2014 per-turn behavioral instructions
- \`gramatr://enrichment/<ref_id>/quality-gates\` \u2014 suggested criteria (optional)

Skip for instant/greeting requests. Degrade cleanly if gramatr is unavailable.`;
var CURSOR_TIER1_CONTRACT = `# gr\u0101matr (Cursor)

This guidance is injected fresh every session via Cursor's \`sessionStart\`
hook \u2014 it is not a static file, so it cannot go stale between gr\u0101matr
releases.

${CONTRACT_RULES}

${MEMORY_RULES}

${ENTITY_TYPES2}

${REQUIRED_FIELDS}

${EFFORT_PHASES}

${QUALITY_GATE_REQUIREMENT}

${CLASSIFICATION_SUMMARY}

${FEEDBACK_RULES}

${SUBAGENT_RULES}

${CURSOR_PER_TURN_ROUTING}`;
function buildOutput() {
  return {
    additional_context: CURSOR_TIER1_CONTRACT,
    env: {}
  };
}
async function runCursorSessionContractHook(_args = []) {
  try {
    process.stdout.write(JSON.stringify(buildOutput()));
  } catch {
    try {
      process.stdout.write(JSON.stringify({}));
    } catch {
    }
  }
  return 0;
}

// dist/bin/cursor-session-contract.js
if (process.env.GRAMATR_CURSOR_CONTRACT_NO_AUTOSTART !== "1") {
  runCursorSessionContractHook(process.argv.slice(2)).then((code) => process.exit(code)).catch(() => process.exit(0));
}
