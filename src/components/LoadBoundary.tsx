import { Component, type ReactNode } from "react";
import "./design-wait.css";

type Props = {
  children: ReactNode;
  /** Changing this clears a failure, such as when the visitor moves to another page. */
  at?: string;
  /** Leaves the part out instead of showing a message. For extras the page works without. */
  quiet?: boolean;
};

/** Shown when a part of the page could not be downloaded, even after trying again. */
export class LoadBoundary extends Component<Props, { failed: boolean; at?: string }> {
  state = { failed: false, at: this.props.at };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  static getDerivedStateFromProps(props: Props, state: { at?: string }) {
    return props.at === state.at ? null : { failed: false, at: props.at };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    if (this.props.quiet) return null;
    return (
      <div className="design-failed" role="alert">
        <p>This page did not finish loading.</p>
        <button type="button" onClick={() => window.location.reload()}>Try again</button>
      </div>
    );
  }
}
