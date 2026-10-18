import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import "./index.css";
import { AppearanceProvider } from "./shared/AppearanceContext";
import { ModulePreferencesProvider } from "./shared/ModulePreferencesContext";
import { configureApiClient } from "@personalhub/api-client";
import { appEnvironment } from "./config/env";

const queryClient = new QueryClient();

configureApiClient(appEnvironment.apiBaseUrl);

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <AppearanceProvider>
          <ModulePreferencesProvider><App /></ModulePreferencesProvider>
        </AppearanceProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);
