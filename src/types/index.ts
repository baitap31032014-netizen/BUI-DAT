export type Gender = 'Nam' | 'Nữ';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface Student {
  id: string;
  stt: number;
  fullName: string;
  birthDate: string; // YYYY-MM-DD
  gender: Gender;
  teamId: string; // 'team-1', 'team-2', etc.
  role: string; // Lớp trưởng, Lớp phó, Tổ trưởng, Thành viên...
  parentName: string;
  parentRelationship: string; // Bố, Mẹ, Ông, Bà, Người giám hộ
  parentPhone: string;
  parentEmail?: string;
  address?: string;
  notes?: string;
  avatar?: string;
  totalPoints: number;
  totalAbsences: number;
  totalLates: number;
  totalExcused: number;
  achievementsCount: number;
  violationsCount: number;
  badges: string[]; // badge ids
  isSpecialAttention?: boolean;
  attentionReason?: string;
}

export interface Team {
  id: string;
  name: string; // 'Tổ 1', 'Tổ 2', etc.
  color: string; // hex or tailwind color class
  bonusPoints: number; // Điểm cộng/trừ trực tiếp cho tổ
  description?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  studentId: string;
  status: AttendanceStatus;
  note?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CompetitionCriterion {
  id: string;
  name: string;
  points: number; // positive for reward, negative for violation
  type: 'positive' | 'negative';
  category: 'learning' | 'discipline' | 'duty' | 'activity' | 'ethics';
  icon?: string;
}

export type PointCriterion = CompetitionCriterion;

export interface CompetitionRecord {
  id: string;
  date: string; // YYYY-MM-DD
  studentId?: string; // Optional if awarded to team
  teamId?: string;
  criterionId?: string;
  criterionName: string;
  points: number; // positive or negative
  note?: string;
  type: 'positive' | 'negative';
  createdAt: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

export interface BadgeAwardRecord {
  id: string;
  studentId: string;
  badgeId: string;
  date: string;
  reason: string;
  createdAt: string;
}

export type ActivityType = 
  | 'Sinh hoạt lớp'
  | 'Hoạt động trải nghiệm'
  | 'Văn nghệ'
  | 'Thể thao'
  | 'Lao động'
  | 'Đoàn/Đội'
  | 'Thiện nguyện'
  | 'Tham quan'
  | 'Sự kiện trường'
  | 'Hoạt động khác';

export interface ClassActivity {
  id: string;
  title: string;
  type: ActivityType;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  location: string;
  content: string;
  leader: string; // Người phụ trách
  participantStudentIds?: string[]; // IDs or empty for all
  participantNote?: string;
  result?: string;
  notes?: string;
  isCompleted: boolean;
  createdAt: string;
}

export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export interface ClassTask {
  id: string;
  title: string;
  content: string;
  assignedType: 'student' | 'team' | 'class';
  assignedStudentId?: string;
  assignedTeamId?: string;
  assignedName?: string;
  assignedDate: string;
  dueDate: string;
  status: TaskStatus;
  notes?: string;
  createdAt: string;
}

export interface DutyEvaluation {
  id: string;
  week: number;
  dayOfWeek: string; // 'Thứ Hai', 'Thứ Ba', ...
  teamId: string;
  assignedStudentIds?: string[];
  rating: number; // 1-5 stars
  note?: string;
  pointsAwarded?: number;
  date: string;
}

export type DutySchedule = DutyEvaluation;

export interface TeacherNote {
  id: string;
  date: string;
  studentId?: string;
  studentName?: string;
  content: string;
  solution: string; // Hướng xử lý
  result: string; // Kết quả
  notes?: string;
  tags?: string[];
  createdAt: string;
}

export type TeacherDiaryEntry = TeacherNote;

export interface ParentCommunication {
  id: string;
  date: string;
  studentId: string;
  studentName: string;
  parentName: string;
  contactMethod: 'Gọi điện' | 'Gặp trực tiếp' | 'Zalo' | 'Sổ liên lạc' | 'Tin nhắn SMS' | 'Khác';
  content: string;
  result: string;
  notes?: string;
  createdAt: string;
}

export interface ClassSettings {
  schoolName: string;
  className: string;
  schoolYear: string;
  teacherName: string;
  totalTeams: number;
  wheelSoundEnabled: boolean;
  autoSaveToastEnabled: boolean;
  academicTerm: 'Học kỳ 1' | 'Học kỳ 2' | 'Cả năm';
  semester?: string;
}

export interface AttentionAlert {
  student: Student;
  reasons: string[];
  severity: 'high' | 'medium' | 'low';
  suggestedAction: string;
}

export interface WeeklySummaryData {
  weekNumber: number;
  startDate: string;
  endDate: string;
  totalStudents: number;
  attendanceRate: number;
  absentStudentsCount: number;
  lateStudentsCount: number;
  topTeam: { team: Team; points: number } | null;
  topStudents: { student: Student; points: number }[];
  mostImprovedStudents: { student: Student; progressReason: string }[];
  positiveRecordsCount: number;
  negativeRecordsCount: number;
  completedActivities: ClassActivity[];
  attentionStudents: Student[];
  teacherNotesCount: number;
}
