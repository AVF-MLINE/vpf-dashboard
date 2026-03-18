import React from "react";
import ReactDOM from "react-dom/client";
import ReactV2DashboardApp from "./features/reactv2";
import "./styles.css";

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ReactV2DashboardApp />
  </React.StrictMode>
);
