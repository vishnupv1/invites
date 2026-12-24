type Counted = { attending: boolean; note: string; guests?: number | null; functions?: string[]; kind?: string };

/** Replies sent before guest counts were saved carry the count in the note, such as "2 guests" or "Guests: 2". */
function guestsInNote(note: string) {
  const match = note.match(/(?:^|[\s·])(\d{1,2}) guests?(?![\w])/i) ?? note.match(/(?:^|[\s·])guests: (\d{1,2})(?!\d)/i);
  const count = match ? Number(match[1]) : 0;
  return count >= 1 && count <= 20 ? count : 1;
}

export function guestsOf(reply: Counted) {
  if (!reply.attending || reply.kind === "wish") return 0;
  return reply.guests ?? guestsInNote(reply.note);
}

export function headcount(replies: Counted[]) {
  return replies.reduce((sum, reply) => sum + guestsOf(reply), 0);
}

export function isJoining(reply: Counted, functionName: string) {
  if (!reply.attending || reply.kind === "wish") return false;
  const name = functionName.toLowerCase();
  if (reply.functions?.length) return reply.functions.some((item) => item.toLowerCase() === name);
  return reply.note.toLowerCase().includes(name);
}
