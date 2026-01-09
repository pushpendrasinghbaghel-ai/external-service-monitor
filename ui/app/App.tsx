import React from "react";
import { Route, Routes } from "react-router-dom";
import { 
  Dashboard, 
  OutboundCalls, 
  InboundCalls, 
  MiddlewareFlows, 
  Settings
} from "./pages";

export const App = () => {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/outbound" element={<OutboundCalls />} />
      <Route path="/inbound" element={<InboundCalls />} />
      <Route path="/middleware" element={<MiddlewareFlows />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  );
};
