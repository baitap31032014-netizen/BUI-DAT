import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Student } from '../../types';
import { 
  UserPlus, 
  Search, 
  Filter, 
  Download, 
  Trash2, 
  Edit, 
  Eye, 
  MoreVertical, 
  Shield, 
  Trophy, 
  AlertCircle,
  ArrowUpDown,
  Phone,
  Sparkles,
  ChevronDown
} from 'lucide-react';
import { StudentFormModal } from './StudentFormModal';
import { StudentProfileModal } from './StudentProfileModal';
import { exportStudentsList } from '../../utils/exportUtils';

export const StudentManagementView: React.FC = () => {
  const { 
    students, 
    teams, 
    deleteStudent, 
    selectedStudentForProfile, 
    setSelectedStudentForProfile,
    settings 
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTeamFilter, setSelectedTeamFilter] = useState('all');
  const [selectedGenderFilter, setSelectedGenderFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'stt' | 'name_asc' | 'name_desc' | 'points_desc' | 'absences_desc'>('stt');
  
  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [studentToEdit, setStudentToEdit] = useState<Student | null>(null);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

  // Filter & Sort logic
  const filteredStudents = useMemo(() => {
    return students.filter(student => {
      const matchSearch = 
        student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.parentPhone.includes(searchTerm) ||
        student.role.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchTeam = selectedTeamFilter === 'all' || student.teamId === selectedTeamFilter;
      const matchGender = selectedGenderFilter === 'all' || student.gender === selectedGenderFilter;

      return matchSearch && matchTeam && matchGender;
    }).sort((a, b) => {
      if (sortBy === 'stt') return a.stt - b.stt;
      if (sortBy === 'name_asc') {
        const lastNameA = a.fullName.split(' ').slice(-1)[0];
        const lastNameB = b.fullName.split(' ').slice(-1)[0];
        return lastNameA.localeCompare(lastNameB, 'vi');
      }
      if (sortBy === 'name_desc') {
        const lastNameA = a.fullName.split(' ').slice(-1)[0];
        const lastNameB = b.fullName.split(' ').slice(-1)[0];
        return lastNameB.localeCompare(lastNameA, 'vi');
      }
      if (sortBy === 'points_desc') return b.totalPoints - a.totalPoints;
      if (sortBy === 'absences_desc') return b.totalAbsences - a.totalAbsences;
      return 0;
    });
  }, [students, searchTerm, selectedTeamFilter, selectedGenderFilter, sortBy]);

  const handleDeleteConfirm = () => {
    if (studentToDelete) {
      deleteStudent(studentToDelete.id);
      setStudentToDelete(null);
    }
  };

  const handleExportExcel = () => {
    exportStudentsList(students, teams, settings.className);
  };

  return (
    <div id="student-management-view" className="space-y-5">
      
      {/* Top Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-neutral-900 flex items-center gap-2">
            <span>👨🎓 Quản Lý Danh Sách Học Sinh</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
              {students.length} học sinh
            </span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Hồ sơ học sinh lớp {settings.className} • Phân tổ, điểm thi đua và chuyên cần
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            id="export-students-excel-btn"
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 rounded-xl transition"
          >
            <Download className="w-3.5 h-3.5 text-neutral-600" />
            <span>Xuất Excel</span>
          </button>

          <button
            id="add-student-btn"
            onClick={() => {
              setStudentToEdit(null);
              setIsAddModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2 text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition transform hover:-translate-y-0.5"
          >
            <UserPlus className="w-4 h-4" />
            <span>THÊM HỌC SINH</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* Search */}
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="search-students-input"
              type="text"
              placeholder="Tìm theo tên, SĐT, chức vụ..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-neutral-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
          </div>

          {/* Filter by Team */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-neutral-500 shrink-0">Tổ:</span>
            <select
              id="filter-team-select"
              value={selectedTeamFilter}
              onChange={e => setSelectedTeamFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-xl bg-white focus:outline-blue-500"
            >
              <option value="all">Tất cả các tổ ({students.length})</option>
              {teams.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name} ({students.filter(s => s.teamId === t.id).length})
                </option>
              ))}
            </select>
          </div>

          {/* Filter by Gender */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-neutral-500 shrink-0">Giới tính:</span>
            <select
              id="filter-gender-select"
              value={selectedGenderFilter}
              onChange={e => setSelectedGenderFilter(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-xl bg-white focus:outline-blue-500"
            >
              <option value="all">Tất cả giới tính</option>
              <option value="Nam">Nam ({students.filter(s => s.gender === 'Nam').length})</option>
              <option value="Nữ">Nữ ({students.filter(s => s.gender === 'Nữ').length})</option>
            </select>
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-neutral-500 shrink-0">Sắp xếp:</span>
            <select
              id="sort-students-select"
              value={sortBy}
              onChange={e => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-xl bg-white focus:outline-blue-500 font-medium"
            >
              <option value="stt">Theo STT mặc định (1, 2, 3...)</option>
              <option value="name_asc">Theo Tên (A → Z)</option>
              <option value="name_desc">Theo Tên (Z → A)</option>
              <option value="points_desc">Điểm thi đua (Cao → Thấp)</option>
              <option value="absences_desc">Số ngày nghỉ (Nhiều → Ít)</option>
            </select>
          </div>

        </div>
      </div>

      {/* Student List Table (Desktop) & Cards (Mobile) */}
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs overflow-hidden">
        
        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4 w-12 text-center">STT</th>
                <th className="py-3.5 px-4">Họ và tên</th>
                <th className="py-3.5 px-4">Ngày sinh / Phái</th>
                <th className="py-3.5 px-4">Tổ sinh hoạt</th>
                <th className="py-3.5 px-4">Chức vụ</th>
                <th className="py-3.5 px-4">Phụ huynh & SĐT</th>
                <th className="py-3.5 px-4 text-center">Thi đua</th>
                <th className="py-3.5 px-4 text-center">Chuyên cần</th>
                <th className="py-3.5 px-4 text-right">Thao tác</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-100 text-neutral-800">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student, idx) => {
                  const team = teams.find(t => t.id === student.teamId);

                  return (
                    <tr 
                      key={student.id} 
                      className="hover:bg-blue-50/40 transition group"
                    >
                      <td className="py-3 px-4 text-center font-bold text-neutral-500">
                        {student.stt}
                      </td>

                      <td className="py-3 px-4">
                        <div 
                          onClick={() => setSelectedStudentForProfile(student)}
                          className="font-bold text-neutral-900 hover:text-blue-600 cursor-pointer flex items-center gap-2"
                        >
                          <span>{student.fullName}</span>
                          {student.badges && student.badges.length > 0 && (
                            <span className="text-amber-500 text-xs" title={`${student.badges.length} huy hiệu`}>
                              ⭐
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-neutral-400 font-mono">
                          {student.id}
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <div>{student.birthDate}</div>
                        <span className={`inline-block px-1.5 py-0.2 rounded text-[10px] font-semibold mt-0.5 ${
                          student.gender === 'Nữ' ? 'bg-pink-100 text-pink-700' : 'bg-blue-100 text-blue-700'
                        }`}>
                          {student.gender}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <span 
                            className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                            style={{ backgroundColor: team?.color || '#94a3b8' }}
                          />
                          <span className="font-semibold text-neutral-900">{team?.name || student.teamId}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          student.role === 'Lớp trưởng' ? 'bg-amber-100 text-amber-900 border border-amber-300' :
                          student.role.includes('Lớp phó') ? 'bg-purple-100 text-purple-900' :
                          student.role.includes('Tổ trưởng') ? 'bg-blue-100 text-blue-900' :
                          'bg-neutral-100 text-neutral-600'
                        }`}>
                          {student.role}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-medium text-neutral-900">
                          {student.parentName || 'Chưa cập nhật'} {student.parentRelationship ? `(${student.parentRelationship})` : ''}
                        </div>
                        {student.parentPhone && (
                          <div className="text-neutral-500 text-[11px] flex items-center gap-1 mt-0.5">
                            <Phone className="w-3 h-3 text-neutral-400" />
                            <span>{student.parentPhone}</span>
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-center">
                        <span className="font-black text-sm text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
                          {student.totalPoints}đ
                        </span>
                      </td>

                      <td className="py-3 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5 text-[11px]">
                          {student.totalAbsences > 0 ? (
                            <span className="font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded" title="Nghỉ học">
                              Vắng {student.totalAbsences}
                            </span>
                          ) : (
                            <span className="text-emerald-700 font-semibold">Tốt</span>
                          )}
                          {student.totalLates > 0 && (
                            <span className="font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded" title="Đi muộn">
                              Muộn {student.totalLates}
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            id={`view-profile-${student.id}`}
                            onClick={() => setSelectedStudentForProfile(student)}
                            className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition"
                            title="Xem hồ sơ chi tiết"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            id={`edit-student-${student.id}`}
                            onClick={() => {
                              setStudentToEdit(student);
                              setIsAddModalOpen(true);
                            }}
                            className="p-1.5 text-amber-600 hover:bg-amber-100 rounded-lg transition"
                            title="Chỉnh sửa thông tin"
                          >
                            <Edit className="w-4 h-4" />
                          </button>

                          <button
                            id={`delete-student-${student.id}`}
                            onClick={() => setStudentToDelete(student)}
                            className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg transition"
                            title="Xóa học sinh"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-neutral-400">
                    <p className="text-sm font-semibold">Không tìm thấy học sinh nào phù hợp với bộ lọc</p>
                    <p className="text-xs mt-1">Thử thay đổi từ khóa tìm kiếm hoặc lọc lại theo tổ</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {studentToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-neutral-200 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="p-2.5 bg-rose-100 rounded-xl">
                <AlertCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-extrabold text-base text-neutral-900">Xác Nhận Xóa Học Sinh</h3>
                <p className="text-xs text-neutral-500">Hành động này không thể hoàn tác</p>
              </div>
            </div>

            <p className="text-sm text-neutral-700 leading-relaxed">
              Bạn có chắc chắn muốn xóa học sinh <strong>{studentToDelete.fullName}</strong> (STT {studentToDelete.stt}, Mã: {studentToDelete.id}) khỏi danh sách lớp không?
            </p>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => setStudentToDelete(null)}
                className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition"
              >
                Hủy bỏ
              </button>
              <button
                id="confirm-delete-student-btn"
                type="button"
                onClick={handleDeleteConfirm}
                className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition"
              >
                Xác Nhận Xóa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Student Modal */}
      <StudentFormModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        studentToEdit={studentToEdit}
      />

      {/* Detailed Student Profile Modal */}
      <StudentProfileModal
        student={selectedStudentForProfile}
        onClose={() => setSelectedStudentForProfile(null)}
      />

    </div>
  );
};
