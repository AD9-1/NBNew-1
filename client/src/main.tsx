import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

// Error boundary component
function ErrorBoundary({ children }: { children: React.ReactNode }) {
  try {
    return <>{children}</>;
  } catch (error) {
    console.error("React Error:", error);
    return (
      <div style={{ padding: "20px", color: "red", fontFamily: "monospace" }}>
        <h1>Application Error</h1>
        <p>Something went wrong loading the application.</p>
        <pre>{String(error)}</pre>
      </div>
    );
  }
}

const container = document.getElementById("root");
if (!container) {
  throw new Error("Root element not found");
}

const root = createRoot(container);

try {
  root.render(
    <StrictMode>
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    </StrictMode>
  );
} catch (error) {
  console.error("Failed to render app:", error);
  container.innerHTML = `
    <div style="padding: 20px; color: red; font-family: monospace;">
      <h1>Startup Error</h1>
      <p>Failed to initialize the React application.</p>
      <pre>${String(error)}</pre>
    </div>
  `;
}