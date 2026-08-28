/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardView } from './components/dashboard/DashboardView';
import { StudentManagementView } from './components/students/StudentManagementView';
import { StudentProfileModal } from './components/students/StudentProfileModal';
import { TeamManagementView } from './components/teams/TeamManagementView';
import { AttendanceView } from './components/attendance/AttendanceView';
import { AttendanceStatsView } from './components/attendance/AttendanceStatsView';
import { CompetitionView } from './components/competition/CompetitionView';
import { TeamCompetitionView } from './components/competition/TeamCompetitionView';
import { LeaderboardView } from './components/competition/LeaderboardView';
import { BadgesView } from './components/competition/BadgesView';
import { DisciplineView } from './components/competition/DisciplineView';
import { LuckyWheelView } from './components/tools/LuckyWheelView';
import { RandomGroupView } from './components/tools/RandomGroupView';
import { DutyScheduleView } from './components/tools/DutyScheduleView';
import { BirthdaysView } from './components/tools/BirthdaysView';
import { ActivitiesView } from './components/activities/ActivitiesView';
import { TasksView } from './components/activities/TasksView';
import { AttentionAlertView } from './components/attention/AttentionAlertView';
import { TeacherDiaryView } from './components/diary/TeacherDiaryView';
import { ParentsManagementView } from './components/parents/ParentsManagementView';
import { WeeklySummaryView } from './components/summary/WeeklySummaryView';
import { AIAssistantView } from './components/ai/AIAssistantView';
import { SettingsView } from './components/settings/SettingsView';
import { 
  Menu, 
  Calendar, 
  Sparkles, 
  Bell, 
  User, 
  RotateCcw,
  Presentation,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundEffects } from './utils/soundEffects';

