import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Team, Student } from '../../types';
import { 
  Shield, 
  Plus, 
  Edit2, 
  Trash2, 
  Users, 
  Trophy, 
  ArrowRightLeft, 
  PlusCircle, 
  MinusCircle, 
  Check, 
  X,
  Sparkles
} from 'lucide-react';

export const TeamManagementView: React.FC = () => {
  const { 
    teams, 
    students, 
    addTeam, 
    updateTeam, 
    deleteTeam, 
    moveStudentToTeam, 
    adjustTeamBonusPoints, 
    getTeamTotalScore,
    setSelectedStudentForProfile
  } = useApp();

  const [isAddingTeam, setIsAddingTeam] = useState(false);
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamColor, setNewTeamColor] = useState('#3b82f6');
  const [newTeamDesc, setNewTeamDesc] = useState('');

  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState('');
  const [editDesc, setEditDesc] = useState('');

  // Moving student
  const [movingStudentId, setMovingStudentId] = useState<string | null>(null);
  const [targetTeamId, setTargetTeamId] = useState('');

  // Point adjustment modal for team
  const [adjustPointTeam, setAdjustPointTeam] = useState<Team | null>(null);
  const [teamPointsChange, setTeamPointsChange] = useState<number>(5);
  const [teamPointReason, setTeamPointReason] = useState('');
  const [isDeduct, setIsDeduct] = useState(false);

  const predefinedColors = [
    '#2563eb', // Blue
    '#ea580c', // Orange
    '#16a34a', // Green
    '#9333ea', // Purple
    '#e11d48', // Rose
    '#0891b2', // Cyan
    '#d97706', // Amber
    '#4f46e5'  // Indigo
  ];

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName.trim()) return;
    addTeam(newTeamName, newTeamColor, newTeamDesc);
    setNewTeamName('');
    setNewTeamDesc('');
    setIsAddingTeam(false);
  };

  const startEditTeam = (team: Team) => {
    setEditingTeamId(team.id);
    setEditName(team.name);
    setEditColor(team.color);
    setEditDesc(team.description || '');
  };

  const handleSaveEdit = (id: string) => {
    updateTeam(id, {
      name: editName,
      color: editColor,
      description: editDesc
    });
    setEditingTeamId(null);
  };

  const handleApplyTeamPoints = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustPointTeam) return;
    const finalPoints = isDeduct ? -Math.abs(teamPointsChange) : Math.abs(teamPointsChange);
    adjustTeamBonusPoints(adjustPointTeam.id, finalPoints, teamPointReason || (isDeduct ? 'Trừ điểm tổ' : 'Cộng điểm tổ'));
    setAdjustPointTeam(null);
    setTeamPointReason('');
  };

  const handleMoveStudent = (studentId: string, toTeamId: string) => {
    moveStudentToTeam(studentId, toTeamId);
    setMovingStudentId(null);
  };

  return (
    <div id="teams-management-view" className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-neutral-900 flex items-center gap-2">
            <span>🛡️ Quản Lý & Chia Tổ Học Sinh</span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-100 text-blue-800">
              {teams.length} tổ
            </span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Phân bổ học sinh vào các tổ, tùy chỉnh màu sắc đại diện và điểm thi đua tập thể
          </p>
        </div>

        <button
          id="create-team-btn"
          onClick={() => setIsAddingTeam(true)}
          className="flex items-center gap-2 px-4 py-2 text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition"
        >
          <Plus className="w-4 h-4" />
          <span>TẠO THÊM TỔ MỚI</span>
        </button>
      </div>

      {/* Add Team Modal / Collapse */}
      {isAddingTeam && (
        <form onSubmit={handleCreateTeam} className="bg-blue-50/70 border border-blue-200 p-5 rounded-2xl space-y-4 shadow-xs">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-blue-950 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-600" />
              <span>Tạo Tổ Thi Đua Mới</span>
            </h3>
            <button
              type="button"
              onClick={() => setIsAddingTeam(false)}
              className="text-neutral-400 hover:text-neutral-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-neutral-700 mb-1">Tên tổ *</label>
              <input
                id="input-team-name"
                type="text"
                required
                placeholder="VD: Tổ 5 - Chiến Binh"
                value={newTeamName}
                onChange={e => setNewTeamName(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl focus:outline-blue-500"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Màu đại diện</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={newTeamColor}
                  onChange={e => setNewTeamColor(e.target.value)}
                  className="w-10 h-8 rounded-lg cursor-pointer border border-neutral-300"
                />
                <div className="flex gap-1.5 flex-wrap">
                  {predefinedColors.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewTeamColor(c)}
                      className={`w-6 h-6 rounded-full border ${newTeamColor === c ? 'ring-2 ring-blue-500 scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Khẩu hiệu / Mô tả</label>
              <input
                type="text"
                placeholder="VD: Sáng tạo, quyết tâm, kỷ luật..."
                value={newTeamDesc}
                onChange={e => setNewTeamDesc(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl focus:outline-blue-500"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAddingTeam(false)}
              className="px-3 py-1.5 bg-neutral-200 text-neutral-700 rounded-xl text-xs font-semibold"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-2xs"
            >
              Tạo Tổ
            </button>
          </div>
        </form>
      )}

      {/* Grid of Teams */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {teams.map(team => {
          const teamStudents = students.filter(s => s.teamId === team.id);
          const totalTeamPoints = getTeamTotalScore(team.id);
          const maleCount = teamStudents.filter(s => s.gender === 'Nam').length;
          const femaleCount = teamStudents.filter(s => s.gender === 'Nữ').length;
          const isEditing = editingTeamId === team.id;

          return (
            <div
              key={team.id}
              className="bg-white rounded-2xl border border-neutral-200 shadow-2xs overflow-hidden flex flex-col"
            >
              {/* Card Header */}
              <div 
                className="p-4.5 text-white flex items-center justify-between gap-3"
                style={{ backgroundColor: team.color }}
              >
                {!isEditing ? (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center font-black text-lg border border-white/30">
                      🛡️
                    </div>
                    <div>
                      <h3 className="font-extrabold text-base tracking-tight">{team.name}</h3>
                      <p className="text-white/80 text-xs">
                        {team.description || 'Chưa có khẩu hiệu'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center gap-2 text-xs">
                    <input
                      type="text"
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="px-2 py-1 bg-white text-neutral-900 rounded font-bold text-xs"
                    />
                    <input
                      type="color"
                      value={editColor}
                      onChange={e => setEditColor(e.target.value)}
                      className="w-7 h-7 rounded"
                    />
                    <input
                      type="text"
                      placeholder="Mô tả"
                      value={editDesc}
                      onChange={e => setEditDesc(e.target.value)}
                      className="px-2 py-1 bg-white text-neutral-900 rounded text-xs flex-1"
                    />
                    <button
                      onClick={() => handleSaveEdit(team.id)}
                      className="p-1 bg-white text-blue-600 rounded font-bold"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => {
                      setIsDeduct(false);
                      setAdjustPointTeam(team);
                    }}
                    className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-white text-xs font-bold flex items-center gap-1 transition"
                    title="Cộng/Trừ điểm trực tiếp cho cả tổ"
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Điểm tổ</span>
                  </button>

                  <button
                    onClick={() => startEditTeam(team)}
                    className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg text-white transition"
                    title="Đổi tên / màu"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>

                  {teams.length > 1 && (
                    <button
                      onClick={() => deleteTeam(team.id)}
                      className="p-1.5 bg-white/20 hover:bg-rose-500/80 rounded-lg text-white transition"
                      title="Xóa tổ"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Stats Bar */}
              <div className="px-5 py-3 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3 text-neutral-600 font-medium">
                  <span>Sĩ số: <strong className="text-neutral-900">{teamStudents.length} bạn</strong></span>
                  <span>(👦 {maleCount} • 👧 {femaleCount})</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-neutral-500">Tổng điểm thi đua:</span>
                  <span className="font-black text-sm text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    {totalTeamPoints} điểm
                  </span>
                </div>
              </div>

              {/* Student Members in this Team */}
              <div className="p-4 flex-1 space-y-2 max-h-72 overflow-y-auto custom-scrollbar">
                {teamStudents.length > 0 ? (
                  teamStudents.map((student, idx) => (
                    <div
                      key={student.id}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-white hover:bg-blue-50/50 border border-neutral-200/70 transition group text-xs"
                    >
                      <div 
                        onClick={() => setSelectedStudentForProfile(student)}
                        className="flex items-center gap-2.5 cursor-pointer min-w-0"
                      >
                        <span className="w-5 h-5 rounded-full bg-neutral-100 text-neutral-600 font-bold flex items-center justify-center text-[10px] shrink-0">
                          {idx + 1}
                        </span>
                        <div className="truncate">
                          <span className="font-bold text-neutral-900 hover:text-blue-600 truncate block">
                            {student.fullName}
                          </span>
                          <span className="text-[10px] text-neutral-400">
                            {student.role} • {student.totalPoints}đ
                          </span>
                        </div>
                      </div>

                      {/* Quick Move Student to another team */}
                      <div className="flex items-center gap-1 shrink-0">
                        {movingStudentId === student.id ? (
                          <div className="flex items-center gap-1">
                            <select
                              value={targetTeamId}
                              onChange={e => {
                                setTargetTeamId(e.target.value);
                                if (e.target.value) handleMoveStudent(student.id, e.target.value);
                              }}
                              className="text-[11px] p-1 border rounded bg-white"
                            >
                              <option value="">Chọn tổ đến...</option>
                              {teams.filter(t => t.id !== team.id).map(t => (
                                <option key={t.id} value={t.id}>{t.name}</option>
                              ))}
                            </select>
                            <button
                              onClick={() => setMovingStudentId(null)}
                              className="text-neutral-400 p-1"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setMovingStudentId(student.id);
                              setTargetTeamId('');
                            }}
                            className="text-neutral-400 hover:text-blue-600 p-1 rounded hover:bg-neutral-100 transition flex items-center gap-1 text-[11px]"
                            title="Chuyển tổ"
                          >
                            <ArrowRightLeft className="w-3 h-3" />
                            <span className="hidden sm:inline">Chuyển</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center text-neutral-400 text-xs italic">
                    Tổ này chưa có học sinh nào.
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Team Point Adjustment Modal */}
      {adjustPointTeam && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-neutral-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-sm text-neutral-900 flex items-center gap-2">
                <Trophy className="w-4 h-4 text-amber-500" />
                <span>Điều Chỉnh Điểm Tập Thể - {adjustPointTeam.name}</span>
              </h3>
              <button onClick={() => setAdjustPointTeam(null)} className="text-neutral-400 hover:text-neutral-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplyTeamPoints} className="space-y-4 text-xs">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setIsDeduct(false)}
                  className={`flex-1 py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 border ${
                    !isDeduct ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-neutral-50 text-neutral-700 border-neutral-200'
                  }`}
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Cộng Điểm (+)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsDeduct(true)}
                  className={`flex-1 py-2 rounded-xl font-bold flex items-center justify-center gap-1.5 border ${
                    isDeduct ? 'bg-rose-600 text-white border-rose-600' : 'bg-neutral-50 text-neutral-700 border-neutral-200'
                  }`}
                >
                  <MinusCircle className="w-4 h-4" />
                  <span>Trừ Điểm (-)</span>
                </button>
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1">Số điểm điều chỉnh</label>
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={teamPointsChange}
                  onChange={e => setTeamPointsChange(parseInt(e.target.value, 10) || 1)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl text-sm font-bold"
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1">Lý do / Tiêu chí ghi nhận</label>
                <input
                  type="text"
                  placeholder="VD: Trực nhật xuất sắc tuần 1, Tham gia văn nghệ giải Nhất..."
                  value={teamPointReason}
                  onChange={e => setTeamPointReason(e.target.value)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjustPointTeam(null)}
                  className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className={`px-5 py-2 text-white font-bold rounded-xl shadow-xs ${
                    !isDeduct ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  Xác Nhận {!isDeduct ? `+${teamPointsChange}` : `-${teamPointsChange}`} Điểm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
