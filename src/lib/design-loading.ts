/** Automatic openers look for a button in the design. While this is true there is none yet. */
export function designLoading(root: ParentNode) {
  return root.querySelector(".design-wait") !== null;
}
