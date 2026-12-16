export const metadata = {
  title: 'Chính Sách Bảo Mật — Thư Viện Tri Thức Số',
  description: 'Chính sách quyền riêng tư và sử dụng thông tin đăng nhập Google của hệ thống Thư Viện Tri Thức Số.',
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#EAE4F7] text-[#1E1538] py-12 px-4">
      <div className="max-w-2xl mx-auto bg-[#F4F0FC] border border-[#D6CBF0] rounded-3xl p-8 shadow-lg space-y-5">
        <h1 className="text-2xl font-black text-[#1E1538]">
          Chính Sách Bảo Mật — Thư Viện Tri Thức Số
        </h1>
        <p className="text-sm text-[#3E3459] leading-relaxed">
          Hệ thống <strong>Thư Viện Tri Thức Số Manga 4.0</strong> tôn trọng quyền riêng tư của độc giả.
          Khi bạn sử dụng tính năng <strong>Đăng nhập bằng Google</strong>, chúng tôi chỉ tiếp nhận các thông tin cơ bản
          do Google cung cấp gồm: <strong>Họ tên</strong>, <strong>Địa chỉ Email</strong> và <strong>Ảnh đại diện</strong>.
        </p>
        <div className="space-y-2 text-sm text-[#3E3459]">
          <h2 className="font-bold text-base text-[#1E1538]">Mục đích sử dụng dữ liệu</h2>
          <ul className="list-disc pl-5 space-y-1">
            <li>Tạo và xác thực tài khoản độc giả để mượn, đọc thử và đặt mua sách trực tuyến.</li>
            <li>Hiển thị tên và ảnh đại diện của bạn trong hồ sơ cá nhân, đánh giá sách và nhóm chat thư viện.</li>
            <li>Gửi thông báo hạn trả sách hoặc trạng thái đơn hàng khi bạn có giao dịch phát sinh.</li>
          </ul>
        </div>
        <p className="text-xs text-[#5E537A] pt-3 border-t border-[#D6CBF0]">
          Chúng tôi không chia sẻ hoặc bán dữ liệu cá nhân cho bên thứ ba. Liên hệ hỗ trợ quản trị viên tại thư viện khi cần cập nhật hoặc xóa tài khoản.
        </p>
      </div>
    </main>
  );
}
