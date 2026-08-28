import * as XLSX from 'xlsx';
import { Student, Team, AttendanceRecord, CompetitionRecord, ClassActivity, ParentCommunication, WeeklySummaryData, TeacherNote } from '../types';

export function formatDateForFilename(dateStr = new Date().toISOString()): string {
  const d = new Date(dateStr);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}

export function exportToExcelFile(data: Record<string, unknown>[], sheetName: string, fileName: string) {
  try {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);
    
    // Auto-width columns
    const keys = data.length > 0 ? Object.keys(data[0]) : [];
    const colWidths = keys.map(key => {
      const maxLen = Math.max(
        key.length,
        ...data.map(row => (row[key] ? String(row[key]).length : 0))
      );
      return { wch: Math.min(Math.max(maxLen + 3, 10), 40) };
    });
    worksheet['!cols'] = colWidths;

    XLSX.writeFile(workbook, `${fileName}.xlsx`);
    return true;
  } catch (err) {
    console.error('Lỗi xuất Excel, chuyển sang CSV:', err);
    exportToCSVFallback(data, `${fileName}.csv`);
    return true;
  }
}

export function exportToCSVFallback(data: Record<string, unknown>[], filename: string) {
  if (!data || data.length === 0) return;
  const headers = Object.keys(data[0]);
  const rows = data.map(obj =>
    headers
      .map(header => {
        const val = obj[header] === undefined || obj[header] === null ? '' : String(obj[header]);
        return `"${val.replace(/"/g, '""')}"`;
      })
      .join(',')
  );

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// 1. Export Danh sách học sinh
export function exportStudentsList(students: Student[], teams: Team[], className: string) {
  const teamMap = new Map(teams.map(t => [t.id, t.name]));
  const exportData = students.map((s, idx) => ({
    'STT': s.stt || idx + 1,
    'Mã học sinh': s.id,
    'Họ và tên': s.fullName,
    'Ngày sinh': s.birthDate,
    'Giới tính': s.gender,
    'Tổ': teamMap.get(s.teamId) || s.teamId,
    'Chức vụ': s.role,
    'Phụ huynh': s.parentName,
    'Quan hệ': s.parentRelationship,
    'Số điện thoại': s.parentPhone,
    'Điểm thi đua': s.totalPoints,
    'Số ngày nghỉ': s.totalAbsences,
    'Số lần đi muộn': s.totalLates,
    'Ghi chú': s.notes || ''
  }));

  const filename = `DanhSachHocSinh_${className.replace(/\s+/g, '')}_${formatDateForFilename()}`;
  exportToExcelFile(exportData, 'Danh sách học sinh', filename);
}

// 2. Export Điểm danh
export function exportAttendanceReport(
  records: AttendanceRecord[],
  students: Student[],
  teams: Team[],
  className: string,
  dateStr: string
) {
  const studentMap = new Map(students.map(s => [s.id, s]));
  const teamMap = new Map(teams.map(t => [t.id, t.name]));

  const statusLabel: Record<string, string> = {
    present: 'Có mặt',
    absent: 'Vắng không phép',
    late: 'Đi muộn',
    excused: 'Nghỉ có phép'
  };

  const exportData = records.map((r, idx) => {
    const student = studentMap.get(r.studentId);
    return {
      'STT': idx + 1,
      'Ngày': r.date,
      'Họ và tên': student?.fullName || r.studentId,
      'Tổ': student ? teamMap.get(student.teamId) || student.teamId : '',
      'Trạng thái': statusLabel[r.status] || r.status,
      'Ghi chú': r.note || ''
    };
  });

  const filename = `DiemDanh_${className.replace(/\s+/g, '')}_${dateStr || formatDateForFilename()}`;
  exportToExcelFile(exportData, 'Điểm danh', filename);
}

// 3. Export Thi đua & Điểm số
export function exportCompetitionReport(
  records: CompetitionRecord[],
  students: Student[],
  teams: Team[],
  className: string
) {
  const studentMap = new Map(students.map(s => [s.id, s.fullName]));
  const teamMap = new Map(teams.map(t => [t.id, t.name]));

  const exportData = records.map((r, idx) => ({
    'STT': idx + 1,
    'Ngày ghi nhận': r.date,
    'Đối tượng': r.studentId ? studentMap.get(r.studentId) || 'Học sinh' : teamMap.get(r.teamId || '') || 'Tổ',
    'Nội dung thi đua': r.criterionName,
    'Điểm': r.points > 0 ? `+${r.points}` : `${r.points}`,
    'Phân loại': r.type === 'positive' ? 'Khen thưởng / Tích cực' : 'Vi phạm / Trừ điểm',
    'Ghi chú': r.note || ''
  }));

  const filename = `ThiDua_${className.replace(/\s+/g, '')}_${formatDateForFilename()}`;
  exportToExcelFile(exportData, 'Nhật ký thi đua', filename);
}

// 4. Export Danh bạ Phụ huynh
export function exportParentDirectory(students: Student[], className = 'Lớp') {
  const exportData = students.map((s, idx) => ({
    'STT': idx + 1,
    'Học sinh': s.fullName,
    'Họ tên phụ huynh': s.parentName,
    'Quan hệ': s.parentRelationship,
    'Số điện thoại': s.parentPhone,
    'Email': s.parentEmail || '',
    'Địa chỉ': s.address || '',
    'Ghi chú': s.notes || ''
  }));

  const filename = `DanhBaPhuHuynh_${className.replace(/\s+/g, '')}_${formatDateForFilename()}`;
  exportToExcelFile(exportData, 'Danh bạ phụ huynh', filename);
}

export const exportParentsToExcel = exportParentDirectory;

// 5. Export Tổng kết tuần
export function exportWeeklySummary(summary: WeeklySummaryData, className = 'Lớp') {
  const exportData = [
    { 'Hạng mục': 'Tuần', 'Giá trị': `Tuần ${summary.weekNumber}` },
    { 'Hạng mục': 'Thời gian', 'Giá trị': `${summary.startDate} đến ${summary.endDate}` },
    { 'Hạng mục': 'Tổng sĩ số', 'Giá trị': `${summary.totalStudents} học sinh` },
    { 'Hạng mục': 'Tỷ lệ chuyên cần', 'Giá trị': `${summary.attendanceRate}%` },
    { 'Hạng mục': 'Số lượt vắng', 'Giá trị': `${summary.absentStudentsCount} lượt` },
    { 'Hạng mục': 'Số lượt đi muộn', 'Giá trị': `${summary.lateStudentsCount} lượt` },
    { 'Hạng mục': 'Tổ dẫn đầu', 'Giá trị': summary.topTeam ? `${summary.topTeam.team.name} (${summary.topTeam.points} điểm)` : 'Chưa có' },
    { 'Hạng mục': 'Top 1 thi đua', 'Giá trị': summary.topStudents[0] ? `${summary.topStudents[0].student.fullName} (${summary.topStudents[0].points} điểm)` : 'Chưa có' },
    { 'Hạng mục': 'Số lượt khen thưởng', 'Giá trị': `${summary.positiveRecordsCount} lượt` },
    { 'Hạng mục': 'Số lượt vi phạm', 'Giá trị': `${summary.negativeRecordsCount} lượt` },
    { 'Hạng mục': 'Học sinh cần quan tâm', 'Giá trị': summary.attentionStudents.map(s => s.fullName).join(', ') || 'Không có' }
  ];

  const filename = `TongKetTuan${summary.weekNumber}_${className.replace(/\s+/g, '')}_${formatDateForFilename()}`;
  exportToExcelFile(exportData, `Tổng kết tuần ${summary.weekNumber}`, filename);
}

// 6. Export Nhật ký GVCN
export function exportDiaryToExcel(notes: TeacherNote[], className = 'Lớp') {
  const exportData = notes.map((n, idx) => ({
    'STT': idx + 1,
    'Ngày': n.date,
    'Học sinh': n.studentName || 'Chung cả lớp',
    'Nội dung vụ việc / sự việc': n.content,
    'Biện pháp xử lý': n.solution,
    'Kết quả đạt được': n.result,
    'Ghi chú': n.notes || ''
  }));

  const filename = `NhatKyGVCN_${className.replace(/\s+/g, '')}_${formatDateForFilename()}`;
  exportToExcelFile(exportData, 'Nhật ký GVCN', filename);
}
