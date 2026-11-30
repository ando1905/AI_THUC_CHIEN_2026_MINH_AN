import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { DataStore } from "./store.ts";
import {
  ValidationError,
  isValidRole,
  parseContactInput,
  parseMemberUpdateInput,
  parseProjectUpsertInput,
} from "../contracts/validators.ts";
import {
  getAdminCredentials,
  signAdminToken,
  verifyAdminToken,
} from "./auth.ts";

function sendJson(
  res: http.ServerResponse,
  statusCode: number,
  payload: unknown
): void {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
  res.end(body);
}

async function readJsonBody(req: http.IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    req.on("data", (chunk: Buffer) => {
      totalBytes += chunk.length;
      if (totalBytes > 1024 * 1024) {
        reject(new Error("Payload too large"));
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8").trim();
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new ValidationError(["Body không phải là JSON hợp lệ"]));
      }
    });
    req.on("error", reject);
  });
}

function checkAdminAuth(req: http.IncomingMessage): boolean {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return false;
  }
  const token = authHeader.slice("Bearer ".length).trim();
  return verifyAdminToken(token) !== null;
}

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

export function createAppServer(store: DataStore): http.Server {
  const publicDir = path.resolve(process.cwd(), "public");

  return http.createServer(async (req, res) => {
    const method = req.method ?? "GET";
    if (method === "OPTIONS") {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      });
      res.end();
      return;
    }

    const parsedUrl = new URL(req.url ?? "/", "http://localhost");
    const pathname = parsedUrl.pathname;

    try {
      // 1. Healthcheck
      if (method === "GET" && pathname === "/api/health") {
        sendJson(res, 200, { status: "ok", timestamp: new Date().toISOString() });
        return;
      }

      // 2. Public Team Overview (US-02)
      if (method === "GET" && pathname === "/api/team") {
        sendJson(res, 200, store.getTeamInfo());
        return;
      }

      // 3. Public Members List & Role Filter (US-01, US-03)
      if (method === "GET" && pathname === "/api/members") {
        const roleParam = parsedUrl.searchParams.get("role");
        if (roleParam && roleParam !== "All") {
          if (!isValidRole(roleParam)) {
            sendJson(res, 400, {
              error: "Tham số role không hợp lệ. Chỉ chấp nhận: PM, BA, FE, BE",
            });
            return;
          }
          sendJson(res, 200, { items: store.listMembers(roleParam) });
          return;
        }
        sendJson(res, 200, { items: store.listMembers() });
        return;
      }

      // 4. Public Member Detail (US-01, US-04)
      const memberMatch = /^\/api\/members\/([^/]+)$/.exec(pathname);
      if (method === "GET" && memberMatch) {
        const memberId = decodeURIComponent(memberMatch[1] ?? "");
        const member = store.getMemberById(memberId);
        if (!member) {
          sendJson(res, 404, { error: `Không tìm thấy thành viên với id '${memberId}'` });
          return;
        }
        sendJson(res, 200, member);
        return;
      }

      // 5. Public Team Featured Projects (US-07)
      if (method === "GET" && pathname === "/api/projects") {
        sendJson(res, 200, { items: store.listProjects() });
        return;
      }

      // 6. Public Contact Submission (US-06)
      if (method === "POST" && pathname === "/api/contacts") {
        const body = await readJsonBody(req);
        const input = parseContactInput(body);
        const saved = store.createContact(input);
        sendJson(res, 201, {
          item: saved,
          message: "Tin nhắn của bạn đã được gửi thành công tới đội ngũ!",
        });
        return;
      }

      // 7. Admin Login (US-08)
      if (method === "POST" && pathname === "/api/admin/login") {
        const body = await readJsonBody(req);
        if (typeof body !== "object" || body === null) {
          sendJson(res, 400, { error: "Yêu cầu đăng nhập không hợp lệ" });
          return;
        }
        const record = body as Record<string, unknown>;
        const username = typeof record["username"] === "string" ? record["username"].trim() : "";
        const password = typeof record["password"] === "string" ? record["password"] : "";
        const expected = getAdminCredentials();
        if (username !== expected.username || password !== expected.password) {
          sendJson(res, 401, { error: "Tên đăng nhập hoặc mật khẩu không chính xác" });
          return;
        }
        const signed = signAdminToken(username);
        sendJson(res, 200, {
          token: signed.token,
          expiresAt: signed.expiresAt,
          username,
        });
        return;
      }

      // 8. Protected Admin Endpoints (US-08)
      if (pathname.startsWith("/api/admin/")) {
        if (!checkAdminAuth(req)) {
          sendJson(res, 401, {
            error: "Chưa xác thực hoặc phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
          });
          return;
        }

        if (method === "GET" && pathname === "/api/admin/members") {
          sendJson(res, 200, { items: store.listMemberDetails() });
          return;
        }

        const adminMemberMatch = /^\/api\/admin\/members\/([^/]+)$/.exec(pathname);
        if (method === "PUT" && adminMemberMatch) {
          const memberId = decodeURIComponent(adminMemberMatch[1] ?? "");
          const body = await readJsonBody(req);
          const input = parseMemberUpdateInput(body);
          const updated = store.updateMember(memberId, input);
          if (!updated) {
            sendJson(res, 404, { error: `Không tìm thấy thành viên '${memberId}'` });
            return;
          }
          sendJson(res, 200, { item: updated });
          return;
        }

        if (method === "POST" && pathname === "/api/admin/projects") {
          const body = await readJsonBody(req);
          const input = parseProjectUpsertInput(body);
          const created = store.createProject(input);
          sendJson(res, 201, { item: created });
          return;
        }

        const adminProjMatch = /^\/api\/admin\/projects\/([^/]+)$/.exec(pathname);
        if (adminProjMatch) {
          const projId = decodeURIComponent(adminProjMatch[1] ?? "");
          if (method === "PUT") {
            const body = await readJsonBody(req);
            const input = parseProjectUpsertInput(body);
            const updated = store.updateProject(projId, input);
            if (!updated) {
              sendJson(res, 404, { error: `Không tìm thấy dự án '${projId}'` });
              return;
            }
            sendJson(res, 200, { item: updated });
            return;
          }
          if (method === "DELETE") {
            const deleted = store.deleteProject(projId);
            if (!deleted) {
              sendJson(res, 404, { error: `Không tìm thấy dự án '${projId}'` });
              return;
            }
            sendJson(res, 200, { deleted: true, id: projId });
            return;
          }
        }

        if (method === "GET" && pathname === "/api/admin/contacts") {
          sendJson(res, 200, { items: store.listContacts() });
          return;
        }

        const adminContactMatch = /^\/api\/admin\/contacts\/([^/]+)$/.exec(pathname);
        if (method === "PATCH" && adminContactMatch) {
          const contactId = decodeURIComponent(adminContactMatch[1] ?? "");
          const body = await readJsonBody(req);
          const isRead =
            typeof body === "object" &&
            body !== null &&
            "isRead" in body &&
            typeof (body as Record<string, unknown>)["isRead"] === "boolean"
              ? Boolean((body as Record<string, unknown>)["isRead"])
              : true;
          const updated = store.markContactRead(contactId, isRead);
          if (!updated) {
            sendJson(res, 404, { error: `Không tìm thấy tin nhắn '${contactId}'` });
            return;
          }
          sendJson(res, 200, { item: updated });
          return;
        }
      }

      // Unknown API route
      if (pathname.startsWith("/api/")) {
        sendJson(res, 404, { error: "API endpoint không tồn tại" });
        return;
      }

      // 9. Static Frontend Serving
      let targetFile = "index.html";
      if (pathname === "/admin" || pathname === "/admin/login") {
        targetFile = "admin.html";
      } else if (pathname !== "/") {
        const safeRel = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, "");
        targetFile = safeRel.replace(/^[/\\]+/, "");
      }

      const fullPath = path.resolve(publicDir, targetFile);
      if (fullPath.startsWith(publicDir) && fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
        const ext = path.extname(fullPath).toLowerCase();
        const contentType = MIME_TYPES[ext] ?? "application/octet-stream";
        res.writeHead(200, { "Content-Type": contentType });
        fs.createReadStream(fullPath).pipe(res);
        return;
      }

      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("404 Not Found");
    } catch (err) {
      if (err instanceof ValidationError) {
        sendJson(res, 400, { error: err.message, details: err.details });
        return;
      }
      sendJson(res, 500, {
        error: err instanceof Error ? err.message : "Lỗi hệ thống nội bộ",
      });
    }
  });
}
