import { useState, useEffect } from 'react';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';
import { Plus, Eye, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { createPortal } from 'react-dom';
import Modal, { modalStyles as ms } from '../../components/shared/Modal';

export default function Quotations() {
  const { user } = useAuthStore();
  const [quotations, setQuotations] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetch = async () => { try { const r = await api.get('/quotations'); if (r.data.success) setQuotations(r.data.data); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetch(); }, []);

  const statusColors = { DRAFT: 'bg-dark-500 text-dark-300', SENT: 'bg-primary/20 text-primary-light', ACCEPTED: 'bg-success/20 text-success', REJECTED: 'bg-danger/20 text-danger', EXPIRED: 'bg-warning/20 text-warning' };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">Quotations</h1><p className="text-dark-400 mt-1">{quotations.length} quotations</p></div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary/25 transition-all"><Plus size={18} /> New Quotation</button>
      </div>
      {loading ? <div className="flex justify-center py-12"><div className="loading-spinner" /></div> : (
        <div className="glass-card overflow-hidden"><div className="overflow-x-auto">
          <table className="data-table"><thead><tr><th>Number</th><th>Customer</th><th>Date</th><th>Valid Until</th><th>Total</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>{quotations.map(q => (
              <tr key={q.id}><td className="text-white font-medium">{q.quotationNumber}</td><td>{q.customer?.name || '—'}</td><td>{q.createdAt?.split('T')[0]}</td><td>{q.validUntil || '—'}</td><td>BHD {Number(q.totalAmount || 0).toFixed(2)}</td>
                <td><span className={`badge ${statusColors[q.status] || ''}`}>{q.status}</span></td>
                <td><div className="flex gap-1">
                  <button onClick={() => setShowPreview(q)} className="p-1.5 rounded-lg hover:bg-dark-600 text-dark-400 hover:text-white"><Eye size={16} /></button>
                  {q.status === 'DRAFT' && <button onClick={async () => { await api.patch(`/quotations/${q.id}/status`, { status: 'SENT' }); toast.success('Sent'); fetch(); }} className="text-xs px-2 py-1 rounded bg-primary/20 text-primary-light">Send</button>}
                  {q.status === 'SENT' && <>
                    <button onClick={async () => { await api.patch(`/quotations/${q.id}/status`, { status: 'ACCEPTED' }); toast.success('Accepted'); fetch(); }} className="text-xs px-2 py-1 rounded bg-success/20 text-success">Accept</button>
                    <button onClick={async () => { await api.patch(`/quotations/${q.id}/status`, { status: 'REJECTED' }); toast.success('Rejected'); fetch(); }} className="text-xs px-2 py-1 rounded bg-danger/20 text-danger">Reject</button>
                  </>}
                </div></td></tr>
            ))}{quotations.length === 0 && <tr><td colSpan={7} className="text-center py-8 text-dark-400">No quotations yet</td></tr>}</tbody>
          </table></div></div>
      )}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="New Quotation" size="lg">
        <QuotationFormBody userId={user?.userId} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); fetch(); }} />
      </Modal>
      {showPreview && <QuotationPreview quotation={showPreview} onClose={() => setShowPreview(null)} />}
    </div>
  );
}

