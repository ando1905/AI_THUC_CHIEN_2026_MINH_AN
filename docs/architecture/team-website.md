# Design: Team Profile Website & Admin CMS

**Date:** 2026-11-30
**Status:** accepted
**Stack:** TypeScript 5.x (Node.js 22 LTS) + REST JSON Contracts (Runtime Schema Validation) + Tailwind CSS + Docker

## Problem
Đội ngũ 4 thành viên (`PM`, `BA`, `FE`, `BE`) cần một ứng dụng web hoàn chỉnh để giới thiệu năng lực tổng quan của nhóm, hồ sơ chi tiết từng thành viên, dự án tiêu biểu ("Profile Website Giới Thiệu Team"), kênh liên hệ qua Gmail `nguyenductuan1101@gmail.com` kèm form gửi tin nhắn trực tiếp, và trang quản trị (Admin CMS) có xác thực JWT để cập nhật dữ liệu động mà không cần sửa code tĩnh.

## Design

Hệ thống được thiết kế theo mô hình **Modular Monolith** bằng TypeScript nhằm tối ưu tốc độ triển khai MVP, chia sẻ 100% kiểu dữ liệu (Typed Contracts) giữa Backend API và Frontend Client, đồng thời đóng gói chuẩn qua Docker.

```mermaid
flowchart LR
    Visitor["Visitor Browser (Desktop/Mobile)"]
    Admin["Admin Browser (/admin)"]
    UI["Frontend Web & Admin SPA (Tailwind CSS + Typed Client)"]
    API["HTTP API Server (Node.js 22 + TypeScript)"]
    Val["Contract Validator & JWT Auth Guard"]
    Store["Repository Layer (data/db.json <- seed-data.json)"]

    Visitor --> UI
    Admin --> UI
    UI <-->|"Typed REST JSON (/api/*)"| API
    API --> Val
    Val --> Store
```

### Components
1. **`src/contracts/` (Shared Typed Contracts & Validators)**: Định nghĩa toàn bộ kiểu dữ liệu (`TeamInfo`, `Member`, `Project`, `ContactMessage`, `AdminLoginRequest`) và các hàm runtime schema parsing/validation cho mọi dữ liệu đầu vào biên (boundary).
2. **`src/server/store.ts` (Data Repository)**: Quản lý đọc/ghi dữ liệu bền vững (`data/db.json`), tự động khởi tạo từ `docs/product/seed-data.json` khi khởi chạy lần đầu, hỗ trợ in-memory isolation khi chạy test.
3. **`src/server/auth.ts` (JWT Security Module)**: Xác thực tài khoản quản trị viên, ký và kiểm tra token HMAC-SHA256 (JWT) không phụ thuộc thư viện ngoài phức tạp.
4. **`src/server/app.ts` (HTTP Application & API Router)**: Phục vụ các endpoint công khai (`/api/team`, `/api/members`, `/api/members/:id`, `/api/projects`, `/api/contacts`) và các endpoint quản trị được bảo vệ (`/api/admin/login`, `/api/admin/members/:id`, `/api/admin/projects`, `/api/admin/contacts`), đồng thời phục vụ giao diện Frontend.
5. **`public/` (Responsive Frontend & Admin CMS)**: Giao diện người dùng sử dụng Tailwind CSS đáp ứng đầy đủ `US-02` đến `US-08` (Hero, Role Filter, Member Detail Modal, Featured Projects, Contact Form & Gmail `nguyenductuan1101@gmail.com`, và Admin CMS Portal).

## Language choices
| Component | Language | Why this one | Type gate in CI |
|-----------|----------|--------------|-----------------|
| Backend BFF & API Server | TypeScript (Node 22 LTS) | IO-bound web service chia sẻ trực tiếp schema & types với Frontend, giảm chi phí duy trì ngôn ngữ thứ hai cho quy mô MVP 4 người | `tsc --noEmit --strict` |
| Frontend Web & Admin UI | TypeScript + HTML/Tailwind | Ngôn ngữ tiêu chuẩn cho trình duyệt, kiểm tra kiểu nghiêm ngặt khi gọi API | `tsc --noEmit --strict` |

