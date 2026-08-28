import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Student } from '../../types';
import { 
  Bot, 
  Sparkles, 
  Copy, 
  Check, 
  FileText, 
  MessageSquare, 
  Send, 
  Lightbulb, 
  UserCheck, 
  Compass, 
  Share2, 
  BookOpen
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundEffects } from '../../utils/soundEffects';

export const AIAssistantView: React.FC = () => {
  const { students, teams, settings, setSelectedStudentForProfile } = useApp();

  const [activeTab, setActiveTab] = useState<'comments' | 'sms' | 'lesson_plan' | 'advisor'>('comments');

  // Student Comment Generator State
  const [selectedStudentId, setSelectedStudentId] = useState<string>(students[0]?.id || '');
  const [commentTone, setCommentTone] = useState<'praise' | 'encouraging' | 'constructive' | 'standard'>('praise');
  const [generatedComment, setGeneratedComment] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // SMS Generator State
  const [smsType, setSmsType] = useState<'meeting' | 'praise' | 'absence' | 'fee' | 'exam'>('praise');
  const [smsStudentId, setSmsStudentId] = useState<string>(students[0]?.id || '');
  const [generatedSms, setGeneratedSms] = useState<string>('');

  // Lesson Plan Generator State
  const [theme, setTheme] = useState<string>('tri_an_thay_co');
  const [generatedPlan, setGeneratedPlan] = useState<string>('');

  // Case Advisor State
  const [caseType, setCaseType] = useState<string>('phone_in_class');
  const [generatedAdvice, setGeneratedAdvice] = useState<string>('');

  // Generate Student Comment
  const handleGenerateComment = () => {
    const student = students.find(s => s.id === selectedStudentId);
    if (!student) return;

    soundEffects.playClick();
    const team = teams.find(t => t.id === student.teamId);

    let result = '';

    if (commentTone === 'praise') {
      result = `Em ${student.fullName} (Lớp ${settings.className}):\n- Ý thức đạo đức và nề nếp: Rất ngoan ngoãn, lễ phép, gương mẫu trong các phong trào thi đua của lớp và nhà trường (Tổng điểm rèn luyện đạt ${student.totalPoints} điểm).\n- Tinh thần học tập: Chăm chỉ, tích cực phát biểu xây dựng bài, có tư duy nhạy bén và tinh thần tự học cao.\n- Quan hệ bạn bè: Hòa đồng, thân thiện, nhiệt tình giúp đỡ các bạn trong ${team?.name || 'tổ'}.\n=> Đánh giá chung: Học sinh gương mẫu, xuất sắc, hoàn thành toàn diện các nhiệm vụ rèn luyện.`;
    } else if (commentTone === 'encouraging') {
      result = `Em ${student.fullName} (Lớp ${settings.className}):\n- Ý thức rèn luyện: Có tiến bộ rõ rệt trong nề nếp sinh hoạt lớp và chấp hành nội quy.\n- Học tập: Có cố gắng trong giờ học, hoàn thành bài vở tương đối đầy đủ. Cần mạnh dạn, tự tin hơn khi tham gia thảo luận nhóm và phát biểu.\n- Khen ngợi: Tinh thần vượt khó, có trách nhiệm với công việc của ${team?.name || 'tổ'}.\n=> Đánh giá chung: Có nhiều chuyển biến tích cực, kỳ vọng em tiếp tục phát huy ở học kỳ tiếp theo.`;
    } else if (commentTone === 'constructive') {
      result = `Em ${student.fullName} (Lớp ${settings.className}):\n- Nề nếp & Chuyên cần: Cần chú ý đi học đúng giờ hơn (đã vắng/muộn ${student.totalAbsences} buổi), giữ trật tự tốt trong giờ tự quản.\n- Học tập: Nắm được kiến thức cơ bản, nhưng cần tập trung cao độ hơn, hạn chế phân tâm trong giờ học.\n- Đề nghị gia đình: Kính mong Quý Phụ huynh phối hợp chặt chẽ cùng GVCN nhắc nhở em duy trì thời gian biểu học tập tại nhà.\n=> Đánh giá chung: Cần nỗ lực và tập trung hơn để đạt kết quả tốt hơn.`;
    } else {
      result = `Em ${student.fullName} (Lớp ${settings.className}):\n- Phẩm chất: Lễ phép với thầy cô, hòa nhã với bạn bè, chấp hành tốt nội quy nhà trường.\n- Năng lực: Tiếp thu bài nhanh, tham gia đầy đủ các hoạt động học tập và phong trào của lớp ${settings.className}.\n- Điểm rèn luyện: Đạt mức ${student.totalPoints >= 15 ? 'Tốt' : 'Khá'} (${student.totalPoints} điểm).\n=> Đánh giá chung: Đạt danh hiệu Học sinh Khá/Tốt.`;
    }

    setGeneratedComment(result);
    confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
  };

  // Generate SMS
  const handleGenerateSms = () => {
    const student = students.find(s => s.id === smsStudentId);
    soundEffects.playClick();

    let text = '';
    if (smsType === 'praise') {
      text = `[THÔNG BÁO TỪ GVCN LỚP ${settings.className} - ${settings.teacherName}]\nKính gửi Phụ huynh em ${student?.fullName || 'học sinh'},\nGVCN xin trân trọng biểu dương em tuần này đã có thành tích rèn luyện rất tốt (Đạt ${student?.totalPoints || 10} điểm thi đua, tích cực phát biểu và hỗ trợ các bạn). Kính chúc gia đình một tuần mới an vui!`;
    } else if (smsType === 'meeting') {
      text = `[GIẤY MỜI HỌP PHỤ HUYNH LỚP ${settings.className}]\nKính gửi Quý Phụ huynh em ${student?.fullName || 'học sinh'},\nTrường kính mời Quý Phụ huynh tham dự buổi Họp Phụ Huynh định kỳ vào lúc 08h00 Chủ Nhật tuần này tại phòng học lớp ${settings.className}. Sự hiện diện của Quý Phụ huynh là niềm động viên lớn cho các em học sinh. Trân trọng kính mời! (GVCN: ${settings.teacherName})`;
    } else if (smsType === 'absence') {
      text = `[THÔNG BÁO VẮNG HỌC - GVCN LỚP ${settings.className}]\nKính gửi Phụ huynh em ${student?.fullName || 'học sinh'},\nSáng nay em chưa có mặt tại lớp. Kính đề nghị Quý Phụ huynh liên hệ lại với GVCN (${settings.teacherName}) để xác nhận tình hình sức khỏe và lý do nghỉ học của em. Trân trọng cảm ơn!`;
    } else {
      text = `[THÔNG BÁO ÔN TẬP KIỂM TRA - LỚP ${settings.className}]\nKính gửi Quý Phụ huynh em ${student?.fullName || 'học sinh'},\nTuần tới lớp sẽ bước vào tuần khảo sát chất lượng giữa kỳ. Kính mong Quý Phụ huynh quan tâm, tạo điều kiện và nhắc nhở em ôn tập kỹ lưỡng theo đề cương các thầy cô bộ môn đã phát. Trân trọng!`;
    }

    setGeneratedSms(text);
  };

  // Generate Lesson Plan
  const handleGeneratePlan = () => {
    soundEffects.playClick();
    let plan = '';
    if (theme === 'tri_an_thay_co') {
      plan = `KẾ HOẠCH TIẾT SINH HOẠT LỚP: CHỦ ĐIỂM "TRI ÂN THẦY CÔ 20/11"\nLớp: ${settings.className} | GVCN: ${settings.teacherName}\n\n1. MỤC TIÊU:\n- Giáo dục truyền thống Tôn sư trọng đạo, lòng biết ơn đối với các thầy cô giáo.\n- Rèn luyện kỹ năng làm việc nhóm, giao tiếp và biểu diễn văn nghệ trước đám đông.\n\n2. TIẾN TRÌNH TIẾT SINH HOẠT (45 phút):\n- Phần 1 (10p): Ban Cán Sự sơ kết thi đua tuần, biểu dương các cá nhân tiêu biểu.\n- Phần 2 (20p): Hoạt động chủ điểm:\n  + Clip ngắn / Trò chơi "Ai hiểu thầy cô nhất"\n  + Đại diện các tổ gửi thiệp và lời chúc tri ân thầy cô\n- Phần 3 (10p): GVCN tổng kết, dặn dò nề nếp và phương hướng tuần mới.\n- Phần 4 (5p): Văn nghệ kết thúc.`;
    } else if (theme === 'an_toan_giao_thong') {
      plan = `KẾ HOẠCH TIẾT SINH HOẠT LỚP: AN TOÀN GIAO THÔNG CHO NỤ CƯỜI NGÀY MAI\nLớp: ${settings.className} | GVCN: ${settings.teacherName}\n\n1. MỤC TIÊU:\n- Nâng cao ý thức chấp hành Luật Giao thông đường bộ khi đến trường.\n- 100% học sinh ký cam kết đội mũ bảo hiểm khi đi xe máy điện, không dàn hàng ba.\n\n2. TIẾN TRÌNH HOẠT ĐỘNG (45 phút):\n- Phần 1 (10p): Đánh giá nề nếp đi lại của học sinh trong tuần qua.\n- Phần 2 (20p): Đố vui có thưởng các biển báo giao thông thường gặp.\n- Phần 3 (10p): Các tổ cam kết không vi phạm luật giao thông.\n- Phần 4 (5p): GVCN nhắc nhở phụ huynh phối hợp đưa đón an toàn.`;
    } else {
      plan = `KẾ HOẠCH TIẾT SINH HOẠT LỚP: PHƯƠNG PHÁP TỰ HỌC & QUẢN LÝ THỜI GIAN HIỆU QUẢ\nLớp: ${settings.className} | GVCN: ${settings.teacherName}\n\n1. MỤC TIÊU:\n- Hướng dẫn học sinh kỹ thuật Pomodoro và lập thời gian biểu học tập tại nhà.\n- Giúp các em giảm áp lực thi cử và tối ưu hóa thời gian sử dụng điện thoại.\n\n2. NỘI DUNG CHÍNH:\n- Chia sẻ từ bạn thủ khoa / Top 1 thi đua của lớp.\n- Thực hành lập bảng kế hoạch học tập 7 ngày.\n- GVCN đúc kết nguyên tắc "Học sâu - Nhớ lâu - Cân bằng cuộc sống".`;
    }

    setGeneratedPlan(plan);
  };

  // Generate Pedagogical Advice
  const handleGenerateAdvice = () => {
    soundEffects.playClick();
    let advice = '';
    if (caseType === 'phone_in_class') {
      advice = `GIẢI PHÁP SƯ PHẠM: HỌC SINH SỬ DỤNG ĐIỆN THOẠI TRONG GIỜ HỌC\n\n1. Nguyên tắc ứng xử của GVCN:\n- Giữ bình tĩnh, không tịch thu thô bạo hoặc mắng phạt trước cả lớp gây đối đầu tâm lý.\n- Tạm thời yêu cầu học sinh tắt nguồn và gửi tại bàn giáo viên đến hết buổi học.\n\n2. Các bước xử lý tiếp theo:\n- Bước 1 (Gặp riêng): Lắng nghe lý do em sử dụng (chơi game, nhắn tin hay có việc gia đình gấp).\n- Bước 2 (Cam kết): Cho học sinh ký biên bản cam kết tự giác để điện thoại vào hộp chung của lớp đầu mỗi buổi.\n- Bước 3 (Phối hợp): Nhắn tin nhẹ nhàng cho phụ huynh để gia đình nắm tình hình và quản lý thời gian dùng máy ở nhà.`;
    } else if (caseType === 'conflict') {
      advice = `GIẢI PHÁP SƯ PHẠM: XỬ LÝ MÂU THUẪN / CHIA BÈ PHÁI TRONG LỚP\n\n1. Hành động tức thời:\n- Tuyệt đối không quy kết lỗi sai ngay lập tức.\n- Tách hai nhóm học sinh ra gặp riêng từng bên để lắng nghe tâm tư và nguyên nhân gốc rễ.\n\n2. Giải pháp gắn kết lâu dài:\n- Sử dụng công cụ "Vòng quay may mắn / Chia nhóm ngẫu nhiên" để xếp các em vào cùng một nhóm hoạt động hoặc dự án chung.\n- Phân công nhiệm vụ đòi hỏi sự hợp tác để các em thấu hiểu điểm mạnh của nhau.`;
    } else {
      advice = `GIẢI PHÁP SƯ PHẠM: ĐỘNG VIÊN HỌC SINH THIẾU TỰ TIN, THƯỜNG XUYÊN KHÉP KÍN\n\n1. Biện pháp của GVCN:\n- Trao cho em các nhiệm vụ vừa sức (như giữ sổ điểm danh, phụ trách phân phát tài liệu) để tạo cảm giác có giá trị trong tập thể.\n- Khen ngợi công khai trước lớp khi em có bất kỳ nỗ lực tiến bộ nhỏ nào.\n- Bố trí một bạn Cán sự lớp vui vẻ, nhiệt tình ngồi cạnh để chủ động trò chuyện và rủ tham gia các trò chơi tập thể.`;
    }

    setGeneratedAdvice(advice);
  };

  const copyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="ai-assistant-view" className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-violet-700 via-purple-700 to-indigo-800 rounded-2xl p-6 sm:p-7 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-bold mb-1">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
            <span>Trí Tuệ Nhân Tạo Hỗ Trợ Giáo Dục</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black">🤖 Trợ Lý Sư Phạm AI Cho GVCN</h2>
          <p className="text-purple-100 text-xs mt-1">
            Tự động sinh nhận xét học bạ chuẩn Thông tư Bộ GD&ĐT, soạn tin nhắn phụ huynh, gợi ý kế hoạch sinh hoạt lớp
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl text-xs font-bold">
          <Bot className="w-4 h-4 text-yellow-300" />
          <span>Sẵn sàng trợ giúp 24/7</span>
        </div>
      </div>

      {/* Main Tabs */}
      <div className="bg-white p-2.5 rounded-2xl border border-neutral-200 shadow-2xs flex items-center gap-2 overflow-x-auto no-scrollbar text-xs font-bold">
        <button
          onClick={() => setActiveTab('comments')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition ${
            activeTab === 'comments' ? 'bg-purple-600 text-white shadow-xs' : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Viết Nhận Xét Học Bạ</span>
        </button>

        <button
          onClick={() => setActiveTab('sms')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition ${
            activeTab === 'sms' ? 'bg-purple-600 text-white shadow-xs' : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Soạn Tin Nhắn Phụ Huynh</span>
        </button>

        <button
          onClick={() => setActiveTab('lesson_plan')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition ${
            activeTab === 'lesson_plan' ? 'bg-purple-600 text-white shadow-xs' : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          <Compass className="w-4 h-4" />
          <span>Kế Hoạch Sinh Hoạt Lớp</span>
        </button>

        <button
          onClick={() => setActiveTab('advisor')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl transition ${
            activeTab === 'advisor' ? 'bg-purple-600 text-white shadow-xs' : 'text-neutral-600 hover:bg-neutral-100'
          }`}
        >
          <Lightbulb className="w-4 h-4" />
          <span>Tư Vấn Tình Huống Sư Phạm</span>
        </button>
      </div>

      {/* TAB 1: STUDENT COMMENTS */}
      {activeTab === 'comments' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-6 space-y-4">
            <h3 className="font-bold text-sm text-neutral-900 uppercase">Cấu hình nhận xét học sinh</h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-neutral-700 mb-1">Chọn học sinh cần nhận xét</label>
                <select
                  value={selectedStudentId}
                  onChange={e => setSelectedStudentId(e.target.value)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl bg-white font-medium"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      STT {s.stt} - {s.fullName} ({s.totalPoints}đ thi đua, {s.totalAbsences} buổi vắng)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1">Phong cách nhận xét</label>
                <select
                  value={commentTone}
                  onChange={e => setCommentTone(e.target.value as any)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl bg-white"
                >
                  <option value="praise">🌟 Tuyên dương xuất sắc & Gương mẫu</option>
                  <option value="encouraging">🚀 Động viên khích lệ tiến bộ</option>
                  <option value="constructive">⚠️ Nhắc nhở khéo léo & Cần cố gắng</option>
                  <option value="standard">📋 Nhận xét chuẩn mực chung</option>
                </select>
              </div>

              <button
                onClick={handleGenerateComment}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-extrabold rounded-xl shadow-xs transition flex items-center justify-center gap-2 mt-4"
              >
                <Sparkles className="w-4 h-4" />
                <span>Sinh Lời Nhận Xét AI</span>
              </button>
            </div>
          </div>

          {/* Generated Result Box */}
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-neutral-900 uppercase">Kết Quả Nhận Xét Chuẩn Sư Phạm</h3>
                {generatedComment && (
                  <button
                    onClick={() => copyText(generatedComment)}
                    className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Đã chép!' : 'Sao chép'}</span>
                  </button>
                )}
              </div>

              <div className="p-4 bg-purple-50/60 rounded-xl border border-purple-200 text-xs text-neutral-800 leading-relaxed min-h-[160px] whitespace-pre-line font-medium">
                {generatedComment || 'Vui lòng bấm nút "Sinh Lời Nhận Xét AI" để tạo nội dung nhận xét chi tiết.'}
              </div>
            </div>

            <div className="text-[11px] text-neutral-400 italic">
              💡 Thầy cô có thể trực tiếp sao chép lời nhận xét này để dán vào phần mềm SMAS, VnEdu hoặc Sổ liên lạc điện tử.
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SMS TO PARENTS */}
      {activeTab === 'sms' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-6 space-y-4">
            <h3 className="font-bold text-sm text-neutral-900 uppercase">Soạn Tin Nhắn Phụ Huynh (Zalo / SMS)</h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-neutral-700 mb-1">Mục đích thông báo</label>
                <select
                  value={smsType}
                  onChange={e => setSmsType(e.target.value as any)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl bg-white"
                >
                  <option value="praise">🎉 Tuyên dương thành tích rèn luyện tuần</option>
                  <option value="meeting">📅 Thư mời họp phụ huynh lớp</option>
                  <option value="absence">⚠️ Nhắc nhở vắng học / đi muộn</option>
                  <option value="exam">📚 Thông báo lịch thi & nhắc ôn tập</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-neutral-700 mb-1">Chọn học sinh</label>
                <select
                  value={smsStudentId}
                  onChange={e => setSmsStudentId(e.target.value)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl bg-white font-medium"
                >
                  {students.map(s => (
                    <option key={s.id} value={s.id}>
                      STT {s.stt} - {s.fullName} (PH: {s.parentName || 'Chưa có tên'})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleGenerateSms}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-extrabold rounded-xl shadow-xs transition flex items-center justify-center gap-2 mt-4"
              >
                <Send className="w-4 h-4" />
                <span>Tạo Mẫu Tin Nhắn</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-neutral-900 uppercase">Nội Dung Tin Nhắn Sẵn Sàng Gửi</h3>
                {generatedSms && (
                  <button
                    onClick={() => copyText(generatedSms)}
                    className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Đã chép!' : 'Sao chép'}</span>
                  </button>
                )}
              </div>

              <div className="p-4 bg-blue-50/60 rounded-xl border border-blue-200 text-xs text-neutral-800 leading-relaxed min-h-[160px] whitespace-pre-line font-medium">
                {generatedSms || 'Chọn mẫu thông báo và bấm "Tạo Mẫu Tin Nhắn".'}
              </div>
            </div>

            <div className="text-[11px] text-neutral-400 italic">
              📱 Tin nhắn đã được tối ưu hóa độ dài, câu từ lịch sự, trang trọng chuẩn phong cách giáo dục.
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LESSON PLAN */}
      {activeTab === 'lesson_plan' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-6 space-y-4">
            <h3 className="font-bold text-sm text-neutral-900 uppercase">Kế hoạch Tiết Sinh Hoạt Chủ Điểm</h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-neutral-700 mb-1">Chủ điểm sinh hoạt</label>
                <select
                  value={theme}
                  onChange={e => setTheme(e.target.value)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl bg-white"
                >
                  <option value="tri_an_thay_co">🌸 Tri ân Thầy Cô 20/11</option>
                  <option value="an_toan_giao_thong">🚦 An toàn giao thông cho nụ cười ngày mai</option>
                  <option value="tu_hoc">📚 Phương pháp tự học & Quản lý thời gian</option>
                </select>
              </div>

              <button
                onClick={handleGeneratePlan}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-extrabold rounded-xl shadow-xs transition flex items-center justify-center gap-2 mt-4"
              >
                <Compass className="w-4 h-4" />
                <span>Lập Giáo Án Sinh Hoạt Lớp</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-neutral-900 uppercase">Kịch Bản Tiết Sinh Hoạt Chi Tiết</h3>
                {generatedPlan && (
                  <button
                    onClick={() => copyText(generatedPlan)}
                    className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Đã chép!' : 'Sao chép'}</span>
                  </button>
                )}
              </div>

              <div className="p-4 bg-purple-50/60 rounded-xl border border-purple-200 text-xs text-neutral-800 leading-relaxed min-h-[160px] whitespace-pre-line font-medium">
                {generatedPlan || 'Chọn chủ điểm và bấm "Lập Giáo Án Sinh Hoạt Lớp".'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CASE ADVISOR */}
      {activeTab === 'advisor' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-6 space-y-4">
            <h3 className="font-bold text-sm text-neutral-900 uppercase">Tình Huống Sư Phạm Khó Cần Tư Vấn</h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-neutral-700 mb-1">Chọn tình huống thực tế</label>
                <select
                  value={caseType}
                  onChange={e => setCaseType(e.target.value)}
                  className="w-full p-2.5 border border-neutral-300 rounded-xl bg-white"
                >
                  <option value="phone_in_class">📱 Học sinh lén sử dụng điện thoại trong giờ học</option>
                  <option value="conflict">⚡ Học sinh mâu thuẫn, chia bè phái nói xấu nhau</option>
                  <option value="shy">🐢 Học sinh nhút nhát, khép kín, không hòa nhập</option>
                </select>
              </div>

              <button
                onClick={handleGenerateAdvice}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-extrabold rounded-xl shadow-xs transition flex items-center justify-center gap-2 mt-4"
              >
                <Lightbulb className="w-4 h-4" />
                <span>Xem Gợi Ý Xử Lý Sư Phạm</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-neutral-200 shadow-2xs p-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-neutral-900 uppercase">Giải Pháp Sư Phạm Tích Cực</h3>
                {generatedAdvice && (
                  <button
                    onClick={() => copyText(generatedAdvice)}
                    className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Đã chép!' : 'Sao chép'}</span>
                  </button>
                )}
              </div>

              <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200 text-xs text-neutral-800 leading-relaxed min-h-[160px] whitespace-pre-line font-medium">
                {generatedAdvice || 'Chọn tình huống cần gỡ rối và bấm "Xem Gợi Ý Xử Lý Sư Phạm".'}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
