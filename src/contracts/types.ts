export const ROLES = ["PM", "BA", "FE", "BE"] as const;
export type MemberRole = (typeof ROLES)[number];

export interface TeamInfo {
  name: string;
  slogan: string;
  description: string;
  contactEmail: string;
  repositoryUrl: string;
  projectBoardUrl: string;
}

export interface ExperienceItem {
  period: string;
  position: string;
  summary: string;
}

export interface MemberProjectItem {
  name: string;
  roleInProject: string;
}

export interface ContactLinks {
  email: string;
  github: string;
  linkedin: string;
}

export interface MemberSummary {
  id: string;
  name: string;
  role: MemberRole;
  roleTitle: string;
  avatarUrl: string;
  shortBio: string;
  skills: string[];
}

export interface MemberDetail extends MemberSummary {
  experience: ExperienceItem[];
  featuredProjects: MemberProjectItem[];
  contactLinks: ContactLinks;
}

export interface FeaturedProject {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  techStack: string[];
  demoUrl?: string;
  repoUrl?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface DatabaseSchema {
  team: TeamInfo;
  members: MemberDetail[];
  featuredProjects: FeaturedProject[];
  contacts: ContactMessage[];
}

export interface ContactCreateInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface MemberUpdateInput {
  name: string;
  role: MemberRole;
  roleTitle: string;
  avatarUrl: string;
  shortBio: string;
  skills: string[];
  experience: ExperienceItem[];
  featuredProjects: MemberProjectItem[];
  contactLinks: ContactLinks;
}

export interface ProjectUpsertInput {
  title: string;
  description: string;
  thumbnailUrl: string;
  techStack: string[];
  demoUrl?: string;
  repoUrl?: string;
}