## Contracts
Nguồn chân lý duy nhất (Single Source of Truth) nằm tại `src/contracts/types.ts` và `src/contracts/validators.ts`:
- `GET /api/team` → `TeamInfo`
- `GET /api/members?role=PM|BA|FE|BE` → `{ items: MemberSummary[] }`
- `GET /api/members/:id` → `MemberDetail` (hoặc HTTP 404 `{ error: string }`)
- `GET /api/projects` → `{ items: FeaturedProject[] }`
- `POST /api/contacts` → Request được parse qua `parseContactInput(unknown)` → HTTP 201 `{ item: ContactMessage }`
- `POST /api/admin/login` → Request `{ username, password }` → HTTP 200 `{ token: string, expiresAt: string }`
- `PUT /api/admin/members/:id` (Bearer JWT) → Request `parseMemberUpdateInput(unknown)` → HTTP 200 `{ item: MemberDetail }`
- `POST /api/admin/projects` | `PUT /api/admin/projects/:id` | `DELETE /api/admin/projects/:id` (Bearer JWT)
- `GET /api/admin/contacts` | `PATCH /api/admin/contacts/:id` (Bearer JWT)

## Test strategy
- **Type Gate:** `tsc --noEmit` với `strict: true` và `noUncheckedIndexedAccess: true`.
- **Unit & Contract Tests (`tests/api.test.ts`):**
  - Kiểm thử parser/validator từ chối payload thiếu trường hoặc sai định dạng email/role.
  - Kiểm thử `GET /api/members` trả đủ 4 vai trò (`PM`, `BA`, `FE`, `BE`) từ `seed-data.json` và lọc đúng theo `?role=`.
  - Kiểm thử `GET /api/members/:id` trả về chi tiết thành viên (HTTP 200) và trả về HTTP 404 khi `id` không tồn tại.
  - Kiểm thử `GET /api/projects` trả về dự án tiêu biểu `"Profile Website Giới Thiệu Team"`.
  - Kiểm thử `POST /api/contacts` lưu tin nhắn hợp lệ (HTTP 201) và chặn dữ liệu lỗi (HTTP 400).
  - Kiểm thử `US-08` Admin CMS: chặn truy cập trái phép không có JWT (HTTP 401), đăng nhập lấy JWT, cập nhật thành viên (`PUT /api/admin/members/:id`), thêm/xóa dự án (`POST/DELETE /api/admin/projects`), và đánh dấu đã đọc tin nhắn liên hệ (`PATCH /api/admin/contacts/:id`).

## Delivery slices
1. **Slice 1 (Contracts & Store — `US-01`, `US-07`):** Định nghĩa schema, runtime validators và data store nạp `docs/product/seed-data.json`.
2. **Slice 2 (Public & Admin REST APIs — `US-01`, `US-06`, `US-07`, `US-08`):** Hoàn thiện toàn bộ endpoints cùng JWT authentication và bộ test tự động.
3. **Slice 3 (Public Website UI — `US-02`, `US-03`, `US-04`, `US-05`, `US-06`, `US-07`):** Giao diện Hero, lưới 4 thành viên, bộ lọc vai trò, modal chi tiết, dự án tiêu biểu, khu vực liên hệ Gmail `nguyenductuan1101@gmail.com` + form liên hệ.
4. **Slice 4 (Admin CMS UI — `US-08`):** Giao diện đăng nhập Admin, chỉnh sửa thành viên, quản lý dự án và hộp thư liên hệ.

Dependency chain: `Slice 1 → {Slice 2, Slice 3} → Slice 4`.

## Deviations from the default stack
- **REST JSON với TypeScript Contract Validators thay vì gRPC/Protobuf:** Do ứng dụng là Modular Monolith cùng chạy trên TypeScript giữa BFF và Browser, việc dùng chung TypeScript contract definitions + runtime schema validators đảm bảo an toàn kiểu 100% ở biên mạng mà không phát sinh bước biên dịch `protoc`/grpc-gateway phức tạp cho môi trường local Windows.

## Rejected alternatives
1. **Tách riêng Go microservice + Next.js repo riêng:** Bị loại bỏ vì làm tăng gấp đôi độ phức tạp vận hành cho một website giới thiệu nhóm 4 người trong khi lưu lượng truy cập vừa phải.
2. **Hardcode JSON trực tiếp trên Frontend:** Bị loại bỏ vì vi phạm yêu cầu `AC4` (dữ liệu động từ Backend API) và không thể hỗ trợ `US-08` (Trang quản trị Admin CMS cập nhật dữ liệu).
