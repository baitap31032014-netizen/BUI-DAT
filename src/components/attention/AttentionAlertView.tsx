import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Student } from '../../types';
import { 
  AlertTriangle, 
  HeartHandshake, 
  PhoneCall, 
  UserCheck, 
  Sparkles, 
  Search, 
  Plus, 
  ChevronRight,
  TrendingDown,
  Clock,
  ShieldAlert,
  X
} from 'lucide-react';

export const AttentionAlertView: React.FC = () => {
  const { 
    students, 
    teams, 
    updateStudent, 
    setSelectedStudentForProfile,
    addDiaryEntry
  } = useApp();

  const [filterReason, setFilterReason] = useState<'all' | 'absence' | 'points' | 'special'>('all');
  const [selectedStudentForAction, setSelectedStudentForAction] = useState<Student | null>(null);
  const [actionType, setActionType] = useState<'call_parent' | 'mentor' | 'counseling'>('call_parent');
  const [actionNote, setActionNote] = useState('');

  // Analyze students needing attention
  const flaggedStudents = students.map(student => {
    const reasons: string[] = [];
    if (student.totalAbsences >= 3) {
      reasons.push(`Nghỉ học nhiều (${student.totalAbsences} buổi)`);
    }
    if (student.totalPoints < 0) {
      reasons.push(`Điểm thi đua âm (${student.totalPoints}đ)`);
    } else if (student.totalPoints <= 5) {
      reasons.push(`Điểm thi đua thấp (${student.totalPoints}đ)`);
    }
    if (student.isSpecialAttention) {
      reasons.push(student.attentionReason || 'Hoàn cảnh đặc biệt / Cần hỗ trợ tâm lý');
    }

    return {
      student,
      needsAttention: reasons.length > 0,
      reasons,
      hasAbsence: student.totalAbsences >= 3,
      hasLowPoints: student.totalPoints <= 5,
      isSpecial: student.isSpecialAttention
    };
  }).filter(item => item.needsAttention);

  const displayedList = flaggedStudents.filter(item => {
    if (filterReason === 'all') return true;
    if (filterReason === 'absence') return item.hasAbsence;
    if (filterReason === 'points') return item.hasLowPoints;
    if (filterReason === 'special') return item.isSpecial;
    return true;
  });

  const handleSaveAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentForAction) return;

    // Log to teacher diary
    const actionTitles = {
      call_parent: `Liên hệ phụ huynh em ${selectedStudentForAction.fullName}`,
      mentor: `Phân công bạn hỗ trợ kèm cặp em ${selectedStudentForAction.fullName}`,
      counseling: `Gặp gỡ, tư vấn tâm lý em ${selectedStudentForAction.fullName}`
    };

    addDiaryEntry({
      date: new Date().toISOString().split('T')[0],
      title: actionTitles[actionType],
      content: actionNote || 'Đã trao đổi và lên phương án theo dõi, phối hợp.',
      category: 'student_incident',
      studentIds: [selectedStudentForAction.id]
    });

    setSelectedStudentForAction(null);
    setActionNote('');
  };

  const handleToggleSpecialAttention = (student: Student) => {
    updateStudent(student.id, {
      isSpecialAttention: !student.isSpecialAttention,
      attentionReason: !student.isSpecialAttention ? 'Cần GVCN theo dõi sát sao' : ''
    });
  };

  return (
    <div id="attention-alert-view" className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-rose-600 via-red-600 to-orange-600 rounded-2xl p-6 sm:p-7 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold mb-1">
            <ShieldAlert className="w-3.5 h-3.5 text-yellow-300" />
            <span>Hệ Thống Cảnh Báo Sớm GVCN</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black">⚠️ Học Sinh Cần Quan Tâm Đặc Biệt</h2>
          <p className="text-rose-100 text-xs mt-1">
            Tự động nhận diện học sinh nghỉ học nhiều, điểm rèn luyện thấp hoặc có hoàn cảnh đặc biệt để kịp thời đồng hành
          </p>
        </div>

        <div className="bg-white/20 backdrop-blur-md px-4 py-2.5 rounded-xl text-center">
          <div className="text-2xl font-black text-white">{flaggedStudents.length}</div>
          <div className="text-[11px] text-rose-100 font-semibold uppercase">Học sinh trong danh sách</div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white p-3 rounded-2xl border border-neutral-200 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs font-bold">
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => setFilterReason('all')}
            className={`px-3 py-1.5 rounded-xl transition ${
              filterReason === 'all' ? 'bg-rose-600 text-white shadow-xs' : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            Tất cả ({flaggedStudents.length})
          </button>
          <button
            onClick={() => setFilterReason('absence')}
            className={`px-3 py-1.5 rounded-xl transition ${
              filterReason === 'absence' ? 'bg-rose-600 text-white shadow-xs' : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            Vắng nhiều ({flaggedStudents.filter(f => f.hasAbsence).length})
          </button>
          <button
            onClick={() => setFilterReason('points')}
            className={`px-3 py-1.5 rounded-xl transition ${
              filterReason === 'points' ? 'bg-rose-600 text-white shadow-xs' : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            Điểm rèn luyện thấp ({flaggedStudents.filter(f => f.hasLowPoints).length})
          </button>
          <button
            onClick={() => setFilterReason('special')}
            className={`px-3 py-1.5 rounded-xl transition ${
              filterReason === 'special' ? 'bg-rose-600 text-white shadow-xs' : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            Hoàn cảnh đặc biệt ({flaggedStudents.filter(f => f.isSpecial).length})
          </button>
        </div>
      </div>

      {/* Flagged Students List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {displayedList.map(item => {
          const team = teams.find(t => t.id === item.student.teamId);

          return (
            <div
              key={item.student.id}
              className="bg-white rounded-2xl border-2 border-rose-200 shadow-2xs hover:shadow-xs p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center text-xl font-bold shadow-inner">
                      {item.student.gender === 'Nữ' ? '👧' : '👦'}
                    </div>

                    <div>
                      <button
                        onClick={() => setSelectedStudentForProfile(item.student)}
                        className="font-bold text-base text-neutral-900 hover:text-blue-600 text-left"
                      >
                        {item.student.fullName}
                      </button>
                      <div className="text-xs text-neutral-500">
                        STT {item.student.stt} • {team?.name} • {item.student.role}
                      </div>
                    </div>
                  </div>

                  <span className={`px-2.5 py-1 rounded-xl text-xs font-black ${
                    item.student.totalPoints < 0 ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {item.student.totalPoints}đ
                  </span>
                </div>

                {/* Reasons badges */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-neutral-700 uppercase">Lý do cần quan tâm:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {item.reasons.map((r, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>{r}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Parent Contact Quick Info */}
                <div className="text-xs text-neutral-600 bg-neutral-50 p-3 rounded-xl border border-neutral-200/80 flex items-center justify-between">
                  <div>
                    <span className="font-semibold text-neutral-800">Phụ huynh: </span>
                    <span>{item.student.parentName || 'Chưa cập nhật'}</span>
                  </div>
                  {item.student.parentPhone && (
                    <a
                      href={`tel:${item.student.parentPhone}`}
                      className="font-bold text-blue-600 hover:underline flex items-center gap-1"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{item.student.parentPhone}</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-neutral-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => setSelectedStudentForAction(item.student)}
                  className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>Kế Hoạch Hỗ Trợ</span>
                </button>

                <button
                  onClick={() => handleToggleSpecialAttention(item.student)}
                  className="px-3 py-2 border border-neutral-300 hover:bg-neutral-100 text-neutral-700 rounded-xl text-xs font-semibold transition"
                  title="Bỏ đánh dấu theo dõi"
                >
                  Bỏ theo dõi
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Intervention Action Modal */}
      {selectedStudentForAction && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-neutral-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base text-neutral-900 flex items-center gap-2">
                <HeartHandshake className="w-5 h-5 text-blue-600" />
                <span>Hỗ Trợ: {selectedStudentForAction.fullName}</span>
              </h3>
              <button onClick={() => setSelectedStudentForAction(null)} className="text-neutral-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAction} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  Biện pháp can thiệp của GVCN *
                </label>
                <select
                  value={actionType}
                  onChange={e => setActionType(e.target.value as any)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl bg-white font-medium"
                >
                  <option value="call_parent">📞 Trao đổi qua điện thoại / gặp mặt Phụ huynh</option>
                  <option value="counseling">💬 Gặp riêng động viên, tư vấn tâm lý</option>
                  <option value="mentor">🤝 Phân công bạn học giỏi / Cán sự lớp kèm cặp</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  Nội dung trao đổi & kế hoạch theo dõi
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="Ghi chú nội dung đã thống nhất với phụ huynh hoặc học sinh..."
                  value={actionNote}
                  onChange={e => setActionNote(e.target.value)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl"
                />
              </div>

              <div className="p-3 bg-blue-50 rounded-xl border border-blue-200 text-blue-900 text-[11px]">
                ℹ️ Nội dung này sẽ tự động được lưu vào <strong>Sổ Nhật Ký Giáo Viên Chủ Nhiệm</strong> để theo dõi quá trình tiến bộ của học sinh!
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedStudentForAction(null)}
                  className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs"
                >
                  Lưu Vào Nhật Ký GVCN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
