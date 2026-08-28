import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { DutySchedule } from '../../types';
import { 
  CheckCircle2, 
  Calendar, 
  Sparkles, 
  Plus, 
  Edit, 
  Trash2, 
  Users, 
  Trophy, 
  X,
  Clock
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundEffects } from '../../utils/soundEffects';

export const DutyScheduleView: React.FC = () => {
  const { 
    dutySchedules, 
    teams, 
    students, 
    updateDutySchedule, 
    addDutySchedule, 
    rateDutySchedule 
  } = useApp();

  const [selectedDay, setSelectedDay] = useState<string>('Thứ Hai');
  const [isAdding, setIsAdding] = useState(false);
  const [dayOfWeek, setDayOfWeek] = useState('Thứ Hai');
  const [selectedTeamId, setSelectedTeamId] = useState(teams[0]?.id || '');
  const [taskDetails, setTaskDetails] = useState('Quét lớp, lau bảng, đổ rác, tưới cây, kê bàn ghế');

  const daysOfWeek = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

  const handleRate = (scheduleId: string, rating: 'excellent' | 'good' | 'average' | 'poor') => {
    rateDutySchedule(scheduleId, rating);
    soundEffects.playVictory();
    if (rating === 'excellent' || rating === 'good') {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    addDutySchedule({
      dayOfWeek,
      teamId: selectedTeamId,
      tasks: taskDetails.split(',').map(t => t.trim()),
      rating: 'good',
      bonusPoints: 3
    });
    setIsAdding(false);
  };

  return (
    <div id="duty-schedule-view" className="space-y-6">
      
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-neutral-900 flex items-center gap-2">
            <span>🧹 Lịch Trực Nhật & Đánh Giá Nề Nếp Vệ Sinh</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Phân công các tổ/nhóm trực nhật hàng tuần và chấm điểm thi đua (Xuất sắc +5đ, Tốt +3đ, Cần cải thiện -2đ)
          </p>
        </div>

        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm Phân Công</span>
        </button>
      </div>

      {/* Add Form */}
      {isAdding && (
        <form onSubmit={handleCreate} className="bg-blue-50 border border-blue-200 p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xs text-blue-950 uppercase">Tạo Lịch Trực Nhật Mới</h3>
            <button type="button" onClick={() => setIsAdding(false)} className="text-neutral-400">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-bold text-neutral-700 mb-1">Thứ trong tuần</label>
              <select
                value={dayOfWeek}
                onChange={e => setDayOfWeek(e.target.value)}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              >
                {daysOfWeek.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Tổ phụ trách</label>
              <select
                value={selectedTeamId}
                onChange={e => setSelectedTeamId(e.target.value)}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              >
                {teams.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Các đầu việc (cách nhau dấu phẩy)</label>
              <input
                type="text"
                value={taskDetails}
                onChange={e => setTaskDetails(e.target.value)}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              />
            </div>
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
              className="px-4 py-1.5 bg-blue-600 text-white font-bold rounded-lg text-xs"
            >
              Lưu Phân Công
            </button>
          </div>
        </form>
      )}

      {/* Week Days Schedule Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {daysOfWeek.map(day => {
          const schedule = dutySchedules.find(s => s.dayOfWeek === day);
          const assignedTeam = schedule ? teams.find(t => t.id === schedule.teamId) : null;
          const assignedStudents = assignedTeam ? students.filter(s => s.teamId === assignedTeam.id) : [];

          return (
            <div
              key={day}
              className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-5 flex flex-col justify-between space-y-4 hover:border-blue-300 transition"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    <h3 className="font-extrabold text-base text-neutral-900">{day}</h3>
                  </div>

                  {assignedTeam && (
                    <span 
                      className="px-2.5 py-0.5 rounded-full text-xs font-bold text-white shadow-2xs"
                      style={{ backgroundColor: assignedTeam.color }}
                    >
                      {assignedTeam.name}
                    </span>
                  )}
                </div>

                {schedule ? (
                  <div className="space-y-2">
                    <div className="text-xs text-neutral-600 bg-neutral-50 p-3 rounded-xl border border-neutral-200/80 space-y-1">
                      <div className="font-bold text-neutral-800 text-[11px] uppercase">Nhiệm vụ:</div>
                      <ul className="list-disc list-inside space-y-0.5 text-neutral-700">
                        {schedule.tasks.map((task, idx) => (
                          <li key={idx}>{task}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="text-[11px] text-neutral-500">
                      Thành viên thực hiện ({assignedStudents.length} bạn):
                      <div className="flex flex-wrap gap-1 mt-1">
                        {assignedStudents.slice(0, 5).map(s => (
                          <span key={s.id} className="px-1.5 py-0.2 bg-neutral-100 rounded text-neutral-700 text-[10px]">
                            {s.fullName.split(' ').slice(-1)[0]}
                          </span>
                        ))}
                        {assignedStudents.length > 5 && (
                          <span className="text-[10px] text-neutral-400">+{assignedStudents.length - 5} bạn</span>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-8 text-center text-neutral-400 text-xs italic">
                    Chưa xếp lịch trực cho ngày này.
                  </div>
                )}
              </div>

              {/* Rating Section */}
              {schedule && (
                <div className="pt-3 border-t border-neutral-100 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-neutral-700">Đánh giá hôm nay:</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black ${
                      schedule.rating === 'excellent' ? 'bg-emerald-100 text-emerald-800' :
                      schedule.rating === 'good' ? 'bg-blue-100 text-blue-800' :
                      schedule.rating === 'average' ? 'bg-amber-100 text-amber-800' :
                      'bg-rose-100 text-rose-800'
                    }`}>
                      {schedule.rating === 'excellent' ? '⭐ Xuất sắc (+5đ)' :
                       schedule.rating === 'good' ? '👍 Tốt (+3đ)' :
                       schedule.rating === 'average' ? '👌 Đạt (+1đ)' : '⚠️ Chưa đạt (-2đ)'}
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-1">
                    <button
                      onClick={() => handleRate(schedule.id, 'excellent')}
                      className="py-1 bg-emerald-50 hover:bg-emerald-600 hover:text-white text-emerald-800 rounded-lg text-[10px] font-bold border border-emerald-200 transition text-center"
                    >
                      +5đ XS
                    </button>
                    <button
                      onClick={() => handleRate(schedule.id, 'good')}
                      className="py-1 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-800 rounded-lg text-[10px] font-bold border border-blue-200 transition text-center"
                    >
                      +3đ Tốt
                    </button>
                    <button
                      onClick={() => handleRate(schedule.id, 'average')}
                      className="py-1 bg-amber-50 hover:bg-amber-600 hover:text-white text-amber-800 rounded-lg text-[10px] font-bold border border-amber-200 transition text-center"
                    >
                      +1đ Đạt
                    </button>
                    <button
                      onClick={() => handleRate(schedule.id, 'poor')}
                      className="py-1 bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-800 rounded-lg text-[10px] font-bold border border-rose-200 transition text-center"
                    >
                      -2đ Lỗi
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

    </div>
  );
};
