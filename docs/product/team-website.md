# PRD / SRS: Website giới thiệu Team (PM, BA, FE, BE)

**Date:** 2026-11-30
**Status:** accepted
**Owner:** Stakeholder / PM
**Source:** [user-story-team-website.md](../../user-story-team-website.md)

---

## Problem
Đối tác, khách hàng tiềm năng và nhà tuyển dụng chưa có một trang thông tin tập trung, trực quan để nắm bắt nhanh năng lực tổng quan của team 4 thành viên (`PM`, `BA`, `FE`, `BE`) và hồ sơ chi tiết từng người (kỹ năng, kinh nghiệm, dự án tiêu biểu, kênh liên hệ). Việc chia sẻ hồ sơ rời rạc (CV, link riêng lẻ) hoặc hardcode dữ liệu trên giao diện tĩnh gây khó khăn khi cập nhật thông tin và làm giảm tính chuyên nghiệp khi tiếp cận cơ hội hợp tác.

> **Evidence note:** Chưa có số liệu đo lường lưu lượng truy cập hay tỷ lệ chuyển đổi hiện tại; các chỉ số dưới đây sử dụng baseline `unknown — instrument first` theo nguyên tắc `/product-define`.

---

## Target user
- **Khách truy cập bên ngoài (Đối tác / Nhà tuyển dụng / Khách hàng tiềm năng):** Cần đánh giá nhanh cơ cấu nhân sự, năng lực từng vai trò (`PM`, `BA`, `FE`, `BE`) và tìm đúng đầu mối liên hệ hợp tác.
- **Thành viên Team / Stakeholder (gián tiếp):** Cần dữ liệu hồ sơ được quản lý qua Backend API (tránh hardcode) để dễ cập nhật về sau.

---

## Success metrics
| Metric | Baseline | Target |
|--------|----------|--------|
| Tỷ lệ khách truy cập xem chi tiết ít nhất 1 hồ sơ thành viên | unknown — instrument first | ≥ 40% phiên truy cập trong tháng đầu |
| Tỷ lệ khách truy cập nhấn vào liên kết liên hệ (Email / LinkedIn / GitHub) hoặc CTA | unknown — instrument first | ≥ 10% phiên truy cập |
| Thời gian tải và hiển thị đầy đủ danh sách 4 thành viên trên Desktop & Mobile | unknown — instrument first | < 2 giây trên kết nối tiêu chuẩn; 0 lỗi vỡ layout |

---

## MVP scope — the core journey
**Core user journey:** Khách truy cập mở website → đọc thông tin tổng quan & định hướng của team (Hero/About) và bấm CTA → xem lưới 4 thẻ thành viên (`PM`, `BA`, `FE`, `BE`) được tải từ Backend API → lọc theo vai trò nếu cần → mở xem hồ sơ chi tiết của một thành viên (kinh nghiệm, dự án tiêu biểu, link liên hệ) trên cả Desktop và Mobile.

### P0 User Stories (MVP)

#### US-01: Backend API cung cấp danh sách và chi tiết thành viên
- **Type:** `feature-request` · **Labels:** `product`, `feature-request`, `size:M`
- **Story:** As a hệ thống Frontend (phục vụ khách truy cập), I want lấy danh sách 4 thành viên và hồ sơ chi tiết từng người từ Backend API so that dữ liệu không bị hardcode trên giao diện và dễ cập nhật qua database/seed data.
- **Acceptance criteria:**
  - [ ] Endpoint `GET /api/members` (hỗ trợ query `?role=PM|BA|FE|BE` hoặc trả toàn bộ 4 thành viên) trả về HTTP 200 với đầy đủ trường tối thiểu: `id`, `name`, `role` (`PM` | `BA` | `FE` | `BE`), `avatarUrl`, `shortBio`, `skills` (mảng tags).
  - [ ] Endpoint `GET /api/members/:id` trả về HTTP 200 với thông tin chi tiết: toàn bộ trường cơ bản + `experience`, `featuredProjects`, `contactLinks` (LinkedIn / GitHub / Email), và trả về HTTP 404 khi `id` không tồn tại.
  - [ ] Có seed data chuẩn cho đủ 4 vai trò (`PM`, `BA`, `FE`, `BE`) với schema được validate rõ ràng.
