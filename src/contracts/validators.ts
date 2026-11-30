import {
  ROLES,
  type ContactCreateInput,
  type MemberRole,
  type MemberUpdateInput,
  type ProjectUpsertInput,
  type ExperienceItem,
  type MemberProjectItem,
} from "./types.ts";

export class ValidationError extends Error {
  public readonly details: string[];
  constructor(details: string[]) {
    super(details.join("; "));
    this.name = "ValidationError";
    this.details = details;
  }
}

function isRecord(val: unknown): val is Record<string, unknown> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

function requireNonEmptyString(
  obj: Record<string, unknown>,
  field: string,
  errors: string[],
  minLen = 1
): string {
  const raw = obj[field];
  if (typeof raw !== "string" || raw.trim().length < minLen) {
    errors.push(
      minLen > 1
        ? `Trường '${field}' bắt buộc và phải có tối thiểu ${minLen} ký tự`
        : `Trường '${field}' là bắt buộc`
    );
    return "";
  }
  return raw.trim();
}

export function isValidRole(val: unknown): val is MemberRole {
  return typeof val === "string" && (ROLES as readonly string[]).includes(val);
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseContactInput(input: unknown): ContactCreateInput {
  if (!isRecord(input)) {
    throw new ValidationError(["Dữ liệu gửi lên phải là một JSON object"]);
  }
  const errors: string[] = [];
  const name = requireNonEmptyString(input, "name", errors, 2);
  const email = requireNonEmptyString(input, "email", errors, 3);
  if (email && !EMAIL_REGEX.test(email)) {
    errors.push("Định dạng email không hợp lệ");
  }
  const subjectRaw = input["subject"];
  const subject =
    typeof subjectRaw === "string" && subjectRaw.trim().length > 0
      ? subjectRaw.trim()
      : "Liên hệ hợp tác từ Website";
  const message = requireNonEmptyString(input, "message", errors, 10);

  if (errors.length > 0) {
    throw new ValidationError(errors);
  }
  return { name, email, subject, message };
}

export function parseMemberUpdateInput(input: unknown): MemberUpdateInput {
  if (!isRecord(input)) {
    throw new ValidationError(["Dữ liệu cập nhật thành viên phải là JSON object"]);
  }
  const errors: string[] = [];
  const name = requireNonEmptyString(input, "name", errors, 2);
  const roleRaw = input["role"];
  let role: MemberRole = "PM";
  if (!isValidRole(roleRaw)) {
    errors.push("Vai trò (role) phải thuộc một trong: PM, BA, FE, BE");
  } else {
    role = roleRaw;
  }
  const roleTitle = requireNonEmptyString(input, "roleTitle", errors, 2);
  const avatarUrl =
    typeof input["avatarUrl"] === "string" && input["avatarUrl"].trim()
      ? input["avatarUrl"].trim()
      : "/avatars/default.png";
  const shortBio = requireNonEmptyString(input, "shortBio", errors, 5);

  const skillsRaw = input["skills"];
  const skills: string[] = [];
  if (!Array.isArray(skillsRaw) || skillsRaw.length === 0) {
    errors.push("Danh sách kỹ năng (skills) phải có ít nhất 1 kỹ năng");
  } else {
    for (const s of skillsRaw) {
      if (typeof s === "string" && s.trim().length > 0) {
        skills.push(s.trim());
      }
    }
    if (skills.length === 0) {
      errors.push("Danh sách kỹ năng (skills) không hợp lệ");
    }
  }

  const experience: ExperienceItem[] = [];
  if (Array.isArray(input["experience"])) {
    for (const item of input["experience"]) {
      if (isRecord(item)) {
        const period = typeof item["period"] === "string" ? item["period"].trim() : "";
        const position = typeof item["position"] === "string" ? item["position"].trim() : "";
        const summary = typeof item["summary"] === "string" ? item["summary"].trim() : "";
        if (period && position) {
          experience.push({ period, position, summary });
        }
      }
    }
  }

  const featuredProjects: MemberProjectItem[] = [];
  if (Array.isArray(input["featuredProjects"])) {
    for (const item of input["featuredProjects"]) {
      if (isRecord(item)) {
        const pName = typeof item["name"] === "string" ? item["name"].trim() : "";
        const roleInProject =
          typeof item["roleInProject"] === "string" ? item["roleInProject"].trim() : "";
        if (pName) {
          featuredProjects.push({ name: pName, roleInProject });
        }
      }
    }
  }

  const contactRaw = isRecord(input["contactLinks"]) ? input["contactLinks"] : {};
  const email =
    typeof contactRaw["email"] === "string" && EMAIL_REGEX.test(contactRaw["email"].trim())
      ? contactRaw["email"].trim()
      : "nguyenductuan1101@gmail.com";
  const github =
    typeof contactRaw["github"] === "string" && contactRaw["github"].trim()
      ? contactRaw["github"].trim()
      : "https://github.com/ando1905/AI_THUC_CHIEN_2026_MINH_AN";
  const linkedin =
    typeof contactRaw["linkedin"] === "string" && contactRaw["linkedin"].trim()
      ? contactRaw["linkedin"].trim()
      : "https://linkedin.com";

  if (errors.length > 0) {
    throw new ValidationError(errors);
  }

  return {
    name,
    role,
    roleTitle,
    avatarUrl,
    shortBio,
    skills,
    experience,
    featuredProjects,
    contactLinks: { email, github, linkedin },
  };
}

export function parseProjectUpsertInput(input: unknown): ProjectUpsertInput {
  if (!isRecord(input)) {
    throw new ValidationError(["Dữ liệu dự án phải là JSON object"]);
  }
  const errors: string[] = [];
  const title = requireNonEmptyString(input, "title", errors, 2);
  const description = requireNonEmptyString(input, "description", errors, 10);
  const thumbnailUrl =
    typeof input["thumbnailUrl"] === "string" && input["thumbnailUrl"].trim()
      ? input["thumbnailUrl"].trim()
      : "/projects/team-profile-website.png";

  const techStack: string[] = [];
  if (Array.isArray(input["techStack"])) {
    for (const t of input["techStack"]) {
      if (typeof t === "string" && t.trim()) {
        techStack.push(t.trim());
      }
    }
  }
  if (techStack.length === 0) {
    errors.push("Trường 'techStack' phải có ít nhất 1 công nghệ");
  }

  const demoUrl =
    typeof input["demoUrl"] === "string" && input["demoUrl"].trim()
      ? input["demoUrl"].trim()
      : undefined;
  const repoUrl =
    typeof input["repoUrl"] === "string" && input["repoUrl"].trim()
      ? input["repoUrl"].trim()
      : undefined;

  if (errors.length > 0) {
    throw new ValidationError(errors);
  }

  return { title, description, thumbnailUrl, techStack, demoUrl, repoUrl };
}
