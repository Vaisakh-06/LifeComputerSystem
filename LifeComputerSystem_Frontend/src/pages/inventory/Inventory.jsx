import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Plus, Search, Package, AlertTriangle, Edit, ArrowUp, ArrowDown } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';
import Modal, { modalStyles as ms } from '../../components/shared/Modal';

export default function Inventory() {
  const { user } = useAuthStore();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [showStockModal, setShowStockModal] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    try { const res = await api.get('/inventory'); if (res.data.success) setItems(res.data.data); }
    catch { toast.error('Failed to load inventory'); } finally { setLoading(false); }
  };
  useEffect(() => { fetchItems(); }, []);

  const filtered = items.filter(i => i.item?.name?.toLowerCase().includes(search.toLowerCase()) || i.sku?.toLowerCase().includes(search.toLowerCase()) || i.itemCategory?.name?.toLowerCase().includes(search.toLowerCase()));
  const lowStock = items.filter(i => i.currentQty <= i.minStockLevel);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'white' }}>Inventory</h1>
          <p style={{ color: '#64748b', marginTop: '0.25rem' }}>{items.length} items • {lowStock.length} low stock</p>
        </div>
        <button onClick={() => { setEditingItem(null); setShowForm(true); }} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1rem', background: 'linear-gradient(to right, #3b82f6, #2563eb)', color: 'white', borderRadius: '0.75rem', fontWeight: 500, border: 'none', cursor: 'pointer' }}><Plus size={18} /> Add Item</button>
      </div>

      {lowStock.length > 0 && (
        <div className="glass-card" style={{ padding: '1rem', borderLeft: '4px solid #f59e0b' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#f59e0b', marginBottom: '0.5rem' }}><AlertTriangle size={18} /><span style={{ fontWeight: 600 }}>Low Stock Alert</span></div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>{lowStock.map(i => <span key={i.id} className="badge" style={{ background: 'rgba(245,158,11,0.2)', color: '#f59e0b' }}>{i.item?.name} ({i.currentQty})</span>)}</div>
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#1e293b', borderRadius: '0.75rem', padding: '0.625rem 1rem', border: '1px solid rgba(148,163,184,0.1)', maxWidth: '28rem' }}>
        <Search size={16} style={{ color: '#64748b' }} />
        <input type="text" placeholder="Search by name, SKU, or category..." value={search} onChange={(e) => setSearch(e.target.value)} style={{ background: 'transparent', fontSize: '0.875rem', color: '#e2e8f0', border: 'none', outline: 'none', flex: 1 }} />
      </div>

      {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem 0' }}><div className="loading-spinner" /></div> : (
        <div className="glass-card" style={{ overflow: 'hidden' }}><div style={{ overflowX: 'auto' }}>
          <table className="data-table"><thead><tr><th>Item</th><th>SKU</th><th>Category</th><th>Qty</th><th>Price</th><th>Supplier</th><th>Actions</th></tr></thead>
            <tbody>{filtered.map(item => (
              <tr key={item.id}>
                <td style={{ color: 'white', fontWeight: 500 }}>{item.item?.name}</td><td>{item.sku || '—'}</td><td>{item.itemCategory?.name || '—'}</td>
                <td><span style={item.currentQty <= item.minStockLevel ? { color: '#ef4444', fontWeight: 600 } : {}}>{item.currentQty}</span></td>
                <td>{item.purchasePrice ? `BHD ${Number(item.purchasePrice).toFixed(2)}` : '—'}</td><td>{item.supplier?.name || '—'}</td>
                <td><div style={{ display: 'flex', gap: '0.25rem' }}>
                  <button onClick={() => setShowStockModal({ item, type: 'add' })} title="Add Stock" style={{ padding: '0.375rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}><ArrowUp size={16} /></button>
                  <button onClick={() => setShowStockModal({ item, type: 'remove' })} title="Remove" style={{ padding: '0.375rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}><ArrowDown size={16} /></button>
                  <button onClick={() => { setEditingItem(item); setShowForm(true); }} style={{ padding: '0.375rem', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer' }}><Edit size={16} /></button>
                </div></td>
              </tr>
            ))}{filtered.length === 0 && <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem 0', color: '#64748b' }}>No items found</td></tr>}</tbody>
          </table></div></div>
      )}

      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title={editingItem ? 'Edit Item' : 'Add Item'} size="md">
        <ItemFormBody item={editingItem} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); fetchItems(); }} />
      </Modal>

      <Modal isOpen={!!showStockModal} onClose={() => setShowStockModal(null)} title={showStockModal ? `${showStockModal.type === 'add' ? 'Add' : 'Remove'} Stock — ${showStockModal.item.item?.name}` : ''} size="sm">
        {showStockModal && <StockFormBody data={showStockModal} userId={user?.userId} onClose={() => setShowStockModal(null)} onDone={() => { setShowStockModal(null); fetchItems(); }} />}
      </Modal>
    </div>
  );
}

function ItemFormBody({ item, onClose, onSaved }) {
  const isEdit = !!item;
  const [form, setForm] = useState({ itemId: item?.item?.id || '', categoryId: item?.itemCategory?.id || '', sku: item?.sku || '', initialQty: item?.initialQty || 0, minStockLevel: item?.minStockLevel ?? 0, purchasePrice: item?.purchasePrice || '', unit: item?.unit || 'pcs', brand: item?.brand || '', supplierId: item?.supplier?.id || '' });
  const [suppliers, setSuppliers] = useState([]);
  const [masterItems, setMasterItems] = useState([]);
  const [masterCategories, setMasterCategories] = useState([]);
  const [saving, setSaving] = useState(false);

  const fetchMasterItems = async () => {
    try { const res = await api.get('/items'); if (res.data.success) setMasterItems(res.data.data); } catch {}
  };

  const fetchMasterCategories = async (itemId) => {
    if (!itemId) { setMasterCategories([]); return; }
    try { const res = await api.get(`/items/${itemId}/categories`); if (res.data.success) setMasterCategories(res.data.data); } catch {}
  };

  useEffect(() => { 
    api.get('/suppliers').then(r => { if (r.data.success) setSuppliers(r.data.data); }).catch(() => {});
    fetchMasterItems();
  }, []);

  useEffect(() => {
    if (form.itemId) fetchMasterCategories(form.itemId);
    else setMasterCategories([]);
  }, [form.itemId]);

  useEffect(() => {
    if (!isEdit && form.itemId && form.categoryId) {
      const selectedItem = masterItems.find(i => i.id.toString() === form.itemId.toString());
      const selectedCat = masterCategories.find(c => c.id.toString() === form.categoryId.toString());
      if (selectedItem && selectedCat) {
        const generatedSku = `${selectedItem.name.replace(/\s+/g, '-').toUpperCase()}-${selectedCat.name.replace(/\s+/g, '-').toUpperCase()}`;
        setForm(prev => ({ ...prev, sku: generatedSku }));
      }
    }
  }, [form.itemId, form.categoryId, masterItems, masterCategories, isEdit]);

  const handleCreateItem = async () => {
    const name = prompt('Enter new item name:');
    if (!name) return;
    try { const res = await api.post('/items', { name }); if (res.data.success) { await fetchMasterItems(); setForm(f => ({ ...f, itemId: res.data.data.id })); toast.success('Item created'); } } catch (e) { toast.error(e.response?.data?.message || 'Failed to create item'); }
  };

  const handleCreateCategory = async () => {
    if (!form.itemId) return toast.error('Select an item first');
    const name = prompt('Enter new category (e.g., 2.5mm, 10A):');
    if (!name) return;
    try { const res = await api.post(`/items/${form.itemId}/categories`, { name }); if (res.data.success) { await fetchMasterCategories(form.itemId); setForm(f => ({ ...f, categoryId: res.data.data.id })); toast.success('Category created'); } } catch (e) { toast.error(e.response?.data?.message || 'Failed to create category'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try { if (isEdit) { await api.put(`/inventory/${item.id}`, { ...form, supplierId: form.supplierId || null }); toast.success('Updated'); } else { await api.post('/inventory', { ...form, supplierId: form.supplierId || null }); toast.success('Created'); } onSaved(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setSaving(false); }
  };
  return (
    <form onSubmit={handleSubmit} style={ms.formStack}>
      <div style={ms.row2}>
        <div><label style={ms.label}>Item</label><div style={{ display: 'flex', gap: '0.5rem' }}><select className="form-input" value={form.itemId} onChange={e => setForm({...form, itemId: e.target.value, categoryId: ''})} required><option value="">— Select Item —</option>{masterItems.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}</select><button type="button" onClick={handleCreateItem} style={{ background: '#3b82f6', color: 'white', border: 'none', borderRadius: '0.375rem', width: '2.5rem', flexShrink: 0, cursor: 'pointer' }} title="Create new Item"><Plus size={16} style={{ margin: 'auto' }}/></button></div></div>
        <div><label style={ms.label}>Category</label><div style={{ display: 'flex', gap: '0.5rem' }}><select className="form-input" value={form.categoryId} onChange={e => setForm({...form, categoryId: e.target.value})} required disabled={!form.itemId}><option value="">— Select Category —</option>{masterCategories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select><button type="button" onClick={handleCreateCategory} disabled={!form.itemId} style={{ background: form.itemId ? '#3b82f6' : '#475569', color: 'white', border: 'none', borderRadius: '0.375rem', width: '2.5rem', flexShrink: 0, cursor: form.itemId ? 'pointer' : 'not-allowed' }} title="Create new Category"><Plus size={16} style={{ margin: 'auto' }}/></button></div></div>
      </div>
      <div><label style={ms.label}>SKU (Auto-generated, reusable)</label><input className="form-input" value={form.sku} onChange={e => setForm({...form, sku: e.target.value})} /></div>
      <div style={ms.row3}><div><label style={ms.label}>Initial Qty</label><input className="form-input" type="number" value={form.initialQty} onChange={e => setForm({...form, initialQty: e.target.value})} disabled={isEdit} /></div><div><label style={ms.label}>Min Stock</label><input className="form-input" type="number" value={form.minStockLevel} onChange={e => setForm({...form, minStockLevel: e.target.value})} /></div><div><label style={ms.label}>Unit</label><input className="form-input" value={form.unit} onChange={e => setForm({...form, unit: e.target.value})} /></div></div>
      <div><label style={ms.label}>Purchase Price (BHD)</label><input className="form-input" type="number" step="0.01" value={form.purchasePrice} onChange={e => setForm({...form, purchasePrice: e.target.value})} /></div>
      <div><label style={ms.label}>Supplier</label><select className="form-input" value={form.supplierId} onChange={e => setForm({...form, supplierId: e.target.value})}><option value="">— None —</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
      <div><label style={ms.label}>Brand</label><input className="form-input" value={form.brand} onChange={e => setForm({...form, brand: e.target.value})} /></div>
      <div style={ms.buttonRow}><button type="button" onClick={onClose} style={ms.cancelBtn}>Cancel</button><button type="submit" disabled={saving} style={{ ...ms.submitBtn, opacity: saving ? 0.5 : 1 }}>{saving ? 'Saving...' : (isEdit ? 'Update' : 'Create')}</button></div>
    </form>
  );
}

function StockFormBody({ data, userId, onClose, onDone }) {
  const { item, type } = data;
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await api.post(`/inventory/${item.id}/${type === 'add' ? 'add-stock' : 'remove-stock'}`, { quantity: qty, performedBy: userId, notes }); toast.success(`Stock ${type === 'add' ? 'added' : 'removed'}`); onDone(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setSaving(false); }
  };
  return (
    <form onSubmit={handleSubmit} style={ms.formStack}>
      <p style={{ fontSize: '0.875rem', color: '#64748b' }}>Current: {item.currentQty} {item.unit}</p>
      <div><label style={ms.label}>Quantity</label><input className="form-input" type="number" min={1} value={qty} onChange={e => setQty(Number(e.target.value))} required /></div>
      <div><label style={ms.label}>Notes</label><input className="form-input" value={notes} onChange={e => setNotes(e.target.value)} /></div>
      <div style={ms.buttonRow}><button type="button" onClick={onClose} style={ms.cancelBtn}>Cancel</button><button type="submit" disabled={saving} style={{ ...(type === 'add' ? ms.successBtn : ms.dangerBtn), opacity: saving ? 0.5 : 1 }}>{saving ? 'Saving...' : 'Confirm'}</button></div>
    </form>
  );
}