- **Priority:** P0 (MVP)

#### US-02: Tổng quan Team (Hero / About Section)
- **Type:** `feature-request` · **Labels:** `product`, `feature-request`, `size:S`
- **Story:** As a khách truy cập, I want xem tên team, slogan, mô tả ngắn về định hướng làm việc và nút CTA ngay phần đầu trang so that tôi hiểu nhanh giá trị của team và điều hướng xuống danh sách thành viên hoặc khu vực liên hệ.
- **Acceptance criteria:**
  - [ ] Hiển thị rõ tên team, slogan và đoạn giới thiệu ngắn về định hướng làm việc của nhóm.
  - [ ] Có ít nhất 1 nút CTA (Call-to-Action) cuộn mượt hoặc điều hướng chính xác đến khu vực danh sách thành viên / liên hệ.
  - [ ] Bố cục gọn gàng, không tràn màn hình ngang trên Desktop và Mobile.
- **Priority:** P0 (MVP)

#### US-03: Danh sách 4 thành viên & Lọc theo vai trò
- **Type:** `feature-request` · **Labels:** `product`, `feature-request`, `size:M`
- **Story:** As a khách truy cập, I want xem danh sách 4 thẻ thành viên (`PM`, `BA`, `FE`, `BE`) lấy từ Backend API và lọc theo từng vai trò so that tôi nhanh chóng nhận diện đúng người và kỹ năng mình quan tâm.
- **Acceptance criteria:**
  - [ ] Hiển thị đầy đủ 4 thẻ thành viên tương ứng 4 vai trò `PM`, `BA`, `FE`, `BE` từ API `GET /api/members`.
  - [ ] Mỗi thẻ hiển thị tối thiểu: Ảnh đại diện, Họ tên, Vai trò (`Role`), Giới thiệu ngắn (`Bio`), Danh sách kỹ năng nổi bật (`Tags`).
  - [ ] Bộ lọc vai trò gồm các tùy chọn `All`, `PM`, `BA`, `FE`, `BE`; khi chọn một vai trò, danh sách cập nhật chỉ hiển thị thành viên khớp vai trò đó; chọn `All` hiển thị lại đủ 4 thành viên.
  - [ ] Khi API đang tải hiển thị trạng thái loading (skeleton/spinner); khi API lỗi hiển thị thông báo lỗi thân thiện (kèm nút thử lại) và không vỡ layout.
- **Priority:** P0 (MVP)

#### US-04: Xem hồ sơ chi tiết thành viên & Kênh liên hệ
- **Type:** `feature-request` · **Labels:** `product`, `feature-request`, `size:M`
- **Story:** As a khách truy cập, I want nhấn vào thẻ thành viên (hoặc nút "Xem chi tiết") để xem kinh nghiệm, dự án tiêu biểu và link liên hệ so that tôi đánh giá sâu năng lực từng thành viên và liên hệ hợp tác được ngay.
- **Acceptance criteria:**
  - [ ] Nhấn vào thẻ thành viên hoặc nút **Xem chi tiết** mở giao diện chi tiết (modal hoặc trang chi tiết) lấy dữ liệu từ API.
  - [ ] Hiển thị đầy đủ: thông tin cơ bản, kinh nghiệm làm việc, dự án tiêu biểu và các liên kết liên hệ (`LinkedIn`, `GitHub`, `Email` với `mailto:` hoặc link mở tab mới an toàn).
  - [ ] Xử lý trạng thái loading / error / đóng modal hoặc quay lại danh sách mượt mà.
- **Priority:** P0 (MVP)

