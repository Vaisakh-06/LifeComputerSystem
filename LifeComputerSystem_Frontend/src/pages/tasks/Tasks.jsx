import { useState, useEffect } from 'react';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal, { modalStyles as ms } from '../../components/shared/Modal';

const STATUS_COLS = [
  { key: 'TODO', label: 'To Do', color: 'border-warning' },
  { key: 'IN_PROGRESS', label: 'In Progress', color: 'border-primary' },
  { key: 'DONE', label: 'Done', color: 'border-success' },
];

export default function Tasks() {
  const { user } = useAuthStore();
  const [tasks, setTasks] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetch = async () => { try { const r = await api.get('/tasks'); if (r.data.success) setTasks(r.data.data); } catch {} finally { setLoading(false); } };
  useEffect(() => { fetch(); }, []);

  const updateStatus = async (id, status) => {
    try { await api.patch(`/tasks/${id}/status`, { status }); toast.success('Updated'); fetch(); } catch { toast.error('Failed'); }
  };

  const priorityColor = { LOW: 'text-dark-400', MEDIUM: 'text-warning', HIGH: 'text-danger', URGENT: 'text-danger font-bold' };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold text-white">Tasks</h1><p className="text-dark-400 mt-1">{tasks.length} total tasks</p></div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary to-primary-dark text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary/25 transition-all"><Plus size={18} /> Add Task</button>
      </div>

      {loading ? <div className="flex justify-center py-12"><div className="loading-spinner" /></div> : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {STATUS_COLS.map(col => (
            <div key={col.key} className="space-y-3">
              <div className={`flex items-center gap-2 px-3 py-2 rounded-xl bg-dark-800 border-l-4 ${col.color}`}>
                <h3 className="font-semibold text-white">{col.label}</h3>
                <span className="badge bg-dark-600 text-dark-300">{tasks.filter(t => t.status === col.key).length}</span>
              </div>
              <div className="space-y-2 min-h-[200px]">
                {tasks.filter(t => t.status === col.key).map(task => (
                  <div key={task.id} className="glass-card-light p-4 animate-fade-in cursor-pointer group">
                    <p className="text-white font-medium text-sm">{task.title}</p>
                    {task.description && <p className="text-dark-400 text-xs mt-1 line-clamp-2">{task.description}</p>}
                    <div className="flex items-center justify-between mt-3">
                      <span className={`text-xs ${priorityColor[task.priority] || ''}`}>{task.priority}</span>
                      {task.assignedTo && <span className="text-xs text-dark-400">{task.assignedTo.fullName}</span>}
                    </div>
                    {task.dueDate && <p className="text-xs text-dark-500 mt-1">Due: {task.dueDate}</p>}
                    <div className="flex gap-1 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      {col.key !== 'TODO' && <button onClick={() => updateStatus(task.id, 'TODO')} className="text-xs px-2 py-1 rounded bg-dark-600 text-dark-300 hover:text-white">To Do</button>}
                      {col.key !== 'IN_PROGRESS' && <button onClick={() => updateStatus(task.id, 'IN_PROGRESS')} className="text-xs px-2 py-1 rounded bg-primary/20 text-primary-light">In Progress</button>}
                      {col.key !== 'DONE' && <button onClick={() => updateStatus(task.id, 'DONE')} className="text-xs px-2 py-1 rounded bg-success/20 text-success">Done</button>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="New Task" size="md">
        <TaskFormBody userId={user?.userId} onClose={() => setShowForm(false)} onSaved={() => { setShowForm(false); fetch(); }} />
      </Modal>
    </div>
  );
}

function TaskFormBody({ userId, onClose, onSaved }) {
  const [form, setForm] = useState({ title: '', description: '', priority: 'MEDIUM', dueDate: '', assignedTo: '', projectId: '' });
  const [employees, setEmployees] = useState([]);
  const [projects, setProjects] = useState([]);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    api.get('/users/active').then(r => { if (r.data.success) setEmployees(r.data.data); }).catch(() => {});
    api.get('/projects').then(r => { if (r.data.success) setProjects(r.data.data); }).catch(() => {});
  }, []);
  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await api.post('/tasks', { ...form, assignedTo: form.assignedTo || null, assignedBy: userId, projectId: form.projectId || null }); toast.success('Task created'); onSaved(); } catch (err) { toast.error(err.response?.data?.message || 'Failed'); } finally { setSaving(false); }
  };
  return (
    <form onSubmit={handleSubmit} style={ms.formStack}>
      <div><label style={ms.label}>Title</label><input className="form-input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required /></div>
      <div><label style={ms.label}>Description</label><textarea className="form-input" rows={2} value={form.description} onChange={e => setForm({...form, description: e.target.value})} /></div>
      <div style={ms.row2}>
        <div><label style={ms.label}>Priority</label><select className="form-input" value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option><option value="URGENT">Urgent</option></select></div>
        <div><label style={ms.label}>Due Date</label><input className="form-input" type="date" value={form.dueDate} onChange={e => setForm({...form, dueDate: e.target.value})} /></div>
      </div>
      <div><label style={ms.label}>Assign To</label><select className="form-input" value={form.assignedTo} onChange={e => setForm({...form, assignedTo: e.target.value})}><option value="">— Unassigned —</option>{employees.map(e => <option key={e.id} value={e.id}>{e.fullName}</option>)}</select></div>
      <div><label style={ms.label}>Project</label><select className="form-input" value={form.projectId} onChange={e => setForm({...form, projectId: e.target.value})}><option value="">— None —</option>{projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></div>
      <div style={ms.buttonRow}>
        <button type="button" onClick={onClose} style={ms.cancelBtn}>Cancel</button>
        <button type="submit" disabled={saving} style={{ ...ms.submitBtn, opacity: saving ? 0.5 : 1 }}>{saving ? 'Saving...' : 'Create'}</button>
      </div>
    </form>
  );
}
