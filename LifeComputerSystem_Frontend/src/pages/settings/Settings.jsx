import { useState } from 'react';
import useAuthStore from '../../store/authStore';
import api from '../../api/axios';
import { User, Lock, Building } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Settings() {
  const { user, setUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Settings</h1>
        <p className="text-dark-400 mt-1">Manage your account and preferences</p>
      </div>

      <div className="flex gap-2">
        {[
          { key: 'profile', label: 'Profile', icon: User },
          { key: 'password', label: 'Password', icon: Lock },
          { key: 'company', label: 'Company', icon: Building },
        ].map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${activeTab === tab.key ? 'bg-primary/20 text-primary-light' : 'text-dark-400 hover:text-white hover:bg-dark-700'}`}>
            <tab.icon size={16} /> {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'profile' && <ProfileTab user={user} />}
      {activeTab === 'password' && <PasswordTab />}
      {activeTab === 'company' && <CompanyTab />}
    </div>
  );
}

function ProfileTab({ user }) {
  return (
    <div className="glass-card p-6 max-w-lg animate-fade-in">
      <h2 className="text-lg font-semibold text-white mb-4">Profile Information</h2>
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <span className="text-2xl font-bold text-white">{user?.fullName?.charAt(0) || 'U'}</span>
          </div>
          <div>
            <p className="text-lg font-semibold text-white">{user?.fullName}</p>
            <p className="text-sm text-dark-400">{user?.role} • @{user?.username}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-glass-border">
          <div><p className="text-xs text-dark-400">Username</p><p className="text-white">{user?.username}</p></div>
          <div><p className="text-xs text-dark-400">Role</p><p className="text-white">{user?.role}</p></div>
          <div><p className="text-xs text-dark-400">Email</p><p className="text-white">{user?.email || '—'}</p></div>
          <div><p className="text-xs text-dark-400">Phone</p><p className="text-white">{user?.phone || '—'}</p></div>
        </div>
      </div>
    </div>
  );
}

function PasswordTab() {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (form.newPassword.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    setSaving(true);
    try {
      toast.success('Password change functionality will be connected to the backend');
    } finally { setSaving(false); }
  };

  return (
    <div className="glass-card p-6 max-w-lg animate-fade-in">
      <h2 className="text-lg font-semibold text-white mb-4">Change Password</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div><label className="block text-sm font-medium text-dark-300 mb-1">Current Password</label><input className="form-input" type="password" value={form.currentPassword} onChange={e => setForm({...form, currentPassword: e.target.value})} required /></div>
        <div><label className="block text-sm font-medium text-dark-300 mb-1">New Password</label><input className="form-input" type="password" value={form.newPassword} onChange={e => setForm({...form, newPassword: e.target.value})} required /></div>
        <div><label className="block text-sm font-medium text-dark-300 mb-1">Confirm New Password</label><input className="form-input" type="password" value={form.confirmPassword} onChange={e => setForm({...form, confirmPassword: e.target.value})} required /></div>
        <button type="submit" disabled={saving} className="w-full py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary-dark text-white font-medium disabled:opacity-50">{saving ? 'Saving...' : 'Update Password'}</button>
      </form>
    </div>
  );
}

function CompanyTab() {
  return (
    <div className="glass-card p-6 max-w-lg animate-fade-in">
      <h2 className="text-lg font-semibold text-white mb-4">Company Information</h2>
      <div className="space-y-3">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <span className="text-xl font-bold text-white">LC</span>
          </div>
          <div>
            <p className="text-lg font-bold text-white">Life Computer Systems</p>
            <p className="text-sm text-dark-400">Business Management Platform</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-glass-border">
          <div><p className="text-xs text-dark-400">CR Number</p><p className="text-white">47314-3</p></div>
          <div><p className="text-xs text-dark-400">Country</p><p className="text-white">Bahrain</p></div>
          <div><p className="text-xs text-dark-400">VAT Rate</p><p className="text-white">10%</p></div>
          <div><p className="text-xs text-dark-400">Currency</p><p className="text-white">BHD (Bahraini Dinar)</p></div>
        </div>
      </div>
    </div>
  );
}
