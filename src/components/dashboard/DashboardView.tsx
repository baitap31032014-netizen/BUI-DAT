import React from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Clock, 
  ShieldAlert, 
  Trophy, 
  Flame, 
  CalendarDays, 
  RotateCw, 
  CheckSquare, 
  Presentation, 
  Cake, 
  Sparkles, 
  AlertTriangle, 
  ChevronRight,
  TrendingUp,
  Award,
  BookOpenCheck
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const { 
    settings, 
    students, 
    teams, 
    attendanceRecords, 
    activities, 
    tasks, 
    attentionAlerts, 
    getTeamTotalScore, 
    getLeaderboard, 
    setActiveTab,
    setSelectedStudentForProfile
  } = useApp();

  const today = new Date().toISOString().split('T')[0];
  const todayRecords = attendanceRecords.filter(r => r.date === today);
  const presentCount = todayRecords.filter(r => r.status === 'present').length;
  const absentCount = todayRecords.filter(r => r.status === 'absent').length;
  const excusedCount = todayRecords.filter(r => r.status === 'excused').length;
  const lateCount = todayRecords.filter(r => r.status === 'late').length;
  
  // If not taken attendance today yet, fallback estimate
  const hasTakenAttendanceToday = todayRecords.length > 0;
  const displayPresent = hasTakenAttendanceToday ? presentCount : students.length;
  const displayAbsent = hasTakenAttendanceToday ? absentCount : 0;
  const displayExcused = hasTakenAttendanceToday ? excusedCount : 0;
  const displayLate = hasTakenAttendanceToday ? lateCount : 0;

  // Teams ranked
  const rankedTeams = teams.map(t => ({
    team: t,
    points: getTeamTotalScore(t.id),
    studentCount: students.filter(s => s.teamId === t.id).length
  })).sort((a, b) => b.points - a.points);

  const topTeam = rankedTeams[0];

  // Top students
  const leaderboard = getLeaderboard('all');
  const topStudent = leaderboard[0];

  // Next upcoming activity
  const upcomingActivities = activities
    .filter(a => !a.isCompleted)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const nextActivity = upcomingActivities[0];

  // Pending tasks
  const pendingTasks = tasks.filter(t => t.status === 'pending' || t.status === 'in_progress');

  // Upcoming birthdays (within 30 days)
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentDay = now.getDate();

  const upcomingBirthdays = students.map(s => {
    if (!s.birthDate) return null;
    const parts = s.birthDate.split('-');
    const m = parseInt(parts[1], 10);
    const d = parseInt(parts[2], 10);
    
    // Calculate days until birthday
    let daysUntil = 0;
    const thisYearBday = new Date(now.getFullYear(), m - 1, d);
    if (thisYearBday < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
      thisYearBday.setFullYear(now.getFullYear() + 1);
    }
    const diffTime = thisYearBday.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    daysUntil = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return {
      student: s,
      birthDateStr: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`,
      daysUntil,
      isToday: m === currentMonth && d === currentDay
    };
  })
  .filter(Boolean)
  .sort((a, b) => (a!.daysUntil - b!.daysUntil))
  .slice(0, 3);

  return (
    <div id="dashboard-view" className="space-y-6">
      
      {/* Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-700 to-blue-900 rounded-2xl p-6 sm:p-8 text-white shadow-md">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-blue-100 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Năm học {settings.schoolYear} • Học kỳ 1</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Xin chào, {settings.teacherName}! 👋
            </h2>
            <p className="text-blue-100 text-sm max-w-xl leading-relaxed">
              Trợ lý số đã sẵn sàng đồng hành cùng Thầy/Cô quản lý lớp <strong>{settings.className}</strong> ({settings.schoolName}). Hôm nay lớp có <strong>{students.length}</strong> học sinh.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              id="dashboard-take-attendance-btn"
              onClick={() => setActiveTab('attendance')}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-md transition-all transform hover:-translate-y-0.5"
            >
              <CheckSquare className="w-4 h-4" />
              <span>Điểm danh hôm nay</span>
            </button>

            <button
              id="dashboard-lucky-wheel-btn"
              onClick={() => setActiveTab('lucky-wheel')}
              className="flex items-center gap-2 bg-purple-500 hover:bg-purple-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl shadow-md transition-all transform hover:-translate-y-0.5"
            >
              <RotateCw className="w-4 h-4" />
              <span>Vòng quay gọi tên</span>
            </button>

            <button
              id="dashboard-shl-btn"
              onClick={() => setActiveTab('weekly-summary')}
              className="flex items-center gap-2 bg-white text-blue-900 hover:bg-blue-50 text-sm font-semibold px-4 py-2.5 rounded-xl shadow-md transition-all"
            >
              <Presentation className="w-4 h-4 text-orange-500" />
              <span>Chiếu Sinh hoạt lớp</span>
            </button>
          </div>
        </div>

        {/* Decorative background circle */}
        <div className="absolute -right-12 -bottom-12 w-64 h-64 rounded-full bg-blue-500/20 blur-2xl pointer-events-none" />
      </div>

      {/* Main Statistics Grid (8 Metrics as requested) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
        {/* 1. Tổng số HS */}
        <div 
          onClick={() => setActiveTab('students')}
          className="bg-white p-4 rounded-xl border border-neutral-200/80 shadow-2xs hover:border-blue-300 hover:shadow-xs transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-blue-600 mb-2">
            <Users className="w-5 h-5" />
            <span className="text-[10px] font-bold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded">Sĩ số</span>
          </div>
          <div className="text-2xl font-black text-neutral-900">{students.length}</div>
          <div className="text-xs text-neutral-500 mt-0.5">Tổng số học sinh</div>
        </div>

        {/* 2. Có mặt hôm nay */}
        <div 
          onClick={() => setActiveTab('attendance')}
          className="bg-white p-4 rounded-xl border border-neutral-200/80 shadow-2xs hover:border-emerald-300 hover:shadow-xs transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-emerald-600 mb-2">
            <UserCheck className="w-5 h-5" />
            <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded">Hôm nay</span>
          </div>
          <div className="text-2xl font-black text-emerald-600">{displayPresent}</div>
          <div className="text-xs text-neutral-500 mt-0.5">Có mặt</div>
        </div>

        {/* 3. Vắng không phép */}
        <div 
          onClick={() => setActiveTab('attendance')}
          className="bg-white p-4 rounded-xl border border-neutral-200/80 shadow-2xs hover:border-rose-300 hover:shadow-xs transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-rose-600 mb-2">
            <UserX className="w-5 h-5" />
            <span className="text-[10px] font-bold bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded">Vắng</span>
          </div>
          <div className="text-2xl font-black text-rose-600">{displayAbsent}</div>
          <div className="text-xs text-neutral-500 mt-0.5">Vắng không phép</div>
        </div>

        {/* 4. Nghỉ có phép */}
        <div 
          onClick={() => setActiveTab('attendance')}
          className="bg-white p-4 rounded-xl border border-neutral-200/80 shadow-2xs hover:border-sky-300 hover:shadow-xs transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-sky-600 mb-2">
            <ShieldAlert className="w-5 h-5" />
            <span className="text-[10px] font-bold bg-sky-50 text-sky-700 px-1.5 py-0.5 rounded">Phép</span>
          </div>
          <div className="text-2xl font-black text-sky-600">{displayExcused}</div>
          <div className="text-xs text-neutral-500 mt-0.5">Nghỉ có phép</div>
        </div>

        {/* 5. Đi muộn */}
        <div 
          onClick={() => setActiveTab('attendance')}
          className="bg-white p-4 rounded-xl border border-neutral-200/80 shadow-2xs hover:border-amber-300 hover:shadow-xs transition cursor-pointer"
        >
          <div className="flex items-center justify-between text-amber-600 mb-2">
            <Clock className="w-5 h-5" />
            <span className="text-[10px] font-bold bg-amber-50 text-amber-700 px-1.5 py-0.5 rounded">Muộn</span>
          </div>
          <div className="text-2xl font-black text-amber-600">{displayLate}</div>
          <div className="text-xs text-neutral-500 mt-0.5">Đi học muộn</div>
        </div>

        {/* 6. Tổ đang dẫn đầu */}
        <div 
          onClick={() => setActiveTab('team-competition')}
          className="bg-white p-4 rounded-xl border border-neutral-200/80 shadow-2xs hover:border-amber-300 hover:shadow-xs transition cursor-pointer col-span-2 sm:col-span-1"
        >
          <div className="flex items-center justify-between text-amber-500 mb-2">
            <Trophy className="w-5 h-5" />
            <span className="text-[10px] font-bold bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded">Tổ dẫn đầu</span>
          </div>
          <div className="text-lg font-black text-neutral-900 truncate">
            {topTeam ? topTeam.team.name.split('-')[0].trim() : 'Chưa có'}
          </div>
          <div className="text-xs text-amber-600 font-semibold mt-0.5">
            {topTeam ? `${topTeam.points} điểm 🏆` : ''}
          </div>
        </div>

        {/* 7. Học sinh nổi bật */}
        <div 
          onClick={() => topStudent && setSelectedStudentForProfile(topStudent.student)}
          className="bg-white p-4 rounded-xl border border-neutral-200/80 shadow-2xs hover:border-purple-300 hover:shadow-xs transition cursor-pointer col-span-2 sm:col-span-1"
        >
          <div className="flex items-center justify-between text-purple-600 mb-2">
            <Award className="w-5 h-5" />
            <span className="text-[10px] font-bold bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded">Top 1</span>
          </div>
          <div className="text-lg font-black text-neutral-900 truncate">
            {topStudent ? topStudent.student.fullName : 'Chưa có'}
          </div>
          <div className="text-xs text-purple-600 font-semibold mt-0.5">
            {topStudent ? `${topStudent.points} điểm ⭐` : ''}
          </div>
        </div>

        {/* 8. Hoạt động sắp tới */}
        <div 
          onClick={() => setActiveTab('activities')}
          className="bg-white p-4 rounded-xl border border-neutral-200/80 shadow-2xs hover:border-rose-300 hover:shadow-xs transition cursor-pointer col-span-2 sm:col-span-1"
        >
          <div className="flex items-center justify-between text-rose-600 mb-2">
            <CalendarDays className="w-5 h-5" />
            <span className="text-[10px] font-bold bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded">Sắp tới</span>
          </div>
          <div className="text-sm font-bold text-neutral-900 truncate">
            {nextActivity ? nextActivity.title : 'Chưa có'}
          </div>
          <div className="text-xs text-rose-600 mt-0.5">
            {nextActivity ? nextActivity.date : 'Chưa có lịch'}
          </div>
        </div>
      </div>

      {/* Attention Alert Banner if students need care */}
      {attentionAlerts.length > 0 && (
        <div className="bg-rose-50/80 border border-rose-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm text-rose-950">
                  ⚠️ Cảnh báo: Có {attentionAlerts.length} học sinh cần quan tâm đặc biệt
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-200 text-rose-900">
                  Tự động phát hiện
                </span>
              </div>
              <p className="text-xs text-rose-800 mt-1">
                Các em có dấu hiệu: {attentionAlerts.slice(0, 3).map(a => `${a.student.fullName} (${a.reasons[0]})`).join('; ')}...
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('attention-alert')}
            className="shrink-0 inline-flex items-center gap-1 text-xs font-bold text-rose-700 hover:text-rose-900 bg-white hover:bg-rose-100 border border-rose-300 px-3.5 py-2 rounded-xl transition shadow-2xs"
          >
            <span>Xem chi tiết & Biện pháp</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Middle Grid: Team Competition Ranking & Top Students */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 1. Xếp hạng 4 tổ */}
        <div className="bg-white rounded-2xl p-5 border border-neutral-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-neutral-900 text-sm">🏆 Xếp Hạng Thi Đua Các Tổ</h3>
                <p className="text-xs text-neutral-500">Tự động cộng dồn điểm thành viên & trực nhật</p>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('team-competition')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              Chi tiết
            </button>
          </div>

          <div className="space-y-2.5">
            {rankedTeams.map((item, index) => {
              const medals = ['🥇', '🥈', '🥉', '🏅'];
              const isFirst = index === 0;

              return (
                <div
                  key={item.team.id}
                  className={`p-3 rounded-xl border transition flex items-center justify-between gap-3 ${
                    isFirst 
                      ? 'bg-gradient-to-r from-amber-50 to-orange-50/50 border-amber-200 shadow-2xs ring-1 ring-amber-400/30' 
                      : 'bg-neutral-50 border-neutral-200/80 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{medals[index] || '🏅'}</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span 
                          className="w-2.5 h-2.5 rounded-full inline-block"
                          style={{ backgroundColor: item.team.color }}
                        />
                        <span className="font-bold text-sm text-neutral-900">{item.team.name}</span>
                        {isFirst && (
                          <span className="text-[10px] font-extrabold bg-amber-500 text-white px-1.5 py-0.2 rounded-full">
                            TOP 1
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-neutral-500">{item.studentCount} thành viên</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-base font-black text-neutral-900">{item.points}đ</div>
                    <div className="text-[10px] text-neutral-400">tổng điểm</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Top 5 Học sinh thi đua */}
        <div className="bg-white rounded-2xl p-5 border border-neutral-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-purple-50 text-purple-600">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-neutral-900 text-sm">🌟 Top Học Sinh Xuất Sắc</h3>
                <p className="text-xs text-neutral-500">Điểm rèn luyện & phát biểu</p>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('leaderboard')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              Xem tất cả
            </button>
          </div>

          <div className="space-y-2">
            {leaderboard.slice(0, 5).map((item, idx) => (
              <div
                key={item.student.id}
                onClick={() => setSelectedStudentForProfile(item.student)}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-neutral-50 border border-transparent hover:border-neutral-200 transition cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    idx === 0 ? 'bg-amber-100 text-amber-800 font-extrabold' :
                    idx === 1 ? 'bg-slate-200 text-slate-700' :
                    idx === 2 ? 'bg-orange-100 text-orange-800' : 'bg-neutral-100 text-neutral-600'
                  }`}>
                    {idx + 1}
                  </span>
                  <div>
                    <div className="font-semibold text-xs text-neutral-900 hover:text-blue-600">
                      {item.student.fullName}
                    </div>
                    <div className="text-[11px] text-neutral-400">
                      {item.student.role} • {teams.find(t => t.id === item.student.teamId)?.name.split('-')[0].trim()}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-bold text-sm text-blue-700">+{item.points}đ</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Nhiệm vụ & Sinh nhật sắp tới */}
        <div className="space-y-6">
          {/* Upcoming Birthdays Card */}
          <div className="bg-white rounded-2xl p-5 border border-neutral-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-pink-50 text-pink-600">
                  <Cake className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-neutral-900 text-xs uppercase tracking-wide">
                  🎂 Sinh nhật sắp tới
                </h4>
              </div>
              <button
                onClick={() => setActiveTab('birthdays')}
                className="text-xs font-medium text-pink-600 hover:text-pink-800"
              >
                Xem lịch
              </button>
            </div>

            {upcomingBirthdays.length > 0 ? (
              <div className="space-y-2">
                {upcomingBirthdays.map((b, idx) => (
                  <div 
                    key={idx} 
                    className={`flex items-center justify-between p-2 rounded-lg text-xs ${
                      b!.isToday ? 'bg-pink-100 text-pink-950 font-bold border border-pink-300' : 'bg-neutral-50 text-neutral-700'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span>{b!.isToday ? '🎉' : '🎈'}</span>
                      <span className="font-medium">{b!.student.fullName}</span>
                    </div>
                    <div className="text-neutral-500 font-semibold text-[11px]">
                      {b!.isToday ? 'Hôm nay!' : `còn ${b!.daysUntil} ngày (${b!.birthDateStr})`}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-neutral-400 italic">Không có sinh nhật trong tháng này</p>
            )}
          </div>

          {/* Pending Tasks Card */}
          <div className="bg-white rounded-2xl p-5 border border-neutral-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600">
                  <BookOpenCheck className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-neutral-900 text-xs uppercase tracking-wide">
                  📋 Nhiệm vụ đang thực hiện ({pendingTasks.length})
                </h4>
              </div>
              <button
                onClick={() => setActiveTab('tasks')}
                className="text-xs font-medium text-amber-600 hover:text-amber-800"
              >
                Giao việc
              </button>
            </div>

            <div className="space-y-2">
              {pendingTasks.slice(0, 3).map(task => (
                <div 
                  key={task.id}
                  onClick={() => setActiveTab('tasks')}
                  className="p-2.5 rounded-lg border border-neutral-200/80 hover:bg-neutral-50 transition cursor-pointer text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-neutral-900 truncate">{task.title}</span>
                    <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                      task.status === 'in_progress' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {task.status === 'in_progress' ? 'Đang làm' : 'Chưa làm'}
                    </span>
                  </div>
                  <div className="text-[11px] text-neutral-500 flex items-center justify-between">
                    <span>Giao cho: <strong>{task.assignedName || 'Lớp'}</strong></span>
                    <span>Hạn: {task.dueDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
