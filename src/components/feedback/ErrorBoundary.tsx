import { Component, type ReactNode } from 'react';

interface Props {
  resetKey: string;
  children: ReactNode;
}
interface State {
  error: Error | null;
}

/*
 * Keeps the shell usable if one page throws; resets when the route changes. The person sees a plain sentence and a
 * reload; the error itself goes to the browser console for support, never onto the page.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error('Page error', error);
  }

  componentDidUpdate(prev: Props) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div className="page">
        <div className="callout c-err">
          <div>
            <b>This page could not be shown. </b>
            Reload the page to try again. If it keeps happening, go to the Dashboard and contact support.
          </div>
        </div>
        <div className="mt14">
          <button type="button" className="btn primary" onClick={() => window.location.reload()}>
            Reload page
          </button>{' '}
          <a className="btn" href="#/dashboard">
            Go to Dashboard
          </a>
        </div>
      </div>
    );
  }
}
