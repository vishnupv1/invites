import "./reply-error.css";

export function ReplyError({ text }: { text: string }) {
  return text ? <p className="reply-error" role="alert">{text}</p> : null;
}
