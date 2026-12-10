const fields = {
  user: { text: "lastUserText", at: "lastUserAt", truncated: "lastUserTruncated" },
  assistant: { text: "lastAssistantText", at: "lastAssistantAt", truncated: "lastAssistantTruncated" },
};
const encoder = new TextEncoder();

export function isMessagePreview(agent, role) {
  const field = fields[role];
  if (typeof agent[field.truncated] === "boolean") return agent[field.truncated];
  // Older Connectors cap previews at 4096 bytes, backing off a partial UTF-8 character.
  const text = agent[field.text] || "";
  return text.length >= 1365 && encoder.encode(text).length >= 4093;
}

export function createCardMessageReader(api) {
  // Both roles share one latest-turn request. A new inventory row gets a new
  // cache entry, and discarded snapshots can be collected with their messages.
  const snapshots = new WeakMap();

  async function readLatest(agent) {
    const params = new URLSearchParams({ paneId: agent.paneId, latest: "1" });
    const { result } = await api(`/api/agent-transcript?${params}`, {
      machineId: agent.machineId, mux: agent.mux || agent.machineMux || "tmux",
    });
    if (!result || (agent.agentSessionId && result.sessionId !== agent.agentSessionId)) {
      throw new Error("Session changed. Refresh the cards and try again.");
    }
    return result.turns || [];
  }

  return async function readCardMessage(agent, role) {
    const field = fields[role];
    const preview = agent[field.text] || "";
    if (!isMessagePreview(agent, role)) return preview;
    if (!agent.paneId) throw new Error("No transcript is available for this card.");
    let request = snapshots.get(agent);
    if (!request) {
      request = readLatest(agent);
      snapshots.set(agent, request);
    }
    try {
      const turns = await request;
      const turn = turns.findLast(item => item.role === role);
      if (!turn?.text || !turn.text.startsWith(preview) ||
          (agent[field.at] && turn.t && agent[field.at] !== turn.t)) {
        throw new Error("Message changed or unavailable. Refresh the cards and try again.");
      }
      return turn.text;
    } catch (error) {
      if (snapshots.get(agent) === request) snapshots.delete(agent);
      throw error;
    }
  };
}
