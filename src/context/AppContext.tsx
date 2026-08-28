import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import {
  Student,
  Team,
  CompetitionCriterion,
  Badge,
  AttendanceRecord,
  CompetitionRecord,
  ClassActivity,
  ClassTask,
  DutyEvaluation,
  TeacherNote,
  ParentCommunication,
  ClassSettings,
  AttentionAlert,
  WeeklySummaryData,
  AttendanceStatus
} from '../types';
import {
  initialSettings,
  initialTeams,
  initialBadges,
  initialCriteria,
  initialStudents,
  initialActivities,
  initialTasks,
  initialDutyEvaluations,
  initialTeacherNotes,
  initialParentCommunications,
  initialCompetitionRecords,
  initialAttendanceRecords
} from '../data/initialData';
import { soundFX } from '../utils/soundEffects';

const STORAGE_KEY = 'GVCN360_APP_STORAGE_V1';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  message: string;
}

interface AppContextType {
  // State
  settings: ClassSettings;
  teams: Team[];
  students: Student[];
  criteria: CompetitionCriterion[];
  badges: Badge[];
  attendanceRecords: AttendanceRecord[];
  competitionRecords: CompetitionRecord[];
  activities: ClassActivity[];
  tasks: ClassTask[];
  dutyEvaluations: DutyEvaluation[];
  teacherNotes: TeacherNote[];
  parentCommunications: ParentCommunication[];
  toasts: ToastMessage[];
  
  // Navigation & UI state
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedStudentForProfile: Student | null;
  setSelectedStudentForProfile: (student: Student | null) => void;
  presentationMode: boolean;
  setPresentationMode: (active: boolean) => void;

  // Toast
  showToast: (message: string, type?: 'success' | 'error' | 'info' | 'warning') => void;
  removeToast: (id: string) => void;

  // Settings
  updateSettings: (newSettings: Partial<ClassSettings>) => void;

