import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Fade out HTML boot splash after React mounts
requestAnimationFrame(() => {
  const boot = document.getElementById("boot-loader");
  if (!boot) return;
  boot.classList.add("boot-loader-hide");
  window.setTimeout(() => boot.remove(), 400);
});
