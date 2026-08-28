import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Users,
  CheckSquare,
  TrendingUp,
  Trophy,
  Shield,
  Award,
  RotateCw,
  Shuffle,
  CalendarDays,
  ListTodo,
  Sparkles,
  Cake,
  FileWarning,
  BookOpen,
  PhoneCall,
  AlertOctagon,
  Presentation,
  BarChart4,
  Download,
  Bot,
  Settings,
  X,
  Flame,
  CheckCircle2
} from 'lucide-react';

interface SidebarProps {
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpenMobile, onCloseMobile }) => {
  const { 
    activeTab, 
    setActiveTab, 
    tasks, 
    attentionAlerts, 
    students 
  } = useApp();

  // Badge count calculations
  const pendingTasksCount = tasks.filter(t => t.status === 'pending').length;
  const attentionCount = attentionAlerts.length;
  
  // Birthdays this month
  const currentMonth = new Date().getMonth() + 1;
  const birthdayCount = students.filter(s => {
    if (!s.birthDate) return false;
    const m = parseInt(s.birthDate.split('-')[1], 10);
    return m === currentMonth;
  }).length;

  const menuSections = [
    {
      title: 'TỔNG QUAN & HỌC SINH',
      items: [
        { id: 'dashboard', label: 'Tổng quan Dashboard', icon: LayoutDashboard },
        { id: 'students', label: 'Quản lý Học sinh', icon: Users, badge: students.length },
        { id: 'teams', label: 'Chia tổ & Phân công', icon: Shield },
        { id: 'parents', label: 'Quản lý Phụ huynh', icon: PhoneCall },
      ]
    },
    {
      title: 'ĐIỂM DANH & CHUYÊN CẦN',
      items: [
        { id: 'attendance', label: 'Điểm danh hằng ngày', icon: CheckSquare },
        { id: 'attendance-stats', label: 'Thống kê chuyên cần', icon: TrendingUp },
      ]
    },
    {
      title: 'THI ĐUA & KHEN THƯỞNG',
      items: [
        { id: 'competition', label: 'Thi đua & Cộng/Trừ điểm', icon: Flame },
        { id: 'team-competition', label: 'Thi đua các tổ', icon: Trophy },
        { id: 'leaderboard', label: 'Bảng xếp hạng Top', icon: Award },
        { id: 'badges', label: 'Huy hiệu học sinh', icon: Sparkles },
        { id: 'discipline', label: 'Khen thưởng & Vi phạm', icon: FileWarning },
      ]
    },
    {
      title: 'CÔNG CỤ TƯƠNG TÁC LỚP',
      items: [
        { id: 'lucky-wheel', label: 'Vòng quay gọi tên', icon: RotateCw, highlight: true },
        { id: 'random-groups', label: 'Chia nhóm ngẫu nhiên', icon: Shuffle },
        { id: 'duty-schedule', label: 'Lịch trực nhật & Đánh giá', icon: CheckCircle2 },
        { id: 'birthdays', label: 'Sinh nhật học sinh', icon: Cake, badge: birthdayCount > 0 ? `${birthdayCount}` : undefined },
      ]
    },
    {
      title: 'HOẠT ĐỘNG & NỀ NẾP',
      items: [
        { id: 'activities', label: 'Hoạt động lớp', icon: CalendarDays },
        { id: 'tasks', label: 'Nhiệm vụ lớp', icon: ListTodo, badge: pendingTasksCount > 0 ? `${pendingTasksCount}` : undefined, badgeColor: 'bg-amber-500 text-white' },
        { id: 'attention-alert', label: 'Học sinh cần quan tâm', icon: AlertOctagon, badge: attentionCount > 0 ? `${attentionCount}` : undefined, badgeColor: 'bg-rose-500 text-white' },
        { id: 'teacher-diary', label: 'Nhật ký GVCN', icon: BookOpen },
      ]
    },
    {
      title: 'BÁO CÁO & HỖ TRỢ A.I',
      items: [
        { id: 'weekly-summary', label: 'Tổng kết tuần (Sinh hoạt)', icon: Presentation, highlight: true },
        { id: 'reports', label: 'Báo cáo - Thống kê', icon: BarChart4 },
        { id: 'export-data', label: 'Xuất dữ liệu Excel / CSV', icon: Download },
        { id: 'ai-assistant', label: 'Trợ lý A.I GVCN', icon: Bot, isNew: true },
        { id: 'settings', label: 'Cài đặt hệ thống', icon: Settings },
      ]
    }
  ];

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-slate-900 text-slate-200">
      {/* Header inside Sidebar */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-500 to-indigo-500 text-white flex items-center justify-center font-black text-base shadow-md">
            360
          </div>
          <div>
            <div className="font-extrabold text-white text-base leading-tight tracking-tight">
              GVCN 360
            </div>
            <div className="text-[10px] text-blue-400 font-semibold uppercase tracking-wider">
              Trợ lý số Giáo viên
            </div>
          </div>
        </div>

        {/* Close mobile button */}
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          aria-label="Đóng menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Menu Links */}
      <div className="flex-1 overflow-y-auto py-3 px-2.5 space-y-5 custom-scrollbar">
        {menuSections.map((section, idx) => (
          <div key={idx} className="space-y-1">
            <h3 className="px-3 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
              {section.title}
            </h3>
            <div className="space-y-0.5 mt-1">
              {section.items.map(item => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;

                return (
                  <button
                    key={item.id}
                    id={`sidebar-tab-${item.id}`}
                    onClick={() => handleSelectTab(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all group ${
                      isActive
                        ? 'bg-blue-600 text-white font-semibold shadow-xs'
                        : item.highlight
                        ? 'text-amber-300 hover:bg-slate-800 hover:text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 shrink-0 transition ${
                        isActive ? 'text-white' : item.highlight ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-200'
                      }`} />
                      <span className="truncate">{item.label}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.isNew && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-gradient-to-r from-blue-500 to-indigo-500 text-white animate-pulse">
                          A.I
                        </span>
                      )}
                      {item.badge && (
                        <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                          item.badgeColor || (isActive ? 'bg-blue-700 text-white' : 'bg-slate-800 text-slate-300')
                        }`}>
                          {item.badge}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Brand Footer */}
      <div className="p-3.5 border-t border-slate-800/80 bg-slate-950/60">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-orange-500 text-white flex items-center justify-center font-bold text-xs shadow-inner">
            Đ
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-bold text-xs text-white tracking-wide truncate">
              THẦY ĐAT
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              Ứng dụng A.I trong giảng dạy
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Permanent) */}
      <aside 
        id="desktop-sidebar" 
        className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 border-r border-slate-800 z-20 shadow-md"
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (Overlay) */}
      {isOpenMobile && (
        <div 
          id="mobile-sidebar-overlay"
          className="fixed inset-0 z-50 lg:hidden flex"
        >
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          {/* Drawer content */}
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-slate-900 z-10 shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
