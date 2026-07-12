import { useState, useEffect } from 'react';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';
import { Plus, Search, Edit, ToggleLeft, ToggleRight, X } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal, { modalStyles as ms } from '../../components/shared/Modal';

export default function Employees() {
  const { user } = useAuthStore();
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchEmployees = async () => {
    try {
      const res = await api.get('/users');
      if (res.data.success) setEmployees(res.data.data);
    } catch { toast.error('Failed to load employees'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchEmployees(); }, []);

  const toggleStatus = async (id) => {
    try { await api.patch(`/users/${id}/toggle-status`); toast.success('Status toggled'); fetchEmployees(); }
    catch { toast.error('Failed to toggle status'); }
  };

  const filtered = employees.filter(e =>
    e.fullName?.toLowerCase().includes(search.toLowerCase()) ||
    e.username?.toLowerCase().includes(search.toLowerCase()) ||
    e.department?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white' }}>Employees</h1>
          <p style={{ color: '#64748b', marginTop: '0.25rem' }}>{employees.length} total employees</p>
        </div>
        {user?.role === 'ADMIN' && (
          <button onClick={() => { setEditingUser(null); setShowForm(true); }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', background: 'linear-gradient(to right, #3b82f6, #2563eb)', color: 'white', borderRadius: '0.75rem', fontWeight: 500, border: 'none', cursor: 'pointer' }}>
            <Plus size={18} /> Add Employee
          </button>
        )}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#1e293b', borderRadius: '0.75rem', padding: '0.625rem 1rem', border: '1px solid rgba(148,163,184,0.1)', maxWidth: '28rem' }}>
        <Search size={16} style={{ color: '#64748b' }} />
        <input type="text" placeholder="Search employees..." value={search} onChange={(e) => setSearch(e.target.value)}
          style={{ background: 'transparent', fontSize: '0.875rem', color: '#e2e8f0', border: 'none', outline: 'none', flex: 1 }} />
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}><div className="loading-spinner" /></div>
      ) : (
        <div className="glass-card" style={{ overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr><th>Employee</th><th>Role</th><th>Department</th><th>Designation</th><th>Phone</th><th>Salary</th><th>Status</th>{user?.role === 'ADMIN' && <th>Actions</th>}</tr>
              </thead>
              <tbody>
                {filtered.map(emp => (
                  <tr key={emp.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: '2.25rem', height: '2.25rem', borderRadius: '50%', background: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#cbd5e1' }}>{emp.fullName?.charAt(0)}</span>
                        </div>
                        <div>
                          <p style={{ fontWeight: 500, color: 'white' }}>{emp.fullName}</p>
                          <p style={{ fontSize: '0.75rem', color: '#64748b' }}>{emp.email}</p>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge" style={{ background: emp.role === 'ADMIN' ? 'rgba(59,130,246,0.2)' : emp.role === 'ACCOUNTANT' ? 'rgba(139,92,246,0.2)' : 'rgba(16,185,129,0.2)', color: emp.role === 'ADMIN' ? '#60a5fa' : emp.role === 'ACCOUNTANT' ? '#8b5cf6' : '#10b981' }}>{emp.role}</span></td>
                    <td>{emp.department || '—'}</td>
                    <td>{emp.designation || '—'}</td>
                    <td>{emp.phone || '—'}</td>
                    <td>{emp.baseSalary ? `BHD ${Number(emp.baseSalary).toLocaleString()}` : '—'}</td>
                    <td><span className="badge" style={{ background: emp.isActive ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)', color: emp.isActive ? '#10b981' : '#ef4444' }}>{emp.isActive ? 'Active' : 'Inactive'}</span></td>
                    {user?.role === 'ADMIN' && (
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                          <button onClick={() => { setEditingUser(emp); setShowForm(true); }} style={{ padding: '0.375rem', borderRadius: '0.5rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}><Edit size={16} /></button>
                          <button onClick={() => toggleStatus(emp.id)} style={{ padding: '0.375rem', borderRadius: '0.5rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}>
                            {emp.isActive ? <ToggleRight size={16} style={{ color: '#10b981' }} /> : <ToggleLeft size={16} />}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
                {filtered.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', padding: '2rem 0', color: '#64748b' }}>No employees found</td></tr>}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editingUser ? 'Edit Employee' : 'Add Employee'} size="md">
        <EmployeeFormBody employee={editingUser} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); fetchEmployees(); }} />
      </Modal>
    </div>
  );
}

function EmployeeFormBody({ employee, onClose, onSaved }) {
  const isEdit = !!employee;
  const [form, setForm] = useState({
    username: employee?.username || '', password: '', fullName: employee?.fullName || '',
    email: employee?.email || '', phone: employee?.phone || '', role: employee?.role || 'WORKER',
    department: employee?.department || '', designation: employee?.designation || '',
    baseSalary: employee?.baseSalary || '', overtimeRate: employee?.overtimeRate || '', joiningDate: employee?.joiningDate || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...form, baseSalary: form.baseSalary ? Number(form.baseSalary) : null, overtimeRate: form.overtimeRate ? Number(form.overtimeRate) : null };
      if (!payload.password) delete payload.password;
      if (isEdit) { await api.put(`/users/${employee.id}`, payload); toast.success('Employee updated'); }
      else { if (!payload.password) payload.password = 'changeme123'; await api.post('/users', payload); toast.success('Employee created'); }
      onSaved();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={handleSubmit} style={ms.formStack}>
      <div style={ms.row2}>
        <div><label style={ms.label}>Username</label><input className="form-input" value={form.username} onChange={e => setForm({...form, username: e.target.value})} required disabled={isEdit} /></div>
        <div><label style={ms.label}>Password {isEdit && '(leave blank to keep)'}</label><input className="form-input" type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} /></div>
      </div>
      <div><label style={ms.label}>Full Name</label><input className="form-input" value={form.fullName} onChange={e => setForm({...form, fullName: e.target.value})} required /></div>
      <div style={ms.row2}>
        <div><label style={ms.label}>Email</label><input className="form-input" type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
        <div><label style={ms.label}>Phone</label><input className="form-input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
      </div>
      <div style={ms.row2}>
        <div><label style={ms.label}>Role</label><select className="form-input" value={form.role} onChange={e => setForm({...form, role: e.target.value})}><option value="ADMIN">Admin</option><option value="WORKER">Worker</option><option value="ACCOUNTANT">Accountant</option></select></div>
        <div><label style={ms.label}>Department</label><input className="form-input" value={form.department} onChange={e => setForm({...form, department: e.target.value})} /></div>
      </div>
      <div style={ms.row2}>
        <div><label style={ms.label}>Designation</label><input className="form-input" value={form.designation} onChange={e => setForm({...form, designation: e.target.value})} /></div>
        <div><label style={ms.label}>Joining Date</label><input className="form-input" type="date" value={form.joiningDate} onChange={e => setForm({...form, joiningDate: e.target.value})} /></div>
      </div>
      <div style={ms.row2}>
        <div><label style={ms.label}>Base Salary (BHD)</label><input className="form-input" type="number" step="0.01" value={form.baseSalary} onChange={e => setForm({...form, baseSalary: e.target.value})} /></div>
        <div><label style={ms.label}>Overtime Rate (BHD/hr)</label><input className="form-input" type="number" step="0.01" value={form.overtimeRate} onChange={e => setForm({...form, overtimeRate: e.target.value})} /></div>
      </div>
      <div style={ms.buttonRow}>
        <button type="button" onClick={onClose} style={ms.cancelBtn}>Cancel</button>
        <button type="submit" disabled={saving} style={{ ...ms.submitBtn, opacity: saving ? 0.5 : 1 }}>{saving ? 'Saving...' : (isEdit ? 'Update' : 'Create')}</button>
      </div>
    </form>
  );
}
