import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Settings, 
  Save, 
  Download, 
  Upload, 
  RotateCcw, 
  Check, 
  School, 
  User, 
  Calendar, 
  Sparkles, 
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { soundEffects } from '../../utils/soundEffects';

export const SettingsView: React.FC = () => {
  const { 
    settings, 
    updateSettings, 
    exportBackupJSON, 
    importBackupJSON, 
    resetToDemoData,
    students,
    teams
  } = useApp();

  const [formData, setFormData] = useState({
    className: settings.className,
    schoolYear: settings.schoolYear,
    semester: settings.semester,
    teacherName: settings.teacherName,
    schoolName: settings.schoolName
  });

  const [savedSuccess, setSavedSuccess] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(formData);
    soundEffects.playVictory();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const parsed = JSON.parse(content);
        const success = importBackupJSON(parsed);
        if (success) {
          soundEffects.playVictory();
          setImportSuccess(true);
          setImportError(null);
          setTimeout(() => setImportSuccess(false), 3000);
        } else {
          setImportError('Dữ liệu trong tệp tin không đúng định dạng!');
        }
      } catch (err) {
        setImportError('Tệp tin JSON không hợp lệ!');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div id="settings-view" className="space-y-6">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-neutral-200 shadow-2xs">
        <h2 className="text-lg sm:text-xl font-black text-neutral-900 flex items-center gap-2">
          <span>⚙️ Thiết Lập Ứng Dụng & Quản Lý Dữ Liệu</span>
        </h2>
        <p className="text-xs text-neutral-500 mt-1">
          Tùy chỉnh thông tin lớp học, giáo viên chủ nhiệm, sao lưu tệp JSON an toàn và phục hồi khi cần
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left: General Settings (2 cols) */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-neutral-200 shadow-2xs p-6 space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <h3 className="font-extrabold text-sm text-neutral-900 uppercase flex items-center gap-2">
              <School className="w-4 h-4 text-blue-600" />
              <span>Thông Tin Lớp Học & Giáo Viên Chủ Nhiệm</span>
            </h3>
            {savedSuccess && (
              <span className="text-xs text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full font-bold flex items-center gap-1 animate-fade-in">
                <Check className="w-3.5 h-3.5" />
                <span>Đã lưu thành công!</span>
              </span>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-neutral-700 mb-1">Tên lớp học *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: 10A1, 9B..."
                  value={formData.className}
                  onChange={e => setFormData({ ...formData, className: e.target.value })}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl font-bold text-blue-700 text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1">Năm học</label>
                <input
                  type="text"
                  required
                  placeholder="VD: 2025 - 2026"
                  value={formData.schoolYear}
                  onChange={e => setFormData({ ...formData, schoolYear: e.target.value })}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1">Học kỳ</label>
                <select
                  value={formData.semester}
                  onChange={e => setFormData({ ...formData, semester: e.target.value })}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl bg-white"
                >
                  <option value="Học kỳ 1">Học kỳ 1</option>
                  <option value="Học kỳ 2">Học kỳ 2</option>
                  <option value="Cả năm học">Cả năm học</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1">Họ tên Giáo viên chủ nhiệm *</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Thầy Nguyễn Văn Đạt"
                  value={formData.teacherName}
                  onChange={e => setFormData({ ...formData, teacherName: e.target.value })}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl font-bold"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block font-bold text-neutral-700 mb-1">Tên trường học</label>
                <input
                  type="text"
                  placeholder="VD: Trường THPT Chuyên Nguyễn Huệ"
                  value={formData.schoolName}
                  onChange={e => setFormData({ ...formData, schoolName: e.target.value })}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl"
                />
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl shadow-xs transition transform hover:-translate-y-0.5"
              >
                <Save className="w-4 h-4" />
                <span>Lưu Thay Đổi Thiết Lập</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right: Data Backup & Reset (1 col) */}
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-6 space-y-6">
          <div className="border-b pb-4">
            <h3 className="font-extrabold text-sm text-neutral-900 uppercase flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Sao Lưu & Khôi Phục</span>
            </h3>
            <p className="text-xs text-neutral-500 mt-1">Dữ liệu được lưu trữ trực tiếp trên thiết bị của bạn</p>
          </div>

          <div className="space-y-4 text-xs">
            {/* Backup */}
            <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200/80 space-y-2">
              <div className="font-bold text-neutral-800">1. Tải về tệp Sao lưu (JSON)</div>
              <p className="text-neutral-500 text-[11px]">
                Lưu toàn bộ danh sách {students.length} học sinh, {teams.length} tổ, điểm danh và điểm thi đua về máy tính.
              </p>
              <button
                onClick={exportBackupJSON}
                className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Tải Bản Sao Lưu JSON</span>
              </button>
            </div>

            {/* Restore */}
            <div className="p-4 bg-neutral-50 rounded-xl border border-neutral-200/80 space-y-2">
              <div className="font-bold text-neutral-800">2. Khôi phục từ tệp JSON</div>
              <p className="text-neutral-500 text-[11px]">
                Nạp lại dữ liệu đã sao lưu trước đó từ máy tính.
              </p>
              <label className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer text-center">
                <Upload className="w-3.5 h-3.5" />
                <span>Chọn Tệp JSON Khôi Phục</span>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleFileImport}
                  className="hidden"
                />
              </label>

              {importSuccess && (
                <div className="text-emerald-700 text-[11px] font-bold text-center mt-1">
                  ✅ Khôi phục dữ liệu thành công!
                </div>
              )}

              {importError && (
                <div className="text-rose-600 text-[11px] font-bold text-center mt-1">
                  ❌ {importError}
                </div>
              )}
            </div>

            {/* Reset to demo */}
            <div className="p-4 bg-rose-50/50 rounded-xl border border-rose-200 space-y-2">
              <div className="font-bold text-rose-900">3. Đặt lại dữ liệu chuẩn mẫu</div>
              <p className="text-rose-700 text-[11px]">
                Xóa các thay đổi và tải lại bộ dữ liệu lớp học mẫu {settings.className} với 35 học sinh chuẩn Việt Nam.
              </p>
              <button
                onClick={() => {
                  if (window.confirm('Bạn có chắc chắn muốn nạp lại bộ dữ liệu lớp học mẫu không?')) {
                    resetToDemoData();
                    soundEffects.playVictory();
                  }
                }}
                className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl flex items-center justify-center gap-1.5 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Nạp Lại Dữ Liệu Lớp Mẫu</span>
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
