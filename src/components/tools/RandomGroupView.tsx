import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Student } from '../../types';
import { 
  Shuffle, 
  Users, 
  Copy, 
  Check, 
  Crown, 
  Sliders, 
  Sparkles,
  Download
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundEffects } from '../../utils/soundEffects';

interface Group {
  id: number;
  name: string;
  color: string;
  leader?: Student;
  members: Student[];
}

export const RandomGroupView: React.FC = () => {
  const { students, setSelectedStudentForProfile } = useApp();

  const [groupCount, setGroupCount] = useState<number>(4);
  const [balanceGender, setBalanceGender] = useState<boolean>(true);
  const [assignLeader, setAssignLeader] = useState<boolean>(true);
  const [groups, setGroups] = useState<Group[]>([]);
  const [copied, setCopied] = useState(false);

  const groupColors = [
    '#3b82f6', '#10b981', '#f59e0b', '#ec4899',
    '#8b5cf6', '#06b6d4', '#f97316', '#6366f1'
  ];

  // Group generation algorithm
  const generateGroups = () => {
    if (students.length === 0) return;

    soundEffects.playClick();

    const maleStudents = students.filter(s => s.gender === 'Nam');
    const femaleStudents = students.filter(s => s.gender === 'Nữ');

    // Shuffle helper
    const shuffle = (array: Student[]) => {
      const arr = [...array];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    };

    const newGroups: Group[] = Array.from({ length: groupCount }, (_, i) => ({
      id: i + 1,
      name: `Nhóm ${i + 1}`,
      color: groupColors[i % groupColors.length],
      members: []
    }));

    if (balanceGender) {
      const shuffledMales = shuffle(maleStudents);
      const shuffledFemales = shuffle(femaleStudents);

      shuffledMales.forEach((m, idx) => {
        newGroups[idx % groupCount].members.push(m);
      });

      shuffledFemales.forEach((f, idx) => {
        newGroups[idx % groupCount].members.push(f);
      });
    } else {
      const allShuffled = shuffle(students);
      allShuffled.forEach((s, idx) => {
        newGroups[idx % groupCount].members.push(s);
      });
    }

    // Assign leaders
    if (assignLeader) {
      newGroups.forEach(g => {
        if (g.members.length > 0) {
          const leaderIdx = Math.floor(Math.random() * g.members.length);
          g.leader = g.members[leaderIdx];
        }
      });
    }

    setGroups(newGroups);
    confetti({ particleCount: 60, spread: 60, origin: { y: 0.7 } });
  };

  useEffect(() => {
    generateGroups();
  }, [groupCount, balanceGender, assignLeader]);

  const copyToClipboard = () => {
    let text = `DANH SÁCH CHIA NHÓM HOẠT ĐỘNG (${new Date().toLocaleDateString('vi-VN')})\n\n`;
    groups.forEach(g => {
      text += `=== ${g.name.toUpperCase()} (${g.members.length} thành viên) ===\n`;
      if (g.leader) text += `👑 Nhóm trưởng: ${g.leader.fullName}\n`;
      g.members.forEach((m, i) => {
        text += `${i + 1}. ${m.fullName} (${m.gender})\n`;
      });
      text += `\n`;
    });

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="random-groups-view" className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-neutral-900 flex items-center gap-2">
            <span>🎲 Chia Nhóm Thảo Luận Ngẫu Nhiên</span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Tự động chia học sinh thành các nhóm thảo luận, cân bằng giới tính và chỉ định nhóm trưởng
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition border border-neutral-300"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'ĐÃ SAO CHÉP!' : 'Sao chép danh sách'}</span>
          </button>

          <button
            onClick={generateGroups}
            className="flex items-center gap-2 px-5 py-2 text-xs font-extrabold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition transform hover:-translate-y-0.5"
          >
            <Shuffle className="w-4 h-4" />
            <span>🎲 XÁO TRỘN LẠI</span>
          </button>
        </div>
      </div>

      {/* Settings Toolbar */}
      <div className="bg-white p-4.5 rounded-2xl border border-neutral-200 shadow-2xs flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="font-bold text-neutral-700">Số lượng nhóm:</span>
            <select
              value={groupCount}
              onChange={e => setGroupCount(parseInt(e.target.value, 10))}
              className="p-1.5 border border-neutral-300 rounded-lg bg-white font-bold text-blue-700"
            >
              <option value={2}>2 Nhóm</option>
              <option value={3}>3 Nhóm</option>
              <option value={4}>4 Nhóm</option>
              <option value={5}>5 Nhóm</option>
              <option value={6}>6 Nhóm</option>
              <option value={8}>8 Nhóm</option>
            </select>
          </div>

          <label className="flex items-center gap-2 cursor-pointer select-none font-medium text-neutral-700 bg-neutral-50 px-3 py-1.5 rounded-lg border border-neutral-200">
            <input
              type="checkbox"
              checked={balanceGender}
              onChange={e => setBalanceGender(e.target.checked)}
              className="rounded text-blue-600"
            />
            <span>Cân bằng Nam/Nữ</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer select-none font-medium text-neutral-700 bg-neutral-50 px-3 py-1.5 rounded-lg border border-neutral-200">
            <input
              type="checkbox"
              checked={assignLeader}
              onChange={e => setAssignLeader(e.target.checked)}
              className="rounded text-blue-600"
            />
            <span>Chỉ định Trưởng nhóm</span>
          </label>
        </div>

        <div className="text-xs text-neutral-500 font-medium">
          Tổng cộng: <strong>{students.length} học sinh</strong> (~{Math.ceil(students.length / groupCount)} bạn/nhóm)
        </div>
      </div>

      {/* Group Cards Grid */}
      <div className={`grid grid-cols-1 md:grid-cols-2 ${groupCount >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-5`}>
        {groups.map(group => {
          const maleCount = group.members.filter(m => m.gender === 'Nam').length;
          const femaleCount = group.members.filter(m => m.gender === 'Nữ').length;

          return (
            <div
              key={group.id}
              className="bg-white rounded-2xl border border-neutral-200 shadow-2xs overflow-hidden flex flex-col justify-between"
            >
              {/* Header */}
              <div 
                className="p-3.5 text-white flex items-center justify-between"
                style={{ backgroundColor: group.color }}
              >
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-white/20 flex items-center justify-center font-black text-xs">
                    {group.id}
                  </span>
                  <h3 className="font-extrabold text-sm">{group.name}</h3>
                </div>

                <span className="text-[11px] bg-white/20 px-2 py-0.5 rounded font-bold">
                  {group.members.length} bạn (👦{maleCount} • 👧{femaleCount})
                </span>
              </div>

              {/* Members List */}
              <div className="p-3.5 flex-1 space-y-1.5 max-h-72 overflow-y-auto custom-scrollbar">
                {group.members.map((member, idx) => {
                  const isLeader = group.leader?.id === member.id;

                  return (
                    <div
                      key={member.id}
                      onClick={() => setSelectedStudentForProfile(member)}
                      className={`flex items-center justify-between p-2 rounded-xl text-xs transition cursor-pointer ${
                        isLeader 
                          ? 'bg-amber-50 border border-amber-300 font-bold text-amber-950 shadow-2xs' 
                          : 'bg-neutral-50 hover:bg-blue-50 border border-neutral-200/60 text-neutral-800'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="text-[10px] text-neutral-400 font-semibold w-4 text-center">
                          {idx + 1}.
                        </span>
                        <span className="truncate">{member.fullName}</span>
                      </div>

                      {isLeader ? (
                        <span className="px-1.5 py-0.2 rounded bg-amber-200 text-amber-900 text-[10px] font-extrabold flex items-center gap-1 shrink-0">
                          <Crown className="w-3 h-3 text-amber-700" />
                          <span>Trưởng nhóm</span>
                        </span>
                      ) : (
                        <span className="text-[10px] text-neutral-400 shrink-0">
                          {member.gender}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
};
