import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import ConfigErrorScreen from "@/components/ConfigErrorScreen";
import { getMissingEnvKeys, hasRequiredEnv } from "@/lib/env";

createRoot(document.getElementById("root")!).render(
  hasRequiredEnv() ? <App /> : <ConfigErrorScreen missingKeys={getMissingEnvKeys()} />
);
