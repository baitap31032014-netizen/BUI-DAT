import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Badge, Student } from '../../types';
import { 
  Sparkles, 
  Award, 
  Plus, 
  Users, 
  Trash2, 
  Check, 
  X,
  Search
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundEffects } from '../../utils/soundEffects';

export const BadgesView: React.FC = () => {
  const { 
    badges, 
    students, 
    teams, 
    awardBadgeToStudent, 
    addBadge, 
    deleteBadge,
    setSelectedStudentForProfile
  } = useApp();

  const [selectedBadge, setSelectedBadge] = useState<Badge | null>(null);
  const [awardStudentId, setAwardStudentId] = useState('');
  const [awardReason, setAwardReason] = useState('');
  
  // Create badge state
  const [isCreatingBadge, setIsCreatingBadge] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newIcon, setNewIcon] = useState('🌟');
  const [newPointsBonus, setNewPointsBonus] = useState(5);

  const handleAward = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBadge || !awardStudentId) return;

    awardBadgeToStudent(awardStudentId, selectedBadge.id, awardReason || selectedBadge.description);
    soundEffects.playBadge();
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });

    setSelectedBadge(null);
    setAwardStudentId('');
    setAwardReason('');
  };

  const handleCreateBadge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    addBadge({
      title: newTitle,
      description: newDescription,
      icon: newIcon,
      pointsBonus: newPointsBonus
    });

    setNewTitle('');
    setNewDescription('');
    setIsCreatingBadge(false);
  };

  return (
    <div id="badges-view" className="space-y-6">
      
      {/* Top Header */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-neutral-900 flex items-center gap-2">
            <span>✨ Bộ Sưu Tập Huy Hiệu Vinh Danh</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800">
              {badges.length} danh hiệu
            </span>
          </h2>
          <p className="text-xs text-neutral-500 mt-1">
            Ghi nhận và động viên nỗ lực của học sinh với các danh hiệu ý nghĩa (tự động cộng điểm thưởng khi trao)
          </p>
        </div>

        <button
          onClick={() => setIsCreatingBadge(true)}
          className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo Huy Hiệu Mới</span>
        </button>
      </div>

      {/* Create Badge Form */}
      {isCreatingBadge && (
        <form onSubmit={handleCreateBadge} className="bg-amber-50 border border-amber-200 p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-xs text-amber-950 uppercase">Thiết Kế Huy Hiệu Mới</h3>
            <button type="button" onClick={() => setIsCreatingBadge(false)} className="text-neutral-400">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block font-bold text-neutral-700 mb-1">Tên huy hiệu *</label>
              <input
                type="text"
                required
                placeholder="VD: Nhà Lãnh Đạo Nhỏ"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Biểu tượng Icon</label>
              <select
                value={newIcon}
                onChange={e => setNewIcon(e.target.value)}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              >
                <option value="🌟">🌟 Ngôi sao sáng</option>
                <option value="👑">👑 Vương miện</option>
                <option value="🎖️">🎖️ Huân chương</option>
                <option value="💡">💡 Ý tưởng sáng tạo</option>
                <option value="🚀">🚀 Tiến bộ vượt bậc</option>
                <option value="🤝">🤝 Giúp đỡ bạn bè</option>
                <option value="🏆">🏆 Chiến binh xuất sắc</option>
                <option value="🎨">🎨 Tài năng nghệ thuật</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Điểm thưởng khi trao (+đ)</label>
              <input
                type="number"
                min="1"
                max="20"
                value={newPointsBonus}
                onChange={e => setNewPointsBonus(parseInt(e.target.value, 10) || 1)}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg font-bold"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-700 mb-1">Mô tả ý nghĩa</label>
              <input
                type="text"
                placeholder="VD: Dành cho học sinh luôn dẫn đầu và hỗ trợ các bạn"
                value={newDescription}
                onChange={e => setNewDescription(e.target.value)}
                className="w-full p-2 bg-white border border-neutral-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setIsCreatingBadge(false)}
              className="px-3 py-1.5 bg-neutral-200 text-neutral-700 rounded-lg text-xs"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg text-xs"
            >
              Lưu Huy Hiệu
            </button>
          </div>
        </form>
      )}

      {/* Badges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {badges.map(badge => {
          const awardedStudents = students.filter(s => (s.badges || []).includes(badge.id));

          return (
            <div
              key={badge.id}
              className="bg-white rounded-2xl border border-neutral-200 shadow-2xs hover:shadow-xs hover:border-amber-400 transition p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-3xl shadow-inner">
                    {badge.icon}
                  </div>
                  <span className="font-black text-xs text-amber-800 bg-amber-100 px-2.5 py-1 rounded-full border border-amber-300">
                    +{badge.pointsBonus}đ thưởng
                  </span>
                </div>

                <div>
                  <h3 className="font-bold text-base text-neutral-900">{badge.title}</h3>
                  <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{badge.description}</p>
                </div>
              </div>

              {/* Awarded list preview */}
              <div className="space-y-2 pt-3 border-t border-neutral-100">
                <div className="flex items-center justify-between text-xs text-neutral-500 font-semibold">
                  <span>Đã trao ({awardedStudents.length} bạn):</span>
                </div>

                {awardedStudents.length > 0 ? (
                  <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto custom-scrollbar">
                    {awardedStudents.map(s => (
                      <span
                        key={s.id}
                        onClick={() => setSelectedStudentForProfile(s)}
                        className="px-2 py-0.5 bg-neutral-100 hover:bg-amber-100 text-neutral-700 hover:text-amber-900 rounded text-[11px] font-medium cursor-pointer transition"
                      >
                        {s.fullName}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-neutral-400 italic">Chưa trao cho học sinh nào.</p>
                )}

                {/* Trao ngay button */}
                <button
                  onClick={() => setSelectedBadge(badge)}
                  className="w-full py-2 bg-amber-400 hover:bg-amber-500 text-neutral-900 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs mt-2"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Trao Huy Hiệu Này Cho HS</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Award Badge Modal */}
      {selectedBadge && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-neutral-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-base text-neutral-900 flex items-center gap-2">
                <span className="text-xl">{selectedBadge.icon}</span>
                <span>Trao Huy Hiệu: {selectedBadge.title}</span>
              </h3>
              <button onClick={() => setSelectedBadge(null)} className="text-neutral-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAward} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  Chọn học sinh nhận vinh danh *
                </label>
                <select
                  required
                  value={awardStudentId}
                  onChange={e => setAwardStudentId(e.target.value)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl bg-white font-medium"
                >
                  <option value="">-- Chọn học sinh trong danh sách --</option>
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      STT {s.stt} - {s.fullName} ({teams.find(t => t.id === s.teamId)?.name})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1">
                  Lý do / Lời khen ngợi của GVCN
                </label>
                <textarea
                  rows={2}
                  placeholder={selectedBadge.description}
                  value={awardReason}
                  onChange={e => setAwardReason(e.target.value)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl"
                />
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-[11px]">
                🎉 Học sinh sẽ được tự động cộng <strong>+{selectedBadge.pointsBonus} điểm thi đua</strong> và lưu vào hồ sơ cá nhân!
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedBadge(null)}
                  className="px-4 py-2 bg-neutral-100 text-neutral-700 rounded-xl font-semibold"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl shadow-xs"
                >
                  Xác Nhận Trao Huy Hiệu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
