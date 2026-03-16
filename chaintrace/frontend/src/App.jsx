import React from "react";
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { Web3Provider } from "./context/Web3Context";
import Dashboard     from "./pages/Dashboard";
import Products      from "./pages/Products";
import Traceability  from "./pages/Traceability";
import Cybersecurity from "./pages/Cybersecurity";
import Contracts     from "./pages/Contracts";
import Transactions  from "./pages/Transactions";
import Header        from "./components/Header";

import "./App.css";

export default function App() {
  return (
    <Web3Provider>
      <BrowserRouter>
        <div className="app">
          <Header />
          <nav className="main-nav">
            <NavLink to="/"             end>Dashboard</NavLink>
            <NavLink to="/products"         >Products</NavLink>
            <NavLink to="/traceability"     >Traceability</NavLink>
            <NavLink to="/cybersecurity"    >Cybersecurity</NavLink>
            <NavLink to="/contracts"        >Smart Contracts</NavLink>
            <NavLink to="/transactions"     >Transactions</NavLink>
          </nav>
          <main className="main-content">
            <Routes>
              <Route path="/"              element={<Dashboard />} />
              <Route path="/products"      element={<Products />} />
              <Route path="/traceability"  element={<Traceability />} />
              <Route path="/cybersecurity" element={<Cybersecurity />} />
              <Route path="/contracts"     element={<Contracts />} />
              <Route path="/transactions"  element={<Transactions />} />
            </Routes>
          </main>
        </div>
        <ToastContainer position="bottom-right" theme="colored" />
      </BrowserRouter>
    </Web3Provider>
  );
}
