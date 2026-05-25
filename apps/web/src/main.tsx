import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./lib/i18n"; // init i18next before rendering
import App from "./App";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