#### US-05: Giao diện Responsive trên Desktop & Mobile
- **Type:** `feature-request` · **Labels:** `product`, `feature-request`, `size:S`
- **Story:** As a khách truy cập trên máy tính hoặc điện thoại, I want toàn bộ website hiển thị cân đối, dễ đọc và dễ thao tác ở mọi kích thước màn hình so that trải nghiệm xem hồ sơ team luôn chuyên nghiệp.
- **Acceptance criteria:**
  - [ ] Trên Desktop (≥ 1024px): danh sách thành viên hiển thị dạng lưới 2 hoặc 4 cột cân đối.
  - [ ] Trên Mobile (< 768px): danh sách thành viên hiển thị 1 cột, không xuất hiện thanh cuộn ngang (`overflow-x`), nút lọc và nút xem chi tiết dễ chạm.
- **Priority:** P0 (MVP)

#### US-06: Form gửi tin nhắn liên hệ trực tiếp
- **Type:** `feature-request` · **Labels:** `product`, `feature-request`, `size:M`
- **Story:** As a khách truy cập (đối tác / nhà tuyển dụng), I want điền và gửi form liên hệ trực tiếp trên website (họ tên, email, tiêu đề, nội dung tin nhắn) so that tôi có thể để lại lời nhắn hợp tác ngay lập tức mà không bắt buộc phải mở ứng dụng mail riêng.
- **Acceptance criteria:**
  - [ ] Khu vực liên hệ có form gồm các trường: Họ và tên (bắt buộc), Email liên hệ (bắt buộc, đúng định dạng email), Tiêu đề (tùy chọn), Nội dung tin nhắn (bắt buộc, tối thiểu 10 ký tự).
  - [ ] Endpoint `POST /api/contacts` nhận payload `{ name, email, subject, message }`, validate dữ liệu đầu vào và lưu trữ tin nhắn / trả về HTTP 201 với mã phản hồi thành công.
  - [ ] Xử lý validation ở cả client và server: thông báo lỗi rõ ràng nếu thiếu trường hoặc sai định dạng email.
  - [ ] Hiển thị trạng thái gửi (loading spinner), thông báo thành công và tự động reset form sau khi gửi thành công.
  - [ ] Có cơ chế chống spam cơ bản (rate limiting hoặc debounce nút gửi).
- **Priority:** P0 (MVP)

#### US-07: Mục Dự án tiêu biểu của Team (Team Featured Projects)
- **Type:** `feature-request` · **Labels:** `product`, `feature-request`, `size:M`
- **Story:** As a khách truy cập (đối tác / nhà tuyển dụng), I want xem danh sách các dự án tiêu biểu mà cả team đã cùng thực hiện (tên dự án, hình ảnh/banner, mô tả ngắn, công nghệ sử dụng, link demo/GitHub) so that tôi đánh giá được năng lực thực chiến và sản phẩm thực tế của cả nhóm.
- **Acceptance criteria:**
  - [ ] Endpoint `GET /api/projects` trả về HTTP 200 danh sách dự án của team với các trường: `id`, `title`, `description`, `thumbnailUrl`, `techStack` (danh sách công nghệ), `demoUrl` (tùy chọn), `repoUrl` (tùy chọn).
  - [ ] Khu vực dự án trên giao diện hiển thị danh sách thẻ dự án trực quan (dạng lưới responsive), có hiển thị tag công nghệ nổi bật.
  - [ ] Có nút liên kết mở Demo hoặc Repo mã nguồn trong tab mới an toàn (`rel="noopener noreferrer"`).
  - [ ] Có dữ liệu seed mẫu cho ít nhất 2–3 dự án tiêu biểu của nhóm.
  - [ ] Xử lý trạng thái loading và fallback hiển thị khi không có link demo hoặc khi API gặp lỗi.
- **Priority:** P0 (MVP)

