import test from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { DataStore } from "../src/server/store.ts";
import { createAppServer } from "../src/server/app.ts";
import type {
  ContactMessage,
  FeaturedProject,
  MemberDetail,
  MemberSummary,
  TeamInfo,
} from "../src/contracts/types.ts";

async function withTestServer(
  fn: (baseUrl: string) => Promise<void>
): Promise<void> {
  // In-memory store seeded from docs/product/seed-data.json without writing to disk
  const store = new DataStore({ dbFilePath: null });
  const server = createAppServer(store);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  try {
    await fn(baseUrl);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

test("US-01 & US-03: GET /api/members returns 4 roles (PM, BA, FE, BE) and supports role filter", async () => {
  await withTestServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/members`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { items: MemberSummary[] };
    assert.equal(body.items.length, 4);
    const roles = body.items.map((m) => m.role).sort();
    assert.deepEqual(roles, ["BA", "BE", "FE", "PM"]);

    // Filter by role=FE
    const feRes = await fetch(`${baseUrl}/api/members?role=FE`);
    assert.equal(feRes.status, 200);
    const feBody = (await feRes.json()) as { items: MemberSummary[] };
    assert.equal(feBody.items.length, 1);
    assert.equal(feBody.items[0]?.role, "FE");

    // Invalid role filter returns 400
    const badRes = await fetch(`${baseUrl}/api/members?role=INVALID`);
    assert.equal(badRes.status, 400);
  });
});

test("US-01 & US-04: GET /api/members/:id returns member details and 404 when not found", async () => {
  await withTestServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/members/member-pm`);
    assert.equal(res.status, 200);
    const detail = (await res.json()) as MemberDetail;
    assert.equal(detail.id, "member-pm");
    assert.equal(detail.role, "PM");
    assert.equal(detail.contactLinks.email, "nguyenductuan1101@gmail.com");
    assert.ok(detail.experience.length > 0);

    const notFound = await fetch(`${baseUrl}/api/members/non-existent`);
    assert.equal(notFound.status, 404);
  });
});

test("US-02 & Q1: GET /api/team returns team info with official Gmail nguyenductuan1101@gmail.com", async () => {
  await withTestServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/team`);
    assert.equal(res.status, 200);
    const team = (await res.json()) as TeamInfo;
    assert.equal(team.contactEmail, "nguyenductuan1101@gmail.com");
    assert.ok(team.name.includes("AI Thực Chiến 2026"));
  });
});

test("US-07 & Q2: GET /api/projects returns 'Profile Website Giới Thiệu Team'", async () => {
  await withTestServer(async (baseUrl) => {
    const res = await fetch(`${baseUrl}/api/projects`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as { items: FeaturedProject[] };
    assert.ok(body.items.length >= 1);
    assert.equal(body.items[0]?.title, "Profile Website Giới Thiệu Team");
  });
});

test("US-06: POST /api/contacts validates input and saves contact message", async () => {
  await withTestServer(async (baseUrl) => {
    // Invalid email/short message -> 400
    const invalidRes = await fetch(`${baseUrl}/api/contacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "A", email: "bad-email", message: "short" }),
    });
    assert.equal(invalidRes.status, 400);

    // Valid contact -> 201
    const validRes = await fetch(`${baseUrl}/api/contacts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Đối tác Tuyển dụng",
        email: "hr@partner.vn",
        subject: "Hợp tác dự án 2026",
        message: "Xin chào team, chúng tôi rất ấn tượng với hồ sơ của 4 thành viên!",
      }),
    });
    assert.equal(validRes.status, 201);
    const saved = (await validRes.json()) as { item: ContactMessage };
    assert.equal(saved.item.email, "hr@partner.vn");
    assert.equal(saved.item.isRead, false);
  });
});

test("US-08: Admin CMS requires JWT auth and updates members, projects, and contacts", async () => {
  await withTestServer(async (baseUrl) => {
    // 1. Unauthenticated request -> 401
    const unauthRes = await fetch(`${baseUrl}/api/admin/members`);
    assert.equal(unauthRes.status, 401);

    // 2. Wrong password -> 401
    const badLogin = await fetch(`${baseUrl}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "admin", password: "wrong" }),
    });
    assert.equal(badLogin.status, 401);

    // 3. Valid login -> 200 with JWT token
    const loginRes = await fetch(`${baseUrl}/api/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "admin", password: "admin2026" }),
    });
    assert.equal(loginRes.status, 200);
    const { token } = (await loginRes.json()) as { token: string };
    assert.ok(token.length > 20);

    const authHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };

    // 4. Update member (PUT /api/admin/members/member-fe)
    const updateMemberRes = await fetch(`${baseUrl}/api/admin/members/member-fe`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({
        name: "Lê Hoàng Nam (Updated)",
        role: "FE",
        roleTitle: "Senior Frontend Engineer",
        avatarUrl: "/avatars/fe-avatar.png",
        shortBio: "Chuyên gia xây dựng hệ thống giao diện React, TypeScript & Tailwind CSS.",
        skills: ["React", "TypeScript", "Tailwind CSS"],
        experience: [],
        featuredProjects: [],
        contactLinks: {
          email: "nguyenductuan1101@gmail.com",
          github: "https://github.com/ando1905/AI_THUC_CHIEN_2026_MINH_AN",
          linkedin: "https://linkedin.com",
        },
      }),
    });
    assert.equal(updateMemberRes.status, 200);

    // Verify public endpoint reflects update
    const checkFe = await fetch(`${baseUrl}/api/members/member-fe`);
    const feDetail = (await checkFe.json()) as MemberDetail;
    assert.equal(feDetail.name, "Lê Hoàng Nam (Updated)");

    // 5. Create and delete a featured project
    const addProjRes = await fetch(`${baseUrl}/api/admin/projects`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        title: "Open SDLC Automation Dashboard",
        description: "Hệ thống tự động hóa quy trình bàn giao phần mềm tích hợp GitHub Projects.",
        techStack: ["TypeScript", "Node.js", "GitHub GraphQL"],
      }),
    });
    assert.equal(addProjRes.status, 201);
    const createdProj = (await addProjRes.json()) as { item: FeaturedProject };

    const delProjRes = await fetch(
      `${baseUrl}/api/admin/projects/${createdProj.item.id}`,
      {
        method: "DELETE",
        headers: authHeaders,
      }
    );
    assert.equal(delProjRes.status, 200);
  });
});

test("US-02 & US-05: Static HTML pages (/ and /admin) load properly", async () => {
  await withTestServer(async (baseUrl) => {
    const homeRes = await fetch(`${baseUrl}/`);
    assert.equal(homeRes.status, 200);
    const homeHtml = await homeRes.text();
    assert.ok(homeHtml.includes("nguyenductuan1101@gmail.com"));
    assert.ok(homeHtml.includes("lg:grid-cols-4"));

    const adminRes = await fetch(`${baseUrl}/admin`);
    assert.equal(adminRes.status, 200);
    const adminHtml = await adminRes.text();
    assert.ok(adminHtml.includes("Admin CMS"));
  });
});
