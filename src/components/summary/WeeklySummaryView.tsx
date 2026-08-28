import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Presentation, 
  Trophy, 
  Crown, 
  Calendar, 
  CheckCircle, 
  AlertTriangle, 
  Sparkles, 
  Printer, 
  Users, 
  ArrowRight, 
  Award,
  ChevronRight,
  Maximize2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundEffects } from '../../utils/soundEffects';

export const WeeklySummaryView: React.FC = () => {
  const { 
    students, 
    teams, 
    settings, 
    attendanceRecords, 
    competitionRecords, 
    activities, 
    tasks,
    getLeaderboard
  } = useApp();

  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [isFullscreenMode, setIsFullscreenMode] = useState<boolean>(false);

  // Compute weekly metrics
  const topStudents = getLeaderboard('week').slice(0, 5);
  
  // Ranked teams
  const rankedTeams = teams.map(team => {
    const memberStudents = students.filter(s => s.teamId === team.id);
    const memberPoints = memberStudents.reduce((sum, s) => sum + s.totalPoints, 0);
    const bonusPoints = team.bonusPoints || 0;
    const totalScore = memberPoints + bonusPoints;

    return {
      team,
      totalScore,
      membersCount: memberStudents.length
    };
  }).sort((a, b) => b.totalScore - a.totalScore);

  // Perfect attendance students
  const perfectAttendanceStudents = students.filter(s => s.totalAbsences === 0);
  const absentStudents = students.filter(s => s.totalAbsences > 0);

  // Positive points & violations this week
  const positivePoints = competitionRecords.filter(r => r.points > 0);
  const negativePoints = competitionRecords.filter(r => r.points < 0);

  const upcomingActivities = activities.filter(a => !a.isCompleted);
  const pendingTasks = tasks.filter(t => t.status !== 'completed');

  const slides = [
    { id: 'intro', title: 'Tiết Sinh Hoạt Lớp & Đánh Giá Thi Đua Tuần' },
    { id: 'attendance', title: '1. Đánh Giá Chuyên Cần & Nề Nếp Lớp' },
    { id: 'team_ranking', title: '2. Bảng Xếp Hạng Thi Đua Giữa Các Tổ' },
    { id: 'honor_top', title: '3. Bảng Vàng Vinh Danh Học Sinh Xuất Sắc' },
    { id: 'plans', title: '4. Phương Hướng & Nhiệm Vụ Tuần Mới' }
  ];

  const handleFireConfetti = () => {
    soundEffects.playVictory();
    confetti({
      particleCount: 180,
      spread: 100,
      origin: { y: 0.5 }
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div id="weekly-summary-view" className="space-y-6">
      
      {/* Top Header */}
      <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 rounded-2xl p-6 sm:p-7 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold mb-1">
            <Presentation className="w-3.5 h-3.5 text-yellow-300" />
            <span>Sinh Hoạt Lớp 360</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black">
            📊 Tổng Kết & Trình Chiếu Sinh Hoạt Lớp
          </h2>
          <p className="text-blue-100 text-xs mt-1">
            Tổng hợp dữ liệu tự động cho tiết Sinh hoạt cuối tuần của lớp {settings.className} (GVCN: {settings.teacherName})
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-neutral-800 bg-white hover:bg-neutral-100 rounded-xl transition shadow-xs"
          >
            <Printer className="w-4 h-4 text-blue-600" />
            <span>In Báo Cáo Tuần</span>
          </button>

          <button
            onClick={handleFireConfetti}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-black text-neutral-900 bg-amber-400 hover:bg-amber-500 rounded-xl shadow-md transition transform hover:scale-105"
          >
            <Sparkles className="w-4 h-4 text-neutral-900" />
            <span>🎉 Bắn Pháo Hoa</span>
          </button>
        </div>
      </div>

      {/* Slide Navigation Tabs */}
      <div className="bg-white p-2.5 rounded-2xl border border-neutral-200 shadow-2xs flex items-center gap-2 overflow-x-auto no-scrollbar">
        {slides.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => setCurrentSlide(idx)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition shrink-0 flex items-center gap-2 ${
              currentSlide === idx
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${
              currentSlide === idx ? 'bg-white/20 text-white' : 'bg-neutral-200 text-neutral-700'
            }`}>
              {idx + 1}
            </span>
            <span>{s.title}</span>
          </button>
        ))}
      </div>

      {/* Slide Content Display Area */}
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm p-6 sm:p-8 min-h-[460px] flex flex-col justify-between">
        
        {/* SLIDE 0: INTRO */}
        {currentSlide === 0 && (
          <div className="space-y-6 text-center max-w-2xl mx-auto py-6">
            <div className="w-20 h-20 rounded-3xl bg-blue-50 text-blue-600 flex items-center justify-center text-4xl mx-auto shadow-inner border border-blue-200">
              🎓
            </div>

            <div className="space-y-2">
              <span className="px-3.5 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-black uppercase tracking-wider">
                TIẾT SINH HOẠT LỚP • {settings.schoolYear}
              </span>
              <h2 className="text-3xl sm:text-4xl font-black text-neutral-900">
                LỚP {settings.className}
              </h2>
              <p className="text-neutral-500 text-sm font-medium">
                Giáo viên chủ nhiệm: <strong>{settings.teacherName}</strong>
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
              <div className="p-3 bg-neutral-50 rounded-xl border text-center">
                <div className="text-2xl font-black text-blue-600">{students.length}</div>
                <div className="text-[11px] text-neutral-500 font-semibold">Sĩ số lớp</div>
              </div>
              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-center">
                <div className="text-2xl font-black text-emerald-700">{perfectAttendanceStudents.length}</div>
                <div className="text-[11px] text-emerald-800 font-semibold">Chuyên cần 100%</div>
              </div>
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-center">
                <div className="text-2xl font-black text-amber-700">{positivePoints.length}</div>
                <div className="text-[11px] text-amber-800 font-semibold">Lượt điểm tốt</div>
              </div>
              <div className="p-3 bg-purple-50 rounded-xl border border-purple-200 text-center">
                <div className="text-2xl font-black text-purple-700">{teams.length}</div>
                <div className="text-[11px] text-purple-800 font-semibold">Tổ thi đua</div>
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 1: ATTENDANCE */}
        {currentSlide === 1 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-black text-xl text-neutral-900 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
                <span>1. Đánh Giá Chuyên Cần & Nề Nếp Tuần</span>
              </h3>
              <span className="text-xs text-neutral-500">Tỷ lệ chuyên cần: {Math.round((perfectAttendanceStudents.length / (students.length || 1)) * 100)}%</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Tuyên dương chuyên cần */}
              <div className="bg-emerald-50/70 border border-emerald-200 p-5 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-emerald-900 font-extrabold text-sm">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>Tuyên Dương Đi Học Đầy Đủ 100% ({perfectAttendanceStudents.length} bạn)</span>
                </div>

                <div className="flex flex-wrap gap-1.5 max-h-56 overflow-y-auto custom-scrollbar">
                  {perfectAttendanceStudents.map(s => (
                    <span key={s.id} className="px-2.5 py-1 bg-white text-emerald-800 border border-emerald-200 rounded-lg text-xs font-semibold">
                      {s.fullName}
                    </span>
                  ))}
                </div>
              </div>

              {/* Học sinh vắng / muộn */}
              <div className="bg-rose-50/70 border border-rose-200 p-5 rounded-2xl space-y-3">
                <div className="flex items-center gap-2 text-rose-900 font-extrabold text-sm">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  <span>Nhắc Nhở Nghỉ Học / Đi Muộn ({absentStudents.length} bạn)</span>
                </div>

                {absentStudents.length > 0 ? (
                  <div className="space-y-2 max-h-56 overflow-y-auto custom-scrollbar">
                    {absentStudents.map(s => (
                      <div key={s.id} className="flex items-center justify-between p-2 bg-white rounded-xl border border-rose-200 text-xs">
                        <span className="font-bold text-neutral-800">{s.fullName}</span>
                        <span className="text-rose-700 font-semibold">{s.totalAbsences} buổi vắng</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-emerald-700 italic py-6 text-center">
                    Tuyệt vời! Tuần này không có học sinh nào vắng học!
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* SLIDE 2: TEAM RANKING */}
        {currentSlide === 2 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-black text-xl text-neutral-900 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" />
                <span>2. Kết Quả Thi Đua Giữa Các Tổ</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {rankedTeams.map((item, idx) => {
                const isTop1 = idx === 0;
                return (
                  <div
                    key={item.team.id}
                    className={`rounded-2xl p-5 border text-center flex flex-col justify-between space-y-3 ${
                      isTop1
                        ? 'bg-amber-50 border-amber-400 shadow-md ring-4 ring-amber-400/20'
                        : 'bg-neutral-50 border-neutral-200'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="text-3xl">
                        {idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '🏅'}
                      </div>
                      <div className="font-black text-base text-neutral-900">{item.team.name}</div>
                      <div className="text-xs text-neutral-500">{item.membersCount} thành viên</div>
                    </div>

                    <div className="text-2xl font-black text-blue-700 bg-white py-1 rounded-xl border border-neutral-200">
                      {item.totalScore} điểm
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SLIDE 3: HONOR TOP STUDENTS */}
        {currentSlide === 3 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-black text-xl text-neutral-900 flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-500" />
                <span>3. Bảng Vàng Vinh Danh Top Học Sinh Xuất Sắc Nhất</span>
              </h3>

              <button
                onClick={handleFireConfetti}
                className="px-3 py-1 bg-amber-400 hover:bg-amber-500 text-neutral-900 rounded-lg text-xs font-black shadow-xs transition"
              >
                🎉 Pháo Hoa Chúc Mừng
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {topStudents.map((item, idx) => (
                <div
                  key={item.student.id}
                  className={`p-4 rounded-2xl border text-center flex flex-col items-center justify-between space-y-2 ${
                    idx === 0
                      ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-400/30'
                      : 'bg-neutral-50 border-neutral-200'
                  }`}
                >
                  <span className="text-2xl">{idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : '🎖️'}</span>
                  <div className="font-black text-xs sm:text-sm text-neutral-900 line-clamp-1">{item.student.fullName}</div>
                  <div className="text-[11px] text-neutral-500">STT {item.student.stt}</div>
                  <div className="font-black text-sm text-blue-700 bg-white px-2.5 py-0.5 rounded-lg border border-neutral-200">
                    +{item.points}đ
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SLIDE 4: PLANS */}
        {currentSlide === 4 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-black text-xl text-neutral-900 flex items-center gap-2">
                <ArrowRight className="w-5 h-5 text-blue-600" />
                <span>4. Phương Hướng & Kế Hoạch Hoạt Động Tuần Mới</span>
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-blue-50/70 border border-blue-200 p-5 rounded-2xl space-y-3">
                <h4 className="font-bold text-xs text-blue-900 uppercase">Hoạt Động Trọng Tâm:</h4>
                <ul className="space-y-2 text-xs text-neutral-700">
                  {upcomingActivities.slice(0, 3).map(a => (
                    <li key={a.id} className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-blue-200">
                      <Calendar className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-neutral-900">{a.title}</div>
                        <div className="text-[11px] text-neutral-500">Ngày: {a.date} ({a.location || 'Tại lớp'})</div>
                      </div>
                    </li>
                  ))}
                  {upcomingActivities.length === 0 && (
                    <li className="text-neutral-400 italic">Duy trì ổn định nề nếp học tập và vệ sinh trường lớp.</li>
                  )}
                </ul>
              </div>

              <div className="bg-amber-50/70 border border-amber-200 p-5 rounded-2xl space-y-3">
                <h4 className="font-bold text-xs text-amber-900 uppercase">Nhiệm Vụ Giao Cho Ban Cán Sự & Các Tổ:</h4>
                <ul className="space-y-2 text-xs text-neutral-700">
                  {pendingTasks.slice(0, 3).map(t => (
                    <li key={t.id} className="flex items-start gap-2 bg-white p-2.5 rounded-xl border border-amber-200">
                      <CheckCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-neutral-900">{t.title}</div>
                        <div className="text-[11px] text-neutral-500">Phụ trách: {t.assignedName} (Hạn: {t.dueDate})</div>
                      </div>
                    </li>
                  ))}
                  {pendingTasks.length === 0 && (
                    <li className="text-neutral-400 italic">Tiếp tục thực hiện tốt các quy định nội quy lớp học.</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Footer Slide Controller */}
        <div className="pt-6 border-t border-neutral-100 flex items-center justify-between">
          <button
            onClick={() => setCurrentSlide(Math.max(0, currentSlide - 1))}
            disabled={currentSlide === 0}
            className="px-4 py-2 bg-neutral-100 hover:bg-neutral-200 disabled:opacity-40 text-neutral-700 rounded-xl text-xs font-bold transition"
          >
            ← Trang trước
          </button>

          <span className="text-xs font-bold text-neutral-400">
            Trang {currentSlide + 1} / {slides.length}
          </span>

          <button
            onClick={() => setCurrentSlide(Math.min(slides.length - 1, currentSlide + 1))}
            disabled={currentSlide === slides.length - 1}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition flex items-center gap-1"
          >
            <span>Trang kế tiếp</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
};
