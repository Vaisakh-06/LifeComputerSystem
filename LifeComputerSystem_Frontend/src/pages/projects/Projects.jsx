import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Plus, Receipt, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal, { modalStyles as ms } from '../../components/shared/Modal';

const STAGES = ['QUOTATION', 'DESIGN', 'FABRICATION', 'TESTING', 'INSTALLATION', 'COMMISSIONING', 'DELIVERED'];
const VAT_RATE = 0.10;

const formatStage = (stage) => stage.charAt(0) + stage.slice(1).toLowerCase();
const formatMoney = (value) => Number(value || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const getProgressForStageIndex = (index) => index < 0 ? 0 : Math.round(((index + 1) / STAGES.length) * 100);
const getCompletedStageIndex = (project) => {
  const progress = project.progressPercent || 0;
  if (progress <= 0) return -1;

  const currentIndex = STAGES.indexOf(project.currentStage);
  if (currentIndex >= 0) return currentIndex;

  return Math.min(STAGES.length - 1, Math.ceil((progress / 100) * STAGES.length) - 1);
};
const getInventoryProductKey = (inventoryItem) => {
  if (inventoryItem?.item?.id != null) {
    return `item-${inventoryItem.item.id}-category-${inventoryItem.itemCategory?.id || 'none'}`;
  }

  return `inventory-${inventoryItem?.id || 'unknown'}`;
};
const getInventoryLabel = (inventoryItem) => {
  const itemName = inventoryItem?.item?.name || inventoryItem?.sku || 'Item';
  return inventoryItem?.itemCategory?.name ? `${itemName} - ${inventoryItem.itemCategory.name}` : itemName;
};
const getAveragePurchasePrice = (inventoryItem, inventoryItems) => {
  const productKey = getInventoryProductKey(inventoryItem);
  const matchingItems = inventoryItems.filter(item =>
    getInventoryProductKey(item) === productKey &&
    item.purchasePrice !== null &&
    item.purchasePrice !== undefined &&
    item.purchasePrice !== ''
  );

  if (matchingItems.length === 0) return Number(inventoryItem?.purchasePrice || 0);

  return matchingItems.reduce((sum, item) => sum + Number(item.purchasePrice || 0), 0) / matchingItems.length;
};
const getComponentUnitPrice = (component, inventoryItems) => {
  if (component.unitPrice !== null && component.unitPrice !== undefined) return Number(component.unitPrice || 0);
  return getAveragePurchasePrice(component.item, inventoryItems);
};
const getBillableInventory = (inventoryItems) => {
  const inventoryByProduct = new Map();

  inventoryItems.forEach(item => {
    const productKey = getInventoryProductKey(item);
    if (inventoryByProduct.has(productKey)) return;

    inventoryByProduct.set(productKey, {
      ...item,
      averagePurchasePrice: getAveragePurchasePrice(item, inventoryItems)
    });
  });

  return Array.from(inventoryByProduct.values());
};

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showBilling, setShowBilling] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingStageId, setUpdatingStageId] = useState(null);

  const fetch = async () => { try { const r = await api.get('/projects'); if (r.data.success) setProjects(r.data.data); } catch (err) { console.error('Failed to fetch projects:', err); toast.error('Failed to load projects'); } finally { setLoading(false); } };
  useEffect(() => { fetch(); }, []);

  const updateStage = async (project, stage, stageIndex) => {
    const isDone = window.confirm(`Is ${formatStage(stage)} done?\n\nOK = Yes, Cancel = No`);
    const completedIndex = getCompletedStageIndex(project);
    const stageIsAlreadyDone = completedIndex >= stageIndex;
    const nextCompletedIndex = isDone ? stageIndex : stageIsAlreadyDone ? stageIndex - 1 : completedIndex;

    if (nextCompletedIndex === completedIndex) {
      toast('No changes made');
      return;
    }

    const nextStage = nextCompletedIndex >= 0 ? STAGES[nextCompletedIndex] : STAGES[0];
    const progress = getProgressForStageIndex(nextCompletedIndex);

    setUpdatingStageId(project.id);
    try {
      await api.patch(`/projects/${project.id}/stage`, { stage: nextStage, progressPercent: progress });
      toast.success(isDone ? `${formatStage(stage)} marked done` : `${formatStage(stage)} marked not done`);
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update stage');
    } finally {
      setUpdatingStageId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">Projects</h1><p className="text-dark-400 mt-1">{projects.length} projects</p></div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary/25 transition-all"><Plus size={18} /> New Project</button>
      </div>
      {loading ? <div className="flex justify-center py-12"><div className="loading-spinner" /></div> : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {projects.map(p => (
            <div key={p.id} className="glass-card p-5 animate-fade-in relative group">
              <div className="absolute top-5 right-5 flex items-center gap-2">
                <button onClick={() => { setSelectedProject(p); setShowBilling(true); }} className="p-1.5 text-dark-300 hover:text-primary transition-colors bg-dark-800 rounded-lg" title="Billing">
                  <Receipt size={16} />
                </button>
                <span className={`badge ${p.status === 'ACTIVE' ? 'bg-success/20 text-success' : p.status === 'COMPLETED' ? 'bg-primary/20 text-primary-light' : 'bg-dark-500 text-dark-300'}`}>{p.status}</span>
              </div>
              <div className="mb-3 pr-20">
                <h3 className="text-lg font-semibold text-white">{p.name}</h3>
                <p className="text-sm text-dark-400">{p.customer?.name || 'No customer'}</p>
              </div>
              {p.description && <p className="text-sm text-dark-300 mb-3">{p.description}</p>}

              {(p.status === 'ACTIVE' || p.status === 'COMPLETED') && (
                <div className="mt-3">
                  <div className="flex items-center justify-between text-xs text-dark-400 mb-2">
                    <span>Stages</span>
                    <span>{getCompletedStageIndex(p) >= 0 ? `${formatStage(STAGES[getCompletedStageIndex(p)])} done` : 'Not started'}</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {STAGES.map((stage, i) => {
                      const completedIndex = getCompletedStageIndex(p);
                      const isComplete = i <= completedIndex;
                      const isNext = i === completedIndex + 1;
                      return (
                        <button key={stage} onClick={() => updateStage(p, stage, i)} disabled={updatingStageId === p.id}
                          className={`text-xs px-2 py-1 rounded-lg border transition-colors disabled:opacity-50 ${
                            isComplete
                              ? 'bg-success/20 text-success border-success/40'
                              : isNext
                                ? 'bg-dark-600 text-white border-dark-500 hover:border-primary/50'
                                : 'bg-dark-700 text-dark-400 border-dark-600 hover:text-dark-200'
                          }`}>
                          {formatStage(stage)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-4 mt-3 text-xs text-dark-400">
                {p.priority && <span>Priority: <span className={p.priority === 'HIGH' ? 'text-danger' : p.priority === 'URGENT' ? 'text-danger font-bold' : 'text-dark-300'}>{p.priority}</span></span>}
                {p.estimatedCompletion && <span>Due: {p.estimatedCompletion}</span>}
                {p.totalCost > 0 && <span className="font-medium text-success">Cost: BHD {Number(p.totalCost).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>}
              </div>
            </div>
          ))}
          {projects.length === 0 && <div className="col-span-full text-center py-12 text-dark-400">No projects yet</div>}
        </div>
      )}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="New Project" size="md">
        <ProjectFormBody onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); fetch(); }} />
      </Modal>

      {selectedProject && (
        <Modal isOpen={showBilling} onClose={() => setShowBilling(false)} title={`Billing: ${selectedProject.name}`} size="lg">
          <ProjectBilling project={selectedProject} onClose={() => setShowBilling(false)} onUpdated={fetch} />
        </Modal>
      )}
    </div>
  );
}

function ProjectFormBody({ onClose, onSaved }) {
  const [form, setForm] = useState({ name: '', description: '', priority: 'MEDIUM', estimatedCompletion: '', customerId: '' });
  const [customers, setCustomers] = useState([]);
  const [saving, setSaving] = useState(false);
  useEffect(() => { api.get('/customers').then(r => { if (r.data.success) setCustomers(r.data.data); }).catch(() => {}); }, []);
  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await api.post('/projects', { ...form, customerId: form.customerId || null }); toast.success('Project created'); onSaved(); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setSaving(false); }
  };
  return (
    <form onSubmit={handleSubmit} style={ms.formStack}>
      <div><label style={ms.label}>Project Name</label><input className="form-input" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
      <div><label style={ms.label}>Description</label><textarea className="form-input" rows={2} value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
      <div><label style={ms.label}>Customer</label><select className="form-input" value={form.customerId} onChange={e => setForm({...form, customerId: e.target.value})}><option value="">— None —</option>{customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
      <div style={ms.row2}>
        <div><label style={ms.label}>Priority</label><select className="form-input" value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option></select></div>
        <div><label style={ms.label}>Est. Completion</label><input className="form-input" type="date" value={form.estimatedCompletion} onChange={e => setForm({...form, estimatedCompletion: e.target.value})} /></div>
      </div>
      <div style={ms.buttonRow}>
        <button type="button" onClick={onClose} style={ms.cancelBtn}>Cancel</button>
        <button type="submit" disabled={saving} style={{ ...ms.submitBtn, opacity: saving ? 0.5 : 1 }}>{saving ? 'Saving...' : 'Create'}</button>
      </div>
    </form>
  );
}

function ProjectBilling({ project, onClose, onUpdated }) {
  const [components, setComponents] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [form, setForm] = useState({ itemId: '', quantity: 1 });
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [compRes, invRes] = await Promise.all([
        api.get(`/projects/${project.id}/components`),
        api.get('/inventory')
      ]);
      if (compRes.data.success) setComponents(compRes.data.data);
      if (invRes.data.success) setInventory(invRes.data.data.filter(i => i.isActive));
    } catch (e) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [project.id]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.itemId || form.quantity < 1) return;
    try {
      await api.post(`/projects/${project.id}/components`, form);
      toast.success('Item added to project');
      setForm({ itemId: '', quantity: 1 });
      loadData();
      onUpdated();
    } catch (err) { toast.error('Failed to add item'); }
  };

  const handleRemove = async (componentId) => {
    try {
      await api.delete(`/projects/${project.id}/components/${componentId}`);
      toast.success('Item removed');
      loadData();
      onUpdated();
    } catch (err) { toast.error('Failed to remove item'); }
  };

  const billableInventory = getBillableInventory(inventory);
  const totalCost = components.reduce((sum, c) => sum + (getComponentUnitPrice(c, inventory) * (c.quantityRequired || 0)), 0);
  const vatIncludedTotal = totalCost + (totalCost * VAT_RATE);

  return (
    <div className="space-y-6">
      <form onSubmit={handleAdd} className="flex gap-3 items-end bg-dark-800 p-4 rounded-xl border border-dark-600">
        <div className="flex-1">
          <label className="block text-xs text-dark-300 mb-1 uppercase tracking-wider">Inventory Item</label>
          <select className="form-input" value={form.itemId} onChange={e => setForm({...form, itemId: e.target.value})} required>
            <option value="">— Select Item —</option>
            {billableInventory.map(i => (
              <option key={getInventoryProductKey(i)} value={i.id}>
                {getInventoryLabel(i)} - Avg BHD {formatMoney(i.averagePurchasePrice)}
              </option>
            ))}
          </select>
        </div>
        <div className="w-24">
          <label className="block text-xs text-dark-300 mb-1 uppercase tracking-wider">Qty</label>
          <input className="form-input" type="number" min="1" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})} required />
        </div>
        <button type="submit" className="px-4 py-2.5 bg-primary text-white rounded-xl hover:bg-primary-light transition-colors">Add</button>
      </form>

      {loading ? <div className="text-center py-4 text-dark-400">Loading...</div> : (
        <div className="bg-dark-900 rounded-xl border border-dark-600 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-dark-800 text-dark-300">
              <tr>
                <th className="p-3 font-medium">Item</th>
                <th className="p-3 font-medium">Unit Price</th>
                <th className="p-3 font-medium">Qty</th>
                <th className="p-3 font-medium">Total</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-700">
              {components.map(c => {
                const unitPrice = getComponentUnitPrice(c, inventory);
                const lineTotal = unitPrice * (c.quantityRequired || 0);

                return (
                  <tr key={c.id} className="hover:bg-dark-800/50 transition-colors">
                    <td className="p-3 text-white">{c.item?.item?.name} <span className="text-xs text-dark-400 block">{c.item?.itemCategory?.name || c.item?.sku}</span></td>
                    <td className="p-3 text-dark-200">BHD {formatMoney(unitPrice)}</td>
                    <td className="p-3 text-dark-200">{c.quantityRequired} {c.item?.unit}</td>
                    <td className="p-3 text-primary-light font-medium">BHD {formatMoney(lineTotal)}</td>
                    <td className="p-3 text-right">
                      <button onClick={() => handleRemove(c.id)} className="p-1.5 text-danger/70 hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"><Trash2 size={16}/></button>
                    </td>
                  </tr>
                );
              })}
              {components.length === 0 && (
                <tr><td colSpan={5} className="p-8 text-center text-dark-400">No items billed to this project yet.</td></tr>
              )}
            </tbody>
            <tfoot className="bg-dark-800">
              <tr>
                <td colSpan={3} className="p-3 text-right font-medium text-dark-200">Grand Total:</td>
                <td colSpan={2} className="p-3 font-bold text-success">BHD {formatMoney(totalCost)}</td>
              </tr>
              <tr>
                <td colSpan={3} className="p-3 pt-0 text-right font-medium text-dark-200">VAT Included Total (10%):</td>
                <td colSpan={2} className="p-3 pt-0 font-bold text-primary-light">BHD {formatMoney(vatIncludedTotal)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
