import type { FastMCP } from "fastmcp";
import { z } from "zod";
import { REDMINE_BASE_URL } from "../config.js";
import { redmineFetch } from "../lib/redmineClient.js";

export function registerListProjects(mcp: FastMCP): void {
  mcp.addTool({
    name: "list_projects",
    description: "Redmineのプロジェクト一覧を取得する",
    parameters,
    execute,
  });
}

type Project = {
  id: number;
  name: string;
  identifier: string;
  description?: string;
  status: number;
  created_on: string;
  updated_on: string;
};

type ProjectsResponse = {
  projects: Project[];
  total_count: number;
  offset: number;
  limit: number;
};

const parameters = z.object({
  limit: z.number().optional().default(25).describe("取得件数 (最大100)"),
  offset: z.number().optional().default(0).describe("オフセット"),
});

const execute = async ({ limit, offset }: z.infer<typeof parameters>) => {
  const url = new URL(`${REDMINE_BASE_URL}/projects.json`);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("offset", String(offset));

  const data = await redmineFetch<ProjectsResponse>(url);

  const lines = [
    `プロジェクト一覧 (${data.offset + 1}〜${data.offset + data.projects.length} / 全${data.total_count}件)`,
    "",
    ...data.projects.map(
      (p) =>
        `[${p.id}] ${p.name} (${p.identifier})\n` +
        `    ステータス: ${p.status === 1 ? "アクティブ" : "アーカイブ"}\n` +
        (p.description ? `    説明: ${p.description}\n` : "") +
        `    作成日: ${p.created_on}`
    ),
  ];

  return lines.join("\n");
};
