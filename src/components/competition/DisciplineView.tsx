import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Award, 
  AlertOctagon, 
  Plus, 
  Search, 
  Trash2, 
  CheckCircle, 
  X,
  FileText
} from 'lucide-react';

export const DisciplineView: React.FC = () => {
  const { 
    competitionRecords, 
    students, 
    teams, 
    addStudentPoints, 
    deleteCompetitionRecord,
    setSelectedStudentForProfile
  } = useApp();

  const [activeTab, setActiveTab] = useState<'achievements' | 'violations'>('achievements');
  const [searchTerm, setSearchTerm] = useState('');

  const achievements = competitionRecords.filter(r => r.points >= 0);
  const violations = competitionRecords.filter(r => r.points < 0);

  const displayedList = (activeTab === 'achievements' ? achievements : violations).filter(item => {
    const student = students.find(s => s.id === item.studentId);
    if (!student) return false;
    return (
      student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.criterionName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.note || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  return (
    <div id="discipline-view" className="space-y-6">
      
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-neutral-900 flex items-center gap-2">
            <span>📋 Theo Dõi Khen Thưởng & Vi Phạm</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Tổng hợp các quyết định khen thưởng tuyên dương và các trường hợp vi phạm nội quy của học sinh
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1.5 bg-neutral-100 p-1 rounded-xl">
          <button
            onClick={() => setActiveTab('achievements')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'achievements'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Khen Thưởng ({achievements.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('violations')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition ${
              activeTab === 'violations'
                ? 'bg-rose-600 text-white shadow-xs'
                : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <AlertOctagon className="w-4 h-4" />
            <span>Vi Phạm ({violations.length})</span>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-2xs">
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm theo tên học sinh, lý do khen thưởng / vi phạm..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-neutral-300 rounded-xl"
          />
        </div>
      </div>

      {/* Records List */}
      <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-5 space-y-3">
        {displayedList.length > 0 ? (
          <div className="space-y-2.5">
            {displayedList.map(record => {
              const student = students.find(s => s.id === record.studentId);
              const team = teams.find(t => t.id === student?.teamId);
              const isAchieve = record.points >= 0;

              return (
                <div
                  key={record.id}
                  className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs transition ${
                    isAchieve 
                      ? 'bg-emerald-50/50 border-emerald-200 hover:bg-emerald-50' 
                      : 'bg-rose-50/50 border-rose-200 hover:bg-rose-50'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-xl text-white font-bold shrink-0 ${
                      isAchieve ? 'bg-emerald-600' : 'bg-rose-600'
                    }`}>
                      {isAchieve ? <Award className="w-5 h-5" /> : <AlertOctagon className="w-5 h-5" />}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => student && setSelectedStudentForProfile(student)}
                          className="font-bold text-sm text-neutral-900 hover:text-blue-600 text-left"
                        >
                          {student?.fullName || 'Học sinh'}
                        </button>
                        <span className="text-[10px] text-neutral-500">
                          (STT {student?.stt} • {team?.name})
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                          isAchieve ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {isAchieve ? `+${record.points}đ` : `${record.points}đ`}
                        </span>
                      </div>

                      <div className="font-semibold text-neutral-800 mt-1">
                        {record.criterionName}
                      </div>

                      {record.note && (
                        <div className="text-neutral-600 text-[11px] mt-0.5">
                          Chi tiết: {record.note}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <span className="text-neutral-400 font-medium text-[11px]">{record.date}</span>
                    <button
                      onClick={() => deleteCompetitionRecord(record.id)}
                      className="p-1.5 text-neutral-400 hover:text-rose-600 rounded-lg transition"
                      title="Xóa biên bản này"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12 text-center text-neutral-400 text-xs italic">
            Không có dữ liệu {activeTab === 'achievements' ? 'khen thưởng' : 'vi phạm'} nào phù hợp.
          </div>
        )}
      </div>

    </div>
  );
};
