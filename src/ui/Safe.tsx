import { Component, type ReactNode } from 'react';
import { restart } from '../load';

/** Catches trouble in what is inside it, so that the rest of the game goes on. `again` gets it ready for another try. */
export class Safe extends Component<{ children: ReactNode; again?: () => void; whole?: boolean }, { bad: boolean }> {
  override state = { bad: false };
  static getDerivedStateFromError(): { bad: boolean } { return { bad: true }; }
  override componentDidCatch(e: unknown): void { console.warn(e); if (this.props.whole) { document.getElementById('splash')?.classList.add('gone'); void restart(); } }
  override render(): ReactNode {
    if (!this.state.bad) return this.props.children; if (!this.props.again && !this.props.whole) return null;
    return <div className={this.props.whole ? 'oops whole' : 'oops'} role="alert"><p>{this.props.whole ? 'Something went wrong. Your game is saved.' : 'This did not open. Check the connection.'}</p><button className="done" onClick={() => { if (this.props.whole) { location.reload(); return; } this.props.again?.(); this.setState({ bad: false }); }}>{this.props.whole ? 'Open again' : 'Try again'}</button></div>;
  }
}
