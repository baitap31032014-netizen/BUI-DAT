import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Users, 
  PhoneCall, 
  Search, 
  Download, 
  Crown, 
  MessageSquare, 
  Mail, 
  Edit, 
  Plus, 
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import { exportParentsToExcel } from '../../utils/exportUtils';

export const ParentsManagementView: React.FC = () => {
  const { students, teams, settings, setSelectedStudentForProfile, updateStudent } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTeamFilter, setSelectedTeamFilter] = useState('all');
  const [filterRole, setFilterRole] = useState<'all' | 'board' | 'regular'>('all');

  const filteredStudents = students.filter(student => {
    const matchTeam = selectedTeamFilter === 'all' || student.teamId === selectedTeamFilter;
    const matchSearch = 
      student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (student.parentName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (student.parentPhone || '').includes(searchTerm);
    return matchTeam && matchSearch;
  });

  return (
    <div id="parents-management-view" className="space-y-6">
      
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-neutral-900 flex items-center gap-2">
            <span>👨‍👩‍👧‍👦 Danh Bạ Phụ Huynh & Ban Đại Diện CMHS</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
              {students.length} phụ huynh
            </span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Tra cứu nhanh thông tin liên lạc, gọi điện trực tiếp và quản lý Ban đại diện cha mẹ học sinh lớp {settings.className}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => exportParentsToExcel(students)}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition border border-neutral-300"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Xuất Danh Bạ (Excel)</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-2xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo tên PH, tên học sinh, SĐT..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-neutral-300 rounded-xl"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedTeamFilter}
            onChange={e => setSelectedTeamFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 text-xs border border-neutral-300 rounded-xl bg-white font-medium"
          >
            <option value="all">Tất cả các tổ</option>
            {teams.map(t => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Parents Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredStudents.map(student => {
          const team = teams.find(t => t.id === student.teamId);

          return (
            <div
              key={student.id}
              className="bg-white rounded-2xl border border-neutral-200 shadow-2xs hover:border-blue-300 p-5 flex flex-col justify-between space-y-4 transition"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-xs text-neutral-400 font-semibold">
                      Phụ huynh của:
                    </div>
                    <button
                      onClick={() => setSelectedStudentForProfile(student)}
                      className="font-extrabold text-sm text-neutral-900 hover:text-blue-600 text-left"
                    >
                      {student.fullName} (STT {student.stt})
                    </button>
                    <div className="text-[11px] text-neutral-500">{team?.name} • {student.role}</div>
                  </div>

                  <span className="w-8 h-8 rounded-full bg-blue-50 text-blue-700 flex items-center justify-center text-sm font-bold">
                    👨‍👩‍👦
                  </span>
                </div>

                <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-200/80 space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-neutral-500 font-medium">Họ tên PH:</span>
                    <span className="font-bold text-neutral-800">
                      {student.parentName || 'Chưa cập nhật'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-neutral-500 font-medium">Số điện thoại:</span>
                    <span className="font-bold text-blue-700 font-mono">
                      {student.parentPhone || 'Chưa cập nhật'}
                    </span>
                  </div>

                  {student.address && (
                    <div className="flex items-start justify-between gap-2 pt-1 border-t border-neutral-200/60">
                      <span className="text-neutral-500 font-medium shrink-0">Địa chỉ:</span>
                      <span className="text-neutral-700 text-right truncate">
                        {student.address}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div className="pt-2 flex items-center gap-2">
                {student.parentPhone ? (
                  <>
                    <a
                      href={`tel:${student.parentPhone}`}
                      className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Gọi Điện</span>
                    </a>

                    <a
                      href={`https://zalo.me/${student.parentPhone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Zalo / SMS</span>
                    </a>
                  </>
                ) : (
                  <div className="w-full py-2 text-center text-[11px] text-neutral-400 italic bg-neutral-100 rounded-xl">
                    Chưa có số điện thoại liên hệ
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
