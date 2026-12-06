import { Component } from "react";

/** If anything on the page crashes, show a way forward instead of a blank screen. */
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error("Page crashed:", error, info?.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="crash" role="alert">
        <img src="/brand/logo-white.png" alt="Aarnav Structura" className="crash__logo" />
        <p className="crash__title">Something went wrong loading this page.</p>
        <button type="button" className="crash__btn" onClick={() => window.location.reload()}>Reload</button>
        <p className="crash__note">
          Still not working? Call <a href="tel:+917760376348">+91 77603 76348</a> or email{" "}
          <a href="mailto:aarnav.structura@gmail.com">aarnav.structura@gmail.com</a>.
        </p>
      </div>
    );
  }
}
