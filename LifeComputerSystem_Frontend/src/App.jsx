import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/shared/ProtectedRoute';
import Login from './pages/auth/Login';
import Dashboard from './pages/dashboard/Dashboard';
import Employees from './pages/employees/Employees';
import Attendance from './pages/attendance/Attendance';
import Inventory from './pages/inventory/Inventory';
import Suppliers from './pages/suppliers/Suppliers';
import Customers from './pages/customers/Customers';
import Projects from './pages/projects/Projects';
import Tasks from './pages/tasks/Tasks';
import Quotations from './pages/quotations/Quotations';
import Invoices from './pages/invoices/Invoices';
import Expenses from './pages/expenses/Expenses';
import Settings from './pages/settings/Settings';

function App() {
  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: { background: '#1e2030', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.08)' },
          success: { iconTheme: { primary: '#22c55e', secondary: '#1e2030' } },
          error: { iconTheme: { primary: '#ef4444', secondary: '#1e2030' } },
        }}
      />
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/attendance" element={<Attendance />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/quotations" element={<Quotations />} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
