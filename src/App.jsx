import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Layout from '@/components/Layout';
import Dashboard from '@/pages/Dashboard';
import Products from '@/pages/Products';
import Purchases from '@/pages/Purchases';
import SalesReturns from '@/pages/SalesReturns';
import Stock from '@/pages/Stock';
import Reports from '@/pages/Reports';
import Accounting from '@/pages/Accounting';
import Settings from '@/pages/Settings';
import Users from '@/pages/Users';
import Expenses from '@/pages/Expenses';
import PrintBarcodes from '@/pages/PrintBarcodes';
import Pos from '@/pages/Pos';
import PurchaseReturn from '@/pages/PurchaseReturn';
import Login from '@/pages/Login';
import Signup from '@/pages/Signup';
import AuthLayout from '@/components/AuthLayout';
import { useAuth } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import Invoices from '@/pages/Invoices';
import LowStockProducts from '@/pages/LowStockProducts';
import ExpiryProducts from '@/pages/ExpiryProducts';
import { useAppContext } from './context/AppContext';
import UploadProducts from '@/pages/UploadProducts';
import Customers from '@/pages/Customers';
import CustomerLedger from '@/pages/CustomerLedger';
import CustomerReports from '@/pages/CustomerReports';

const AppRoutes = () => {
  const { settings } = useAppContext();
  
  return (
    <div style={{ fontFamily: settings.fontFamily }}>
      <Layout>
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
            <Route path="/products/upload" element={<ProtectedRoute><UploadProducts /></ProtectedRoute>} />
            <Route path="/products/low-stock" element={<ProtectedRoute><LowStockProducts /></ProtectedRoute>} />
            <Route path="/products/expiry" element={<ProtectedRoute><ExpiryProducts /></ProtectedRoute>} />
            <Route path="/products/print-barcodes" element={<ProtectedRoute><PrintBarcodes /></ProtectedRoute>} />
            <Route path="/purchases" element={<ProtectedRoute><Purchases /></ProtectedRoute>} />
            <Route path="/purchases/returns" element={<ProtectedRoute><PurchaseReturn /></ProtectedRoute>} />
            <Route path="/sales-invoices" element={<ProtectedRoute><Invoices /></ProtectedRoute>} />
            <Route path="/pos" element={<ProtectedRoute><Pos /></ProtectedRoute>} />
            <Route path="/sales-returns" element={<ProtectedRoute><SalesReturns /></ProtectedRoute>} />
            <Route path="/stock" element={<ProtectedRoute><Stock /></ProtectedRoute>} />
            <Route path="/expenses" element={<ProtectedRoute><Expenses /></ProtectedRoute>} />
            <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
            <Route path="/accounting" element={<ProtectedRoute><Accounting /></ProtectedRoute>} />
            <Route path="/customers" element={<ProtectedRoute><Customers /></ProtectedRoute>} />
            <Route path="/customers/:customerId/ledger" element={<ProtectedRoute><CustomerLedger /></ProtectedRoute>} />
            <Route path="/customers/reports" element={<ProtectedRoute><CustomerReports /></ProtectedRoute>} />
            <Route path="/settings/*" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/users" element={<ProtectedRoute><Users /></ProtectedRoute>} />
          </Routes>
        </AnimatePresence>
      </Layout>
    </div>
  );
};

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <>
      <Routes>
        <Route path="/login" element={!isAuthenticated ? <AuthLayout><Login /></AuthLayout> : <Navigate to="/" />} />
        <Route path="/signup" element={!isAuthenticated ? <AuthLayout><Signup /></AuthLayout> : <Navigate to="/" />} />
        <Route path="/pos-standalone" element={isAuthenticated ? <Pos isStandalone={true} /> : <Navigate to="/login" />} />
        <Route path="/*" element={isAuthenticated ? <AppRoutes /> : <Navigate to="/login" />} />
      </Routes>
    </>
  );
}

export default App;