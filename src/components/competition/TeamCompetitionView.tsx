import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Trophy, 
  Award, 
  Crown, 
  TrendingUp, 
  Users, 
  PlusCircle, 
  MinusCircle, 
  Sparkles, 
  Flame,
  CheckCircle,
  Presentation
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundEffects } from '../../utils/soundEffects';

export const TeamCompetitionView: React.FC = () => {
  const { 
    teams, 
    students, 
    getTeamTotalScore, 
    adjustTeamBonusPoints,
    setActiveTab,
    setSelectedStudentForProfile
  } = useApp();

  const [celebrateTeam, setCelebrateTeam] = useState<string | null>(null);

  // Compute team competition stats
  const rankedTeams = teams.map(team => {
    const memberStudents = students.filter(s => s.teamId === team.id);
    const memberPoints = memberStudents.reduce((sum, s) => sum + s.totalPoints, 0);
    const bonusPoints = team.bonusPoints || 0;
    const totalScore = memberPoints + bonusPoints;
    const avgScore = memberStudents.length > 0 ? (totalScore / memberStudents.length).toFixed(1) : '0';

    return {
      team,
      members: memberStudents,
      memberPoints,
      bonusPoints,
      totalScore,
      avgScore,
      memberCount: memberStudents.length
    };
  }).sort((a, b) => b.totalScore - a.totalScore);

  const highestScore = rankedTeams[0]?.totalScore || 1;

  const handleCelebrate = (teamName: string) => {
    setCelebrateTeam(teamName);
    soundEffects.playVictory();
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 }
    });
    setTimeout(() => setCelebrateTeam(null), 4000);
  };

  return (
    <div id="team-competition-view" className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 rounded-2xl p-6 sm:p-7 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
            <Crown className="w-3.5 h-3.5 text-yellow-200" />
            <span>Bảng Vàng Thi Đua Tập Thể</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black">🏆 Thi Đua Giữa Các Tổ</h2>
          <p className="text-amber-100 text-xs max-w-xl">
            Điểm tổng kết bằng tổng điểm của tất cả thành viên trong tổ cộng với điểm thưởng trực nhật & phong trào.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => handleCelebrate(rankedTeams[0]?.team.name || 'Tổ')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-amber-900 font-extrabold text-xs shadow-md hover:bg-amber-50 transition transform hover:scale-105"
          >
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Vinh danh Tổ Dẫn Đầu!</span>
          </button>

          <button
            onClick={() => setActiveTab('weekly-summary')}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-700/60 hover:bg-amber-700 text-white font-bold text-xs transition border border-white/20"
          >
            <Presentation className="w-4 h-4" />
            <span>Chiếu SHL</span>
          </button>
        </div>
      </div>

      {/* Podium Top 3 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        {/* Rank 2 */}
        {rankedTeams[1] && (
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-5 flex flex-col justify-between order-2 md:order-1 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-2 bg-slate-400" />
            <div className="space-y-2 text-center pt-2">
              <span className="text-3xl">🥈</span>
              <h3 className="font-extrabold text-base text-neutral-900">{rankedTeams[1].team.name}</h3>
              <div className="text-3xl font-black text-slate-700">{rankedTeams[1].totalScore}đ</div>
              <p className="text-xs text-neutral-500">Trung bình: {rankedTeams[1].avgScore}đ / học sinh</p>
            </div>

            <div className="mt-4 pt-3 border-t border-neutral-100 text-xs text-neutral-600 flex justify-between">
              <span>{rankedTeams[1].memberCount} thành viên</span>
              <span>Điểm cá nhân: {rankedTeams[1].memberPoints}đ</span>
            </div>
          </div>
        )}

        {/* Rank 1 (Tallest / Champion) */}
        {rankedTeams[0] && (
          <div className="bg-gradient-to-b from-amber-50 to-white rounded-2xl border-2 border-amber-400 shadow-md p-6 flex flex-col justify-between order-1 md:order-2 relative overflow-hidden ring-4 ring-amber-400/20">
            <div className="absolute top-0 left-0 right-0 h-2.5 bg-amber-500" />
            <div className="space-y-2 text-center pt-1">
              <span className="text-5xl animate-bounce inline-block">🥇</span>
              <div className="inline-block px-3 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black tracking-wider uppercase">
                QUÁN QUÂN HIỆN TẠI
              </div>
              <h3 className="font-black text-xl text-neutral-900">{rankedTeams[0].team.name}</h3>
              <div className="text-4xl font-black text-amber-600">{rankedTeams[0].totalScore}đ</div>
              <p className="text-xs text-amber-800 font-semibold">Trung bình: {rankedTeams[0].avgScore}đ / học sinh</p>
            </div>

            <div className="mt-4 pt-3 border-t border-amber-200 text-xs text-neutral-700 flex justify-between font-medium">
              <span>{rankedTeams[0].memberCount} thành viên</span>
              <span>Thưởng tập thể: +{rankedTeams[0].bonusPoints}đ</span>
            </div>
          </div>
        )}

        {/* Rank 3 */}
        {rankedTeams[2] && (
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-5 flex flex-col justify-between order-3 md:order-3 relative overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-2 bg-orange-400" />
            <div className="space-y-2 text-center pt-2">
              <span className="text-3xl">🥉</span>
              <h3 className="font-extrabold text-base text-neutral-900">{rankedTeams[2].team.name}</h3>
              <div className="text-3xl font-black text-orange-700">{rankedTeams[2].totalScore}đ</div>
              <p className="text-xs text-neutral-500">Trung bình: {rankedTeams[2].avgScore}đ / học sinh</p>
            </div>

            <div className="mt-4 pt-3 border-t border-neutral-100 text-xs text-neutral-600 flex justify-between">
              <span>{rankedTeams[2].memberCount} thành viên</span>
              <span>Điểm cá nhân: {rankedTeams[2].memberPoints}đ</span>
            </div>
          </div>
        )}
      </div>

      {/* Detailed Team List & Progress Visualizers */}
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-6 space-y-6">
        <h3 className="font-bold text-sm text-neutral-900 uppercase">
          Chi Tiết Điểm & Thành Viên Các Tổ
        </h3>

        <div className="space-y-6">
          {rankedTeams.map((item, idx) => {
            const percentage = highestScore > 0 ? Math.max(10, Math.round((item.totalScore / highestScore) * 100)) : 10;
            const medals = ['🥇', '🥈', '🥉', '🏅', '🎖️'];

            return (
              <div key={item.team.id} className="p-4 rounded-2xl bg-neutral-50/70 border border-neutral-200/90 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{medals[idx] || '🏅'}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.team.color }} />
                        <h4 className="font-bold text-base text-neutral-900">{item.team.name}</h4>
                        {idx === 0 && (
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                            TOP 1
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-neutral-500">{item.team.description || 'Chưa có khẩu hiệu'}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 self-end sm:self-auto">
                    <div className="text-right">
                      <div className="text-xl font-black text-blue-700">{item.totalScore} điểm</div>
                      <div className="text-[11px] text-neutral-400">
                        Cá nhân: {item.memberPoints}đ | Thưởng: {item.bonusPoints}đ
                      </div>
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-neutral-200 h-3 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-700"
                    style={{ 
                      width: `${percentage}%`,
                      backgroundColor: item.team.color || '#3b82f6'
                    }}
                  />
                </div>

                {/* Members preview */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.members.map(m => (
                    <button
                      key={m.id}
                      onClick={() => setSelectedStudentForProfile(m)}
                      className="px-2.5 py-1 bg-white hover:bg-blue-50 border border-neutral-200 rounded-lg text-xs font-medium text-neutral-700 hover:text-blue-600 transition flex items-center gap-1.5"
                    >
                      <span>{m.fullName}</span>
                      <span className="text-[10px] font-bold text-blue-600">({m.totalPoints}đ)</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
};
