import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Plus, Edit, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal, { modalStyles as ms } from '../../components/shared/Modal';

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = async () => { try { const r = await api.get('/suppliers'); if (r.data.success) setSuppliers(r.data.data); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetch(); }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div><h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white' }}>Suppliers</h1><p style={{ color: '#64748b', marginTop: '0.25rem' }}>{suppliers.length} suppliers</p></div>
        <button onClick={() => { setEditing(null); setShowForm(true); }} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', background: 'linear-gradient(to right, #3b82f6, #2563eb)', color: 'white', borderRadius: '0.75rem', fontWeight: 500, border: 'none', cursor: 'pointer' }}><Plus size={18} /> Add Supplier</button>
      </div>
      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}><div className="loading-spinner" /></div> : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {suppliers.map(s => (
            <div key={s.id} className="glass-card" style={{ padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 600, color: 'white' }}>{s.name}</h3>
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  <button onClick={() => { setEditing(s); setShowForm(true); }} style={{ padding: '0.375rem', borderRadius: '0.5rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}><Edit size={16} /></button>
                  <button onClick={async () => { await api.delete(`/suppliers/${s.id}`); toast.success('Deactivated'); fetch(); }} style={{ padding: '0.375rem', borderRadius: '0.5rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}><Trash2 size={16} /></button>
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', fontSize: '0.875rem', color: '#94a3b8' }}>
                {s.phone && <p>Phone: {s.phone}</p>}
                {s.email && <p>Email: {s.email}</p>}
                {s.vatNumber && <p>VAT: {s.vatNumber}</p>}
              </div>
            </div>
          ))}
          {suppliers.length === 0 && <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '3rem 0', color: '#64748b' }}>No suppliers yet</div>}
        </div>
      )}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit Supplier' : 'Add Supplier'} size="md">
        <SupplierFormBody supplier={editing} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); fetch(); }} />
      </Modal>
    </div>
  );
}

function SupplierFormBody({ supplier, onClose, onSaved }) {
  const isEdit = !!supplier;
  const [form, setForm] = useState({ name: supplier?.name || '', phone: supplier?.phone || '', email: supplier?.email || '', vatNumber: supplier?.vatNumber || '' });
  const [saving, setSaving] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try { if (isEdit) { await api.put(`/suppliers/${supplier.id}`, form); toast.success('Updated'); } else { await api.post('/suppliers', form); toast.success('Created'); } onSaved(); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setSaving(false); }
  };
  return (
    <form onSubmit={handleSubmit} style={ms.formStack}>
      <div><label style={ms.label}>Name</label><input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
      <div style={ms.row2}>
        <div><label style={ms.label}>Phone</label><input className="form-input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
        <div><label style={ms.label}>Email</label><input className="form-input" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
      </div>
      <div><label style={ms.label}>VAT Number</label><input className="form-input" value={form.vatNumber} onChange={e => setForm({...form, vatNumber: e.target.value})} /></div>
      <div style={ms.buttonRow}>
        <button type="button" onClick={onClose} style={ms.cancelBtn}>Cancel</button>
        <button type="submit" disabled={saving} style={{ ...ms.submitBtn, opacity: saving ? 0.5 : 1 }}>{saving ? 'Saving...' : (isEdit ? 'Update' : 'Create')}</button>
      </div>
    </form>
  );
}
