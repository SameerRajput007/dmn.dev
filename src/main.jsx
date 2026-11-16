import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";
import "./mobile/mobile.css";

const root = document.getElementById("root");
const semanticFallback = root.innerHTML;
class StartupBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { document.getElementById("startup-entrance")?.remove(); }
  render() {
    if (this.state.failed) {
      return <div dangerouslySetInnerHTML={{ __html: semanticFallback || '<main><h1>dmn.dev</h1><p><a href="/resume/">Open accessible resume</a></p></main>' }} />;
    }
    return this.props.children;
  }
}
if (!window.dmnSemanticOnly && location.hash !== "#root") createRoot(root).render(
  <React.StrictMode>
    <StartupBoundary><App /></StartupBoundary>
  </React.StrictMode>,
);
