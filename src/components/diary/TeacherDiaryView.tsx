import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { TeacherDiaryEntry } from '../../types';
import { 
  BookOpen, 
  Plus, 
  Search, 
  Calendar, 
  Trash2, 
  Tag, 
  User, 
  FileText, 
  X,
  Edit,
  Sparkles,
  Download
} from 'lucide-react';
import { exportDiaryToExcel } from '../../utils/exportUtils';

export const TeacherDiaryView: React.FC = () => {
  const { diaryEntries, students, addDiaryEntry, updateDiaryEntry, deleteDiaryEntry, setSelectedStudentForProfile } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [isAdding, setIsAdding] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'daily_note' as 'daily_note' | 'student_incident' | 'parent_contact' | 'staff_meeting' | 'shl_meeting',
    date: new Date().toISOString().split('T')[0],
    studentIds: [] as string[]
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) return;

    addDiaryEntry({
      title: formData.title,
      content: formData.content,
      category: formData.category,
      date: formData.date,
      studentIds: formData.studentIds
    });

    setIsAdding(false);
    setFormData({
      title: '',
      content: '',
      category: 'daily_note',
      date: new Date().toISOString().split('T')[0],
      studentIds: []
    });
  };

  const categoryMap: Record<string, { label: string; color: string }> = {
    daily_note: { label: 'Ghi chép hàng ngày', color: 'bg-blue-100 text-blue-800' },
    student_incident: { label: 'Vụ việc học sinh', color: 'bg-rose-100 text-rose-800' },
    parent_contact: { label: 'Liên hệ phụ huynh', color: 'bg-purple-100 text-purple-800' },
    staff_meeting: { label: 'Họp hội đồng sư phạm', color: 'bg-amber-100 text-amber-800' },
    shl_meeting: { label: 'Biên bản Sinh hoạt lớp', color: 'bg-emerald-100 text-emerald-800' }
  };

  const filteredEntries = diaryEntries.filter(entry => {
    const matchCategory = filterCategory === 'all' || entry.category === filterCategory;
    const matchSearch = 
      entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.content.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div id="teacher-diary-view" className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-neutral-900 flex items-center gap-2">
            <span>📖 Sổ Nhật Ký Giáo Viên Chủ Nhiệm</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
              {diaryEntries.length} ghi chép
            </span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Ghi nhận tiến trình lớp, biên bản họp, làm việc với phụ huynh và các tình huống phát sinh
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => exportDiaryToExcel(diaryEntries)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition border border-neutral-300"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Xuất Nhật Ký (Excel)</span>
          </button>

          <button
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Ghi Chép Mới</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-2xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm kiếm nội dung ghi chép..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-neutral-300 rounded-xl"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 text-xs border border-neutral-300 rounded-xl bg-white font-medium"
          >
            <option value="all">Tất cả danh mục</option>
            <option value="daily_note">Ghi chép hàng ngày</option>
            <option value="student_incident">Vụ việc học sinh</option>
            <option value="parent_contact">Liên hệ phụ huynh</option>
            <option value="staff_meeting">Họp hội đồng</option>
            <option value="shl_meeting">Sinh hoạt lớp</option>
          </select>
        </div>
      </div>

      {/* Add Entry Form */}
      {isAdding && (
        <form onSubmit={handleCreate} className="bg-blue-50/80 border border-blue-200 p-5 rounded-2xl space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xs text-blue-950 uppercase">Tạo Nhật Ký Chủ Nhiệm Mới</h3>
            <button type="button" onClick={() => setIsAdding(false)} className="text-neutral-400">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-bold text-neutral-700 mb-1">Tiêu đề ghi chép *</label>
              <input
                type="text"
                required
                placeholder="VD: Trao đổi với phụ huynh em Nam về việc đi học muộn"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Phân loại danh mục</label>
              <select
                value={formData.category}
                onChange={e => setFormData({ ...formData, category: e.target.value as any })}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              >
                <option value="daily_note">Ghi chép hàng ngày</option>
                <option value="student_incident">Vụ việc học sinh</option>
                <option value="parent_contact">Liên hệ phụ huynh</option>
                <option value="staff_meeting">Họp hội đồng sư phạm</option>
                <option value="shl_meeting">Biên bản Sinh hoạt lớp</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Ngày ghi sổ</label>
              <input
                type="date"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block font-bold text-neutral-700 mb-1">Học sinh liên quan (nếu có)</label>
              <select
                onChange={e => {
                  const val = e.target.value;
                  if (val && !formData.studentIds.includes(val)) {
                    setFormData({ ...formData, studentIds: [...formData.studentIds, val] });
                  }
                }}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              >
                <option value="">-- Chọn học sinh để gắn thẻ --</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>STT {s.stt} - {s.fullName}</option>
                ))}
              </select>

              {formData.studentIds.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {formData.studentIds.map(id => {
                    const student = students.find(s => s.id === id);
                    return (
                      <span key={id} className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded-md text-[11px] font-medium flex items-center gap-1">
                        <span>{student?.fullName}</span>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, studentIds: formData.studentIds.filter(i => i !== id) })}
                          className="text-blue-600 hover:text-rose-600 font-bold"
                        >
                          ×
                        </button>
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="text-xs">
            <label className="block font-bold text-neutral-700 mb-1">Nội dung chi tiết *</label>
            <textarea
              rows={4}
              required
              placeholder="Ghi rõ diễn biến sự việc, ý kiến các bên, giải pháp đã thống nhất..."
              value={formData.content}
              onChange={e => setFormData({ ...formData, content: e.target.value })}
              className="w-full p-2.5 bg-white border border-neutral-300 rounded-lg leading-relaxed"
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
              Lưu Vào Nhật Ký
            </button>
          </div>
        </form>
      )}

      {/* Diary Entries List */}
      <div className="space-y-4">
        {filteredEntries.length > 0 ? (
          filteredEntries.map(entry => {
            const categoryBadge = categoryMap[entry.category] || categoryMap.daily_note;

            return (
              <div
                key={entry.id}
                className="bg-white rounded-2xl border border-neutral-200 shadow-2xs hover:border-blue-300 p-5 transition space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${categoryBadge.color}`}>
                      {categoryBadge.label}
                    </span>
                    <h3 className="font-bold text-base text-neutral-900">{entry.title}</h3>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto text-xs text-neutral-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                      <span>{entry.date}</span>
                    </span>
                    <button
                      onClick={() => deleteDiaryEntry(entry.id)}
                      className="text-neutral-400 hover:text-rose-600 p-1"
                      title="Xóa ghi chép"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-neutral-700 whitespace-pre-line leading-relaxed bg-neutral-50/70 p-3.5 rounded-xl border border-neutral-200/60">
                  {entry.content}
                </p>

                {/* Tagged students */}
                {entry.studentIds && entry.studentIds.length > 0 && (
                  <div className="flex items-center gap-2 text-xs pt-1">
                    <span className="text-neutral-400 font-semibold text-[11px]">Học sinh liên quan:</span>
                    <div className="flex flex-wrap gap-1">
                      {entry.studentIds.map(id => {
                        const student = students.find(s => s.id === id);
                        if (!student) return null;
                        return (
                          <button
                            key={id}
                            onClick={() => setSelectedStudentForProfile(student)}
                            className="px-2 py-0.5 bg-neutral-100 hover:bg-blue-50 text-neutral-700 hover:text-blue-600 rounded text-[11px] font-medium transition"
                          >
                            {student.fullName}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="py-12 text-center text-neutral-400 text-xs italic bg-white rounded-2xl border border-neutral-200">
            Không có ghi chép nhật ký nào phù hợp.
          </div>
        )}
      </div>

    </div>
  );
};
