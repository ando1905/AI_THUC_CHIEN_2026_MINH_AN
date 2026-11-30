import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type {
  ContactCreateInput,
  ContactMessage,
  DatabaseSchema,
  FeaturedProject,
  MemberDetail,
  MemberRole,
  MemberSummary,
  MemberUpdateInput,
  ProjectUpsertInput,
  TeamInfo,
} from "../contracts/types.ts";

export class DataStore {
  private readonly dbFilePath: string | null;
  private data: DatabaseSchema;

  constructor(options?: { seedPath?: string; dbFilePath?: string | null }) {
    const defaultSeedPath = path.resolve(process.cwd(), "docs/product/seed-data.json");
    const seedPath = options?.seedPath ?? defaultSeedPath;
    this.dbFilePath =
      options?.dbFilePath !== undefined
        ? options.dbFilePath
        : path.resolve(process.cwd(), "data/db.json");

    if (this.dbFilePath && fs.existsSync(this.dbFilePath)) {
      const raw = fs.readFileSync(this.dbFilePath, "utf8");
      this.data = JSON.parse(raw) as DatabaseSchema;
    } else {
      const seedRaw = fs.readFileSync(seedPath, "utf8");
      const parsedSeed = JSON.parse(seedRaw) as Omit<DatabaseSchema, "contacts"> & {
        contacts?: ContactMessage[];
      };
      this.data = {
        team: parsedSeed.team,
        members: parsedSeed.members,
        featuredProjects: parsedSeed.featuredProjects,
        contacts: parsedSeed.contacts ?? [],
      };
      this.persist();
    }
  }

  private persist(): void {
    if (!this.dbFilePath) {
      return;
    }
    const dir = path.dirname(this.dbFilePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(this.dbFilePath, JSON.stringify(this.data, null, 2), "utf8");
  }

  public getTeamInfo(): TeamInfo {
    return this.data.team;
  }

  public listMembers(roleFilter?: MemberRole): MemberSummary[] {
    const filtered = roleFilter
      ? this.data.members.filter((m) => m.role === roleFilter)
      : this.data.members;
    return filtered.map((m) => ({
      id: m.id,
      name: m.name,
      role: m.role,
      roleTitle: m.roleTitle,
      avatarUrl: m.avatarUrl,
      shortBio: m.shortBio,
      skills: [...m.skills],
    }));
  }

  public listMemberDetails(): MemberDetail[] {
    return this.data.members.map((m) => structuredClone(m));
  }

  public getMemberById(id: string): MemberDetail | null {
    const found = this.data.members.find((m) => m.id === id);
    return found ? structuredClone(found) : null;
  }

  public updateMember(id: string, input: MemberUpdateInput): MemberDetail | null {
    const idx = this.data.members.findIndex((m) => m.id === id);
    if (idx === -1) {
      return null;
    }
    const updated: MemberDetail = {
      id,
      ...input,
    };
    this.data.members[idx] = updated;
    this.persist();
    return structuredClone(updated);
  }

  public listProjects(): FeaturedProject[] {
    return this.data.featuredProjects.map((p) => structuredClone(p));
  }

  public createProject(input: ProjectUpsertInput): FeaturedProject {
    const newProj: FeaturedProject = {
      id: `proj-${crypto.randomUUID().slice(0, 8)}`,
      ...input,
    };
    this.data.featuredProjects.push(newProj);
    this.persist();
    return structuredClone(newProj);
  }

  public updateProject(id: string, input: ProjectUpsertInput): FeaturedProject | null {
    const idx = this.data.featuredProjects.findIndex((p) => p.id === id);
    if (idx === -1) {
      return null;
    }
    const updated: FeaturedProject = { id, ...input };
    this.data.featuredProjects[idx] = updated;
    this.persist();
    return structuredClone(updated);
  }

  public deleteProject(id: string): boolean {
    const idx = this.data.featuredProjects.findIndex((p) => p.id === id);
    if (idx === -1) {
      return false;
    }
    this.data.featuredProjects.splice(idx, 1);
    this.persist();
    return true;
  }

  public createContact(input: ContactCreateInput): ContactMessage {
    const msg: ContactMessage = {
      id: `contact-${crypto.randomUUID().slice(0, 8)}`,
      name: input.name,
      email: input.email,
      subject: input.subject,
      message: input.message,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    this.data.contacts.unshift(msg);
    this.persist();
    return structuredClone(msg);
  }

  public listContacts(): ContactMessage[] {
    return this.data.contacts.map((c) => structuredClone(c));
  }

  public markContactRead(id: string, isRead: boolean): ContactMessage | null {
    const found = this.data.contacts.find((c) => c.id === id);
    if (!found) {
      return null;
    }
    found.isRead = isRead;
    this.persist();
    return structuredClone(found);
  }
}
