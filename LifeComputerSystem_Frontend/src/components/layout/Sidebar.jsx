import { NavLink, useLocation } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import useUiStore from '../../store/uiStore';
import {
  LayoutDashboard, Users, Package, FolderKanban, FileText,
  Receipt, ClipboardList, Wallet, Bell, Settings, LogOut,
  ChevronLeft, ChevronRight, UserCircle, Truck, X
} from 'lucide-react';

const navItems = {
  ADMIN: [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/employees', label: 'Employees', icon: Users },
    { path: '/attendance', label: 'Attendance', icon: ClipboardList },
    { path: '/inventory', label: 'Inventory', icon: Package },
    { path: '/suppliers', label: 'Suppliers', icon: Truck },
    { path: '/projects', label: 'Projects', icon: FolderKanban },
    { path: '/customers', label: 'Customers', icon: UserCircle },
    { path: '/quotations', label: 'Quotations', icon: FileText },
    { path: '/invoices', label: 'Invoices', icon: Receipt },
    { path: '/tasks', label: 'Tasks', icon: ClipboardList },
    { path: '/expenses', label: 'Expenses', icon: Wallet },
    { path: '/settings', label: 'Settings', icon: Settings },
  ],
  WORKER: [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/tasks', label: 'My Tasks', icon: ClipboardList },
    { path: '/attendance', label: 'Attendance', icon: ClipboardList },
    { path: '/projects', label: 'Projects', icon: FolderKanban },
    { path: '/settings', label: 'Settings', icon: Settings },
  ],
  ACCOUNTANT: [
    { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/invoices', label: 'Invoices', icon: Receipt },
    { path: '/quotations', label: 'Quotations', icon: FileText },
    { path: '/expenses', label: 'Expenses', icon: Wallet },
    { path: '/customers', label: 'Customers', icon: UserCircle },
    { path: '/employees', label: 'Employees', icon: Users },
    { path: '/settings', label: 'Settings', icon: Settings },
  ],
};

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const { sidebarOpen, sidebarCollapsed, toggleCollapsed, setSidebarOpen } = useUiStore();
  const location = useLocation();
  const items = navItems[user?.role] || navItems.WORKER;

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed top-0 left-0 h-full z-50 flex flex-col transition-all duration-300 ease-in-out
          bg-dark-800 border-r border-glass-border
          ${sidebarCollapsed ? 'w-20' : 'w-64'}
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static`}
      >
        {/* Logo area */}
        <div className="flex items-center justify-between p-4 border-b border-glass-border h-16">
          {!sidebarCollapsed && (
            <div className="flex items-center">
              <img src="/logo.png" alt="Life Computer Systems" className="h-10 object-contain" />
            </div>
          )}
          {sidebarCollapsed && (
            <div className="flex justify-center w-full">
              <img src="/logo.png" alt="Life Computer" className="h-8 object-contain" />
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-dark-400 hover:text-white p-1"
          >
            <X size={20} />
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path ||
              (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => window.innerWidth < 1024 && setSidebarOpen(false)}
                className={`sidebar-item flex items-center gap-3 text-sm font-medium
                  ${isActive ? 'active text-primary-light' : 'text-dark-300 hover:text-dark-100'}`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon size={20} className="shrink-0" />
                {!sidebarCollapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        {/* Collapse toggle (desktop only) */}
        <button
          onClick={toggleCollapsed}
          className="hidden lg:flex items-center justify-center p-3 border-t border-glass-border text-dark-400 hover:text-white transition-colors"
        >
          {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>

        {/* User & Logout */}
        <div className="p-3 border-t border-glass-border">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-3 mb-3 px-2">
              <div className="w-8 h-8 rounded-full bg-dark-600 flex items-center justify-center">
                <span className="text-xs font-semibold text-dark-200">
                  {user?.fullName?.charAt(0) || 'U'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-dark-100 truncate">{user?.fullName}</p>
                <p className="text-xs text-dark-400 truncate">{user?.role}</p>
              </div>
            </div>
          )}
          <button
            onClick={logout}
            className="sidebar-item flex items-center gap-3 text-sm font-medium text-danger hover:text-danger-light w-full"
            title={sidebarCollapsed ? 'Logout' : undefined}
          >
            <LogOut size={20} className="shrink-0" />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
