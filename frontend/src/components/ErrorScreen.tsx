import { Component, type ReactNode } from 'react';
import { OWNER } from '../lib/owner';

/** Shown instead of a blank page when something breaks. The saved projects are not touched. */
export class ErrorScreen extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError() { return { broken: true }; }
  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main className="app broken">
        <h1>Something went wrong</h1>
        <p>Your projects are still saved in this browser. Reload the page to continue.</p>
        <p><button type="button" className="link" onClick={() => { history.replaceState(null, '', location.pathname); location.reload(); }}>Reload</button> <a className="link" href={`mailto:${OWNER.email}?subject=ClarityAI%20problem`}>Report the problem</a></p>
      </main>
    );
  }
}