#### US-08: Trang quản trị (Admin CMS) cập nhật thông tin
- **Type:** `feature-request` · **Labels:** `product`, `feature-request`, `size:L`
- **Story:** As an Quản trị viên (Admin / Thành viên team), I want đăng nhập vào trang quản trị bảo mật để xem, chỉnh sửa thông tin thành viên, thêm/sửa dự án tiêu biểu và xem hộp thư liên hệ so that đội ngũ có thể chủ động cập nhật dữ liệu hiển thị trên website mọi lúc mà không cần can thiệp code hay database thủ công.
- **Acceptance criteria:**
  - [ ] **Xác thực Admin:** Có trang đăng nhập `/admin/login` (username/password), cấp JWT/Session token khi thành công, từ chối truy cập (HTTP 401/403) và tự động redirect về trang login nếu chưa xác thực khi vào các trang `/admin/*`.
  - [ ] **Quản lý Thành viên (Team Members):** Danh sách 4 thành viên, form chỉnh sửa thông tin từng người: Tên, Role, Bio, Avatar URL, Kỹ năng (tags), Kinh nghiệm, Dự án tiêu biểu, Link liên hệ; API `PUT /api/admin/members/:id` cập nhật vào database.
  - [ ] **Quản lý Dự án (Featured Projects):** Danh sách dự án, form thêm mới/chỉnh sửa/xóa dự án; API `POST|PUT|DELETE /api/admin/projects` cập nhật tức thì lên website.
  - [ ] **Hộp thư Liên hệ (Contact Messages):** Xem danh sách các tin nhắn gửi từ form `US-06`, đánh dấu trạng thái Đã đọc/Chưa đọc (`GET|PATCH /api/admin/contacts`).
  - [ ] Có nút Đăng xuất (Logout) xóa token và bảo vệ route an toàn.
- **Priority:** P0 (Được bổ sung vào MVP theo yêu cầu mở rộng)

---

## Later phases
- **P2 — Phân quyền chi tiết (RBAC):** Phân quyền riêng cho từng thành viên chỉ được sửa profile của chính mình.
- **P2 — Đổi mật khẩu & Quản lý nhiều tài khoản Admin.**

---

## Out of scope
- **Hệ thống đăng nhập / phân quyền cho khách truy cập:** Không cần thiết cho mục tiêu giới thiệu team ở MVP.
- **Blog / Tin tức / Tuyển dụng đa vị trí động:** Vượt quá phạm vi nhóm 4 thành viên cố định trong giai đoạn đầu.
- **Đa ngôn ngữ (i18n) tự động:** MVP tập trung một ngôn ngữ chính để ra mắt nhanh; mở rộng ở phase sau nếu có nhu cầu.

---

## Decided
- **Cơ cấu đội ngũ MVP:** Cố định 4 thành viên ứng với 4 vai trò `PM`, `BA`, `FE`, `BE` (nguồn: [user-story-team-website.md](../../user-story-team-website.md)).
- **Nguồn dữ liệu:** Lấy động từ Backend API, không hardcode cứng trên Frontend (nguồn: [user-story-team-website.md](../../user-story-team-website.md)).
- **Thiết bị mục tiêu:** Responsive cho Desktop (2 hoặc 4 cột) và Mobile (1 cột) (nguồn: [user-story-team-website.md](../../user-story-team-website.md)).
- **Q1 (Form liên hệ trực tiếp):** Đã quyết định triển khai Form gửi tin nhắn liên hệ trực tiếp trên website (lưu dữ liệu qua Backend API `POST /api/contacts`, validate đầy đủ trường bắt buộc, có phản hồi gửi thành công) - đưa vào phạm vi MVP dưới dạng story `US-06` (người duyệt: User).
- **Q2 (Dự án tiêu biểu của Team):** Đã quyết định đưa mục Dự án tiêu biểu của Team vào phạm vi MVP dưới dạng story `US-07` (lấy dữ liệu từ Backend API `GET /api/projects`, hiển thị tên, mô tả, ảnh, tech stack và link demo/repo) để tăng sức thuyết phục với khách hàng và nhà tuyển dụng (người duyệt: User).
- **Q3 (Trang quản trị Admin CMS):** Quyết định nâng cấp xây dựng **Trang quản trị (Admin CMS)** bảo mật (JWT authentication) ngay trong phạm vi dự án dưới dạng story `US-08`: Quản lý 4 hồ sơ thành viên, Quản lý dự án tiêu biểu và Xem hộp thư liên hệ nhận được từ website (người duyệt: User).

---

## Open questions & assumptions
*(Toàn bộ các câu hỏi mở ban đầu Q1, Q2, Q3 đã được làm rõ và đưa vào mục Decided. Không còn câu hỏi mở nào tồn đọng cho phạm vi MVP).*
