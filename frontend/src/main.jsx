import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "@fontsource/bebas-neue";
import "@fontsource/oswald/500.css";
import "@fontsource/oswald/600.css";
import "@fontsource-variable/inter";
import App from "./App";
import { StoreProvider } from "./store";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <StoreProvider>
        <App />
      </StoreProvider>
    </BrowserRouter>
  </StrictMode>
);
