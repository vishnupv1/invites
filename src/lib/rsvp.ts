import { useRef, useState } from "react";

export type Reply = {
  name: string;
  /** The guest's own words. The host can choose to show these on the invitation. */
  note: string;
  attending: boolean;
  guests?: number;
  functions?: string[];
  /** Answers to a design's own questions, such as dinner or a song. Only the host sees these. */
  details?: string;
  /** A wish is a message, not an answer. It never counts as a reply. */
  kind?: "reply" | "wish";
};

export type OnReply = (reply: Reply) => void | Promise<unknown>;

export function cleanReply(reply: Reply): Reply {
  const name = reply.name.trim();
  const note = reply.note.trim();
  if (reply.kind === "wish") return { name, note, attending: false, kind: "wish" };
  if (!reply.attending) return { name, note, attending: false };
  const guests = Math.floor(reply.guests ?? 0);
  const functions = [...new Set((reply.functions ?? []).map((item) => item.trim().slice(0, 120)).filter(Boolean))].slice(0, 20);
  const details = reply.details?.trim().slice(0, 500);
  return {
    name,
    note,
    attending: true,
    ...(guests >= 1 ? { guests: Math.min(20, guests) } : {}),
    ...(functions.length ? { functions } : {}),
    ...(details ? { details } : {}),
  };
}

export function replyFailure(reason: unknown) {
  if (reason instanceof TypeError) return "Could not reach the server. Check your connection and try again.";
  if (reason instanceof Error && reason.message && reason.message !== "Request failed.") return reason.message;
  return "Could not send that. Please try again.";
}

/** Every design sends through here, so thanks can only follow a saved reply. */
export function useRsvp(onReply?: OnReply) {
  const busy = useRef(false);
  const [delivering, setDelivering] = useState(false);
  const [failure, setFailure] = useState("");

  async function deliver(reply: Reply) {
    if (busy.current) return false;
    busy.current = true;
    setDelivering(true);
    setFailure("");
    try {
      await onReply?.(cleanReply(reply));
      return true;
    } catch (reason) {
      setFailure(replyFailure(reason));
      return false;
    } finally {
      busy.current = false;
      setDelivering(false);
    }
  }

  return { deliver, delivering, failure };
}
