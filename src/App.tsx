// src/App.tsx (Root Router)
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import "./App.css";

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Single Route for the Portfolio View */}
        <Route path="/" element={<HomePage />} />

        {/* Optional: Add a 404/Not Found route */}
        <Route
          path="*"
          element={
            <div style={{ textAlign: "center", padding: "50px" }}>
              404 - Not Found
            </div>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
