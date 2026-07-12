import { useState, useEffect } from 'react';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';
import { Plus, Edit, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal, { modalStyles as ms } from '../../components/shared/Modal';

const CATEGORIES = ['MATERIALS', 'TOOLS', 'LABOR', 'TRANSPORT', 'RENT', 'UTILITIES', 'MISC'];

export default function Expenses() {
  const { user } = useAuthStore();
  const [expenses, setExpenses] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = async () => { try { const r = await api.get('/expenses'); if (r.data.success) setExpenses(r.data.data); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetch(); }, []);

  const total = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
  const catColors = { MATERIALS: 'bg-primary/20 text-primary-light', TOOLS: 'bg-accent/20 text-accent', LABOR: 'bg-warning/20 text-warning', TRANSPORT: 'bg-info/20 text-info', RENT: 'bg-success/20 text-success', UTILITIES: 'bg-danger/20 text-danger', MISC: 'bg-dark-500 text-dark-300' };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div><h1 className="text-2xl font-bold text-white">Expenses</h1><p className="text-dark-400 mt-1">Total: BHD {total.toLocaleString()}</p></div>
        <button onClick={() => { setEditing(null); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary/25 transition-all"><Plus size={18} /> Add Expense</button>
      </div>
      {loading ? <div className="flex justify-center py-12"><div className="loading-spinner" /></div> : (
        <div className="glass-card overflow-hidden"><div className="overflow-x-auto">
          <table className="data-table"><thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th><th>Recorded By</th><th>Actions</th></tr></thead>
            <tbody>{expenses.map(exp => (
              <tr key={exp.id}><td>{exp.date}</td><td><span className={`badge ${catColors[exp.category] || ''}`}>{exp.category}</span></td><td>{exp.description || '—'}</td><td className="text-white font-medium">BHD {Number(exp.amount).toFixed(2)}</td><td>{exp.createdBy?.fullName || '—'}</td>
                <td><div className="flex gap-1">
                  <button onClick={() => { setEditing(exp); setShowForm(true); }} className="p-1.5 rounded-lg hover:bg-dark-600 text-dark-400 hover:text-white"><Edit size={16} /></button>
                  <button onClick={async () => { await api.delete(`/expenses/${exp.id}`); toast.success('Deleted'); fetch(); }} className="p-1.5 rounded-lg hover:bg-danger/20 text-dark-400 hover:text-danger"><Trash2 size={16} /></button>
                </div></td></tr>
            ))}{expenses.length === 0 && <tr><td colSpan={6} className="text-center py-8 text-dark-400">No expenses recorded</td></tr>}</tbody>
          </table></div></div>
      )}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editing ? 'Edit Expense' : 'Add Expense'} size="md">
        <ExpenseFormBody expense={editing} userId={user?.userId} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); fetch(); }} />
      </Modal>
    </div>
  );
}

function ExpenseFormBody({ expense, userId, onClose, onSaved }) {
  const isEdit = !!expense;
  const [form, setForm] = useState({ category: expense?.category || 'MISC', description: expense?.description || '', amount: expense?.amount || '', date: expense?.date || new Date().toISOString().split('T')[0] });
  const [saving, setSaving] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (isEdit) { await api.put(`/expenses/${expense.id}`, form); toast.success('Updated'); }
      else { await api.post('/expenses', { ...form, createdBy: userId }); toast.success('Recorded'); }
      onSaved();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setSaving(false); }
  };
  return (
    <form onSubmit={handleSubmit} style={ms.formStack}>
      <div><label style={ms.label}>Category</label><select className="form-input" value={form.category} onChange={e => setForm({...form, category: e.target.value})}>{CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
      <div><label style={ms.label}>Description</label><input className="form-input" value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
      <div style={ms.row2}>
        <div><label style={ms.label}>Amount (BHD)</label><input className="form-input" type="number" step="0.01" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} required /></div>
        <div><label style={ms.label}>Date</label><input className="form-input" type="date" value={form.date} onChange={e => setForm({...form, date: e.target.value})} required /></div>
      </div>
      <div style={ms.buttonRow}>
        <button type="button" onClick={onClose} style={ms.cancelBtn}>Cancel</button>
        <button type="submit" disabled={saving} style={{ ...ms.submitBtn, opacity: saving ? 0.5 : 1 }}>{saving ? 'Saving...' : (isEdit ? 'Update' : 'Record')}</button>
      </div>
    </form>
  );
}
