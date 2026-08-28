import React, { useState } from 'react';
import { Student } from '../../types';
import { useApp } from '../../context/AppContext';
import { 
  X, 
  User, 
  Calendar, 
  Phone, 
  Mail, 
  MapPin, 
  Trophy, 
  Clock, 
  Sparkles, 
  PlusCircle, 
  MinusCircle, 
  Award, 
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

interface StudentProfileModalProps {
  student: Student | null;
  onClose: () => void;
}

export const StudentProfileModal: React.FC<StudentProfileModalProps> = ({
  student,
  onClose
}) => {
  const { 
    teams, 
    badges, 
    competitionRecords, 
    attendanceRecords, 
    teacherNotes, 
    parentCommunications,
    addStudentPoints,
    awardBadgeToStudent,
    criteria
  } = useApp();

  const [activeTab, setActiveTab] = useState<'overview' | 'competition' | 'attendance' | 'notes'>('overview');
  const [showPointModal, setShowPointModal] = useState(false);
  const [pointType, setPointType] = useState<'positive' | 'negative'>('positive');
  const [selectedCrit, setSelectedCrit] = useState('');
  const [customPoints, setCustomPoints] = useState(2);
  const [pointNote, setPointNote] = useState('');
  const [showBadgeModal, setShowBadgeModal] = useState(false);
  const [selectedBadge, setSelectedBadge] = useState(badges[0]?.id || '');
  const [badgeReason, setBadgeReason] = useState('');

  if (!student) return null;

  const team = teams.find(t => t.id === student.teamId);
  const studentRecords = competitionRecords.filter(r => r.studentId === student.id);
  const studentAtt = attendanceRecords.filter(r => r.studentId === student.id);
  const studentNotes = teacherNotes.filter(n => n.studentId === student.id);
  const studentParentComms = parentCommunications.filter(c => c.studentId === student.id);

  // Attendance metrics
  const totalDays = studentAtt.length;
  const presentDays = studentAtt.filter(r => r.status === 'present').length;
  const absentDays = studentAtt.filter(r => r.status === 'absent').length;
  const excusedDays = studentAtt.filter(r => r.status === 'excused').length;
  const lateDays = studentAtt.filter(r => r.status === 'late').length;
  const attendanceRate = totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 100;

  // Student badges objects
  const studentBadges = (student.badges || []).map(bId => badges.find(b => b.id === bId)).filter(Boolean);

  const handleApplyPoint = (e: React.FormEvent) => {
    e.preventDefault();
    const critObj = criteria.find(c => c.name === selectedCrit);
    const pts = critObj ? critObj.points : (pointType === 'positive' ? customPoints : -customPoints);
    const critName = selectedCrit || (pointType === 'positive' ? 'Khen thưởng rèn luyện' : 'Vi phạm nội quy');
    
    addStudentPoints(student.id, critName, pts, pointNote, pointType);
    setShowPointModal(false);
    setSelectedCrit('');
    setPointNote('');
  };

  const handleAwardBadge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBadge) return;
    awardBadgeToStudent(student.id, selectedBadge, badgeReason || 'Gương mẫu rèn luyện');
    setShowBadgeModal(false);
    setBadgeReason('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden border border-neutral-200 flex flex-col max-h-[90vh]">
        
        {/* Header with Student Hero Info */}
        <div className="p-6 bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white text-2xl font-black border border-white/30 shadow-inner">
                {student.gender === 'Nữ' ? '👧' : '👦'}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-white/20 text-xs font-bold">
                    STT {student.stt}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-amber-400 text-neutral-900 text-xs font-extrabold">
                    {student.role}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-blue-500/50 text-xs font-semibold">
                    {team ? team.name : 'Chưa xếp tổ'}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-black mt-1">{student.fullName}</h2>
                <p className="text-xs text-blue-100 mt-0.5">
                  Mã HS: {student.id} • Ngày sinh: {student.birthDate} ({student.gender})
                </p>
              </div>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setPointType('positive');
                  setShowPointModal(true);
                }}
                className="flex items-center gap-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold px-3 py-2 rounded-xl shadow-xs transition"
              >
                <PlusCircle className="w-4 h-4" />
                <span>+ Điểm</span>
              </button>

              <button
                onClick={() => {
                  setPointType('negative');
                  setShowPointModal(true);
                }}
                className="flex items-center gap-1.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold px-3 py-2 rounded-xl shadow-xs transition"
              >
                <MinusCircle className="w-4 h-4" />
                <span>- Điểm</span>
              </button>

              <button
                onClick={() => setShowBadgeModal(true)}
                className="flex items-center gap-1.5 bg-amber-400 hover:bg-amber-500 text-neutral-900 text-xs font-bold px-3 py-2 rounded-xl shadow-xs transition"
              >
                <Award className="w-4 h-4" />
                <span>Huy hiệu</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1 px-6 pt-3 border-b border-neutral-200 bg-neutral-50/70 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-2.5 px-3 border-b-2 transition ${
              activeTab === 'overview'
                ? 'border-blue-600 text-blue-700 font-bold'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Hồ sơ cá nhân
          </button>
          <button
            onClick={() => setActiveTab('competition')}
            className={`pb-2.5 px-3 border-b-2 transition ${
              activeTab === 'competition'
                ? 'border-blue-600 text-blue-700 font-bold'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Lịch sử thi đua ({studentRecords.length})
          </button>
          <button
            onClick={() => setActiveTab('attendance')}
            className={`pb-2.5 px-3 border-b-2 transition ${
              activeTab === 'attendance'
                ? 'border-blue-600 text-blue-700 font-bold'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Chuyên cần ({attendanceRate}%)
          </button>
          <button
            onClick={() => setActiveTab('notes')}
            className={`pb-2.5 px-3 border-b-2 transition ${
              activeTab === 'notes'
                ? 'border-blue-600 text-blue-700 font-bold'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            Nhật ký & Phụ huynh ({studentNotes.length + studentParentComms.length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-6">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Top Stats Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl text-center">
                  <div className="text-2xl font-black text-blue-700">{student.totalPoints}</div>
                  <div className="text-xs text-blue-900 font-semibold mt-0.5">Điểm thi đua</div>
                </div>
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
                  <div className="text-2xl font-black text-emerald-700">{attendanceRate}%</div>
                  <div className="text-xs text-emerald-900 font-semibold mt-0.5">Chuyên cần</div>
                </div>
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-center">
                  <div className="text-2xl font-black text-amber-700">{student.achievementsCount}</div>
                  <div className="text-xs text-amber-900 font-semibold mt-0.5">Khen thưởng</div>
                </div>
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-center">
                  <div className="text-2xl font-black text-rose-700">{student.violationsCount}</div>
                  <div className="text-xs text-rose-900 font-semibold mt-0.5">Lần vi phạm</div>
                </div>
              </div>

              {/* Badges Collection */}
              <div className="p-4 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-xl space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wide flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>Huy hiệu & Vinh danh ({studentBadges.length})</span>
                  </h4>
                  <button
                    onClick={() => setShowBadgeModal(true)}
                    className="text-xs font-bold text-amber-800 hover:text-amber-900 underline"
                  >
                    + Trao thêm huy hiệu
                  </button>
                </div>

                {studentBadges.length > 0 ? (
                  <div className="flex flex-wrap gap-2.5">
                    {studentBadges.map(badge => (
                      <div
                        key={badge!.id}
                        className="flex items-center gap-2 px-3 py-1.5 bg-white border border-amber-300/80 rounded-xl shadow-2xs"
                      >
                        <span className="text-lg">{badge!.icon}</span>
                        <div>
                          <div className="font-bold text-xs text-neutral-900">{badge!.title}</div>
                          <div className="text-[10px] text-neutral-500">{badge!.description}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-neutral-500 italic">Học sinh chưa có huy hiệu nào.</p>
                )}
              </div>

              {/* Contact & Parent Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 space-y-3">
                  <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wide">
                    Thông tin liên lạc Phụ huynh
                  </h4>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-neutral-700">
                      <User className="w-3.5 h-3.5 text-neutral-400" />
                      <span>Phụ huynh: <strong>{student.parentName || 'Chưa cập nhật'}</strong> ({student.parentRelationship})</span>
                    </div>
                    <div className="flex items-center gap-2 text-neutral-700">
                      <Phone className="w-3.5 h-3.5 text-neutral-400" />
                      <span>Số điện thoại: <strong>{student.parentPhone || 'Chưa có'}</strong></span>
                      {student.parentPhone && (
                        <a
                          href={`tel:${student.parentPhone}`}
                          className="ml-auto text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 hover:bg-blue-100"
                        >
                          Gọi ngay
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-neutral-700">
                      <Mail className="w-3.5 h-3.5 text-neutral-400" />
                      <span>Email: {student.parentEmail || 'Chưa có'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-neutral-700">
                      <MapPin className="w-3.5 h-3.5 text-neutral-400" />
                      <span>Địa chỉ: {student.address || 'Chưa cập nhật'}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200 space-y-3">
                  <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wide">
                    Ghi chú GVCN
                  </h4>
                  <p className="text-xs text-neutral-700 bg-white p-3 rounded-lg border border-neutral-200 leading-relaxed min-h-[80px]">
                    {student.notes || 'Chưa có ghi chú đặc biệt cho học sinh này.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: COMPETITION LOG */}
          {activeTab === 'competition' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-neutral-800 uppercase">
                  Nhật ký cộng trừ điểm ({studentRecords.length} bản ghi)
                </h4>
                <div className="flex gap-2">
                  <button
                    onClick={() => { setPointType('positive'); setShowPointModal(true); }}
                    className="text-xs font-bold text-emerald-600 hover:underline"
                  >
                    + Cộng điểm
                  </button>
                  <span>•</span>
                  <button
                    onClick={() => { setPointType('negative'); setShowPointModal(true); }}
                    className="text-xs font-bold text-rose-600 hover:underline"
                  >
                    - Trừ điểm
                  </button>
                </div>
              </div>

              {studentRecords.length > 0 ? (
                <div className="space-y-2">
                  {studentRecords.map(rec => (
                    <div
                      key={rec.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                        rec.points >= 0
                          ? 'bg-emerald-50/60 border-emerald-200'
                          : 'bg-rose-50/60 border-rose-200'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className={`font-bold px-2 py-0.5 rounded text-xs ${
                          rec.points >= 0 ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                        }`}>
                          {rec.points >= 0 ? `+${rec.points}` : rec.points}đ
                        </span>
                        <div>
                          <div className="font-bold text-neutral-900">{rec.criterionName}</div>
                          {rec.note && <div className="text-neutral-600 text-[11px] mt-0.5">{rec.note}</div>}
                        </div>
                      </div>
                      <div className="text-neutral-400 text-[11px] shrink-0 font-medium">
                        {rec.date}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-neutral-400 italic text-center py-6">Chưa có bản ghi thi đua nào.</p>
              )}
            </div>
          )}

          {/* TAB 3: ATTENDANCE */}
          {activeTab === 'attendance' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-3 text-center">
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                  <div className="text-xl font-bold text-emerald-700">{presentDays}</div>
                  <div className="text-[11px] text-emerald-900">Có mặt</div>
                </div>
                <div className="p-3 bg-rose-50 rounded-xl border border-rose-200">
                  <div className="text-xl font-bold text-rose-700">{absentDays}</div>
                  <div className="text-[11px] text-rose-900">Vắng K.phép</div>
                </div>
                <div className="p-3 bg-sky-50 rounded-xl border border-sky-200">
                  <div className="text-xl font-bold text-sky-700">{excusedDays}</div>
                  <div className="text-[11px] text-sky-900">Có phép</div>
                </div>
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                  <div className="text-xl font-bold text-amber-700">{lateDays}</div>
                  <div className="text-[11px] text-amber-900">Đi muộn</div>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold text-neutral-800 uppercase">
                  Chi tiết các ngày điểm danh
                </h4>
                {studentAtt.length > 0 ? (
                  <div className="space-y-1.5">
                    {studentAtt.map(att => {
                      const statusMap = {
                        present: { text: 'Có mặt', color: 'bg-emerald-100 text-emerald-800' },
                        absent: { text: 'Vắng không phép', color: 'bg-rose-100 text-rose-800 font-bold' },
                        excused: { text: 'Nghỉ có phép', color: 'bg-sky-100 text-sky-800' },
                        late: { text: 'Đi muộn', color: 'bg-amber-100 text-amber-800 font-bold' }
                      };
                      const s = statusMap[att.status];
                      return (
                        <div key={att.id} className="flex items-center justify-between p-2.5 bg-neutral-50 rounded-lg text-xs border border-neutral-200/80">
                          <span className="font-semibold text-neutral-700">{att.date}</span>
                          <div className="flex items-center gap-2">
                            {att.note && <span className="text-[11px] text-neutral-500 italic">{att.note}</span>}
                            <span className={`px-2 py-0.5 rounded text-[11px] ${s.color}`}>
                              {s.text}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-neutral-400 italic text-center py-4">Chưa có dữ liệu điểm danh.</p>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: TEACHER NOTES & PARENT COMMS */}
          {activeTab === 'notes' && (
            <div className="space-y-4">
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-neutral-800 uppercase">
                  Nhật ký GVCN về học sinh ({studentNotes.length})
                </h4>
                {studentNotes.length > 0 ? (
                  studentNotes.map(n => (
                    <div key={n.id} className="p-3.5 bg-neutral-50 border border-neutral-200 rounded-xl space-y-1.5 text-xs">
                      <div className="flex items-center justify-between font-bold text-blue-900">
                        <span>{n.date}</span>
                        <div className="flex gap-1">
                          {n.tags?.map(t => (
                            <span key={t} className="px-1.5 py-0.2 bg-blue-100 text-blue-800 rounded text-[10px]">
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                      <p className="text-neutral-800 font-medium">Nội dung: {n.content}</p>
                      <p className="text-neutral-600">Hướng xử lý: {n.solution}</p>
                      {n.result && <p className="text-emerald-700 font-semibold">Kết quả: {n.result}</p>}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-neutral-400 italic">Chưa có nhật ký riêng cho học sinh này.</p>
                )}
              </div>

              <div className="space-y-3 pt-4 border-t border-neutral-200">
                <h4 className="text-xs font-bold text-neutral-800 uppercase">
                  Lịch sử trao đổi với phụ huynh ({studentParentComms.length})
                </h4>
                {studentParentComms.length > 0 ? (
                  studentParentComms.map(c => (
                    <div key={c.id} className="p-3.5 bg-purple-50/50 border border-purple-200 rounded-xl space-y-1.5 text-xs">
                      <div className="flex items-center justify-between font-bold text-purple-950">
                        <span>{c.date} • {c.contactMethod}</span>
                        <span className="text-purple-700 font-semibold">{c.parentName}</span>
                      </div>
                      <p className="text-neutral-800">Nội dung: {c.content}</p>
                      <p className="text-purple-900 font-semibold">Kết quả: {c.result}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-neutral-400 italic">Chưa có biên bản trao đổi phụ huynh.</p>
                )}
              </div>
            </div>
          )}

        </div>

        {/* Modal footer */}
        <div className="p-4 bg-neutral-50 border-t border-neutral-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-neutral-800 text-white rounded-xl text-xs font-bold hover:bg-neutral-900 transition"
          >
            Đóng hồ sơ
          </button>
        </div>
      </div>

      {/* Submodal: Apply Point Modal */}
      {showPointModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 border border-neutral-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-sm text-neutral-900">
                {pointType === 'positive' ? '⭐ Cộng Điểm Thi Đua' : '⚠️ Trừ Điểm Vi Phạm'} - {student.fullName}
              </h3>
              <button onClick={() => setShowPointModal(false)} className="text-neutral-400 hover:text-neutral-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplyPoint} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  Chọn tiêu chí có sẵn
                </label>
                <select
                  value={selectedCrit}
                  onChange={e => setSelectedCrit(e.target.value)}
                  className="w-full p-2 border border-neutral-300 rounded-lg"
                >
                  <option value="">-- Tiêu chí tùy chỉnh --</option>
                  {criteria
                    .filter(c => c.type === pointType)
                    .map(c => (
                      <option key={c.id} value={c.name}>
                        {c.icon || ''} {c.name} ({c.points > 0 ? `+${c.points}` : c.points}đ)
                      </option>
                    ))}
                </select>
              </div>

              {!selectedCrit && (
                <div>
                  <label className="block font-bold text-neutral-700 mb-1">
                    Số điểm {pointType === 'positive' ? 'cộng (+)' : 'trừ (-)'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={customPoints}
                    onChange={e => setCustomPoints(parseInt(e.target.value, 10) || 1)}
                    className="w-full p-2 border border-neutral-300 rounded-lg"
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  Ghi chú chi tiết (nếu có)
                </label>
                <input
                  type="text"
                  placeholder="VD: Tiết Toán bài hình học..."
                  value={pointNote}
                  onChange={e => setPointNote(e.target.value)}
                  className="w-full p-2 border border-neutral-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowPointModal(false)}
                  className="px-3 py-1.5 bg-neutral-100 text-neutral-700 rounded-lg font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className={`px-4 py-1.5 text-white font-bold rounded-lg ${
                    pointType === 'positive' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
                  }`}
                >
                  Xác nhận
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submodal: Award Badge Modal */}
      {showBadgeModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-white rounded-2xl max-w-md w-full p-5 border border-neutral-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-sm text-neutral-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Trao Huy Hiệu Vinh Danh - {student.fullName}</span>
              </h3>
              <button onClick={() => setShowBadgeModal(false)} className="text-neutral-400 hover:text-neutral-700">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAwardBadge} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  Chọn huy hiệu
                </label>
                <select
                  value={selectedBadge}
                  onChange={e => setSelectedBadge(e.target.value)}
                  className="w-full p-2 border border-neutral-300 rounded-lg"
                >
                  {badges.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.icon} {b.title} - {b.description}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  Lời khen / Lý do vinh danh
                </label>
                <textarea
                  rows={2}
                  placeholder="VD: Đã tích cực hỗ trợ các bạn trong tổ hoàn thành tốt nhiệm vụ..."
                  value={badgeReason}
                  onChange={e => setBadgeReason(e.target.value)}
                  className="w-full p-2 border border-neutral-300 rounded-lg"
                />
              </div>

              <div className="p-2.5 bg-amber-50 rounded-lg border border-amber-200 text-amber-900 text-[11px]">
                🎉 Nhận huy hiệu sẽ tự động cộng <strong>+5 điểm thi đua</strong> cho học sinh!
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowBadgeModal(false)}
                  className="px-3 py-1.5 bg-neutral-100 text-neutral-700 rounded-lg font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg"
                >
                  Trao Huy Hiệu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
