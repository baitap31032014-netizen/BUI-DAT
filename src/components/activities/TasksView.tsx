import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ClassTask } from '../../types';
import { 
  ListTodo, 
  Plus, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Trash2, 
  Calendar, 
  User, 
  X,
  Sparkles,
  Layers
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundEffects } from '../../utils/soundEffects';

export const TasksView: React.FC = () => {
  const { tasks, students, teams, addTask, updateTask, deleteTask } = useApp();

  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');
  const [isAdding, setIsAdding] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: 'all',
    assignedName: 'Toàn bộ tập thể lớp',
    dueDate: new Date().toISOString().split('T')[0],
    priority: 'medium' as 'low' | 'medium' | 'high'
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    addTask({
      title: formData.title,
      description: formData.description,
      assignedTo: formData.assignedTo,
      assignedName: formData.assignedName,
      dueDate: formData.dueDate,
      priority: formData.priority,
      status: 'pending'
    });

    setIsAdding(false);
    setFormData({
      title: '',
      description: '',
      assignedTo: 'all',
      assignedName: 'Toàn bộ tập thể lớp',
      dueDate: new Date().toISOString().split('T')[0],
      priority: 'medium'
    });
  };

  const handleStatusChange = (taskId: string, newStatus: 'pending' | 'in_progress' | 'completed') => {
    updateTask(taskId, { status: newStatus });
    if (newStatus === 'completed') {
      soundEffects.playVictory();
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.7 } });
    }
  };

  const filteredTasks = tasks.filter(t => {
    if (filterStatus === 'all') return true;
    return t.status === filterStatus;
  });

  const priorityMap = {
    high: { label: 'Ưu tiên Cao', color: 'bg-rose-100 text-rose-800 border-rose-300' },
    medium: { label: 'Trung bình', color: 'bg-amber-100 text-amber-800 border-amber-300' },
    low: { label: 'Thấp', color: 'bg-blue-100 text-blue-800 border-blue-300' }
  };

  return (
    <div id="tasks-view" className="space-y-6">
      
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-neutral-900 flex items-center gap-2">
            <span>📋 Quản Lý Nhiệm Vụ & Giao Việc</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
              {tasks.length} nhiệm vụ
            </span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Giao nhiệm vụ cho Ban cán sự lớp, các tổ, hoặc cá nhân học sinh kèm thời hạn và mức độ ưu tiên
          </p>
        </div>

        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Giao Việc Mới</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar bg-white p-2.5 rounded-2xl border border-neutral-200 shadow-2xs text-xs font-bold">
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-3 py-1.5 rounded-xl transition ${
            filterStatus === 'all' ? 'bg-blue-600 text-white' : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          Tất cả ({tasks.length})
        </button>
        <button
          onClick={() => setFilterStatus('pending')}
          className={`px-3 py-1.5 rounded-xl transition ${
            filterStatus === 'pending' ? 'bg-amber-500 text-white' : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          Chưa làm ({tasks.filter(t => t.status === 'pending').length})
        </button>
        <button
          onClick={() => setFilterStatus('in_progress')}
          className={`px-3 py-1.5 rounded-xl transition ${
            filterStatus === 'in_progress' ? 'bg-blue-600 text-white' : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          Đang thực hiện ({tasks.filter(t => t.status === 'in_progress').length})
        </button>
        <button
          onClick={() => setFilterStatus('completed')}
          className={`px-3 py-1.5 rounded-xl transition ${
            filterStatus === 'completed' ? 'bg-emerald-600 text-white' : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          Đã xong ({tasks.filter(t => t.status === 'completed').length})
        </button>
      </div>

      {/* Add Task Form */}
      {isAdding && (
        <form onSubmit={handleCreate} className="bg-blue-50/80 border border-blue-200 p-5 rounded-2xl space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xs text-blue-950 uppercase">Giao Nhiệm Vụ Mới</h3>
            <button type="button" onClick={() => setIsAdding(false)} className="text-neutral-400">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-bold text-neutral-700 mb-1">Tên nhiệm vụ *</label>
              <input
                type="text"
                required
                placeholder="VD: Thu sổ đầu bài, kiểm tra vệ sinh..."
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Mức độ ưu tiên</label>
              <select
                value={formData.priority}
                onChange={e => setFormData({ ...formData, priority: e.target.value as any })}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              >
                <option value="high">🔴 Ưu tiên Cao (Gấp)</option>
                <option value="medium">🟡 Trung bình</option>
                <option value="low">🔵 Bình thường / Thấp</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Giao cho đối tượng</label>
              <select
                value={formData.assignedTo}
                onChange={e => {
                  const val = e.target.value;
                  let name = 'Toàn bộ lớp';
                  if (val === 'bcs') name = 'Ban Cán Sự Lớp';
                  else if (val.startsWith('team-')) {
                    const t = teams.find(team => team.id === val);
                    name = t ? t.name : val;
                  } else if (val.startsWith('hs-')) {
                    const s = students.find(student => student.id === val);
                    name = s ? s.fullName : val;
                  }
                  setFormData({ ...formData, assignedTo: val, assignedName: name });
                }}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              >
                <option value="all">Toàn bộ tập thể lớp</option>
                <option value="bcs">Ban Cán Sự Lớp</option>
                <optgroup label="Theo Tổ">
                  {teams.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </optgroup>
                <optgroup label="Học sinh cụ thể">
                  {students.map(s => (
                    <option key={s.id} value={s.id}>{s.fullName} ({s.role})</option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Hạn hoàn thành (Deadline)</label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Ghi chú bổ sung</label>
              <input
                type="text"
                placeholder="Yêu cầu chi tiết..."
                value={formData.description}
                onChange={e => setFormData({ ...formData, description: e.target.value })}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-3 py-1.5 bg-neutral-200 text-neutral-700 rounded-lg text-xs"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-blue-600 text-white font-bold rounded-lg text-xs shadow-2xs"
            >
              Giao Việc
            </button>
          </div>
        </form>
      )}

      {/* Tasks List */}
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-5 space-y-3">
        {filteredTasks.length > 0 ? (
          <div className="space-y-3">
            {filteredTasks.map(task => {
              const priority = priorityMap[task.priority] || priorityMap.medium;

              return (
                <div
                  key={task.id}
                  className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition ${
                    task.status === 'completed'
                      ? 'bg-neutral-50 border-neutral-200 opacity-75'
                      : task.status === 'in_progress'
                      ? 'bg-blue-50/50 border-blue-200 shadow-2xs'
                      : 'bg-white hover:bg-neutral-50/80 border-neutral-200/90 shadow-2xs'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${priority.color}`}>
                        {priority.label}
                      </span>
                      <h3 className={`font-bold text-sm text-neutral-900 ${task.status === 'completed' ? 'line-through text-neutral-500' : ''}`}>
                        {task.title}
                      </h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-neutral-500">
                      <span className="flex items-center gap-1 font-semibold text-neutral-700">
                        <User className="w-3 h-3 text-neutral-400" />
                        <span>Phụ trách: {task.assignedName}</span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-blue-500" />
                        <span>Hạn chót: {task.dueDate}</span>
                      </span>
                    </div>

                    {task.description && (
                      <p className="text-[11px] text-neutral-600 bg-neutral-100/70 p-2 rounded-lg mt-1">
                        {task.description}
                      </p>
                    )}
                  </div>

                  {/* Actions & Status Switcher */}
                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <select
                      value={task.status}
                      onChange={e => handleStatusChange(task.id, e.target.value as any)}
                      className={`p-1.5 rounded-lg font-bold text-xs border ${
                        task.status === 'completed' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                        task.status === 'in_progress' ? 'bg-blue-100 text-blue-800 border-blue-300' :
                        'bg-amber-100 text-amber-800 border-amber-300'
                      }`}
                    >
                      <option value="pending">⏳ Chưa làm</option>
                      <option value="in_progress">⚙️ Đang thực hiện</option>
                      <option value="completed">✅ Đã hoàn thành</option>
                    </select>

                    <button
                      onClick={() => deleteTask(task.id)}
                      className="text-neutral-400 hover:text-rose-600 p-1.5 rounded-lg hover:bg-neutral-100"
                      title="Xóa việc"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center text-neutral-400 text-xs italic">
            Không có nhiệm vụ nào trong danh sách này.
          </div>
        )}
      </div>

    </div>
  );
};
