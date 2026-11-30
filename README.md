# AI Thực Chiến 2026 — Profile Website Giới Thiệu Team (PM, BA, FE, BE) & Admin CMS

Ứng dụng website giới thiệu đội ngũ 4 thành viên (`PM`, `BA`, `FE`, `BE`), dự án tiêu biểu của nhóm, kênh liên hệ qua Gmail `nguyenductuan1101@gmail.com` kèm biểu mẫu liên hệ trực tiếp và trang Quản trị (Admin CMS) được phát triển theo quy trình **Open SDLC Skills**.

- **GitHub Repository:** [https://github.com/ando1905/AI_THUC_CHIEN_2026_MINH_AN](https://github.com/ando1905/AI_THUC_CHIEN_2026_MINH_AN)
- **GitHub Project Board:** [https://github.com/users/ando1905/projects/1/views/1](https://github.com/users/ando1905/projects/1/views/1)

---

## 1. Tài liệu SDLC trong Repository
- **User Story gốc:** [user-story-team-website.md](./user-story-team-website.md)
- **PRD / SRS (`/product-define`):** [docs/product/team-website.md](./docs/product/team-website.md)
- **Dữ liệu mẫu Seed Data (`Q3`):** [docs/product/seed-data.json](./docs/product/seed-data.json)
- **Thiết kế Kiến trúc (`/architect-design`):** [docs/architecture/team-website.md](./docs/architecture/team-website.md)

---

## 2. Tính năng đã hoàn thiện (US-01 → US-08)

| Story | Tính năng | Trạng thái |
| :--- | :--- | :---: |
| **US-01** | Backend REST API (`GET /api/members`, `GET /api/members/:id`) nạp dữ liệu từ `seed-data.json` | ✅ Done |
| **US-02** | Hero / About Section giới thiệu tên team, slogan, định hướng làm việc và nút CTA | ✅ Done |
| **US-03** | Danh sách 4 thẻ thành viên (`PM`, `BA`, `FE`, `BE`) và bộ lọc theo vai trò (`All`, `PM`, `BA`, `FE`, `BE`) | ✅ Done |
| **US-04** | Modal xem hồ sơ chi tiết thành viên (kinh nghiệm, dự án tiêu biểu, link liên hệ) | ✅ Done |
| **US-05** | Giao diện Responsive trên Desktop (lưới 4 cột), Tablet (2 cột) và Mobile (1 cột) | ✅ Done |
| **US-06** | Khu vực Liên hệ hiển thị Gmail `nguyenductuan1101@gmail.com` (`Q1`) & Form gửi tin nhắn (`POST /api/contacts`) | ✅ Done |
| **US-07** | Mục Dự án tiêu biểu của Team (`GET /api/projects`) — **"Profile Website Giới Thiệu Team"** (`Q2`) | ✅ Done |
| **US-08** | Trang Quản trị Admin CMS (`/admin`) xác thực JWT, cập nhật 4 thành viên, dự án và xem hộp thư liên hệ (`Q3`) | ✅ Done |

---

## 3. Hướng dẫn chạy & Kiểm thử

### Chạy kiểm thử tự động (Unit & API Contract Tests)
```powershell
node --experimental-strip-types --test tests/api.test.ts
```

### Khởi chạy máy chủ ứng dụng
```powershell
node --experimental-strip-types src/server/index.ts
```
- **Website công khai:** `http://localhost:3000`
- **Trang Quản trị Admin CMS:** `http://localhost:3000/admin` (Tài khoản mặc định: `admin` / `admin2026`)
