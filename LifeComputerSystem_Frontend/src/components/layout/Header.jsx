import { Bell, Menu, Search } from 'lucide-react';
import useUiStore from '../../store/uiStore';
import useAuthStore from '../../store/authStore';
import { useState } from 'react';

export default function Header() {
  const { toggleSidebar } = useUiStore();
  const { user } = useAuthStore();
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header className="h-16 border-b border-glass-border bg-dark-800/80 backdrop-blur-md flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
      {/* Left side */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="lg:hidden text-dark-300 hover:text-white p-2 rounded-lg hover:bg-dark-700 transition-colors"
        >
          <Menu size={20} />
        </button>

        {/* Search bar */}
        <div className="hidden md:flex items-center gap-2 bg-dark-700 rounded-xl px-4 py-2 w-80 border border-glass-border focus-within:border-primary transition-colors">
          <Search size={16} className="text-dark-400" />
          <input
            type="text"
            placeholder="Search anything..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-transparent text-sm text-dark-100 placeholder-dark-400 outline-none flex-1"
          />
        </div>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <button className="relative p-2 rounded-lg text-dark-300 hover:text-white hover:bg-dark-700 transition-colors">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-danger rounded-full pulse-dot" />
        </button>

        {/* User avatar */}
        <div className="flex items-center gap-3 pl-3 border-l border-glass-border">
          <div className="hidden sm:block text-right">
            <p className="text-sm font-medium text-dark-100">{user?.fullName}</p>
            <p className="text-xs text-dark-400">{user?.role}</p>
          </div>
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <span className="text-white font-semibold text-sm">
              {user?.fullName?.charAt(0) || 'U'}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
