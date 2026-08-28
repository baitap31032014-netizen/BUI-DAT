import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  TrendingUp, 
  Download, 
  Search, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Calendar,
  ShieldAlert,
  Percent,
  Award
} from 'lucide-react';
import { exportAttendanceReport } from '../../utils/exportUtils';

export const AttendanceStatsView: React.FC = () => {
  const { 
    students, 
    teams, 
    attendanceRecords, 
    settings,
    setSelectedStudentForProfile 
  } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterTeam, setFilterTeam] = useState('all');
  const [filterThreshold, setFilterThreshold] = useState<'all' | 'warning' | 'perfect'>('all');

  // Calculate stats for each student
  const studentStats = students.map(student => {
    const studentRecords = attendanceRecords.filter(r => r.studentId === student.id);
    const totalDays = studentRecords.length;
    const present = studentRecords.filter(r => r.status === 'present').length;
    const absent = studentRecords.filter(r => r.status === 'absent').length;
    const excused = studentRecords.filter(r => r.status === 'excused').length;
    const late = studentRecords.filter(r => r.status === 'late').length;

    // Rate calculation: present / (totalDays || 1)
    const rate = totalDays > 0 ? Math.round((present / totalDays) * 100) : 100;
    const isAtRisk = absent >= 3 || (totalDays > 5 && rate < 85) || late >= 5;

    return {
      student,
      team: teams.find(t => t.id === student.teamId),
      totalDays,
      present,
      absent,
      excused,
      late,
      rate,
      isAtRisk
    };
  });

  // Filtered stats
  const filteredStats = studentStats.filter(item => {
    const matchSearch = item.student.fullName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchTeam = filterTeam === 'all' || item.student.teamId === filterTeam;
    
    if (filterThreshold === 'warning') return matchSearch && matchTeam && item.isAtRisk;
    if (filterThreshold === 'perfect') return matchSearch && matchTeam && item.rate === 100;
    return matchSearch && matchTeam;
  }).sort((a, b) => a.rate - b.rate); // Sort by lowest attendance rate first

  // Class overall rate
  const totalRecordsCount = attendanceRecords.length;
  const totalPresentsCount = attendanceRecords.filter(r => r.status === 'present').length;
  const classAvgRate = totalRecordsCount > 0 ? Math.round((totalPresentsCount / totalRecordsCount) * 100) : 100;

  // At risk students count
  const atRiskCount = studentStats.filter(s => s.isAtRisk).length;

  const handleExport = () => {
    exportAttendanceReport(attendanceRecords, students, teams, settings.className, 'Tong-hop-chuyen-can');
  };

  return (
    <div id="attendance-stats-view" className="space-y-6">
      
      {/* Top Header Card */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-neutral-900 flex items-center gap-2">
            <span>📈 Thống Kê & Báo Cáo Chuyên Cần</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
              Lớp {settings.className}
            </span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Tổng hợp dữ liệu có mặt, vắng phép, không phép, đi muộn và tự động tính tỷ lệ chuyên cần (%)
          </p>
        </div>

        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 border border-neutral-300 rounded-xl transition self-start md:self-auto"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Xuất Báo Cáo Excel</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
            <Percent className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-neutral-900">{classAvgRate}%</div>
            <div className="text-xs text-neutral-500">Tỷ lệ chuyên cần trung bình cả lớp</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-emerald-600">
              {studentStats.filter(s => s.rate === 100).length} bạn
            </div>
            <div className="text-xs text-neutral-500">Chuyên cần tuyệt đối (100%)</div>
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-rose-600">{atRiskCount} bạn</div>
            <div className="text-xs text-neutral-500">Cần nhắc nhở / Quan tâm (Vắng &gt;= 3)</div>
          </div>
        </div>
      </div>

      {/* Team Breakdown Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {teams.map(team => {
          const teamStudents = studentStats.filter(s => s.student.teamId === team.id);
          const teamAvgRate = teamStudents.length > 0 
            ? Math.round(teamStudents.reduce((acc, s) => acc + s.rate, 0) / teamStudents.length)
            : 100;

          return (
            <div key={team.id} className="bg-white p-4 rounded-xl border border-neutral-200 shadow-2xs space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: team.color }} />
                  <span className="font-bold text-xs text-neutral-900">{team.name}</span>
                </div>
                <span className="font-bold text-xs text-blue-700">{teamAvgRate}%</span>
              </div>
              <div className="w-full bg-neutral-100 h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all"
                  style={{ 
                    width: `${teamAvgRate}%`,
                    backgroundColor: teamAvgRate >= 90 ? '#10b981' : teamAvgRate >= 80 ? '#f59e0b' : '#ef4444'
                  }}
                />
              </div>
              <div className="text-[11px] text-neutral-500 flex justify-between">
                <span>{teamStudents.length} thành viên</span>
                <span>{teamStudents.filter(s => s.absent > 0).length} bạn từng vắng</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Filter and Table */}
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs space-y-4 p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm kiếm học sinh..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-neutral-300 rounded-xl"
            />
          </div>

          <select
            value={filterTeam}
            onChange={e => setFilterTeam(e.target.value)}
            className="px-3 py-2 text-xs border border-neutral-300 rounded-xl bg-white"
          >
            <option value="all">Tất cả các tổ</option>
            {teams.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>

          <select
            value={filterThreshold}
            onChange={e => setFilterThreshold(e.target.value as any)}
            className="px-3 py-2 text-xs border border-neutral-300 rounded-xl bg-white font-medium"
          >
            <option value="all">Tất cả học sinh ({students.length})</option>
            <option value="warning">⚠️ Cần nhắc nhở (Vắng &gt;= 3, &lt;85%)</option>
            <option value="perfect">⭐ Chuyên cần xuất sắc (100%)</option>
          </select>
        </div>

        {/* Attendance Statistics Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 border-y border-neutral-200 text-neutral-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4 w-12 text-center">STT</th>
                <th className="py-3 px-4">Họ và tên học sinh</th>
                <th className="py-3 px-4">Tổ</th>
                <th className="py-3 px-4 text-center">Tổng ngày</th>
                <th className="py-3 px-4 text-center text-emerald-700">Có mặt</th>
                <th className="py-3 px-4 text-center text-rose-700">Vắng K.phép</th>
                <th className="py-3 px-4 text-center text-sky-700">Nghỉ phép</th>
                <th className="py-3 px-4 text-center text-amber-700">Đi muộn</th>
                <th className="py-3 px-4 text-center">Tỷ lệ chuyên cần</th>
                <th className="py-3 px-4 text-center">Đánh giá</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-100 text-neutral-800">
              {filteredStats.map(item => (
                <tr 
                  key={item.student.id} 
                  className={`hover:bg-neutral-50/80 transition ${
                    item.isAtRisk ? 'bg-rose-50/40' : ''
                  }`}
                >
                  <td className="py-3 px-4 text-center font-bold text-neutral-500">
                    {item.student.stt}
                  </td>

                  <td className="py-3 px-4">
                    <button
                      onClick={() => setSelectedStudentForProfile(item.student)}
                      className="font-bold text-neutral-900 hover:text-blue-600 text-left block"
                    >
                      {item.student.fullName}
                    </button>
                    <div className="text-[10px] text-neutral-400">{item.student.role}</div>
                  </td>

                  <td className="py-3 px-4">
                    <span className="font-medium text-neutral-700">{item.team?.name || item.student.teamId}</span>
                  </td>

                  <td className="py-3 px-4 text-center font-bold text-neutral-700">
                    {item.totalDays}
                  </td>

                  <td className="py-3 px-4 text-center font-bold text-emerald-700">
                    {item.present}
                  </td>

                  <td className="py-3 px-4 text-center font-bold text-rose-700">
                    {item.absent}
                  </td>

                  <td className="py-3 px-4 text-center font-bold text-sky-700">
                    {item.excused}
                  </td>

                  <td className="py-3 px-4 text-center font-bold text-amber-700">
                    {item.late}
                  </td>

                  <td className="py-3 px-4 text-center">
                    <div className="inline-flex items-center gap-1 font-black text-sm">
                      <span className={item.rate >= 90 ? 'text-emerald-700' : item.rate >= 80 ? 'text-amber-600' : 'text-rose-600'}>
                        {item.rate}%
                      </span>
                    </div>
                  </td>

                  <td className="py-3 px-4 text-center">
                    {item.isAtRisk ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                        ⚠️ Cần lưu ý
                      </span>
                    ) : item.rate === 100 ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                        ⭐ Xuất sắc
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-100 text-neutral-700">
                        Tốt
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
