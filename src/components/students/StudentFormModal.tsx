import React, { useState, useEffect } from 'react';
import { Student, Gender } from '../../types';
import { useApp } from '../../context/AppContext';
import { X, UserPlus, Save } from 'lucide-react';

interface StudentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentToEdit?: Student | null;
}

export const StudentFormModal: React.FC<StudentFormModalProps> = ({
  isOpen,
  onClose,
  studentToEdit
}) => {
  const { teams, addStudent, updateStudent } = useApp();

  const [formData, setFormData] = useState({
    fullName: '',
    birthDate: '2015-01-01',
    gender: 'Nam' as Gender,
    teamId: teams[0]?.id || 'team-1',
    role: 'Thành viên',
    parentName: '',
    parentRelationship: 'Bố',
    parentPhone: '',
    parentEmail: '',
    address: '',
    notes: ''
  });

  useEffect(() => {
    if (studentToEdit) {
      setFormData({
        fullName: studentToEdit.fullName,
        birthDate: studentToEdit.birthDate || '2015-01-01',
        gender: studentToEdit.gender || 'Nam',
        teamId: studentToEdit.teamId || teams[0]?.id || 'team-1',
        role: studentToEdit.role || 'Thành viên',
        parentName: studentToEdit.parentName || '',
        parentRelationship: studentToEdit.parentRelationship || 'Bố',
        parentPhone: studentToEdit.parentPhone || '',
        parentEmail: studentToEdit.parentEmail || '',
        address: studentToEdit.address || '',
        notes: studentToEdit.notes || ''
      });
    } else {
      setFormData({
        fullName: '',
        birthDate: '2015-01-01',
        gender: 'Nam',
        teamId: teams[0]?.id || 'team-1',
        role: 'Thành viên',
        parentName: '',
        parentRelationship: 'Bố',
        parentPhone: '',
        parentEmail: '',
        address: '',
        notes: ''
      });
    }
  }, [studentToEdit, teams, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fullName.trim()) return;

    if (studentToEdit) {
      updateStudent(studentToEdit.id, formData);
    } else {
      addStudent(formData);
    }
    onClose();
  };

  const roleOptions = [
    'Thành viên',
    'Lớp trưởng',
    'Lớp phó học tập',
    'Lớp phó văn thể',
    'Lớp phó lao động',
    'Tổ trưởng',
    'Tổ phó',
    'Thủ quỹ',
    'Sao đỏ / Cán sự'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-xl w-full shadow-2xl overflow-hidden border border-neutral-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 bg-neutral-50/50">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-neutral-900">
                {studentToEdit ? 'Chỉnh Sửa Thông Tin Học Sinh' : 'Thêm Học Sinh Mới'}
              </h3>
              <p className="text-xs text-neutral-500">
                {studentToEdit ? `Mã HS: ${studentToEdit.id}` : 'Nhập thông tin hồ sơ học sinh'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 text-neutral-400 hover:text-neutral-700 rounded-lg hover:bg-neutral-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto custom-scrollbar">
          {/* Row 1: Full name & Birthdate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                Họ và tên học sinh <span className="text-rose-500">*</span>
              </label>
              <input
                id="input-student-fullname"
                type="text"
                required
                placeholder="VD: Nguyễn Văn An"
                value={formData.fullName}
                onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                Ngày sinh
              </label>
              <input
                id="input-student-birthdate"
                type="date"
                value={formData.birthDate}
                onChange={e => setFormData({ ...formData, birthDate: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Row 2: Gender, Team, Role */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                Giới tính
              </label>
              <select
                id="select-student-gender"
                value={formData.gender}
                onChange={e => setFormData({ ...formData, gender: e.target.value as Gender })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              >
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                Tổ sinh hoạt
              </label>
              <select
                id="select-student-team"
                value={formData.teamId}
                onChange={e => setFormData({ ...formData, teamId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              >
                {teams.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 mb-1">
                Chức vụ
              </label>
              <select
                id="select-student-role"
                value={formData.role}
                onChange={e => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              >
                {roleOptions.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Section: Parent Information */}
          <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200/80 space-y-3">
            <h4 className="text-xs font-bold text-neutral-700 uppercase tracking-wide">
              Thông tin phụ huynh / Người giám hộ
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                  Họ tên phụ huynh
                </label>
                <input
                  id="input-student-parent-name"
                  type="text"
                  placeholder="VD: Nguyễn Văn Hùng"
                  value={formData.parentName}
                  onChange={e => setFormData({ ...formData, parentName: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-neutral-300 rounded-lg focus:outline-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                  Quan hệ
                </label>
                <select
                  id="select-student-parent-rel"
                  value={formData.parentRelationship}
                  onChange={e => setFormData({ ...formData, parentRelationship: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-neutral-300 rounded-lg focus:outline-blue-500"
                >
                  <option value="Bố">Bố</option>
                  <option value="Mẹ">Mẹ</option>
                  <option value="Ông">Ông</option>
                  <option value="Bà">Bà</option>
                  <option value="Người giám hộ">Người giám hộ</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                  Số điện thoại
                </label>
                <input
                  id="input-student-parent-phone"
                  type="tel"
                  placeholder="VD: 0988123456"
                  value={formData.parentPhone}
                  onChange={e => setFormData({ ...formData, parentPhone: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-neutral-300 rounded-lg focus:outline-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                  Email phụ huynh (nếu có)
                </label>
                <input
                  id="input-student-parent-email"
                  type="email"
                  placeholder="email@example.com"
                  value={formData.parentEmail}
                  onChange={e => setFormData({ ...formData, parentEmail: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-neutral-300 rounded-lg focus:outline-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 mb-1">
                  Địa chỉ thường trú
                </label>
                <input
                  id="input-student-address"
                  type="text"
                  placeholder="Số nhà, đường, quận..."
                  value={formData.address}
                  onChange={e => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-neutral-300 rounded-lg focus:outline-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-neutral-700 mb-1">
              Ghi chú riêng của GVCN (Đặc điểm tính cách, sở thích, lưu ý sức khỏe...)
            </label>
            <textarea
              id="input-student-notes"
              rows={2}
              placeholder="VD: Em hơi nhút nhát, có năng khiếu vẽ, dị ứng hải sản..."
              value={formData.notes}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition"
            >
              Hủy bỏ
            </button>
            <button
              id="submit-student-btn"
              type="submit"
              className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition"
            >
              <Save className="w-4 h-4" />
              <span>{studentToEdit ? 'Lưu Thay Đổi' : 'Lưu Học Sinh'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
