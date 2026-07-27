import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { CardApp } from "../app/CardApp";
import "../app/globals.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <CardApp />
  </StrictMode>,
);