  // Students CRUD
  addStudent: (student: Omit<Student, 'id' | 'stt' | 'totalPoints' | 'totalAbsences' | 'totalLates' | 'totalExcused' | 'achievementsCount' | 'violationsCount' | 'badges'>) => void;
  updateStudent: (id: string, updatedData: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  moveStudentToTeam: (studentId: string, newTeamId: string) => void;

  // Teams
  addTeam: (name: string, color: string, description?: string) => void;
  updateTeam: (id: string, updatedData: Partial<Team>) => void;
  deleteTeam: (id: string) => void;
  adjustTeamBonusPoints: (teamId: string, points: number, note?: string) => void;

  // Attendance
  saveAttendanceForDate: (date: string, records: { studentId: string; status: AttendanceStatus; note?: string }[]) => void;
  getAttendanceForDate: (date: string) => Record<string, { status: AttendanceStatus; note?: string }>;

  // Competition & Points
  addStudentPoints: (studentId: string, criterionName: string, points: number, note?: string, type?: 'positive' | 'negative') => void;
  addTeamPoints: (teamId: string, criterionName: string, points: number, note?: string, type?: 'positive' | 'negative') => void;
  addCriterion: (criterion: Omit<CompetitionCriterion, 'id'>) => void;
  updateCriterion: (id: string, updatedData: Partial<CompetitionCriterion>) => void;
  deleteCriterion: (id: string) => void;

  // Badges
  awardBadgeToStudent: (studentId: string, badgeId: string, reason: string) => void;

  // Activities
  addActivity: (activity: Omit<ClassActivity, 'id' | 'createdAt'>) => void;
  updateActivity: (id: string, updatedData: Partial<ClassActivity>) => void;
  deleteActivity: (id: string) => void;

  // Tasks
  addTask: (task: Omit<ClassTask, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, updatedData: Partial<ClassTask>) => void;
  deleteTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;

  // Duty
  saveDutyEvaluation: (evaluation: Omit<DutyEvaluation, 'id'>) => void;

  // Teacher Diary
  addTeacherNote: (note: Omit<TeacherNote, 'id' | 'createdAt'>) => void;
  updateTeacherNote: (id: string, updatedData: Partial<TeacherNote>) => void;
  deleteTeacherNote: (id: string) => void;

  // Parent Communication
  addParentCommunication: (comm: Omit<ParentCommunication, 'id' | 'createdAt'>) => void;
  deleteParentCommunication: (id: string) => void;

  // Analytics & Derived Data
  attentionAlerts: AttentionAlert[];
  getWeeklySummary: (weekNumber?: number, targetDate?: string) => WeeklySummaryData;
  getTeamTotalScore: (teamId: string) => number;
  getLeaderboard: (timeRange?: 'week' | 'month' | 'term' | 'all') => { student: Student; points: number; rank: number }[];

  // Storage Operations
  exportBackupJSON: () => void;
  importBackupJSON: (jsonString: string) => boolean;
  resetToDemoData: () => void;
  clearAllData: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<ClassSettings>(initialSettings);
  const [teams, setTeams] = useState<Team[]>(initialTeams);
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [criteria, setCriteria] = useState<CompetitionCriterion[]>(initialCriteria);
  const [badges] = useState<Badge[]>(initialBadges);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(initialAttendanceRecords);
  const [competitionRecords, setCompetitionRecords] = useState<CompetitionRecord[]>(initialCompetitionRecords);
  const [activities, setActivities] = useState<ClassActivity[]>(initialActivities);
  const [tasks, setTasks] = useState<ClassTask[]>(initialTasks);
  const [dutyEvaluations, setDutyEvaluations] = useState<DutyEvaluation[]>(initialDutyEvaluations);
  const [teacherNotes, setTeacherNotes] = useState<TeacherNote[]>(initialTeacherNotes);
  const [parentCommunications, setParentCommunications] = useState<ParentCommunication[]>(initialParentCommunications);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [selectedStudentForProfile, setSelectedStudentForProfile] = useState<Student | null>(null);
  const [presentationMode, setPresentationMode] = useState<boolean>(false);

  // Sync sound settings
  useEffect(() => {
    soundFX.enabled = settings.wheelSoundEnabled;
  }, [settings.wheelSoundEnabled]);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.settings) setSettings(parsed.settings);
        if (parsed.teams) setTeams(parsed.teams);
        if (parsed.students) setStudents(parsed.students);
        if (parsed.criteria) setCriteria(parsed.criteria);
        if (parsed.attendanceRecords) setAttendanceRecords(parsed.attendanceRecords);
        if (parsed.competitionRecords) setCompetitionRecords(parsed.competitionRecords);
        if (parsed.activities) setActivities(parsed.activities);
        if (parsed.tasks) setTasks(parsed.tasks);
        if (parsed.dutyEvaluations) setDutyEvaluations(parsed.dutyEvaluations);
        if (parsed.teacherNotes) setTeacherNotes(parsed.teacherNotes);
        if (parsed.parentCommunications) setParentCommunications(parsed.parentCommunications);
      }
    } catch (e) {
      console.error('Không thể đọc dữ liệu từ LocalStorage', e);
    }
  }, []);

  // Save to localStorage when major entities change
  const saveStateToStorage = (
    newSettings = settings,
    newTeams = teams,
    newStudents = students,
    newCriteria = criteria,
    newAttendance = attendanceRecords,
    newCompetition = competitionRecords,
    newActivities = activities,
    newTasks = tasks,
    newDuty = dutyEvaluations,
    newNotes = teacherNotes,
    newParentComms = parentCommunications
  ) => {
    try {
      const stateToSave = {
        settings: newSettings,
        teams: newTeams,
        students: newStudents,
        criteria: newCriteria,
        attendanceRecords: newAttendance,
        competitionRecords: newCompetition,
        activities: newActivities,
        tasks: newTasks,
        dutyEvaluations: newDuty,
        teacherNotes: newNotes,
        parentCommunications: newParentComms,
        savedAt: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch (e) {
      console.error('Lỗi khi lưu dữ liệu LocalStorage', e);
    }
  };

  // Toast Helpers
  const showToast = (message: string, type: 'success' | 'error' | 'info' | 'warning' = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    setToasts(prev => [...prev, { id, type, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Update Settings
  const updateSettings = (newSettingsData: Partial<ClassSettings>) => {
    const updated = { ...settings, ...newSettingsData };
    setSettings(updated);
    saveStateToStorage(updated);
    showToast('Đã lưu cài đặt lớp học thành công!');
  };

  // Recalculate student statistics based on attendance & competition records
  const recomputeStudentStats = (
    currentStudents: Student[],
    currentAttendance = attendanceRecords,
    currentCompetition = competitionRecords
  ): Student[] => {
    return currentStudents.map(student => {
      // Absences and lates
      const studentAtt = currentAttendance.filter(a => a.studentId === student.id);
      const totalAbsences = studentAtt.filter(a => a.status === 'absent').length;
      const totalLates = studentAtt.filter(a => a.status === 'late').length;
      const totalExcused = studentAtt.filter(a => a.status === 'excused').length;

      // Points & achievements
      const studentComp = currentCompetition.filter(c => c.studentId === student.id);
      const totalPoints = studentComp.reduce((sum, item) => sum + item.points, 0);
      const achievementsCount = studentComp.filter(c => c.points > 0).length;
      const violationsCount = studentComp.filter(c => c.points < 0).length;

      return {
        ...student,
        totalAbsences,
        totalLates,
        totalExcused,
        totalPoints,
        achievementsCount,
        violationsCount
      };
    });
  };

  // Student CRUD
  const addStudent = (studentData: Omit<Student, 'id' | 'stt' | 'totalPoints' | 'totalAbsences' | 'totalLates' | 'totalExcused' | 'achievementsCount' | 'violationsCount' | 'badges'>) => {
    const newId = `hs-${Date.now().toString(36)}`;
    const newStudent: Student = {
      ...studentData,
      id: newId,
      stt: students.length + 1,
      totalPoints: 0,
      totalAbsences: 0,
      totalLates: 0,
      totalExcused: 0,
      achievementsCount: 0,
      violationsCount: 0,
      badges: []
    };

    const updatedStudents = [...students, newStudent];
    setStudents(updatedStudents);
    saveStateToStorage(settings, teams, updatedStudents);
    showToast(`Đã thêm học sinh ${newStudent.fullName} thành công!`);
  };

  const updateStudent = (id: string, updatedData: Partial<Student>) => {
    const updated = students.map(s => (s.id === id ? { ...s, ...updatedData } : s));
    setStudents(updated);
    saveStateToStorage(settings, teams, updated);
    showToast('Đã cập nhật thông tin học sinh!');
  };

  const deleteStudent = (id: string) => {
    const target = students.find(s => s.id === id);
    const filtered = students.filter(s => s.id !== id).map((s, idx) => ({ ...s, stt: idx + 1 }));
    setStudents(filtered);
    saveStateToStorage(settings, teams, filtered);
    if (selectedStudentForProfile?.id === id) {
      setSelectedStudentForProfile(null);
    }
    showToast(`Đã xóa học sinh ${target?.fullName || ''} khỏi danh sách.`);
  };

  const moveStudentToTeam = (studentId: string, newTeamId: string) => {
    const updated = students.map(s => (s.id === studentId ? { ...s, teamId: newTeamId } : s));
    setStudents(updated);
    saveStateToStorage(settings, teams, updated);
    const targetStudent = students.find(s => s.id === studentId);
    const targetTeam = teams.find(t => t.id === newTeamId);
    showToast(`Đã chuyển ${targetStudent?.fullName || 'học sinh'} sang ${targetTeam?.name || newTeamId}`);
  };

  // Team Management
  const addTeam = (name: string, color: string, description = '') => {
    const newTeam: Team = {
      id: `team-${Date.now().toString(36)}`,
      name,
      color,
      bonusPoints: 0,
      description
    };
    const updatedTeams = [...teams, newTeam];
    setTeams(updatedTeams);
    saveStateToStorage(settings, updatedTeams);
    showToast(`Đã tạo ${name} thành công!`);
  };

  const updateTeam = (id: string, updatedData: Partial<Team>) => {
    const updated = teams.map(t => (t.id === id ? { ...t, ...updatedData } : t));
    setTeams(updated);
    saveStateToStorage(settings, updated);
    showToast('Đã cập nhật thông tin tổ!');
  };

  const deleteTeam = (id: string) => {
    if (teams.length <= 1) {
      showToast('Phải giữ lại ít nhất 1 tổ!', 'error');
      return;
    }
    const fallbackTeam = teams.find(t => t.id !== id);
    if (!fallbackTeam) return;

    const updatedTeams = teams.filter(t => t.id !== id);
    const updatedStudents = students.map(s => (s.teamId === id ? { ...s, teamId: fallbackTeam.id } : s));

    setTeams(updatedTeams);
    setStudents(updatedStudents);
    saveStateToStorage(settings, updatedTeams, updatedStudents);
    showToast(`Đã xóa tổ và chuyển học sinh sang ${fallbackTeam.name}`);
  };

  const adjustTeamBonusPoints = (teamId: string, points: number, note = 'Điểm trực tiếp từ giáo viên') => {
    const updatedTeams = teams.map(t => (t.id === teamId ? { ...t, bonusPoints: t.bonusPoints + points } : t));
    
    // Also record in competition records
    const newRecord: CompetitionRecord = {
      id: `comp-team-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      teamId,
      criterionName: note,
      points,
      type: points >= 0 ? 'positive' : 'negative',
      createdAt: new Date().toISOString()
    };
    const updatedRecords = [newRecord, ...competitionRecords];

    setTeams(updatedTeams);
    setCompetitionRecords(updatedRecords);
    saveStateToStorage(settings, updatedTeams, students, criteria, attendanceRecords, updatedRecords);
    
    if (points >= 0) soundFX.playSuccessDing();
    else soundFX.playDeductSound();

    const team = teams.find(t => t.id === teamId);
    showToast(`Đã ${points >= 0 ? 'cộng' : 'trừ'} ${Math.abs(points)} điểm cho ${team?.name || 'Tổ'}`);
  };

  // Attendance
  const saveAttendanceForDate = (date: string, records: { studentId: string; status: AttendanceStatus; note?: string }[]) => {
    const now = new Date().toISOString();
    
    // Remove existing records for this date
    const otherDatesRecords = attendanceRecords.filter(r => r.date !== date);
    
    const newRecords: AttendanceRecord[] = records.map(r => ({
      id: `att-${date.replace(/-/g, '')}-${r.studentId}`,
      date,
      studentId: r.studentId,
      status: r.status,
      note: r.note,
      createdAt: now,
      updatedAt: now
    }));

    const updatedAttendance = [...otherDatesRecords, ...newRecords];
    const recomputedStudents = recomputeStudentStats(students, updatedAttendance, competitionRecords);

    setAttendanceRecords(updatedAttendance);
    setStudents(recomputedStudents);
    saveStateToStorage(settings, teams, recomputedStudents, criteria, updatedAttendance);
    
    soundFX.playSuccessDing();
    showToast('Đã lưu điểm danh thành công.');
  };

  const getAttendanceForDate = (date: string): Record<string, { status: AttendanceStatus; note?: string }> => {
    const map: Record<string, { status: AttendanceStatus; note?: string }> = {};
    const forDate = attendanceRecords.filter(r => r.date === date);
    forDate.forEach(r => {
      map[r.studentId] = { status: r.status, note: r.note };
    });
    return map;
  };

  // Competition & Points
  const addStudentPoints = (
    studentId: string,
    criterionName: string,
    points: number,
    note = '',
    type: 'positive' | 'negative' = points >= 0 ? 'positive' : 'negative'
  ) => {
    const targetStudent = students.find(s => s.id === studentId);
    if (!targetStudent) return;

    const newRecord: CompetitionRecord = {
      id: `comp-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      date: new Date().toISOString().split('T')[0],
      studentId,
      criterionName,
      points,
      note,
      type,
      createdAt: new Date().toISOString()
    };

    const updatedRecords = [newRecord, ...competitionRecords];
    const recomputed = recomputeStudentStats(students, attendanceRecords, updatedRecords);

    setCompetitionRecords(updatedRecords);
    setStudents(recomputed);
    saveStateToStorage(settings, teams, recomputed, criteria, attendanceRecords, updatedRecords);

    if (points >= 0) {
      soundFX.playSuccessDing();
      showToast(`Đã cộng ${points} điểm cho ${targetStudent.fullName}.`);
    } else {
      soundFX.playDeductSound();
      showToast(`Đã trừ ${Math.abs(points)} điểm của ${targetStudent.fullName}.`, 'warning');
    }
  };

  const addTeamPoints = (teamId: string, criterionName: string, points: number, note = '', type: 'positive' | 'negative' = points >= 0 ? 'positive' : 'negative') => {
    adjustTeamBonusPoints(teamId, points, `${criterionName}${note ? ` (${note})` : ''}`);
  };

  // Criteria CRUD
  const addCriterion = (criterionData: Omit<CompetitionCriterion, 'id'>) => {
    const newCrit: CompetitionCriterion = {
      ...criterionData,
      id: `crit-${Date.now().toString(36)}`
    };
    const updated = [...criteria, newCrit];
    setCriteria(updated);
    saveStateToStorage(settings, teams, students, updated);
    showToast(`Đã thêm tiêu chí: "${newCrit.name}"`);
  };

  const updateCriterion = (id: string, updatedData: Partial<CompetitionCriterion>) => {
    const updated = criteria.map(c => (c.id === id ? { ...c, ...updatedData } : c));
    setCriteria(updated);
    saveStateToStorage(settings, teams, students, updated);
    showToast('Đã cập nhật tiêu chí thi đua!');
  };

  const deleteCriterion = (id: string) => {
    const updated = criteria.filter(c => c.id !== id);
    setCriteria(updated);
    saveStateToStorage(settings, teams, students, updated);
    showToast('Đã xóa tiêu chí thi đua.');
  };

  // Badges
  const awardBadgeToStudent = (studentId: string, badgeId: string, reason: string) => {
    const targetStudent = students.find(s => s.id === studentId);
    const targetBadge = badges.find(b => b.id === badgeId);
    if (!targetStudent || !targetBadge) return;

    const currentBadges = targetStudent.badges || [];
    if (!currentBadges.includes(badgeId)) {
      currentBadges.push(badgeId);
    }

    // Award +5 points for receiving a badge
    const badgePoints = 5;
    const newRecord: CompetitionRecord = {
      id: `badge-comp-${Date.now()}`,
      date: new Date().toISOString().split('T')[0],
      studentId,
      criterionName: `Huy hiệu: ${targetBadge.title}`,
      points: badgePoints,
      note: reason,
      type: 'positive',
      createdAt: new Date().toISOString()
    };

    const updatedRecords = [newRecord, ...competitionRecords];
    const updatedStudents = students.map(s => (s.id === studentId ? { ...s, badges: [...currentBadges] } : s));
    const recomputed = recomputeStudentStats(updatedStudents, attendanceRecords, updatedRecords);

    setCompetitionRecords(updatedRecords);
    setStudents(recomputed);
    saveStateToStorage(settings, teams, recomputed, criteria, attendanceRecords, updatedRecords);

    soundFX.playWinFanfare();
    showToast(`🎉 Đã trao huy hiệu "${targetBadge.title}" cho ${targetStudent.fullName}! (+5 điểm)`);
  };

  // Activities CRUD
  const addActivity = (activityData: Omit<ClassActivity, 'id' | 'createdAt'>) => {
    const newAct: ClassActivity = {
      ...activityData,
      id: `act-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString()
    };
    const updated = [newAct, ...activities];
    setActivities(updated);
    saveStateToStorage(settings, teams, students, criteria, attendanceRecords, competitionRecords, updated);
    showToast('Đã tạo hoạt động lớp thành công.');
  };

  const updateActivity = (id: string, updatedData: Partial<ClassActivity>) => {
    const updated = activities.map(a => (a.id === id ? { ...a, ...updatedData } : a));
    setActivities(updated);
    saveStateToStorage(settings, teams, students, criteria, attendanceRecords, competitionRecords, updated);
    showToast('Đã cập nhật hoạt động lớp!');
  };

  const deleteActivity = (id: string) => {
    const updated = activities.filter(a => a.id !== id);
    setActivities(updated);
    saveStateToStorage(settings, teams, students, criteria, attendanceRecords, competitionRecords, updated);
    showToast('Đã xóa hoạt động lớp.');
  };

  // Tasks CRUD
  const addTask = (taskData: Omit<ClassTask, 'id' | 'createdAt'>) => {
    const newTask: ClassTask = {
      ...taskData,
      id: `task-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString()
    };
    const updated = [newTask, ...tasks];
    setTasks(updated);
    saveStateToStorage(settings, teams, students, criteria, attendanceRecords, competitionRecords, activities, updated);
    showToast('Đã giao nhiệm vụ mới!');
  };

  const updateTask = (id: string, updatedData: Partial<ClassTask>) => {
    const updated = tasks.map(t => (t.id === id ? { ...t, ...updatedData } : t));
    setTasks(updated);
    saveStateToStorage(settings, teams, students, criteria, attendanceRecords, competitionRecords, activities, updated);
    showToast('Đã cập nhật nhiệm vụ!');
  };

  const deleteTask = (id: string) => {
    const updated = tasks.filter(t => t.id !== id);
    setTasks(updated);
    saveStateToStorage(settings, teams, students, criteria, attendanceRecords, competitionRecords, activities, updated);
    showToast('Đã xóa nhiệm vụ.');
  };

  const toggleTaskStatus = (id: string) => {
    const target = tasks.find(t => t.id === id);
    if (!target) return;
    const nextStatus: Record<string, 'pending' | 'in_progress' | 'completed'> = {
      pending: 'in_progress',
      in_progress: 'completed',
      completed: 'pending'
    };
    const newStatus = nextStatus[target.status];
    updateTask(id, { status: newStatus });
  };

  // Duty Evaluation
  const saveDutyEvaluation = (evaluationData: Omit<DutyEvaluation, 'id'>) => {
    const newEval: DutyEvaluation = {
      ...evaluationData,
      id: `duty-${Date.now().toString(36)}`
    };
    const updated = [newEval, ...dutyEvaluations];
    setDutyEvaluations(updated);

    // Auto team bonus points based on rating
    if (newEval.rating >= 4 && newEval.teamId) {
      const bonus = newEval.rating === 5 ? 3 : 2;
      adjustTeamBonusPoints(newEval.teamId, bonus, `Trực nhật ${newEval.dayOfWeek}: Đạt ${newEval.rating} sao ⭐`);
    }

    saveStateToStorage(settings, teams, students, criteria, attendanceRecords, competitionRecords, activities, tasks, updated);
    showToast(`Đã lưu đánh giá trực nhật (${newEval.rating} sao ⭐)`);
  };

  // Teacher Diary Notes
  const addTeacherNote = (noteData: Omit<TeacherNote, 'id' | 'createdAt'>) => {
    const newNote: TeacherNote = {
      ...noteData,
      id: `note-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString()
    };
    const updated = [newNote, ...teacherNotes];
    setTeacherNotes(updated);
    saveStateToStorage(settings, teams, students, criteria, attendanceRecords, competitionRecords, activities, tasks, dutyEvaluations, updated);
    showToast('Đã lưu nhật ký GVCN!');
  };

  const updateTeacherNote = (id: string, updatedData: Partial<TeacherNote>) => {
    const updated = teacherNotes.map(n => (n.id === id ? { ...n, ...updatedData } : n));
    setTeacherNotes(updated);
    saveStateToStorage(settings, teams, students, criteria, attendanceRecords, competitionRecords, activities, tasks, dutyEvaluations, updated);
    showToast('Đã cập nhật nhật ký GVCN!');
  };

  const deleteTeacherNote = (id: string) => {
    const updated = teacherNotes.filter(n => n.id !== id);
    setTeacherNotes(updated);
    saveStateToStorage(settings, teams, students, criteria, attendanceRecords, competitionRecords, activities, tasks, dutyEvaluations, updated);
    showToast('Đã xóa nhật ký.');
  };

  // Parent Communication
  const addParentCommunication = (commData: Omit<ParentCommunication, 'id' | 'createdAt'>) => {
    const newComm: ParentCommunication = {
      ...commData,
      id: `comm-${Date.now().toString(36)}`,
      createdAt: new Date().toISOString()
    };
    const updated = [newComm, ...parentCommunications];
    setParentCommunications(updated);
    saveStateToStorage(settings, teams, students, criteria, attendanceRecords, competitionRecords, activities, tasks, dutyEvaluations, teacherNotes, updated);
    showToast('Đã lưu nhật ký trao đổi phụ huynh!');
  };

  const deleteParentCommunication = (id: string) => {
    const updated = parentCommunications.filter(c => c.id !== id);
    setParentCommunications(updated);
    saveStateToStorage(settings, teams, students, criteria, attendanceRecords, competitionRecords, activities, tasks, dutyEvaluations, teacherNotes, updated);
    showToast('Đã xóa trao đổi phụ huynh.');
  };

  // Analytics: Total Team Score (Student Points in Team + Direct Team Bonus Points)
  const getTeamTotalScore = (teamId: string): number => {
    const team = teams.find(t => t.id === teamId);
    if (!team) return 0;
    
    // Points of students in this team
    const teamStudents = students.filter(s => s.teamId === teamId);
    const studentsTotalPoints = teamStudents.reduce((sum, s) => sum + s.totalPoints, 0);

    return studentsTotalPoints + (team.bonusPoints || 0);
  };

  // Analytics: Leaderboard
  const getLeaderboard = (timeRange: 'week' | 'month' | 'term' | 'all' = 'all') => {
    let filteredRecords = competitionRecords;
    const now = new Date();

    if (timeRange === 'week') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(now.getDate() - 7);
      filteredRecords = competitionRecords.filter(r => new Date(r.date) >= oneWeekAgo);
    } else if (timeRange === 'month') {
      const oneMonthAgo = new Date();
      oneMonthAgo.setDate(now.getDate() - 30);
      filteredRecords = competitionRecords.filter(r => new Date(r.date) >= oneMonthAgo);
    }

    const studentScoreMap = new Map<string, number>();
    students.forEach(s => {
      if (timeRange === 'all') {
        studentScoreMap.set(s.id, s.totalPoints);
      } else {
        const studentComps = filteredRecords.filter(r => r.studentId === s.id);
        const score = studentComps.reduce((sum, r) => sum + r.points, 0);
        studentScoreMap.set(s.id, score);
      }
    });

    const sorted = [...students].sort((a, b) => {
      const scoreA = studentScoreMap.get(a.id) || 0;
      const scoreB = studentScoreMap.get(b.id) || 0;
      return scoreB - scoreA;
    });

    return sorted.map((student, idx) => ({
      student,
      points: studentScoreMap.get(student.id) || 0,
      rank: idx + 1
    }));
  };

  // Analytics: At-risk / Attention students
  const attentionAlerts = useMemo<AttentionAlert[]>(() => {
    const alerts: AttentionAlert[] = [];

    students.forEach(student => {
      const reasons: string[] = [];
      let severity: 'high' | 'medium' | 'low' = 'low';

      if (student.totalAbsences >= 3) {
        reasons.push(`Nghỉ học nhiều (${student.totalAbsences} buổi)`);
        severity = 'high';
      } else if (student.totalAbsences >= 2) {
        reasons.push(`Nghỉ học ${student.totalAbsences} buổi`);
        severity = 'medium';
      }

      if (student.totalLates >= 3) {
        reasons.push(`Đi muộn thường xuyên (${student.totalLates} lần)`);
        severity = 'high';
      } else if (student.totalLates >= 2) {
        reasons.push(`Đi muộn ${student.totalLates} lần`);
        if (severity !== 'high') severity = 'medium';
      }

      if (student.violationsCount >= 3) {
        reasons.push(`Vi phạm nề nếp nhiều lần (${student.violationsCount} lần)`);
        severity = 'high';
      } else if (student.violationsCount >= 2) {
        reasons.push(`Có ${student.violationsCount} lần vi phạm`);
        if (severity !== 'high') severity = 'medium';
      }

      if (student.totalPoints < 15) {
        reasons.push(`Điểm thi đua thấp (${student.totalPoints} điểm)`);
        if (severity !== 'high') severity = 'medium';
      }

      // Check pending tasks
      const studentTasks = tasks.filter(t => t.assignedStudentId === student.id && t.status === 'pending');
      if (studentTasks.length >= 2) {
        reasons.push(`Có ${studentTasks.length} nhiệm vụ chưa hoàn thành`);
      }

      if (reasons.length > 0) {
        let suggestedAction = 'Quan sát thêm trong giờ học và động viên em tích cực hơn.';
        if (severity === 'high') {
          suggestedAction = 'Cần gọi điện/gặp trực tiếp phụ huynh để phối hợp giáo dục nề nếp.';
        } else if (student.totalLates >= 2) {
          suggestedAction = 'Nhắc nhở nề nếp đầu giờ và giao ban cán sự lớp kèm cặp.';
        }

        alerts.push({
          student,
          reasons,
          severity,
          suggestedAction
        });
      }
    });

    // Sort by severity high -> medium -> low
    const severityOrder = { high: 3, medium: 2, low: 1 };
    return alerts.sort((a, b) => severityOrder[b.severity] - severityOrder[a.severity]);
  }, [students, tasks]);

  // Analytics: Weekly summary computation
  const getWeeklySummary = (weekNumber = 1, targetDateStr = new Date().toISOString().split('T')[0]): WeeklySummaryData => {
    const targetDate = new Date(targetDateStr);
    // Find Monday of that week
    const day = targetDate.getDay();
    const diff = targetDate.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(targetDate.setDate(diff));
    const friday = new Date(monday);
    friday.setDate(monday.getDate() + 4);

    const monStr = monday.toISOString().split('T')[0];
    const friStr = friday.toISOString().split('T')[0];

    // Filter attendance in that range
    const weekAttendance = attendanceRecords.filter(r => r.date >= monStr && r.date <= friStr);
    const totalSlots = weekAttendance.length;
    const presentSlots = weekAttendance.filter(r => r.status === 'present').length;
    const attendanceRate = totalSlots > 0 ? Math.round((presentSlots / totalSlots) * 100) : 100;
    const absentCount = weekAttendance.filter(r => r.status === 'absent' || r.status === 'excused').length;
    const lateCount = weekAttendance.filter(r => r.status === 'late').length;

    // Team scores
    const teamScores = teams.map(team => ({
      team,
      points: getTeamTotalScore(team.id)
    })).sort((a, b) => b.points - a.points);
    const topTeam = teamScores.length > 0 ? teamScores[0] : null;

    // Top students
    const leaderboard = getLeaderboard('week');
    const topStudents = leaderboard.slice(0, 5).map(l => ({ student: l.student, points: l.points }));

    // Most improved
    const mostImprovedStudents = students
      .filter(s => s.achievementsCount >= 6 && s.violationsCount <= 1)
      .slice(0, 3)
      .map(s => ({ student: s, progressReason: 'Tích cực phát biểu và có nhiều tiến bộ trong tuần' }));

    // Positive & negative records
    const weekComp = competitionRecords.filter(r => r.date >= monStr && r.date <= friStr);
    const positiveRecordsCount = weekComp.filter(r => r.type === 'positive').length;
    const negativeRecordsCount = weekComp.filter(r => r.type === 'negative').length;

    // Completed activities
    const completedActivities = activities.filter(a => a.date >= monStr && a.date <= friStr && a.isCompleted);

    // Attention students
    const attentionStudents = attentionAlerts.slice(0, 3).map(a => a.student);

    return {
      weekNumber,
      startDate: monStr,
      endDate: friStr,
      totalStudents: students.length,
      attendanceRate,
      absentStudentsCount: absentCount,
      lateStudentsCount: lateCount,
      topTeam,
      topStudents,
      mostImprovedStudents,
      positiveRecordsCount,
      negativeRecordsCount,
      completedActivities,
      attentionStudents,
      teacherNotesCount: teacherNotes.length
    };
  };

  // Backup & Restore
  const exportBackupJSON = () => {
    const fullData = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      settings,
      teams,
      students,
      criteria,
      attendanceRecords,
      competitionRecords,
      activities,
      tasks,
      dutyEvaluations,
      teacherNotes,
      parentCommunications
    };

    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(fullData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `SaoLuu_GVCN360_${settings.className}_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    showToast('Đã xuất file sao lưu JSON thành công!');
  };

  const importBackupJSON = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed.students || !Array.isArray(parsed.students)) {
        showToast('File JSON không hợp lệ hoặc sai cấu trúc dữ liệu!', 'error');
        return false;
      }

      if (parsed.settings) setSettings(parsed.settings);
      if (parsed.teams) setTeams(parsed.teams);
      if (parsed.students) setStudents(parsed.students);
      if (parsed.criteria) setCriteria(parsed.criteria);
      if (parsed.attendanceRecords) setAttendanceRecords(parsed.attendanceRecords);
      if (parsed.competitionRecords) setCompetitionRecords(parsed.competitionRecords);
      if (parsed.activities) setActivities(parsed.activities);
      if (parsed.tasks) setTasks(parsed.tasks);
      if (parsed.dutyEvaluations) setDutyEvaluations(parsed.dutyEvaluations);
      if (parsed.teacherNotes) setTeacherNotes(parsed.teacherNotes);
      if (parsed.parentCommunications) setParentCommunications(parsed.parentCommunications);

      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      soundFX.playWinFanfare();
      showToast('Đã khôi phục toàn bộ dữ liệu lớp học thành công!');
      return true;
    } catch (e) {
      console.error(e);
      showToast('Lỗi khi đọc file JSON. Vui lòng kiểm tra lại file!', 'error');
      return false;
    }
  };

  const resetToDemoData = () => {
    setSettings(initialSettings);
    setTeams(initialTeams);
    setStudents(initialStudents);
    setCriteria(initialCriteria);
    setAttendanceRecords(initialAttendanceRecords);
    setCompetitionRecords(initialCompetitionRecords);
    setActivities(initialActivities);
    setTasks(initialTasks);
    setDutyEvaluations(initialDutyEvaluations);
    setTeacherNotes(initialTeacherNotes);
    setParentCommunications(initialParentCommunications);

    saveStateToStorage(
      initialSettings,
      initialTeams,
      initialStudents,
      initialCriteria,
      initialAttendanceRecords,
      initialCompetitionRecords,
      initialActivities,
      initialTasks,
      initialDutyEvaluations,
      initialTeacherNotes,
      initialParentCommunications
    );

    showToast('Đã khôi phục dữ liệu mẫu Demo (Lớp 5A - Thầy Đạt)');
  };

  const clearAllData = () => {
    setStudents([]);
    setAttendanceRecords([]);
    setCompetitionRecords([]);
    setActivities([]);
    setTasks([]);
    setDutyEvaluations([]);
    setTeacherNotes([]);
    setParentCommunications([]);

    localStorage.removeItem(STORAGE_KEY);
    showToast('Đã xóa trắng toàn bộ dữ liệu lớp học.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        settings,
        teams,
        students,
        criteria,
        badges,
        attendanceRecords,
        competitionRecords,
        activities,
        tasks,
        dutyEvaluations,
        teacherNotes,
        parentCommunications,
        toasts,
        activeTab,
        setActiveTab,
        selectedStudentForProfile,
        setSelectedStudentForProfile,
        presentationMode,
        setPresentationMode,
        showToast,
        removeToast,
        updateSettings,
        addStudent,
        updateStudent,
        deleteStudent,
        moveStudentToTeam,
        addTeam,
        updateTeam,
        deleteTeam,
        adjustTeamBonusPoints,
        saveAttendanceForDate,
        getAttendanceForDate,
        addStudentPoints,
        addTeamPoints,
        addCriterion,
        updateCriterion,
        deleteCriterion,
        awardBadgeToStudent,
        addActivity,
        updateActivity,
        deleteActivity,
        addTask,
        updateTask,
        deleteTask,
        toggleTaskStatus,
        saveDutyEvaluation,
        addTeacherNote,
        updateTeacherNote,
        deleteTeacherNote,
        addParentCommunication,
        deleteParentCommunication,
        attentionAlerts,
        getWeeklySummary,
        getTeamTotalScore,
        getLeaderboard,
        exportBackupJSON,
        importBackupJSON,
        resetToDemoData,
        clearAllData
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
