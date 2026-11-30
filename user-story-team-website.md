# User Story: Website giới thiệu Team (PM, BA, FE, BE)

**Vai trò đề xuất:** Stakeholder  
**Mục tiêu sản phẩm:** Xây dựng website giới thiệu thông tin tổng quan của team và hồ sơ chi tiết từng thành viên để đối tác, khách hàng hoặc nhà tuyển dụng có thể xem nhanh năng lực và liên hệ hợp tác.

---

## 1. User Story (MVP)

**Là một** khách truy cập (đối tác / nhà tuyển dụng / khách hàng tiềm năng),  
**Tôi muốn** xem thông tin tổng quan về team và hồ sơ chi tiết của từng thành viên (PM, BA, FE, BE) trên website,  
**Để** hiểu rõ năng lực, vai trò của từng người và dễ dàng liên hệ hợp tác khi cần.

---

## 2. Bối cảnh & Yêu cầu nghiệp vụ

- Website cần thể hiện sự chuyên nghiệp, gọn gàng, tải nhanh trên cả máy tính và điện thoại.
- Đội ngũ cố định trong giai đoạn đầu gồm **4 thành viên**:
  - 1 Product/Project Manager (`PM`)
  - 1 Business Analyst (`BA`)
  - 1 Frontend Developer (`FE`)
  - 1 Backend Developer (`BE`)
- Dữ liệu thành viên (tên, vai trò, ảnh đại diện, mô tả ngắn, kỹ năng chính, link liên hệ/portfolio) cần được quản lý qua Backend API, tránh hardcode cứng trên giao diện để dễ cập nhật về sau.

---

## 3. Acceptance Criteria (Tiêu chí chấp nhận)

### AC1: Hiển thị tổng quan Team (Hero / About Section)
- Hiển thị tên team, slogan và mô tả ngắn gọn về định hướng làm việc của nhóm.
- Có nút CTA (Call-to-Action) dẫn xuống danh sách thành viên hoặc khu vực liên hệ.

### AC2: Hiển thị danh sách 4 thành viên (Team Members Section)
- Hiển thị đầy đủ **4 thẻ thành viên** tương ứng với 4 vai trò: `PM`, `BA`, `FE`, `BE`.
- Mỗi thẻ hiển thị tối thiểu:
  - Ảnh đại diện
  - Họ tên
  - Vai trò (Role)
  - Giới thiệu ngắn (Bio)
  - Danh sách kỹ năng nổi bật (Tags)
- Khi nhấn vào một thành viên (hoặc nút **Xem chi tiết**), hiển thị thông tin đầy đủ hơn: kinh nghiệm, dự án tiêu biểu, link liên hệ (LinkedIn / GitHub / Email).

### AC3: Lọc theo vai trò (Role Filter)
- Người dùng có thể lọc danh sách thành viên theo vai trò: `All`, `PM`, `BA`, `FE`, `BE`.

### AC4: Dữ liệu động từ Backend
- Danh sách thành viên và thông tin chi tiết được lấy từ Backend API.
- Khi API đang tải hoặc gặp lỗi, giao diện hiển thị trạng thái loading hoặc thông báo lỗi thân thiện, không bị vỡ layout.

### AC5: Tương thích thiết bị (Responsive)
- Hiển thị tốt trên Desktop (dạng lưới 2 hoặc 4 cột) và Mobile (1 cột, dễ cuộn và thao tác).

---

## 4. Phân công & Kỳ vọng phối hợp

| Vai trò | Trách nhiệm chính cho User Story này |
| :--- | :--- |
| **PM** | Chốt phạm vi MVP, ước lượng timeline và điều phối tiến độ giữa BA, FE, BE. |
| **BA** | Làm rõ với Stakeholder các chi tiết còn mở (trường bắt buộc của hồ sơ, luồng liên hệ) và chuẩn hóa bộ AC chi tiết. |
| **FE** | Dựng giao diện sạch, responsive, xử lý hiển thị chi tiết thành viên và các trạng thái loading/error. |
| **BE** | Thiết kế cấu trúc dữ liệu thành viên, cung cấp API lấy danh sách và chi tiết thành viên ổn định. |

---

## 5. Câu hỏi mở cần BA/PM làm rõ (nếu cần cho Sprint sau)
1. Có cần form gửi tin nhắn liên hệ trực tiếp trên web hay chỉ hiển thị link Email/LinkedIn?
2. Có cần thêm mục **Dự án tiêu biểu của Team** ở phiên bản tiếp theo không?
3. Có cần trang quản trị (Admin) để tự sửa thông tin thành viên hay cập nhật trực tiếp qua database/seed data ở giai đoạn MVP?
