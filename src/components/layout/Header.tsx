import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  School, 
  GraduationCap, 
  Calendar, 
  User, 
  Edit3, 
  Check, 
  X, 
  CheckCircle, 
  Trophy, 
  RotateCw, 
  Users, 
  CalendarDays, 
  BarChart3, 
  Sparkles,
  Presentation,
  Menu
} from 'lucide-react';

interface HeaderProps {
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenMobileMenu }) => {
  const { settings, updateSettings, setActiveTab, setPresentationMode, students, teams, getTeamTotalScore, attendanceRecords } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    schoolName: settings.schoolName,
    className: settings.className,
    schoolYear: settings.schoolYear,
    teacherName: settings.teacherName
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData({
      schoolName: settings.schoolName,
      className: settings.className,
      schoolYear: settings.schoolYear,
      teacherName: settings.teacherName
    });
    setIsEditing(false);
  };

  // Compute today's attendance stats
  const today = new Date().toISOString().split('T')[0];
  const todayAtt = attendanceRecords.filter(r => r.date === today);
  const presentCount = todayAtt.filter(r => r.status === 'present').length;
  const absentCount = todayAtt.filter(r => r.status === 'absent').length;
  const excusedCount = todayAtt.filter(r => r.status === 'excused').length;
  const lateCount = todayAtt.filter(r => r.status === 'late').length;

  // Leading team
  const teamScores = teams.map(t => ({ team: t, points: getTeamTotalScore(t.id) })).sort((a, b) => b.points - a.points);
  const leadingTeam = teamScores[0];

  return (
    <header id="main-header" className="bg-white border-b border-neutral-200 shadow-xs sticky top-0 z-30">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex items-center justify-between gap-4">
          
          {/* Mobile menu trigger + Logo/Title */}
          <div className="flex items-center gap-3">
            <button
              id="mobile-menu-toggle-btn"
              onClick={onOpenMobileMenu}
              className="lg:hidden p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition"
              aria-label="Mở menu điều hướng"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm shadow-blue-500/20 shrink-0">
                360
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-extrabold text-lg text-blue-900 tracking-tight leading-none">
                    GVCN 360
                  </h1>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-800 tracking-wide">
                    PRO
                  </span>
                </div>
                <p className="text-[11px] font-medium text-neutral-500 tracking-wide uppercase mt-0.5">
                  Trợ lý số cho Giáo viên Chủ nhiệm
                </p>
              </div>
            </div>
          </div>

          {/* Class Metadata Info (School, Class, Year, Teacher) */}
          {!isEditing ? (
            <div className="hidden md:flex items-center gap-3 bg-neutral-50 border border-neutral-200/80 px-3.5 py-1.5 rounded-xl text-xs text-neutral-700">
              <div className="flex items-center gap-1.5 font-semibold text-blue-800">
                <School className="w-3.5 h-3.5 text-blue-600" />
                <span>{settings.schoolName || 'Chưa đặt trường'}</span>
              </div>
              <span className="text-neutral-300">•</span>
              <div className="flex items-center gap-1.5 font-bold text-neutral-900 bg-white px-2 py-0.5 rounded border border-neutral-200 shadow-2xs">
                <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                <span>Lớp {settings.className}</span>
              </div>
              <span className="text-neutral-300">•</span>
              <div className="flex items-center gap-1 text-neutral-600">
                <Calendar className="w-3.5 h-3.5 text-neutral-500" />
                <span>{settings.schoolYear}</span>
              </div>
              <span className="text-neutral-300">•</span>
              <div className="flex items-center gap-1 text-neutral-600 font-medium">
                <User className="w-3.5 h-3.5 text-orange-500" />
                <span>GVCN: <strong className="text-neutral-800">{settings.teacherName}</strong></span>
              </div>
              <button
                id="edit-class-info-btn"
                onClick={() => setIsEditing(true)}
                className="ml-1 text-neutral-400 hover:text-blue-600 p-1 rounded hover:bg-neutral-200 transition"
                title="Chỉnh sửa thông tin lớp"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <form onSubmit={handleSave} className="flex items-center gap-2 bg-blue-50 border border-blue-200 p-1.5 rounded-xl text-xs">
              <input
                id="input-school-name"
                type="text"
                placeholder="Tên trường"
                value={formData.schoolName}
                onChange={e => setFormData({ ...formData, schoolName: e.target.value })}
                className="px-2 py-1 bg-white border border-neutral-300 rounded text-xs w-36 focus:outline-blue-500"
              />
              <input
                id="input-class-name"
                type="text"
                placeholder="Lớp"
                value={formData.className}
                onChange={e => setFormData({ ...formData, className: e.target.value })}
                className="px-2 py-1 bg-white border border-neutral-300 rounded text-xs w-16 focus:outline-blue-500"
              />
              <input
                id="input-school-year"
                type="text"
                placeholder="Năm học"
                value={formData.schoolYear}
                onChange={e => setFormData({ ...formData, schoolYear: e.target.value })}
                className="px-2 py-1 bg-white border border-neutral-300 rounded text-xs w-24 focus:outline-blue-500"
              />
              <input
                id="input-teacher-name"
                type="text"
                placeholder="Tên GVCN"
                value={formData.teacherName}
                onChange={e => setFormData({ ...formData, teacherName: e.target.value })}
                className="px-2 py-1 bg-white border border-neutral-300 rounded text-xs w-28 focus:outline-blue-500"
              />
              <button
                id="save-class-info-btn"
                type="submit"
                className="p-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                title="Lưu"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button
                id="cancel-class-info-btn"
                type="button"
                onClick={handleCancel}
                className="p-1 bg-neutral-200 text-neutral-700 rounded hover:bg-neutral-300 transition"
                title="Hủy"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          {/* Action buttons on header */}
          <div className="flex items-center gap-2">
            <button
              id="presentation-mode-btn"
              onClick={() => {
                setActiveTab('weekly-summary');
                setPresentationMode(true);
              }}
              className="flex items-center gap-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-xs transition"
              title="Chế độ Trình chiếu Sinh hoạt lớp"
            >
              <Presentation className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Trình chiếu SHL</span>
            </button>

            <button
              id="ai-assistant-header-btn"
              onClick={() => setActiveTab('ai-assistant')}
              className="flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold px-3 py-1.5 rounded-lg transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600 animate-pulse" />
              <span className="hidden sm:inline">Trợ lý A.I</span>
            </button>
          </div>
        </div>

        {/* Quick Access Bar */}
        <div className="mt-2.5 pt-2.5 border-t border-neutral-100 flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider hidden lg:inline mr-1">
              Truy cập nhanh:
            </span>

            <button
              id="quick-attendance-btn"
              onClick={() => setActiveTab('attendance')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-md text-xs font-medium transition whitespace-nowrap"
            >
              <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
              <span>Điểm danh</span>
            </button>

            <button
              id="quick-competition-btn"
              onClick={() => setActiveTab('competition')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 rounded-md text-xs font-medium transition whitespace-nowrap"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-600" />
              <span>Thi đua</span>
            </button>

            <button
              id="quick-wheel-btn"
              onClick={() => setActiveTab('lucky-wheel')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 rounded-md text-xs font-medium transition whitespace-nowrap"
            >
              <RotateCw className="w-3.5 h-3.5 text-purple-600" />
              <span>Vòng quay</span>
            </button>

            <button
              id="quick-students-btn"
              onClick={() => setActiveTab('students')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-md text-xs font-medium transition whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-blue-600" />
              <span>Học sinh ({students.length})</span>
            </button>

            <button
              id="quick-activities-btn"
              onClick={() => setActiveTab('activities')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 rounded-md text-xs font-medium transition whitespace-nowrap"
            >
              <CalendarDays className="w-3.5 h-3.5 text-rose-600" />
              <span>Hoạt động</span>
            </button>

            <button
              id="quick-reports-btn"
              onClick={() => setActiveTab('reports')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200 rounded-md text-xs font-medium transition whitespace-nowrap"
            >
              <BarChart3 className="w-3.5 h-3.5 text-indigo-600" />
              <span>Báo cáo</span>
            </button>
          </div>

          {/* Quick Realtime Pill */}
          <div className="hidden sm:flex items-center gap-2 text-xs text-neutral-500 shrink-0">
            {leadingTeam && (
              <span className="bg-amber-100/70 text-amber-900 border border-amber-200 px-2 py-0.5 rounded font-medium text-[11px]">
                🏆 Dẫn đầu: <strong>{leadingTeam.team.name}</strong> ({leadingTeam.points}đ)
              </span>
            )}
            <span className="bg-neutral-100 text-neutral-700 px-2 py-0.5 rounded text-[11px]">
              Sĩ số: <strong>{students.length}</strong>
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