function QuotationFormBody({ userId, onClose, onSaved }) {
  const [customers, setCustomers] = useState([]);
  const [form, setForm] = useState({ customerId: '', vatRate: '10', discount: '0', validUntil: '', notes: '' });
  const [items, setItems] = useState([{ description: '', quantity: 1, unitPrice: '' }]);
  const [saving, setSaving] = useState(false);
  useEffect(() => { api.get('/customers').then(r => { if (r.data.success) setCustomers(r.data.data); }).catch(() => {}); }, []);
  const addItem = () => setItems([...items, { description: '', quantity: 1, unitPrice: '' }]);
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i, field, value) => { const n = [...items]; n[i][field] = value; setItems(n); };
  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      await api.post('/quotations', { ...form, items, createdBy: userId });
      toast.success('Quotation created'); onSaved();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setSaving(false); }
  };
  return (
    <form onSubmit={handleSubmit} style={ms.formStack}>
      <div style={ms.row2}>
        <div><label style={ms.label}>Customer</label><select className="form-input" value={form.customerId} onChange={e => setForm({...form, customerId: e.target.value})} required><option value="">Select...</option>{customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
        <div><label style={ms.label}>Valid Until</label><input className="form-input" type="date" value={form.validUntil} onChange={e => setForm({...form, validUntil: e.target.value})} /></div>
      </div>
      <div style={ms.row2}>
        <div><label style={ms.label}>VAT Rate (%)</label><input className="form-input" type="number" value={form.vatRate} onChange={e => setForm({...form, vatRate: e.target.value})} /></div>
        <div><label style={ms.label}>Discount (BHD)</label><input className="form-input" type="number" step="0.01" value={form.discount} onChange={e => setForm({...form, discount: e.target.value})} /></div>
      </div>
      <div><h3 className="text-white font-medium mb-2">Line Items</h3>
        {items.map((item, i) => (
          <div key={i} className="grid grid-cols-12 gap-2 mb-2">
            <input className="form-input col-span-6" placeholder="Description" value={item.description} onChange={e => updateItem(i, 'description', e.target.value)} required />
            <input className="form-input col-span-2" type="number" placeholder="Qty" value={item.quantity} onChange={e => updateItem(i, 'quantity', e.target.value)} required />
            <input className="form-input col-span-3" type="number" step="0.01" placeholder="Price" value={item.unitPrice} onChange={e => updateItem(i, 'unitPrice', e.target.value)} required />
            <button type="button" onClick={() => removeItem(i)} className="text-danger hover:text-danger/80" style={{background:'none', border:'none', cursor:'pointer'}}><X size={16} /></button>
          </div>
        ))}
        <button type="button" onClick={addItem} style={{background:'none', border:'none', color:'#60a5fa', cursor:'pointer', fontSize:'0.875rem'}}>+ Add Line Item</button>
      </div>
      <div><label style={ms.label}>Notes</label><textarea className="form-input" rows={2} value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} /></div>
      <div style={ms.buttonRow}>
        <button type="button" onClick={onClose} style={ms.cancelBtn}>Cancel</button>
        <button type="submit" disabled={saving} style={{ ...ms.submitBtn, opacity: saving ? 0.5 : 1 }}>{saving ? 'Saving...' : 'Create'}</button>
      </div>
    </form>
  );
}

function QuotationPreview({ quotation, onClose }) {
  const q = quotation;
  return createPortal(
    <div style={{position:'fixed',inset:0,backgroundColor:'rgba(15,23,42,0.75)',backdropFilter:'blur(8px)',zIndex:999999,display:'flex',alignItems:'center',justifyContent:'center',padding:'1rem',boxSizing:'border-box'}} onClick={onClose}>
      <div style={{background:'white',color:'#1f2937',width:'100%',maxWidth:'42rem',maxHeight:'85vh',overflowY:'auto',padding:'2rem',borderRadius:'1rem',position:'relative'}} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-6">
          <div><h2 className="text-2xl font-bold">QUOTATION</h2><p className="text-gray-500">{q.quotationNumber}</p></div>
          <div className="text-right"><p className="text-lg font-bold">Life Computer Systems</p><p className="text-sm text-gray-500">CR No: 47314-3, Bahrain</p></div>
        </div>
        <div className="border-t border-gray-200 pt-4 mb-6"><p><strong>To:</strong> {q.customer?.name}</p><p className="text-sm text-gray-500">{q.customer?.address || ''}</p></div>
        <table className="w-full text-sm mb-6">
          <thead><tr className="border-b border-gray-200"><th className="text-left py-2">Description</th><th className="text-right py-2">Qty</th><th className="text-right py-2">Unit Price</th><th className="text-right py-2">Amount</th></tr></thead>
          <tbody>{q.items?.map((item, i) => (
            <tr key={i} className="border-b border-gray-100"><td className="py-2">{item.description}</td><td className="text-right">{item.quantity}</td><td className="text-right">BHD {Number(item.unitPrice).toFixed(2)}</td><td className="text-right">BHD {Number(item.amount).toFixed(2)}</td></tr>
          ))}</tbody>
        </table>
        <div className="text-right space-y-1">
          <p>Subtotal: BHD {Number(q.subtotal || 0).toFixed(2)}</p>
          {Number(q.discount) > 0 && <p>Discount: -BHD {Number(q.discount).toFixed(2)}</p>}
          <p>VAT ({q.vatRate}%): BHD {Number(q.vatAmount || 0).toFixed(2)}</p>
          <p className="text-lg font-bold border-t border-gray-200 pt-2">Total: BHD {Number(q.totalAmount || 0).toFixed(2)}</p>
        </div>
        {q.notes && <p className="mt-6 text-sm text-gray-500"><strong>Notes:</strong> {q.notes}</p>}
        <div className="flex gap-3 mt-6 no-print">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-50 bg-transparent cursor-pointer">Close</button>
          <button onClick={() => window.print()} className="flex-1 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 cursor-pointer border-none">Print / PDF</button>
        </div>
      </div>
    </div>, document.body
  );
}
