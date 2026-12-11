import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css"; // <-- Loads the village styling
import "./lib/i18n"; // <-- Loads the Telugu/English translation engine
import { AuthProvider } from "./context/AuthContext"; // <-- Loads the Login engine

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);