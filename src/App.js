import Login from "./components/Login";
import Signup from "./components/Signup";

import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";

import Dashboard from "./components/Dashboard";

function App() {
  return (
    <Router>
      <div>
        <h1>Quiz App</h1>
        <Routes>
          <Route
            path="/login"
            element={<Login />}
          />
          <Route
            path="/signup"
            element={<Signup />}
          />
          <Route
            path="/dashboard"
            element={
              localStorage.getItem("token")
                ? <Dashboard />
                : <Navigate to="/login" />
            }
          />

          <Route
            path="/"
            element={<Navigate to="/login" />}
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