const MainLayout: React.FC = () => {
  const { 
    activeTab, 
    setActiveTab, 
    settings, 
    students,
    selectedStudentForProfile,
    setSelectedStudentForProfile
  } = useApp();

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Today in Vietnamese
  const today = new Date();
  const dateString = today.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'numeric',
    year: 'numeric'
  });

  const handleCelebrate = () => {
    soundEffects.playVictory();
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'students':
        return <StudentManagementView />;
      case 'teams':
        return <TeamManagementView />;
      case 'attendance':
        return <AttendanceView />;
      case 'attendance-stats':
        return <AttendanceStatsView />;
      case 'competition-points':
        return <CompetitionView />;
      case 'competition-teams':
        return <TeamCompetitionView />;
      case 'competition-leaderboard':
        return <LeaderboardView />;
      case 'competition-badges':
        return <BadgesView />;
      case 'competition-discipline':
        return <DisciplineView />;
      case 'tools-wheel':
        return <LuckyWheelView />;
      case 'tools-groups':
        return <RandomGroupView />;
      case 'tools-duty':
        return <DutyScheduleView />;
      case 'tools-birthdays':
        return <BirthdaysView />;
      case 'activities':
        return <ActivitiesView />;
      case 'tasks':
        return <TasksView />;
      case 'attention-alerts':
        return <AttentionAlertView />;
      case 'teacher-diary':
        return <TeacherDiaryView />;
      case 'parents':
        return <ParentsManagementView />;
      case 'weekly-summary':
        return <WeeklySummaryView />;
      case 'ai-assistant':
        return <AIAssistantView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen bg-neutral-100 text-neutral-900 font-sans overflow-hidden">
      
      {/* Sidebar Navigation */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-neutral-200 shadow-2xs px-4 sm:px-6 flex items-center justify-between z-30 shrink-0">
          
          {/* Left: Mobile Menu Toggle & Class Info */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl text-neutral-600 hover:bg-neutral-100 transition"
              title="Mở menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-sm shadow-xs">
                {settings.className}
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-extrabold text-sm sm:text-base text-neutral-900 leading-tight">
                    GVCN 360
                  </h1>
                  <span className="hidden sm:inline-block px-2 py-0.2 bg-blue-50 text-blue-700 rounded-full text-[10px] font-extrabold border border-blue-200">
                    {settings.schoolYear}
                  </span>
                </div>
                <p className="text-[11px] text-neutral-400 font-medium hidden sm:block">
                  GVCN: <span className="text-neutral-700 font-bold">{settings.teacherName}</span> • {students.length} học sinh
                </p>
              </div>
            </div>
          </div>

          {/* Right: Quick actions & Today's Date */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Today's date pill */}
            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-neutral-50 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-600">
              <Calendar className="w-3.5 h-3.5 text-blue-600" />
              <span className="capitalize">{dateString}</span>
            </div>

            {/* Quick Sinh hoạt lớp shortcut */}
            <button
              onClick={() => setActiveTab('weekly-summary')}
              className="hidden sm:flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold transition shadow-2xs"
              title="Mở chế độ trình chiếu Sinh hoạt lớp"
            >
              <Presentation className="w-3.5 h-3.5 text-amber-600" />
              <span>Sinh Hoạt Lớp</span>
            </button>

            {/* Quick Wheel shortcut */}
            <button
              onClick={() => setActiveTab('tools-wheel')}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-2xs"
              title="Vòng quay gọi tên"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Vòng Quay May Mắn</span>
              <span className="sm:hidden">🎡 Quay</span>
            </button>

            {/* Help / Info */}
            <button
              onClick={() => setShowHelpModal(true)}
              className="p-2 text-neutral-400 hover:text-blue-600 hover:bg-neutral-100 rounded-xl transition"
              title="Hướng dẫn sử dụng"
            >
              <HelpCircle className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Scrollable View Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-7 custom-scrollbar">
          <div className="max-w-7xl mx-auto pb-12">
            {renderActiveView()}
          </div>
        </main>
      </div>

      {/* Student Profile Modal */}
      {selectedStudentForProfile && (
        <StudentProfileModal
          student={selectedStudentForProfile}
          onClose={() => setSelectedStudentForProfile(null)}
        />
      )}

      {/* Help & Guide Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 border border-neutral-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-sm">
                  360
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-neutral-900">GVCN 360 - Trợ Lý Số Toàn Diện</h3>
                  <p className="text-[11px] text-neutral-400">Bản quyền phần mềm giáo dục • THẦY ĐAT</p>
                </div>
              </div>
              <button onClick={() => setShowHelpModal(false)} className="text-neutral-400 hover:text-neutral-700 text-lg font-bold">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-neutral-700 leading-relaxed max-h-96 overflow-y-auto custom-scrollbar pr-1">
              <div className="p-3 bg-blue-50 rounded-xl border border-blue-200">
                <h4 className="font-bold text-blue-900 mb-1">🌟 Tiện ích nổi bật:</h4>
                <ul className="list-disc list-inside space-y-1 text-blue-950">
                  <li><strong>Điểm danh 1 chạm:</strong> Có mặt, Vắng có phép, Không phép, Đi muộn.</li>
                  <li><strong>Thi đua 2 chiều:</strong> Cộng/Trừ điểm trực quan, tự động tính tổng theo Tổ.</li>
                  <li><strong>Trợ lý AI sư phạm:</strong> Tự sinh nhận xét học bạ, soạn tin nhắn Zalo, lên giáo án SHL.</li>
                  <li><strong>Vòng quay gọi tên & Chia nhóm:</strong> Tương tác hào hứng trong giờ học.</li>
                  <li><strong>Xuất báo cáo Excel:</strong> Xuất danh sách, sổ điểm danh, bảng thi đua 1 click.</li>
                </ul>
              </div>

              <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                <h4 className="font-bold text-neutral-800 mb-1">💾 Lưu trữ an toàn:</h4>
                <p className="text-neutral-600">
                  Toàn bộ dữ liệu của thầy cô được lưu trữ an toàn trong trình duyệt (Local Storage). Thầy cô có thể vào mục <strong>Cài đặt &gt; Sao lưu</strong> để tải tệp JSON về máy tính bất cứ lúc nào!
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowHelpModal(false)}
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs"
              >
                Đã Hiểu
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
