import { Component } from 'react';
import { buttonStyles } from '../ui/Button.jsx';
import StatusPage from './StatusPage.jsx';

// Catches rendering crashes anywhere below it so the user sees a friendly page, not a blank screen.
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('Unhandled UI error:', error);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <StatusPage title="Something went wrong" message="An unexpected error stopped this page from loading. Reloading usually fixes it.">
        <button type="button" className={buttonStyles()} onClick={() => window.location.reload()}>
          Reload page
        </button>
        <a href="/" className={buttonStyles({ variant: 'secondary' })}>
          Go to home
        </a>
      </StatusPage>
    );
  }
}
