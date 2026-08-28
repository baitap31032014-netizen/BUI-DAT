import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ClassActivity } from '../../types';
import { 
  CalendarDays, 
  Plus, 
  CheckCircle2, 
  Clock, 
  Trash2, 
  MapPin, 
  Sparkles, 
  Edit, 
  X,
  AlertCircle
} from 'lucide-react';

export const ActivitiesView: React.FC = () => {
  const { activities, addActivity, updateActivity, deleteActivity } = useApp();

  const [filterType, setFilterType] = useState<string>('all');
  const [isAdding, setIsAdding] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    date: new Date().toISOString().split('T')[0],
    time: '07:30',
    type: 'school' as 'school' | 'class' | 'movement' | 'volunteer' | 'exam',
    description: '',
    location: 'Tại phòng học lớp',
    tasks: 'Chuẩn bị văn nghệ, trang phục, nước uống'
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    addActivity({
      title: formData.title,
      date: formData.date,
      time: formData.time,
      type: formData.type,
      description: formData.description,
      location: formData.location,
      tasks: formData.tasks.split(',').map(t => t.trim()),
      isCompleted: false
    });

    setIsAdding(false);
    setFormData({
      title: '',
      date: new Date().toISOString().split('T')[0],
      time: '07:30',
      type: 'school',
      description: '',
      location: 'Tại phòng học lớp',
      tasks: 'Chuẩn bị'
    });
  };

  const filteredActivities = activities.filter(a => {
    if (filterType === 'all') return true;
    if (filterType === 'upcoming') return !a.isCompleted;
    if (filterType === 'completed') return a.isCompleted;
    return a.type === filterType;
  });

  const typeMap: Record<string, { label: string; color: string }> = {
    school: { label: 'Cấp Trường', color: 'bg-blue-100 text-blue-800' },
    class: { label: 'Nội Bộ Lớp', color: 'bg-purple-100 text-purple-800' },
    movement: { label: 'Phong Trào', color: 'bg-amber-100 text-amber-800' },
    volunteer: { label: 'Tình Nguyện', color: 'bg-emerald-100 text-emerald-800' },
    exam: { label: 'Kiểm Tra / Khảo Sát', color: 'bg-rose-100 text-rose-800' }
  };

  return (
    <div id="activities-view" className="space-y-6">
      
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-neutral-900 flex items-center gap-2">
            <span>📅 Kế Hoạch Hoạt Động Của Lớp</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
              {activities.length} hoạt động
            </span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Lập kế hoạch các phong trào, hoạt động ngoại khóa, thi đua ngày lễ lớn và phân công chuẩn bị
          </p>
        </div>

        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition shadow-xs"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo Hoạt Động Mới</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar bg-white p-2.5 rounded-2xl border border-neutral-200 shadow-2xs text-xs font-bold">
        <button
          onClick={() => setFilterType('all')}
          className={`px-3 py-1.5 rounded-xl transition ${
            filterType === 'all' ? 'bg-blue-600 text-white' : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          Tất cả ({activities.length})
        </button>
        <button
          onClick={() => setFilterType('upcoming')}
          className={`px-3 py-1.5 rounded-xl transition ${
            filterType === 'upcoming' ? 'bg-blue-600 text-white' : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          Sắp diễn ra ({activities.filter(a => !a.isCompleted).length})
        </button>
        <button
          onClick={() => setFilterType('completed')}
          className={`px-3 py-1.5 rounded-xl transition ${
            filterType === 'completed' ? 'bg-blue-600 text-white' : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          Đã hoàn thành ({activities.filter(a => a.isCompleted).length})
        </button>
      </div>

      {/* Add Modal */}
      {isAdding && (
        <form onSubmit={handleCreate} className="bg-blue-50/80 border border-blue-200 p-5 rounded-2xl space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xs text-blue-950 uppercase">Tạo Hoạt Động Mới</h3>
            <button type="button" onClick={() => setIsAdding(false)} className="text-neutral-400">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-bold text-neutral-700 mb-1">Tên hoạt động *</label>
              <input
                type="text"
                required
                placeholder="VD: Hội diễn văn nghệ 20/11"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Phân loại</label>
              <select
                value={formData.type}
                onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              >
                <option value="school">Cấp Trường</option>
                <option value="class">Nội Bộ Lớp</option>
                <option value="movement">Phong Trào Thi Đua</option>
                <option value="volunteer">Tình Nguyện / Lao Động</option>
                <option value="exam">Khảo Sát / Thi Cử</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Ngày diễn ra</label>
              <input
                type="date"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Giờ bắt đầu</label>
              <input
                type="time"
                value={formData.time}
                onChange={e => setFormData({ ...formData, time: e.target.value })}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Địa điểm</label>
              <input
                type="text"
                placeholder="Sân trường, phòng họp..."
                value={formData.location}
                onChange={e => setFormData({ ...formData, location: e.target.value })}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-bold text-neutral-700 mb-1">Nội dung chi tiết & phân công</label>
            <textarea
              rows={2}
              placeholder="Mô tả mục tiêu, trang phục, các nhiệm vụ cần phân công..."
              value={formData.description}
              onChange={e => setFormData({ ...formData, description: e.target.value })}
              className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
            />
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
              Lưu Hoạt Động
            </button>
          </div>
        </form>
      )}

      {/* Activities Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filteredActivities.map(activity => {
          const typeBadge = typeMap[activity.type] || typeMap.school;

          return (
            <div
              key={activity.id}
              className={`bg-white rounded-2xl border p-5 shadow-2xs flex flex-col justify-between space-y-4 transition ${
                activity.isCompleted ? 'border-neutral-200 opacity-75 bg-neutral-50/60' : 'border-neutral-200 hover:border-blue-300'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${typeBadge.color}`}>
                      {typeBadge.label}
                    </span>
                    <h3 className={`font-extrabold text-base ${activity.isCompleted ? 'line-through text-neutral-500' : 'text-neutral-900'}`}>
                      {activity.title}
                    </h3>
                  </div>

                  <button
                    onClick={() => deleteActivity(activity.id)}
                    className="text-neutral-400 hover:text-rose-600 p-1"
                    title="Xóa hoạt động"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-500 font-medium">
                  <span className="flex items-center gap-1">
                    <CalendarDays className="w-3.5 h-3.5 text-blue-600" />
                    <span>{activity.date} ({activity.time || 'Cả ngày'})</span>
                  </span>
                  {activity.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      <span>{activity.location}</span>
                    </span>
                  )}
                </div>

                {activity.description && (
                  <p className="text-xs text-neutral-700 bg-neutral-50 p-3 rounded-xl border border-neutral-200/80 leading-relaxed">
                    {activity.description}
                  </p>
                )}

                {activity.tasks && activity.tasks.length > 0 && (
                  <div className="text-xs text-neutral-600 space-y-1">
                    <div className="font-bold text-[11px] text-neutral-700 uppercase">Đầu việc cần chuẩn bị:</div>
                    <ul className="list-disc list-inside space-y-0.5 text-neutral-600 text-[11px]">
                      {activity.tasks.map((t, i) => (
                        <li key={i}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Status Action */}
              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between">
                <button
                  onClick={() => updateActivity(activity.id, { isCompleted: !activity.isCompleted })}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                    activity.isCompleted
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{activity.isCompleted ? 'Đã hoàn thành' : 'Đánh dấu đã xong'}</span>
                </button>

                <span className="text-[11px] text-neutral-400">
                  {activity.isCompleted ? 'Sự kiện đã kết thúc' : 'Đang chuẩn bị'}
                </span>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
