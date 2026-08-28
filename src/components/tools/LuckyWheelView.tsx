import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Student } from '../../types';
import { 
  RotateCw, 
  Sparkles, 
  Shuffle, 
  CheckCircle2, 
  PlusCircle, 
  Award, 
  Users, 
  Volume2, 
  VolumeX, 
  Crown,
  Layers
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundEffects } from '../../utils/soundEffects';

export const LuckyWheelView: React.FC = () => {
  const { students, teams, addStudentPoints, setSelectedStudentForProfile } = useApp();

  const [mode, setMode] = useState<'wheel' | 'cards' | 'number'>('wheel');
  const [selectedTeamFilter, setSelectedTeamFilter] = useState('all');
  const [selectedGenderFilter, setSelectedGenderFilter] = useState('all');
  const [excludeCalled, setExcludeCalled] = useState(false);
  const [calledStudentIds, setCalledStudentIds] = useState<string[]>([]);
  
  // Wheel states
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedWinner, setSelectedWinner] = useState<Student | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Number picker states
  const [isRollingNumber, setIsRollingNumber] = useState(false);
  const [rollingDisplayNum, setRollingDisplayNum] = useState<number | null>(null);

  // Canvas ref
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotationRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);

  // Eligible students pool
  const eligibleStudents = students.filter(s => {
    const matchTeam = selectedTeamFilter === 'all' || s.teamId === selectedTeamFilter;
    const matchGender = selectedGenderFilter === 'all' || s.gender === selectedGenderFilter;
    const notCalled = !excludeCalled || !calledStudentIds.includes(s.id);
    return matchTeam && matchGender && notCalled;
  });

  const sliceColors = [
    '#3b82f6', '#10b981', '#f59e0b', '#ec4899', 
    '#8b5cf6', '#06b6d4', '#f97316', '#6366f1',
    '#14b8a6', '#e11d48', '#84cc16', '#a855f7'
  ];

  // Draw wheel on canvas
  const drawWheel = (angle: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 16;

    ctx.clearRect(0, 0, width, height);

    const count = eligibleStudents.length;
    if (count === 0) {
      // Empty state on canvas
      ctx.beginPath();
      ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
      ctx.fillStyle = '#f1f5f9';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Không có học sinh trong danh sách quay', centerX, centerY);
      return;
    }

    const arc = (2 * Math.PI) / count;

    // Draw slices
    for (let i = 0; i < count; i++) {
      const sliceAngle = angle + i * arc;
      ctx.beginPath();
      ctx.fillStyle = sliceColors[i % sliceColors.length];
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, sliceAngle, sliceAngle + arc);
      ctx.lineTo(centerX, centerY);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw text
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(sliceAngle + arc / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
      ctx.shadowBlur = 4;
      
      const studentName = eligibleStudents[i].fullName;
      const displayName = studentName.split(' ').slice(-2).join(' '); // Short name
      ctx.fillText(displayName, radius - 18, 5);
      ctx.restore();
    }

    // Outer decorative border
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 4, 0, 2 * Math.PI);
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Center pin
    ctx.beginPath();
    ctx.arc(centerX, centerY, 24, 0, 2 * Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('360', centerX, centerY + 4);
  };

  useEffect(() => {
    drawWheel(rotationRef.current);
  }, [eligibleStudents, mode]);

  // Spin Wheel function
  const spinWheel = () => {
    if (isSpinning || eligibleStudents.length === 0) return;

    setIsSpinning(true);
    setSelectedWinner(null);
    if (soundEnabled) soundEffects.playClick();

    // Random winner index
    const winnerIndex = Math.floor(Math.random() * eligibleStudents.length);
    const count = eligibleStudents.length;
    const arc = (2 * Math.PI) / count;

    // Calculate target angle (arrow is on the right, which is at 0 rad or 2*PI)
    // To land slice `winnerIndex` on arrow (0 radians or right side):
    const sliceMiddle = winnerIndex * arc + arc / 2;
    const targetOffset = (2 * Math.PI) - sliceMiddle;
    
    // Add multiple full rotations (e.g., 5 to 8 full spins)
    const extraSpins = 6 * (2 * Math.PI);
    const totalRotation = rotationRef.current + extraSpins + targetOffset - (rotationRef.current % (2 * Math.PI));

    const duration = 4500; // 4.5 seconds
    const startTime = performance.now();
    const startAngle = rotationRef.current;

    let lastTickAngle = startAngle;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out cubic deceleration
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentAngle = startAngle + (totalRotation - startAngle) * easeOut;
      rotationRef.current = currentAngle;

      // Play tick sound when slice crosses
      if (soundEnabled && Math.abs(currentAngle - lastTickAngle) >= arc) {
        soundEffects.playWheelTick();
        lastTickAngle = currentAngle;
      }

      drawWheel(currentAngle);

      if (progress < 1) {
        animationFrameRef.current = requestAnimationFrame(animate);
      } else {
        // Finished
        setIsSpinning(false);
        const winner = eligibleStudents[winnerIndex];
        setSelectedWinner(winner);
        setCalledStudentIds(prev => [...prev, winner.id]);

        if (soundEnabled) soundEffects.playVictory();
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 }
        });
      }
    };

    animationFrameRef.current = requestAnimationFrame(animate);
  };

  // Card shuffle mode
  const pickRandomCard = () => {
    if (isSpinning || eligibleStudents.length === 0) return;
    setIsSpinning(true);
    setSelectedWinner(null);

    let count = 0;
    const interval = setInterval(() => {
      const randomIdx = Math.floor(Math.random() * eligibleStudents.length);
      setSelectedWinner(eligibleStudents[randomIdx]);
      if (soundEnabled) soundEffects.playWheelTick();
      count++;
      if (count >= 18) {
        clearInterval(interval);
        const finalWinner = eligibleStudents[Math.floor(Math.random() * eligibleStudents.length)];
        setSelectedWinner(finalWinner);
        setCalledStudentIds(prev => [...prev, finalWinner.id]);
        setIsSpinning(false);
        if (soundEnabled) soundEffects.playVictory();
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      }
    }, 100);
  };

  // Random STT Roll
  const rollNumber = () => {
    if (isRollingNumber || eligibleStudents.length === 0) return;
    setIsRollingNumber(true);
    setSelectedWinner(null);

    let steps = 0;
    const interval = setInterval(() => {
      const randomStudent = eligibleStudents[Math.floor(Math.random() * eligibleStudents.length)];
      setRollingDisplayNum(randomStudent.stt);
      if (soundEnabled) soundEffects.playWheelTick();
      steps++;
      if (steps > 20) {
        clearInterval(interval);
        const winner = eligibleStudents[Math.floor(Math.random() * eligibleStudents.length)];
        setRollingDisplayNum(winner.stt);
        setSelectedWinner(winner);
        setCalledStudentIds(prev => [...prev, winner.id]);
        setIsRollingNumber(false);
        if (soundEnabled) soundEffects.playVictory();
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      }
    }, 80);
  };

  const handleQuickAddPoints = (pts: number) => {
    if (!selectedWinner) return;
    addStudentPoints(selectedWinner.id, 'Phát biểu / Trả lời bài (Vòng quay)', pts, '', 'positive');
  };

  const resetCalledList = () => {
    setCalledStudentIds([]);
    setSelectedWinner(null);
  };

  return (
    <div id="lucky-wheel-view" className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 rounded-2xl p-5 sm:p-6 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold mb-1">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>Tiện Ích Tương Tác Giờ Học</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black">🎡 Vòng Quay & Gọi Tên Ngẫu Nhiên</h2>
          <p className="text-blue-100 text-xs mt-1">
            Tạo không khí hào hứng trong lớp khi kiểm tra bài cũ, phát biểu hoặc phân công nhiệm vụ
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="flex items-center gap-1.5 bg-white/20 backdrop-blur-md p-1 rounded-xl">
          <button
            onClick={() => setMode('wheel')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              mode === 'wheel' ? 'bg-white text-blue-900 shadow-md' : 'text-white hover:bg-white/10'
            }`}
          >
            🎡 Vòng quay
          </button>
          <button
            onClick={() => setMode('cards')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              mode === 'cards' ? 'bg-white text-blue-900 shadow-md' : 'text-white hover:bg-white/10'
            }`}
          >
            🃏 Rút thăm
          </button>
          <button
            onClick={() => setMode('number')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              mode === 'number' ? 'bg-white text-blue-900 shadow-md' : 'text-white hover:bg-white/10'
            }`}
          >
            🔢 Quay STT
          </button>
        </div>
      </div>

      {/* Filter and Control Bar */}
      <div className="bg-white p-4 rounded-2xl border border-neutral-200 shadow-2xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          {/* Team filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-neutral-600">Tổ:</span>
            <select
              value={selectedTeamFilter}
              onChange={e => setSelectedTeamFilter(e.target.value)}
              className="px-2.5 py-1.5 border border-neutral-300 rounded-lg bg-white"
            >
              <option value="all">Toàn bộ lớp ({students.length})</option>
              {teams.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          {/* Gender filter */}
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-neutral-600">Giới tính:</span>
            <select
              value={selectedGenderFilter}
              onChange={e => setSelectedGenderFilter(e.target.value)}
              className="px-2.5 py-1.5 border border-neutral-300 rounded-lg bg-white"
            >
              <option value="all">Tất cả</option>
              <option value="Nam">Chỉ Nam</option>
              <option value="Nữ">Chỉ Nữ</option>
            </select>
          </div>

          {/* Exclude called checkbox */}
          <label className="flex items-center gap-2 cursor-pointer select-none font-medium text-neutral-700 bg-neutral-50 px-3 py-1.5 rounded-lg border border-neutral-200">
            <input
              type="checkbox"
              checked={excludeCalled}
              onChange={e => setExcludeCalled(e.target.checked)}
              className="rounded text-blue-600"
            />
            <span>Loại trừ bạn đã được gọi ({calledStudentIds.length})</span>
          </label>
        </div>

        <div className="flex items-center gap-2">
          {/* Sound toggle */}
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-lg border transition ${
              soundEnabled ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-neutral-100 text-neutral-400 border-neutral-200'
            }`}
            title={soundEnabled ? 'Tắt âm thanh' : 'Bật âm thanh'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* Reset called list */}
          {calledStudentIds.length > 0 && (
            <button
              onClick={resetCalledList}
              className="px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-lg font-bold"
            >
              Làm mới danh sách gọi
            </button>
          )}
        </div>
      </div>

      {/* Main Wheel / Interactive Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: Interactive Canvas / Card Stage (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-neutral-200 shadow-2xs p-6 flex flex-col items-center justify-center min-h-[440px] relative overflow-hidden">
          
          {/* MODE 1: Canvas Lucky Wheel */}
          {mode === 'wheel' && (
            <div className="relative flex flex-col items-center">
              {/* Pointer Indicator on Right Side */}
              <div className="absolute right-0 sm:-right-4 top-1/2 -translate-y-1/2 z-20 pointer-events-none drop-shadow-md">
                <div className="w-0 h-0 border-t-[14px] border-t-transparent border-b-[14px] border-b-transparent border-r-[26px] border-r-rose-600" />
              </div>

              <canvas
                ref={canvasRef}
                width={380}
                height={380}
                className="max-w-full h-auto drop-shadow-lg"
              />

              <button
                id="spin-wheel-btn"
                onClick={spinWheel}
                disabled={isSpinning || eligibleStudents.length === 0}
                className="mt-6 px-8 py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white font-black text-base rounded-2xl shadow-lg transition transform hover:scale-105 active:scale-95 flex items-center gap-2"
              >
                <RotateCw className={`w-5 h-5 ${isSpinning ? 'animate-spin' : ''}`} />
                <span>{isSpinning ? 'ĐANG QUAY...' : 'QUAY NGAY!'}</span>
              </button>
            </div>
          )}

          {/* MODE 2: Card Flipping / Draw mode */}
          {mode === 'cards' && (
            <div className="flex flex-col items-center space-y-6 py-6">
              <div className={`w-64 h-80 rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-1 shadow-2xl transition-all duration-500 transform ${
                isSpinning ? 'scale-105 rotate-3' : 'hover:scale-102'
              }`}>
                <div className="w-full h-full bg-white rounded-[22px] flex flex-col items-center justify-center p-6 text-center space-y-4">
                  {selectedWinner ? (
                    <>
                      <div className="w-20 h-20 rounded-full bg-amber-100 border-4 border-amber-400 flex items-center justify-center text-4xl shadow-inner animate-bounce">
                        {selectedWinner.gender === 'Nữ' ? '👧' : '👦'}
                      </div>
                      <div>
                        <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                          STT {selectedWinner.stt}
                        </span>
                        <h3 className="text-xl font-black text-neutral-900 mt-2">
                          {selectedWinner.fullName}
                        </h3>
                        <p className="text-xs text-neutral-500 mt-1">
                          {teams.find(t => t.id === selectedWinner.teamId)?.name}
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="space-y-3">
                      <div className="text-5xl">🃏</div>
                      <h4 className="font-bold text-neutral-800 text-sm">Thẻ Rút Thăm Bí Mật</h4>
                      <p className="text-xs text-neutral-400">Bấm nút bên dưới để chọn ngẫu nhiên một bạn</p>
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={pickRandomCard}
                disabled={isSpinning || eligibleStudents.length === 0}
                className="px-8 py-3 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white font-black text-sm rounded-2xl shadow-md transition transform hover:scale-105 flex items-center gap-2"
              >
                <Shuffle className="w-4 h-4" />
                <span>{isSpinning ? 'ĐANG XÁO THẺ...' : 'RÚT THĂM NGAY'}</span>
              </button>
            </div>
          )}

          {/* MODE 3: Number Slot Rolling */}
          {mode === 'number' && (
            <div className="flex flex-col items-center space-y-6 py-8">
              <div className="w-56 h-48 rounded-3xl bg-neutral-900 border-4 border-amber-400 shadow-2xl flex flex-col items-center justify-center p-4">
                <span className="text-[10px] font-extrabold text-amber-400 uppercase tracking-widest">
                  SỐ THỨ TỰ HỌC SINH
                </span>
                <div className="text-7xl font-black text-white font-mono my-2 tracking-tight">
                  {rollingDisplayNum !== null ? String(rollingDisplayNum).padStart(2, '0') : '??'}
                </div>
                {selectedWinner && (
                  <span className="text-xs text-emerald-400 font-bold truncate max-w-full">
                    {selectedWinner.fullName}
                  </span>
                )}
              </div>

              <button
                onClick={rollNumber}
                disabled={isRollingNumber || eligibleStudents.length === 0}
                className="px-8 py-3 bg-amber-500 hover:bg-amber-600 text-neutral-900 font-black text-sm rounded-2xl shadow-md transition transform hover:scale-105"
              >
                {isRollingNumber ? 'ĐANG QUAY SỐ...' : 'QUAY SỐ NGẪU NHIÊN'}
              </button>
            </div>
          )}

        </div>

        {/* Right: Winner Info & Recent Calls (1 col) */}
        <div className="space-y-4">
          
          {/* Winner Announce Card */}
          {selectedWinner && (
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-400 rounded-2xl p-5 shadow-sm space-y-3 animate-fade-in">
              <div className="flex items-center gap-2 text-amber-900 font-extrabold text-xs uppercase tracking-wider">
                <Crown className="w-4 h-4 text-amber-600" />
                <span>CHÚC MỪNG BẠN!</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-amber-200 flex items-center justify-center text-2xl font-bold">
                  {selectedWinner.gender === 'Nữ' ? '👧' : '👦'}
                </div>
                <div>
                  <h3 className="font-black text-base text-neutral-900">{selectedWinner.fullName}</h3>
                  <p className="text-xs text-neutral-600">
                    STT {selectedWinner.stt} • {teams.find(t => t.id === selectedWinner.teamId)?.name}
                  </p>
                </div>
              </div>

              {/* Quick reward points */}
              <div className="pt-2 border-t border-amber-200/80 space-y-2">
                <span className="text-[11px] font-bold text-neutral-700 block">
                  Cộng điểm thưởng ngay:
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleQuickAddPoints(1)}
                    className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition"
                  >
                    +1 Điểm
                  </button>
                  <button
                    onClick={() => handleQuickAddPoints(2)}
                    className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition"
                  >
                    +2 Điểm
                  </button>
                  <button
                    onClick={() => handleQuickAddPoints(5)}
                    className="flex-1 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition"
                  >
                    +5 Điểm
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* History of Called Students */}
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs text-neutral-900 uppercase">
                Đã gọi trong tiết ({calledStudentIds.length})
              </h4>
              {calledStudentIds.length > 0 && (
                <button
                  onClick={resetCalledList}
                  className="text-[11px] text-blue-600 hover:underline font-medium"
                >
                  Xóa lịch sử
                </button>
              )}
            </div>

            {calledStudentIds.length > 0 ? (
              <div className="space-y-1.5 max-h-56 overflow-y-auto custom-scrollbar">
                {calledStudentIds.map((id, idx) => {
                  const student = students.find(s => s.id === id);
                  if (!student) return null;

                  return (
                    <div
                      key={`${id}-${idx}`}
                      onClick={() => setSelectedStudentForProfile(student)}
                      className="flex items-center justify-between p-2 rounded-xl bg-neutral-50 hover:bg-blue-50 border border-neutral-200/80 text-xs transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-neutral-400 text-[10px]">{idx + 1}.</span>
                        <span className="font-semibold text-neutral-900">{student.fullName}</span>
                      </div>
                      <span className="text-[10px] text-neutral-500">STT {student.stt}</span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-neutral-400 italic text-center py-6">
                Chưa có học sinh nào được gọi tên.
              </p>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
