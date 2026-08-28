import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { AttendanceStatus } from '../../types';
import { 
  CheckSquare, 
  Save, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  HelpCircle, 
  Download, 
  Filter, 
  RotateCcw,
  Sparkles,
  History
} from 'lucide-react';
import { exportAttendanceReport } from '../../utils/exportUtils';

export const AttendanceView: React.FC = () => {
  const { 
    students, 
    teams, 
    saveAttendanceForDate, 
    getAttendanceForDate, 
    settings,
    attendanceRecords 
  } = useApp();

  const todayStr = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [attendanceState, setAttendanceState] = useState<Record<string, { status: AttendanceStatus; note: string }>>({});
  const [filterTeam, setFilterTeam] = useState<string>('all');
  const [historyRange, setHistoryRange] = useState<'day' | 'week' | 'month'>('day');

  // Load attendance data for selected date on change or initial load
  useEffect(() => {
    const existing = getAttendanceForDate(selectedDate);
    const newState: Record<string, { status: AttendanceStatus; note: string }> = {};

    students.forEach(student => {
      if (existing[student.id]) {
        newState[student.id] = {
          status: existing[student.id].status,
          note: existing[student.id].note || ''
        };
      } else {
        // Default to 'present' for all students
        newState[student.id] = {
          status: 'present',
          note: ''
        };
      }
    });

    setAttendanceState(newState);
  }, [selectedDate, students]);

  // Set all students to present
  const handleMarkAllPresent = () => {
    const updated: Record<string, { status: AttendanceStatus; note: string }> = {};
    students.forEach(s => {
      updated[s.id] = {
        status: 'present',
        note: ''
      };
    });
    setAttendanceState(updated);
  };

  // Change individual student status
  const handleStatusChange = (studentId: string, newStatus: AttendanceStatus) => {
    setAttendanceState(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status: newStatus
      }
    }));
  };

  // Change note for student
  const handleNoteChange = (studentId: string, note: string) => {
    setAttendanceState(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        note
      }
    }));
  };

  // Save attendance
  const handleSaveAttendance = () => {
    const recordsToSave = Object.keys(attendanceState).map(studentId => ({
      studentId,
      status: attendanceState[studentId].status,
      note: attendanceState[studentId].note
    }));

    saveAttendanceForDate(selectedDate, recordsToSave);
  };

  // Summary counts for current screen
  const currentRecords: { status: AttendanceStatus; note: string }[] = Object.values(attendanceState);
  const presentCount = currentRecords.filter(r => r.status === 'present').length;
  const absentCount = currentRecords.filter(r => r.status === 'absent').length;
  const lateCount = currentRecords.filter(r => r.status === 'late').length;
  const excusedCount = currentRecords.filter(r => r.status === 'excused').length;

  // Filter students for display
  const displayedStudents = students.filter(s => {
    if (filterTeam === 'all') return true;
    return s.teamId === filterTeam;
  });

  const handleExport = () => {
    const recs = Object.keys(attendanceState).map(studentId => ({
      id: `att-${selectedDate}-${studentId}`,
      date: selectedDate,
      studentId,
      status: attendanceState[studentId].status,
      note: attendanceState[studentId].note,
      createdAt: '',
      updatedAt: ''
    }));

    exportAttendanceReport(recs, students, teams, settings.className, selectedDate);
  };

  return (
    <div id="daily-attendance-view" className="space-y-5">
      
      {/* Top Header Card */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-neutral-900 flex items-center gap-2">
            <span>✅ Điểm Danh Hằng Ngày</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
              Lớp {settings.className}
            </span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Mặc định tất cả học sinh CÓ MẶT. Giáo viên chỉ cần click đổi trường hợp vắng, đi muộn hoặc có phép.
          </p>
        </div>

        {/* Date Selector & Action Buttons */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2 bg-neutral-50 border border-neutral-300 px-3 py-1.5 rounded-xl text-xs font-semibold">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span>Ngày:</span>
            <input
              id="attendance-date-picker"
              type="date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
              className="bg-transparent border-0 font-bold text-neutral-900 focus:outline-hidden cursor-pointer"
            />
          </div>

          <button
            id="mark-all-present-btn"
            onClick={handleMarkAllPresent}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 border border-emerald-300 rounded-xl transition"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
            <span>TẤT CẢ CÓ MẶT</span>
          </button>

          <button
            id="save-attendance-btn"
            onClick={handleSaveAttendance}
            className="flex items-center gap-2 px-5 py-2 text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition transform hover:-translate-y-0.5"
          >
            <Save className="w-4 h-4" />
            <span>LƯU ĐIỂM DANH</span>
          </button>

          <button
            id="export-attendance-btn"
            onClick={handleExport}
            className="p-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 border border-neutral-300 rounded-xl transition"
            title="Xuất Excel điểm danh"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Realtime Attendance Metric Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
          <div>
            <div className="text-2xl font-black text-emerald-700">{presentCount}</div>
            <div className="text-xs font-bold text-emerald-900">✅ Có mặt</div>
          </div>
          <span className="text-xs font-semibold text-emerald-600">
            {students.length > 0 ? Math.round((presentCount / students.length) * 100) : 0}%
          </span>
        </div>

        <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between">
          <div>
            <div className="text-2xl font-black text-rose-700">{absentCount}</div>
            <div className="text-xs font-bold text-rose-900">❌ Vắng K.phép</div>
          </div>
          <span className="text-xs font-semibold text-rose-600">
            {students.length > 0 ? Math.round((absentCount / students.length) * 100) : 0}%
          </span>
        </div>

        <div className="p-3.5 bg-sky-50 border border-sky-200 rounded-xl flex items-center justify-between">
          <div>
            <div className="text-2xl font-black text-sky-700">{excusedCount}</div>
            <div className="text-xs font-bold text-sky-900">🔵 Nghỉ có phép</div>
          </div>
          <span className="text-xs font-semibold text-sky-600">
            {students.length > 0 ? Math.round((excusedCount / students.length) * 100) : 0}%
          </span>
        </div>

        <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-between">
          <div>
            <div className="text-2xl font-black text-amber-700">{lateCount}</div>
            <div className="text-xs font-bold text-amber-900">⏰ Đi học muộn</div>
          </div>
          <span className="text-xs font-semibold text-amber-600">
            {students.length > 0 ? Math.round((lateCount / students.length) * 100) : 0}%
          </span>
        </div>
      </div>

      {/* Filter by Team */}
      <div className="flex items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-neutral-200 shadow-2xs">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <span className="text-xs font-bold text-neutral-500 uppercase mr-1">Xem tổ:</span>
          <button
            onClick={() => setFilterTeam('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
              filterTeam === 'all'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            Tất cả ({students.length})
          </button>
          {teams.map(t => {
            const count = students.filter(s => s.teamId === t.id).length;
            const isSelected = filterTeam === t.id;

            return (
              <button
                key={t.id}
                onClick={() => setFilterTeam(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                <span 
                  className="w-2 h-2 rounded-full" 
                  style={{ backgroundColor: t.color }}
                />
                <span>{t.name} ({count})</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Student Attendance List */}
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 font-bold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4 w-12 text-center">STT</th>
                <th className="py-3.5 px-4">Họ và tên học sinh</th>
                <th className="py-3.5 px-4">Tổ sinh hoạt</th>
                <th className="py-3.5 px-4 text-center">Trạng thái điểm danh ngày {selectedDate}</th>
                <th className="py-3.5 px-4">Lý do / Ghi chú</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-neutral-100 text-neutral-800">
              {displayedStudents.map((student) => {
                const team = teams.find(t => t.id === student.teamId);
                const currentStatus = attendanceState[student.id]?.status || 'present';
                const currentNote = attendanceState[student.id]?.note || '';

                return (
                  <tr key={student.id} className="hover:bg-neutral-50/70 transition">
                    <td className="py-3.5 px-4 text-center font-bold text-neutral-500">
                      {student.stt}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-bold text-neutral-900 text-sm">{student.fullName}</div>
                      <div className="text-[11px] text-neutral-400">{student.role}</div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5">
                        <span 
                          className="w-2.5 h-2.5 rounded-full inline-block"
                          style={{ backgroundColor: team?.color || '#94a3b8' }}
                        />
                        <span className="font-medium text-neutral-700">{team?.name || student.teamId}</span>
                      </div>
                    </td>

                    {/* 4 Status Buttons */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-1.5">
                        {/* 1. Có mặt */}
                        <button
                          type="button"
                          id={`att-present-${student.id}`}
                          onClick={() => handleStatusChange(student.id, 'present')}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 transition ${
                            currentStatus === 'present'
                              ? 'bg-emerald-600 text-white shadow-xs scale-105'
                              : 'bg-neutral-100 text-neutral-600 hover:bg-emerald-50 hover:text-emerald-700'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Có mặt</span>
                        </button>

                        {/* 2. Vắng K.phép */}
                        <button
                          type="button"
                          id={`att-absent-${student.id}`}
                          onClick={() => handleStatusChange(student.id, 'absent')}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 transition ${
                            currentStatus === 'absent'
                              ? 'bg-rose-600 text-white shadow-xs scale-105'
                              : 'bg-neutral-100 text-neutral-600 hover:bg-rose-50 hover:text-rose-700'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Vắng</span>
                        </button>

                        {/* 3. Đi muộn */}
                        <button
                          type="button"
                          id={`att-late-${student.id}`}
                          onClick={() => handleStatusChange(student.id, 'late')}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 transition ${
                            currentStatus === 'late'
                              ? 'bg-amber-500 text-white shadow-xs scale-105'
                              : 'bg-neutral-100 text-neutral-600 hover:bg-amber-50 hover:text-amber-700'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>Đi muộn</span>
                        </button>

                        {/* 4. Nghỉ có phép */}
                        <button
                          type="button"
                          id={`att-excused-${student.id}`}
                          onClick={() => handleStatusChange(student.id, 'excused')}
                          className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 transition ${
                            currentStatus === 'excused'
                              ? 'bg-sky-600 text-white shadow-xs scale-105'
                              : 'bg-neutral-100 text-neutral-600 hover:bg-sky-50 hover:text-sky-700'
                          }`}
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>Có phép</span>
                        </button>
                      </div>
                    </td>

                    {/* Note Input */}
                    <td className="py-3.5 px-4">
                      <input
                        type="text"
                        placeholder="Ghi chú (hỏng xe, ốm sốt...)"
                        value={currentNote}
                        onChange={e => handleNoteChange(student.id, e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs bg-neutral-50 border border-neutral-300 rounded-lg focus:bg-white focus:outline-blue-500"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Bottom Save Bar */}
        <div className="p-4 bg-neutral-50 border-t border-neutral-200 flex items-center justify-between">
          <div className="text-xs text-neutral-500">
            Tổng cộng: <strong>{students.length}</strong> học sinh ({presentCount} có mặt, {absentCount} vắng, {excusedCount} phép, {lateCount} muộn)
          </div>

          <button
            onClick={handleSaveAttendance}
            className="flex items-center gap-2 px-6 py-2.5 text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition transform hover:-translate-y-0.5"
          >
            <Save className="w-4 h-4" />
            <span>💾 LƯU ĐIỂM DANH NGÀY {selectedDate}</span>
          </button>
        </div>
      </div>

    </div>
  );
};
