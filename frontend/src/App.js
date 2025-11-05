import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";

// Components
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import SalesMarketing from "./components/SalesMarketing";
import ProductionPlanning from "./components/ProductionPlanning";
import Production from "./components/Production";
import RouteCard from "./components/RouteCard";
import Warehouse from "./components/Warehouse";
import Logistics from "./components/Logistics";
import Purchasing from "./components/Purchasing";
import Accounting from "./components/Accounting";
import MasterData from "./components/MasterData";
import Reports from "./components/Reports";

import "./App.css";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);

  useEffect(() => {
    // Initialize sample data when app starts
    initializeSampleData();
  }, []);

  const initializeSampleData = async () => {
    try {
      await axios.post(`${API}/init-sample-data`);
      console.log("Sample data initialized");
    } catch (error) {
      console.error("Error initializing sample data:", error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get(`${API}/dashboard/summary`);
      setDashboardData(response.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  };

  return (
    <div className="App">
      <BrowserRouter>
        <div className="flex h-screen bg-slate-50">
          <Sidebar 
            collapsed={sidebarCollapsed} 
            onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          />
          
          <main className={`flex-1 overflow-auto transition-all duration-300 ${
            sidebarCollapsed ? 'ml-16' : 'ml-64'
          }`}>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route 
                path="/dashboard" 
                element={
                  <Dashboard 
                    data={dashboardData} 
                    onRefresh={fetchDashboardData}
                  />
                } 
              />
              <Route path="/sales" element={<SalesMarketing />} />
              <Route path="/planning" element={<ProductionPlanning />} />
              <Route path="/production" element={<Production />} />
              <Route path="/route-card" element={<RouteCard />} />
              <Route path="/warehouse" element={<Warehouse />} />
              <Route path="/logistics" element={<Logistics />} />
              <Route path="/purchasing" element={<Purchasing />} />
              <Route path="/accounting" element={<Accounting />} />
              <Route path="/master-data" element={<MasterData />} />
              <Route path="/reports" element={<Reports />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </div>
  );
}

export default App;