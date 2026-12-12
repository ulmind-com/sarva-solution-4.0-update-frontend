import "./lib/impersonationBootstrap"; // must stay first — see lib/impersonation.ts
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

createRoot(document.getElementById("root")!).render(<App />);
