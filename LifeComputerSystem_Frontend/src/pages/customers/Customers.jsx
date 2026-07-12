import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal, { modalStyles as ms } from '../../components/shared/Modal';

export default function Customers() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = async () => { try { const r = await api.get('/customers'); if (r.data.success) setCustomers(r.data.data); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetch(); }, []);

  const filtered = customers.filter(c => c.name?.toLowerCase().includes(search.toLowerCase()) || c.companyName?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div><h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white' }}>Customers</h1><p style={{ color: '#64748b', marginTop: '0.25rem' }}>{customers.length} customers</p></div>
        <button onClick={() => { setEditing(null); setShowForm(true); }} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', background: 'linear-gradient(to right, #3b82f6, #2563eb)', color: 'white', borderRadius: '0.75rem', fontWeight: 500, border: 'none', cursor: 'pointer' }}><Plus size={18} /> Add Customer</button>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#1e293b', borderRadius: '0.75rem', padding: '0.625rem 1rem', border: '1px solid rgba(148,163,184,0.1)', maxWidth: '28rem' }}>
        <Search size={16} style={{ color: '#64748b' }} /><input type="text" placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ background: 'transparent', fontSize: '0.875rem', color: '#e2e8f0', border: 'none', outline: 'none', flex: 1 }} />
      </div>
      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}><div className="loading-spinner" /></div> : (
        <div className="glass-card" style={{ overflow: 'hidden' }}><div style={{ overflowX: 'auto' }}>
          <table className="data-table"><thead><tr><th>Name</th><th>Company</th><th>Phone</th><th>Email</th><th>VAT No.</th><th>Actions</th></tr></thead>
            <tbody>{filtered.map(c => (
              <tr key={c.id}><td style={{ color: 'white', fontWeight: 500 }}>{c.name}</td><td>{c.companyName || '—'}</td><td>{c.phone || '—'}</td><td>{c.email || '—'}</td><td>{c.vatNumber || '—'}</td>
                <td><div style={{ display: 'flex', gap: '0.25rem' }}>
                  <button onClick={() => { setEditing(c); setShowForm(true); }} style={{ padding: '0.375rem', borderRadius: '0.5rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}><Edit size={16} /></button>
                  <button onClick={async () => { await api.delete(`/customers/${c.id}`); toast.success('Deactivated'); fetch(); }} style={{ padding: '0.375rem', borderRadius: '0.5rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}><Trash2 size={16} /></button>
                </div></td></tr>
            ))}{filtered.length === 0 && <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem 0', color: '#64748b' }}>No customers found</td></tr>}</tbody>
          </table></div></div>
      )}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit Customer' : 'Add Customer'} size="md">
        <CustomerFormBody customer={editing} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); fetch(); }} />
      </Modal>
    </div>
  );
}

function CustomerFormBody({ customer, onClose, onSaved }) {
  const isEdit = !!customer;
  const [form, setForm] = useState({ name: customer?.name || '', companyName: customer?.companyName || '', phone: customer?.phone || '', email: customer?.email || '', address: customer?.address || '', vatNumber: customer?.vatNumber || '' });
  const [saving, setSaving] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try { if (isEdit) { await api.put(`/customers/${customer.id}`, form); toast.success('Updated'); } else { await api.post('/customers', form); toast.success('Created'); } onSaved(); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setSaving(false); }
  };
  return (
    <form onSubmit={handleSubmit} style={ms.formStack}>
      <div><label style={ms.label}>Name</label><input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
      <div><label style={ms.label}>Company Name</label><input className="form-input" value={form.companyName} onChange={e => setForm({...form, companyName: e.target.value})} /></div>
      <div style={ms.row2}>
        <div><label style={ms.label}>Phone</label><input className="form-input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
        <div><label style={ms.label}>Email</label><input className="form-input" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
      </div>
      <div><label style={ms.label}>Address</label><textarea className="form-input" rows={2} value={form.address} onChange={e => setForm({...form, address: e.target.value})} /></div>
      <div><label style={ms.label}>VAT Number</label><input className="form-input" value={form.vatNumber} onChange={e => setForm({...form, vatNumber: e.target.value})} /></div>
      <div style={ms.buttonRow}>
        <button type="button" onClick={onClose} style={ms.cancelBtn}>Cancel</button>
        <button type="submit" disabled={saving} style={{ ...ms.submitBtn, opacity: saving ? 0.5 : 1 }}>{saving ? 'Saving...' : (isEdit ? 'Update' : 'Create')}</button>
      </div>
    </form>
  );
}
