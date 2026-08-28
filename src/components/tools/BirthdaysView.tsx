import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Student } from '../../types';
import { 
  Cake, 
  Sparkles, 
  Calendar, 
  Gift, 
  Crown, 
  Heart, 
  Presentation, 
  X,
  Music
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundEffects } from '../../utils/soundEffects';

export const BirthdaysView: React.FC = () => {
  const { students, teams, settings, setSelectedStudentForProfile } = useApp();

  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth() + 1);
  const [celebratingStudent, setCelebratingStudent] = useState<Student | null>(null);

  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentDay = now.getDate();

  // Group students by month
  const studentsByMonth: Record<number, { student: Student; day: number; daysUntil: number; isToday: boolean }[]> = {};
  for (let m = 1; m <= 12; m++) {
    studentsByMonth[m] = [];
  }

  students.forEach(student => {
    if (!student.birthDate) return;
    const parts = student.birthDate.split('-');
    const m = parseInt(parts[1], 10);
    const d = parseInt(parts[2], 10);

    if (m >= 1 && m <= 12) {
      let thisYearBday = new Date(now.getFullYear(), m - 1, d);
      if (thisYearBday < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
        thisYearBday.setFullYear(now.getFullYear() + 1);
      }
      const diff = thisYearBday.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      const daysUntil = Math.ceil(diff / (1000 * 60 * 60 * 24));
      const isToday = m === currentMonth && d === currentDay;

      studentsByMonth[m].push({
        student,
        day: d,
        daysUntil,
        isToday
      });
    }
  });

  // Sort each month by day
  for (let m = 1; m <= 12; m++) {
    studentsByMonth[m].sort((a, b) => a.day - b.day);
  }

  // Celebration trigger
  const handleOpenCelebration = (student: Student) => {
    setCelebratingStudent(student);
    soundEffects.playVictory();
    confetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.5 }
    });
  };

  const monthsList = [
    'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
    'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
  ];

  return (
    <div id="birthdays-view" className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 rounded-2xl p-6 sm:p-7 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold mb-1">
            <Gift className="w-3.5 h-3.5 text-yellow-200" />
            <span>Gắn Kết Yêu Thương Lớp Học</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black">🎂 Lịch Sinh Nhật Học Sinh</h2>
          <p className="text-pink-100 text-xs mt-1">
            Theo dõi ngày sinh nhật của từng bạn, gửi lời chúc mừng ấm áp và trình chiếu thiệp chúc mừng sinh nhật
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-bold">
          <Calendar className="w-4 h-4 text-amber-200" />
          <span>Hôm nay: {currentDay}/{currentMonth}/{now.getFullYear()}</span>
        </div>
      </div>

      {/* 12 Months Selector Buttons */}
      <div className="bg-white p-3.5 rounded-2xl border border-neutral-200 shadow-2xs">
        <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-2 text-xs font-bold">
          {monthsList.map((monthName, idx) => {
            const mNum = idx + 1;
            const count = studentsByMonth[mNum].length;
            const isSelected = selectedMonth === mNum;
            const isCurrent = currentMonth === mNum;

            return (
              <button
                key={mNum}
                onClick={() => setSelectedMonth(mNum)}
                className={`py-2 px-1 rounded-xl transition flex flex-col items-center justify-center gap-0.5 ${
                  isSelected
                    ? 'bg-pink-600 text-white shadow-xs'
                    : isCurrent
                    ? 'bg-pink-50 text-pink-700 border border-pink-300'
                    : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <span>T{mNum}</span>
                <span className={`text-[10px] ${isSelected ? 'text-pink-200' : 'text-neutral-400'}`}>
                  {count} bạn
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Month Birthdays View */}
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-6 space-y-4">
        <div className="flex items-center justify-between border-b pb-4">
          <div className="flex items-center gap-2">
            <Cake className="w-5 h-5 text-pink-600" />
            <h3 className="font-extrabold text-base text-neutral-900">
              Danh Sách Sinh Nhật {monthsList[selectedMonth - 1]} ({studentsByMonth[selectedMonth].length} bạn)
            </h3>
          </div>

          <span className="text-xs text-neutral-400 font-medium">Lớp {settings.className}</span>
        </div>

        {studentsByMonth[selectedMonth].length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {studentsByMonth[selectedMonth].map(item => {
              const team = teams.find(t => t.id === item.student.teamId);

              return (
                <div
                  key={item.student.id}
                  className={`p-4.5 rounded-2xl border flex flex-col justify-between space-y-3 transition ${
                    item.isToday
                      ? 'bg-gradient-to-br from-pink-50 to-amber-50 border-pink-400 shadow-md ring-2 ring-pink-400/30'
                      : 'bg-neutral-50 hover:bg-white border-neutral-200/80 shadow-2xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl font-bold shadow-inner ${
                        item.isToday ? 'bg-pink-500 text-white animate-bounce' : 'bg-white border border-neutral-200'
                      }`}>
                        {item.isToday ? '🎉' : item.student.gender === 'Nữ' ? '👧' : '👦'}
                      </div>

                      <div>
                        <div 
                          onClick={() => setSelectedStudentForProfile(item.student)}
                          className="font-bold text-sm text-neutral-900 hover:text-blue-600 cursor-pointer"
                        >
                          {item.student.fullName}
                        </div>
                        <div className="text-xs text-neutral-500 mt-0.5">
                          STT {item.student.stt} • {team?.name}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-black text-pink-600">
                        {String(item.day).padStart(2, '0')}/{String(selectedMonth).padStart(2, '0')}
                      </div>
                      <div className="text-[10px] text-neutral-400">
                        {item.isToday ? 'Hôm nay!' : `còn ${item.daysUntil} ngày`}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-neutral-200/60 flex items-center justify-between">
                    <span className="text-[11px] text-neutral-500 italic">
                      {item.student.notes || 'Chúc em luôn chăm ngoan, học giỏi!'}
                    </span>

                    <button
                      onClick={() => handleOpenCelebration(item.student)}
                      className="px-3 py-1 bg-pink-600 hover:bg-pink-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-2xs"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>Thiệp chúc mừng</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center text-neutral-400 text-xs italic">
            Không có sinh nhật của học sinh nào trong tháng này.
          </div>
        )}
      </div>

      {/* Birthday Greeting Card Modal for Classroom Projector */}
      {celebratingStudent && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md">
          <div className="bg-gradient-to-br from-pink-500 via-rose-500 to-amber-500 rounded-3xl max-w-xl w-full p-8 text-white shadow-2xl text-center space-y-6 relative overflow-hidden border-4 border-white/30 animate-fade-in">
            
            {/* Close button */}
            <button
              onClick={() => setCelebratingStudent(null)}
              className="absolute top-4 right-4 p-2 text-white/80 hover:text-white rounded-full hover:bg-white/20"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="text-6xl animate-bounce">🎂</div>

            <div className="space-y-2">
              <div className="inline-block px-4 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black tracking-widest uppercase">
                HAPPY BIRTHDAY • CHÚC MỪNG SINH NHẬT
              </div>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white drop-shadow-md">
                {celebratingStudent.fullName}
              </h2>
              <p className="text-pink-100 text-sm font-semibold">
                Lớp {settings.className} • Ngày {celebratingStudent.birthDate}
              </p>
            </div>

            <div className="p-5 bg-white/15 backdrop-blur-md rounded-2xl border border-white/30 text-white text-sm leading-relaxed max-w-md mx-auto">
              🌸 Thầy/Cô và toàn thể tập thể lớp {settings.className} chúc em luôn vui vẻ, mạnh khỏe, đạt nhiều hoa điểm 10 và luôn là niềm tự hào của gia đình và thầy cô! 🎉
            </div>

            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  soundEffects.playVictory();
                  confetti({ particleCount: 200, spread: 100, origin: { y: 0.6 } });
                }}
                className="px-6 py-2.5 bg-white text-pink-900 font-black text-xs rounded-xl shadow-lg hover:bg-pink-50 transition transform hover:scale-105"
              >
                🎉 BẮN PHÁO HOA CHÚC MỪNG
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
