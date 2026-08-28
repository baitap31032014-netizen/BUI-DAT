import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Award, 
  Trophy, 
  Crown, 
  Sparkles, 
  Filter, 
  Search, 
  Flame, 
  Medal,
  ChevronRight
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundEffects } from '../../utils/soundEffects';

export const LeaderboardView: React.FC = () => {
  const { 
    students, 
    teams, 
    badges, 
    getLeaderboard,
    setSelectedStudentForProfile 
  } = useApp();

  const [timeFilter, setTimeFilter] = useState<'all' | 'week' | 'month'>('all');
  const [teamFilter, setTeamFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Calculate leaderboard
  const rawLeaderboard = getLeaderboard(timeFilter);
  const filteredLeaderboard = rawLeaderboard.filter(item => {
    const matchTeam = teamFilter === 'all' || item.student.teamId === teamFilter;
    const matchSearch = item.student.fullName.toLowerCase().includes(searchTerm.toLowerCase());
    return matchTeam && matchSearch;
  });

  const top1 = filteredLeaderboard[0];
  const top2 = filteredLeaderboard[1];
  const top3 = filteredLeaderboard[2];

  const handleConfetti = () => {
    soundEffects.playVictory();
    confetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.5 }
    });
  };

  return (
    <div id="leaderboard-view" className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-blue-800 rounded-2xl p-6 sm:p-7 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold mb-1">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>Bảng Vàng Danh Dự</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black">🌟 Bảng Xếp Hạng Cá Nhân</h2>
          <p className="text-purple-100 text-xs mt-1">
            Tôn vinh những gương mặt tiêu biểu có thành tích học tập, rèn luyện và nề nếp tốt nhất
          </p>
        </div>

        <button
          onClick={handleConfetti}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-500 text-neutral-900 font-black text-xs shadow-lg transition transform hover:scale-105"
        >
          <Sparkles className="w-4 h-4 text-neutral-900" />
          <span>🎉 BẮN PHÁO HOA VINH DANH</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-2xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        {/* Time Tabs */}
        <div className="flex items-center gap-1.5 bg-neutral-100 p-1 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setTimeFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex-1 sm:flex-initial ${
              timeFilter === 'all' ? 'bg-white text-blue-700 shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Toàn thời gian
          </button>
          <button
            onClick={() => setTimeFilter('week')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex-1 sm:flex-initial ${
              timeFilter === 'week' ? 'bg-white text-blue-700 shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Tuần này
          </button>
          <button
            onClick={() => setTimeFilter('month')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex-1 sm:flex-initial ${
              timeFilter === 'month' ? 'bg-white text-blue-700 shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Tháng này
          </button>
        </div>

        {/* Team Filter & Search */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={teamFilter}
            onChange={e => setTeamFilter(e.target.value)}
            className="px-3 py-1.5 text-xs border border-neutral-300 rounded-xl bg-white"
          >
            <option value="all">Tất cả các tổ</option>
            {teams.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>

          <input
            type="text"
            placeholder="Tìm theo tên..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="px-3 py-1.5 text-xs border border-neutral-300 rounded-xl w-36 sm:w-44"
          />
        </div>
      </div>

      {/* Podium Top 3 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
        {/* Top 2 */}
        {top2 && (
          <div 
            onClick={() => setSelectedStudentForProfile(top2.student)}
            className="bg-white rounded-2xl border border-neutral-200 p-6 flex flex-col items-center text-center shadow-2xs hover:border-slate-400 hover:shadow-xs transition cursor-pointer order-2 md:order-1"
          >
            <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-3xl font-bold border-4 border-slate-300 shadow-inner mb-3">
              🥈
            </div>
            <div className="px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 text-[10px] font-extrabold uppercase tracking-wider mb-1">
              Á Quân 2
            </div>
            <h3 className="font-extrabold text-base text-neutral-900">{top2.student.fullName}</h3>
            <p className="text-xs text-neutral-500">{top2.student.role} • {teams.find(t => t.id === top2.student.teamId)?.name}</p>
            <div className="mt-3 text-2xl font-black text-slate-700 bg-slate-50 px-4 py-1 rounded-xl border border-slate-200">
              +{top2.points} điểm
            </div>
          </div>
        )}

        {/* Top 1 (Quán Quân) */}
        {top1 && (
          <div 
            onClick={() => setSelectedStudentForProfile(top1.student)}
            className="bg-gradient-to-b from-amber-50 to-white rounded-2xl border-2 border-amber-400 p-7 flex flex-col items-center text-center shadow-md ring-4 ring-amber-400/20 hover:scale-102 transition cursor-pointer order-1 md:order-2 relative"
          >
            <div className="absolute -top-3">
              <span className="px-3 py-1 rounded-full bg-amber-500 text-white text-[10px] font-black tracking-wider uppercase shadow-md flex items-center gap-1">
                <Crown className="w-3 h-3 text-yellow-200" />
                <span>QUÁN QUÂN</span>
              </span>
            </div>

            <div className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center text-4xl font-bold border-4 border-amber-400 shadow-inner my-2">
              🥇
            </div>

            <h3 className="font-black text-lg text-neutral-900">{top1.student.fullName}</h3>
            <p className="text-xs text-amber-900 font-semibold">{top1.student.role} • {teams.find(t => t.id === top1.student.teamId)?.name}</p>
            
            <div className="mt-3 text-3xl font-black text-amber-600 bg-amber-100/80 px-5 py-1.5 rounded-xl border border-amber-300 shadow-inner">
              +{top1.points} điểm
            </div>
          </div>
        )}

        {/* Top 3 */}
        {top3 && (
          <div 
            onClick={() => setSelectedStudentForProfile(top3.student)}
            className="bg-white rounded-2xl border border-neutral-200 p-6 flex flex-col items-center text-center shadow-2xs hover:border-orange-400 hover:shadow-xs transition cursor-pointer order-3 md:order-3"
          >
            <div className="w-16 h-16 rounded-full bg-orange-50 flex items-center justify-center text-3xl font-bold border-4 border-orange-300 shadow-inner mb-3">
              🥉
            </div>
            <div className="px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-800 text-[10px] font-extrabold uppercase tracking-wider mb-1">
              Á Quân 3
            </div>
            <h3 className="font-extrabold text-base text-neutral-900">{top3.student.fullName}</h3>
            <p className="text-xs text-neutral-500">{top3.student.role} • {teams.find(t => t.id === top3.student.teamId)?.name}</p>
            <div className="mt-3 text-2xl font-black text-orange-700 bg-orange-50 px-4 py-1 rounded-xl border border-orange-200">
              +{top3.points} điểm
            </div>
          </div>
        )}
      </div>

      {/* Full Leaderboard List (Rank 4 to N) */}
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-5 space-y-4">
        <h3 className="font-bold text-sm text-neutral-900 uppercase">
          Bảng Điểm Chi Tiết Toàn Bộ Học Sinh ({filteredLeaderboard.length})
        </h3>

        <div className="space-y-2">
          {filteredLeaderboard.map((item, index) => {
            const team = teams.find(t => t.id === item.student.teamId);
            const isTop3 = index < 3;

            return (
              <div
                key={item.student.id}
                onClick={() => setSelectedStudentForProfile(item.student)}
                className={`flex items-center justify-between p-3 rounded-xl border transition cursor-pointer ${
                  isTop3 
                    ? 'bg-amber-50/40 border-amber-200' 
                    : 'bg-white hover:bg-neutral-50 border-neutral-200/80'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs ${
                    index === 0 ? 'bg-amber-400 text-white' :
                    index === 1 ? 'bg-slate-300 text-slate-800' :
                    index === 2 ? 'bg-orange-300 text-white' :
                    'bg-neutral-100 text-neutral-600'
                  }`}>
                    {index + 1}
                  </span>

                  <div>
                    <div className="font-bold text-xs sm:text-sm text-neutral-900 hover:text-blue-600 flex items-center gap-2">
                      <span>{item.student.fullName}</span>
                      {item.student.badges && item.student.badges.length > 0 && (
                        <span className="text-[10px] px-1.5 py-0.2 bg-amber-100 text-amber-800 rounded font-bold">
                          {item.student.badges.length} huy hiệu
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-neutral-400">
                      STT {item.student.stt} • {team?.name} • {item.student.role}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="font-black text-sm text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200 inline-block">
                      +{item.points}đ
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-neutral-400" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
