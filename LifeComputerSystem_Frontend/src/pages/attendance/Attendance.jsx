import { useState, useEffect } from 'react';
import api from '../../api/axios';
import useAuthStore from '../../store/authStore';
import { Clock, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Attendance() {
  const { user } = useAuthStore();
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [attRes, empRes] = await Promise.all([
          api.get(`/attendance/date/${selectedDate}`),
          api.get('/users/active'),
        ]);
        if (attRes.data.success) setRecords(attRes.data.data);
        if (empRes.data.success) setEmployees(empRes.data.data);
      } catch { toast.error('Failed to load attendance'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [selectedDate]);

  const markAttendance = async (userId, status) => {
    try {
      await api.post('/attendance/mark', { userId, date: selectedDate, status, overtimeHours: 0 });
      toast.success(`Marked ${status}`);
      const res = await api.get(`/attendance/date/${selectedDate}`);
      if (res.data.success) setRecords(res.data.data);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const getStatusForUser = (userId) => {
    const record = records.find(r => r.user?.id === userId);
    return record?.status || null;
  };

  const statusBadge = (status) => {
    if (!status) return <span className="badge bg-dark-600/50 text-dark-400">Not Marked</span>;
    const colors = { PRESENT: 'bg-success/20 text-success', ABSENT: 'bg-danger/20 text-danger', HALF_DAY: 'bg-warning/20 text-warning', LEAVE: 'bg-accent/20 text-accent' };
    return <span className={`badge ${colors[status] || ''}`}>{status.replace('_', ' ')}</span>;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Attendance</h1>
          <p className="text-dark-400 mt-1">Mark and track daily attendance</p>
        </div>
        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
          className="form-input max-w-[200px]" />
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead><tr><th>Employee</th><th>Department</th><th>Status</th>{user?.role === 'ADMIN' && <th>Actions</th>}</tr></thead>
              <tbody>
                {employees.map(emp => (
                  <tr key={emp.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-dark-600 flex items-center justify-center">
                          <span className="text-xs font-semibold text-dark-200">{emp.fullName?.charAt(0)}</span>
                        </div>
                        <span className="text-white font-medium">{emp.fullName}</span>
                      </div>
                    </td>
                    <td>{emp.department || '—'}</td>
                    <td>{statusBadge(getStatusForUser(emp.id))}</td>
                    {user?.role === 'ADMIN' && (
                      <td>
                        <div className="flex items-center gap-1">
                          <button onClick={() => markAttendance(emp.id, 'PRESENT')} className="p-1.5 rounded-lg hover:bg-success/20 text-dark-400 hover:text-success transition-colors" title="Present"><CheckCircle size={16} /></button>
                          <button onClick={() => markAttendance(emp.id, 'ABSENT')} className="p-1.5 rounded-lg hover:bg-danger/20 text-dark-400 hover:text-danger transition-colors" title="Absent"><XCircle size={16} /></button>
                          <button onClick={() => markAttendance(emp.id, 'HALF_DAY')} className="p-1.5 rounded-lg hover:bg-warning/20 text-dark-400 hover:text-warning transition-colors" title="Half Day"><Clock size={16} /></button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
