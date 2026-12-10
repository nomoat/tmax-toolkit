import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";
import { createCardMessageReader, isMessagePreview } from "../public/full-response.mjs";
import { latestTranscriptMessages } from "../lib/latest-transcript.mjs";

const full = "完整中文回复".repeat(2000) + "\n```mermaid\ngraph TD; A-->B;\n```\nLAST_LINE";
const user = { role: "user", text: "explain REEF", t: "before" };
const assistant = { role: "assistant", text: full, t: "after" };
const latest = latestTranscriptMessages({ sessionId: "reef", turns: [
  { role: "assistant", text: "old" }, user, assistant,
] });
assert.deepEqual(latest.turns, [user, assistant]);
assert.equal(latestTranscriptMessages(null), null);
const agent = {
  machineId: "machine-a", mux: "rmux", paneId: "%72", agentSessionId: "reef",
  lastAssistantText: full.slice(0, 1365), lastAssistantAt: assistant.t,
  lastUserText: user.text,
};
assert.equal(isMessagePreview(agent, "assistant"), true);
assert.equal(isMessagePreview(agent, "user"), false);
assert.equal(isMessagePreview({ lastAssistantText: "x".repeat(4093) }, "assistant"), true);
assert.equal(isMessagePreview({ lastUserText: "😀".repeat(1023) }, "user"), false);
assert.equal(isMessagePreview({ lastUserText: "x", lastUserTruncated: true }, "user"), true);

let calls = 0;
let reply = latest;
const read = createCardMessageReader(async (path, options) => {
  calls++;
  assert.equal(path, "/api/agent-transcript?paneId=%2572&latest=1");
  assert.deepEqual(options, { machineId: "machine-a", mux: "rmux" });
  if (reply instanceof Error) throw reply;
  return { result: reply };
});
assert.equal(await read(agent, "user"), user.text);
assert.equal(calls, 0);
const both = { ...agent, lastUserText: "explain", lastUserTruncated: true };
assert.deepEqual(await Promise.all([read(both, "assistant"), read(both, "user")]), [full, user.text]);
assert.equal(await read(both, "assistant"), full);
assert.equal(calls, 1);

for (const [invalid, pattern] of [
  [new Error("offline"), /offline/],
  [{ ...latest, sessionId: "other" }, /Session changed/],
  [{ ...latest, turns: [user] }, /unavailable/],
  [{ ...latest, turns: [{ ...assistant, t: "new turn" }] }, /changed/],
  [{ ...latest, turns: [{ ...assistant, text: "different response" }] }, /changed/],
]) {
  const snapshot = { ...agent };
  reply = invalid;
  await assert.rejects(read(snapshot, "assistant"), pattern);
  reply = latest;
  assert.equal(await read(snapshot, "assistant"), full, "a failed action can be retried");
}

// Exercise both real inventory entry points with truncated previews. Any
// unexpected request or attempt at transcript hydration must fail the test.
const source = await readFile(new URL("../public/command-center.js", import.meta.url), "utf8");
const refreshCode = source.slice(source.indexOf("async function loadAgentsAggregate("),
  source.indexOf("async function loadAgentsByMachine("));
const machine = { id: "machine-a" };
const state = { loadGeneration: 1, agents: [], machineLoads: new Map() };
const callsToInventory = [];
const context = vm.createContext({
  state, viewReads: { active: true }, machineKey: m => m.id, commandCenterDataFingerprint: () => "",
  normalizeMachines: m => m, replaceMachine() {}, loadStatusForMachine: () => "loaded",
  clearCommandCenterReconnect() {}, updateCommandCenterStatus() {}, refreshRelativeTimeLabels() {},
  replaceAgentsForMachine: (_, agents) => { state.agents = agents; },
  api: async (path, options) => {
    callsToInventory.push([path, options?.machineId]);
    return { machines: [machine], agents: [both] };
  },
});
vm.runInContext(refreshCode, context);
await context.loadAgentsAggregate(1);
assert.equal(state.agents[0], both);
state.agents = [];
await context.loadMachineAgents(machine, 1, { render: false });
assert.equal(state.agents[0], both);
assert.deepEqual(callsToInventory, [["/api/command-center", undefined], ["/api/command-center", machine.id]]);
console.log("Card summaries, on-demand whole messages, routing, cache, session checks and retry passed.");
