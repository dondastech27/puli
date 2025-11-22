import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Dashboard from './pages/Dashboard';
import Policies from './pages/Policies';
import Finance from './pages/Finance';
import Stock from './pages/Stock';
import NewPolicy from './pages/NewPolicy';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="policies" element={<Policies />} />
          <Route path="policies/new" element={<NewPolicy />} />
          <Route path="finance" element={<Finance />} />
          <Route path="stock" element={<Stock />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
