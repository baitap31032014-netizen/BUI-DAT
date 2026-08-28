import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PointCriterion, Student } from '../../types';
import { 
  Flame, 
  PlusCircle, 
  MinusCircle, 
  Sparkles, 
  Search, 
  Check, 
  History, 
  Trash2, 
  Settings, 
  Plus, 
  X,
  AlertCircle,
  Award
} from 'lucide-react';

export const CompetitionView: React.FC = () => {
  const { 
    students, 
    teams, 
    criteria, 
    addStudentPoints, 
    competitionRecords, 
    deleteCompetitionRecord,
    addCriterion,
    deleteCriterion,
    setSelectedStudentForProfile
  } = useApp();

  const [activeTab, setActiveTab] = useState<'quick' | 'criteria' | 'history'>('quick');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTeamFilter, setSelectedTeamFilter] = useState('all');
  
  // Selected student for quick action modal/flyout
  const [targetStudent, setTargetStudent] = useState<Student | null>(null);
  const [selectedCriterion, setSelectedCriterion] = useState<PointCriterion | null>(null);
  const [customScore, setCustomScore] = useState<number>(2);
  const [pointType, setPointType] = useState<'positive' | 'negative'>('positive');
  const [actionNote, setActionNote] = useState('');

  // Manage criteria modal
  const [isAddingCrit, setIsAddingCrit] = useState(false);
  const [newCritName, setNewCritName] = useState('');
  const [newCritPoints, setNewCritPoints] = useState(2);
  const [newCritType, setNewCritType] = useState<'positive' | 'negative'>('positive');
  const [newCritCategory, setNewCritCategory] = useState('Học tập');
  const [newCritIcon, setNewCritIcon] = useState('⭐');

  // Filter students
  const filteredStudents = students.filter(s => {
    const matchSearch = s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || s.stt.toString().includes(searchTerm);
    const matchTeam = selectedTeamFilter === 'all' || s.teamId === selectedTeamFilter;
    return matchSearch && matchTeam;
  });

  const handleOpenActionModal = (student: Student, type: 'positive' | 'negative') => {
    setTargetStudent(student);
    setPointType(type);
    setSelectedCriterion(null);
    setCustomScore(type === 'positive' ? 2 : 2);
    setActionNote('');
  };

  const handleExecutePoints = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetStudent) return;

    let pts = 0;
    let name = '';

    if (selectedCriterion) {
      pts = selectedCriterion.points;
      name = selectedCriterion.name;
    } else {
      pts = pointType === 'positive' ? Math.abs(customScore) : -Math.abs(customScore);
      name = pointType === 'positive' ? 'Khen thưởng rèn luyện' : 'Nhắc nhở vi phạm';
    }

    addStudentPoints(targetStudent.id, name, pts, actionNote, pointType);
    setTargetStudent(null);
  };

  const handleQuickAdd = (student: Student, pts: number, critName: string) => {
    addStudentPoints(student.id, critName, pts, '', pts >= 0 ? 'positive' : 'negative');
  };

  const handleCreateCriterion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCritName.trim()) return;

    addCriterion({
      name: newCritName,
      points: newCritType === 'positive' ? Math.abs(newCritPoints) : -Math.abs(newCritPoints),
      type: newCritType,
      category: newCritCategory,
      icon: newCritIcon
    });

    setNewCritName('');
    setIsAddingCrit(false);
  };

  return (
    <div id="competition-view" className="space-y-6">
      
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-neutral-900 flex items-center gap-2">
            <span>🔥 Thi Đua & Cộng / Trừ Điểm Học Sinh</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Ghi nhận điểm cộng (phát biểu, bài tập tốt) và điểm trừ (vi phạm) tức thì kèm âm thanh khích lệ
          </p>
        </div>

        {/* View mode switcher */}
        <div className="flex items-center gap-1.5 bg-neutral-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('quick')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'quick' ? 'bg-white text-blue-700 shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Chấm điểm học sinh
          </button>
          <button
            onClick={() => setActiveTab('criteria')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'criteria' ? 'bg-white text-blue-700 shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Bộ tiêu chí ({criteria.length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'history' ? 'bg-white text-blue-700 shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Lịch sử ({competitionRecords.length})
          </button>
        </div>
      </div>

      {/* TAB 1: QUICK POINT ENTRY */}
      {activeTab === 'quick' && (
        <div className="space-y-4">
          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-2xs flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm nhanh học sinh theo tên, STT..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-neutral-300 rounded-xl"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={selectedTeamFilter}
                onChange={e => setSelectedTeamFilter(e.target.value)}
                className="w-full sm:w-48 px-3 py-2 text-xs border border-neutral-300 rounded-xl bg-white"
              >
                <option value="all">Tất cả các tổ ({students.length})</option>
                {teams.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Student Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredStudents.map(student => {
              const team = teams.find(t => t.id === student.teamId);

              return (
                <div
                  key={student.id}
                  className="bg-white rounded-2xl border border-neutral-200/90 shadow-2xs hover:shadow-xs hover:border-blue-300 transition p-4.5 flex flex-col justify-between space-y-4"
                >
                  {/* Top info */}
                  <div className="flex items-start justify-between gap-2">
                    <div 
                      onClick={() => setSelectedStudentForProfile(student)}
                      className="cursor-pointer"
                    >
                      <div className="flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-neutral-100 text-neutral-700 font-bold text-[10px] flex items-center justify-center">
                          {student.stt}
                        </span>
                        <span className="font-bold text-sm text-neutral-900 hover:text-blue-600">
                          {student.fullName}
                        </span>
                      </div>
                      <div className="text-[11px] text-neutral-500 mt-0.5 flex items-center gap-1.5">
                        <span 
                          className="w-2 h-2 rounded-full" 
                          style={{ backgroundColor: team?.color || '#94a3b8' }}
                        />
                        <span>{team?.name.split('-')[0].trim()} • {student.role}</span>
                      </div>
                    </div>

                    {/* Total points pill */}
                    <div className="text-right">
                      <div className="text-base font-black text-blue-700 bg-blue-50 px-2 py-0.5 rounded-lg border border-blue-200 inline-block">
                        {student.totalPoints}đ
                      </div>
                    </div>
                  </div>

                  {/* 1-Click Quick Buttons */}
                  <div className="space-y-2 pt-1 border-t border-neutral-100">
                    <div className="flex items-center justify-between text-[11px] font-bold text-neutral-500">
                      <span>Cộng nhanh</span>
                      <span>Trừ nhanh</span>
                    </div>

                    <div className="flex items-center justify-between gap-1.5">
                      {/* Positive Quick Buttons */}
                      <div className="flex items-center gap-1">
                        <button
                          id={`quick-plus-1-${student.id}`}
                          onClick={() => handleQuickAdd(student, 1, 'Phát biểu đúng')}
                          className="px-2 py-1 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 font-bold rounded-lg text-xs border border-emerald-200 transition"
                          title="Phát biểu (+1đ)"
                        >
                          +1
                        </button>
                        <button
                          id={`quick-plus-2-${student.id}`}
                          onClick={() => handleQuickAdd(student, 2, 'Làm bài tập tốt / Điểm cao')}
                          className="px-2 py-1 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 font-bold rounded-lg text-xs border border-emerald-200 transition"
                          title="Làm bài tốt (+2đ)"
                        >
                          +2
                        </button>
                        <button
                          id={`quick-plus-5-${student.id}`}
                          onClick={() => handleQuickAdd(student, 5, 'Thành tích xuất sắc')}
                          className="px-2 py-1 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-700 font-bold rounded-lg text-xs border border-emerald-200 transition"
                          title="Khen thưởng (+5đ)"
                        >
                          +5
                        </button>
                      </div>

                      {/* Negative Quick Buttons */}
                      <div className="flex items-center gap-1">
                        <button
                          id={`quick-minus-1-${student.id}`}
                          onClick={() => handleQuickAdd(student, -1, 'Mất trật tự / Nhắc nhở')}
                          className="px-2 py-1 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 font-bold rounded-lg text-xs border border-rose-200 transition"
                          title="Nhắc nhở (-1đ)"
                        >
                          -1
                        </button>
                        <button
                          id={`quick-minus-2-${student.id}`}
                          onClick={() => handleQuickAdd(student, -2, 'Không làm bài tập / Quên sách')}
                          className="px-2 py-1 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 font-bold rounded-lg text-xs border border-rose-200 transition"
                          title="Không làm bài (-2đ)"
                        >
                          -2
                        </button>
                      </div>
                    </div>

                    {/* Detailed Points Button */}
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={() => handleOpenActionModal(student, 'positive')}
                        className="flex-1 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition shadow-2xs"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>+ Chọn tiêu chí</span>
                      </button>
                      <button
                        onClick={() => handleOpenActionModal(student, 'negative')}
                        className="flex-1 py-1.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition shadow-2xs"
                      >
                        <MinusCircle className="w-3.5 h-3.5" />
                        <span>- Báo lỗi</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: CRITERIA MANAGEMENT */}
      {activeTab === 'criteria' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-neutral-800 uppercase">
              Danh Mục Tiêu Chí Thi Đua Đang Áp Dụng ({criteria.length})
            </h3>

            <button
              onClick={() => setIsAddingCrit(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Tiêu Chí Mới</span>
            </button>
          </div>

          {/* Add Criteria Modal / Form */}
          {isAddingCrit && (
            <form onSubmit={handleCreateCriterion} className="bg-blue-50 border border-blue-200 p-4.5 rounded-2xl space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-xs text-blue-950 uppercase">Tạo Tiêu Chí Thi Đua Mới</h4>
                <button type="button" onClick={() => setIsAddingCrit(false)} className="text-neutral-400">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Tên tiêu chí *</label>
                  <input
                    type="text"
                    required
                    placeholder="VD: Tham gia phong trào 20/11"
                    value={newCritName}
                    onChange={e => setNewCritName(e.target.value)}
                    className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Loại</label>
                  <select
                    value={newCritType}
                    onChange={e => setNewCritType(e.target.value as any)}
                    className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
                  >
                    <option value="positive">Cộng điểm (+)</option>
                    <option value="negative">Trừ điểm (-)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Số điểm ({newCritType === 'positive' ? '+' : '-'})</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={newCritPoints}
                    onChange={e => setNewCritPoints(parseInt(e.target.value, 10) || 1)}
                    className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block font-bold text-neutral-700 mb-1">Biểu tượng Icon</label>
                  <select
                    value={newCritIcon}
                    onChange={e => setNewCritIcon(e.target.value)}
                    className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
                  >
                    <option value="⭐">⭐ Ngôi sao</option>
                    <option value="🙋">🙋 Giơ tay</option>
                    <option value="📚">📚 Sách vở</option>
                    <option value="🤝">🤝 Giúp đỡ</option>
                    <option value="🧹">🧹 Lao động</option>
                    <option value="🏆">🏆 Giải thưởng</option>
                    <option value="⚠️">⚠️ Cảnh báo</option>
                    <option value="🤫">🤫 Mất trật tự</option>
                    <option value="⏰">⏰ Đi muộn</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingCrit(false)}
                  className="px-3 py-1.5 bg-neutral-200 text-neutral-700 rounded-lg text-xs"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-blue-600 text-white font-bold rounded-lg text-xs"
                >
                  Lưu Tiêu Chí
                </button>
              </div>
            </form>
          )}

          {/* Criteria Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Positive Criteria */}
            <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs space-y-3">
              <h4 className="font-bold text-xs text-emerald-800 uppercase flex items-center gap-1.5">
                <PlusCircle className="w-4 h-4 text-emerald-600" />
                <span>Tiêu chí Khen Thưởng & Điểm Cộng (+)</span>
              </h4>

              <div className="space-y-2">
                {criteria.filter(c => c.type === 'positive').map(crit => (
                  <div
                    key={crit.id}
                    className="flex items-center justify-between p-2.5 bg-emerald-50/50 border border-emerald-200 rounded-xl text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">{crit.icon || '⭐'}</span>
                      <div>
                        <span className="font-bold text-neutral-900">{crit.name}</span>
                        <span className="text-[10px] text-neutral-500 block">{crit.category}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-black text-emerald-700 bg-white px-2 py-0.5 rounded border border-emerald-300">
                        +{crit.points}đ
                      </span>
                      <button
                        onClick={() => deleteCriterion(crit.id)}
                        className="text-neutral-400 hover:text-rose-600 p-1"
                        title="Xóa tiêu chí"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Negative Criteria */}
            <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs space-y-3">
              <h4 className="font-bold text-xs text-rose-800 uppercase flex items-center gap-1.5">
                <MinusCircle className="w-4 h-4 text-rose-600" />
                <span>Tiêu chí Nhắc Nhở & Điểm Trừ (-)</span>
              </h4>

              <div className="space-y-2">
                {criteria.filter(c => c.type === 'negative').map(crit => (
                  <div
                    key={crit.id}
                    className="flex items-center justify-between p-2.5 bg-rose-50/50 border border-rose-200 rounded-xl text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-base">{crit.icon || '⚠️'}</span>
                      <div>
                        <span className="font-bold text-neutral-900">{crit.name}</span>
                        <span className="text-[10px] text-neutral-500 block">{crit.category}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-black text-rose-700 bg-white px-2 py-0.5 rounded border border-rose-300">
                        {crit.points}đ
                      </span>
                      <button
                        onClick={() => deleteCriterion(crit.id)}
                        className="text-neutral-400 hover:text-rose-600 p-1"
                        title="Xóa tiêu chí"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: COMPETITION HISTORY LOG */}
      {activeTab === 'history' && (
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-neutral-900">
              Nhật Ký Cộng Trừ Điểm Gần Đây ({competitionRecords.length} sự kiện)
            </h3>
            <span className="text-xs text-neutral-400">Tự động lưu vào hệ thống</span>
          </div>

          {competitionRecords.length > 0 ? (
            <div className="space-y-2">
              {competitionRecords.map(record => {
                const student = students.find(s => s.id === record.studentId);
                const isPos = record.points >= 0;

                return (
                  <div
                    key={record.id}
                    className={`flex items-center justify-between p-3 rounded-xl border text-xs ${
                      isPos ? 'bg-emerald-50/60 border-emerald-200' : 'bg-rose-50/60 border-rose-200'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-1 rounded-lg font-black text-xs ${
                        isPos ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                      }`}>
                        {isPos ? `+${record.points}` : record.points}đ
                      </span>

                      <div>
                        <div className="font-bold text-neutral-900">
                          {student?.fullName || 'Học sinh'} ({student ? `STT ${student.stt}` : ''})
                          <span className="font-normal text-neutral-600 ml-2">— {record.criterionName}</span>
                        </div>
                        {record.note && (
                          <div className="text-[11px] text-neutral-500 mt-0.5">{record.note}</div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-neutral-400 text-[11px] font-medium">{record.date}</span>
                      <button
                        onClick={() => deleteCompetitionRecord(record.id)}
                        className="text-neutral-400 hover:text-rose-600 p-1"
                        title="Xóa / Hoàn tác bản ghi này"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-12 text-center text-neutral-400 text-xs italic">
              Chưa có sự kiện cộng trừ điểm nào được ghi nhận.
            </div>
          )}
        </div>
      )}

      {/* Points Action Modal */}
      {targetStudent && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-neutral-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h3 className="font-extrabold text-base text-neutral-900">
                  {pointType === 'positive' ? '⭐ Ghi Nhận Điểm Cộng (+)' : '⚠️ Ghi Nhận Vi Phạm (-)'}
                </h3>
                <p className="text-xs text-neutral-500">
                  Học sinh: <strong>{targetStudent.fullName}</strong> (STT {targetStudent.stt})
                </p>
              </div>
              <button onClick={() => setTargetStudent(null)} className="text-neutral-400 hover:text-neutral-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleExecutePoints} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  Chọn tiêu chí có sẵn
                </label>
                <div className="space-y-1.5 max-h-44 overflow-y-auto custom-scrollbar p-1">
                  {criteria
                    .filter(c => c.type === pointType)
                    .map(crit => (
                      <div
                        key={crit.id}
                        onClick={() => setSelectedCriterion(crit)}
                        className={`p-2 rounded-xl border flex items-center justify-between cursor-pointer transition ${
                          selectedCriterion?.id === crit.id
                            ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500 font-bold'
                            : 'bg-neutral-50 border-neutral-200 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span>{crit.icon || '⭐'}</span>
                          <span>{crit.name}</span>
                        </div>
                        <span className={`font-black ${pointType === 'positive' ? 'text-emerald-600' : 'text-rose-600'}`}>
                          {crit.points > 0 ? `+${crit.points}` : crit.points}đ
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              {!selectedCriterion && (
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">
                    Nhập số điểm tự do ({pointType === 'positive' ? '+' : '-'})
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={customScore}
                    onChange={e => setCustomScore(parseInt(e.target.value, 10) || 1)}
                    className="w-full p-2.5 border border-neutral-300 rounded-xl font-bold"
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-neutral-700 mb-1">Ghi chú cụ thể</label>
                <input
                  type="text"
                  placeholder="VD: Tiết 3 môn Văn, bài số 4..."
                  value={actionNote}
                  onChange={e => setActionNote(e.target.value)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-neutral-200">
                <button
                  type="button"
                  onClick={() => setTargetStudent(null)}
                  className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 text-white font-bold rounded-xl shadow-xs transition ${
                    pointType === 'positive' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  Xác Nhận Điểm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
