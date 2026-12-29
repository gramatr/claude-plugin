#!/usr/bin/env node
"use strict";

// dist/hooks/subagent-route.js
var SUBAGENT_CONTEXT = [
  "[gramatr] Your prompt is your brief: the task and the limits it states are what to work from.",
  "To search the user's saved memory, if you have the gr\u0101matr tools: search_semantic finds entries and fetch_memory opens one."
].join("\n");
async function runSubagentRouteHook(_args = []) {
  try {
    process.stdout.write(JSON.stringify({
      hookSpecificOutput: { hookEventName: "SubagentStart", additionalContext: SUBAGENT_CONTEXT }
    }));
  } catch {
  }
  return 0;
}

// dist/bin/subagent-route.js
if (process.env.GRAMATR_SUBAGENT_ROUTE_NO_AUTOSTART !== "1") {
  runSubagentRouteHook(process.argv.slice(2)).then((code) => process.exit(code)).catch(() => process.exit(0));
}
