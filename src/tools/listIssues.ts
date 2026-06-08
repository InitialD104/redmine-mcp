import type { FastMCP } from "fastmcp";
import { z } from "zod";
import { REDMINE_BASE_URL } from "../config.js";
import { redmineFetch } from "../lib/redmineClient.js";

export function registerListIssues(mcp: FastMCP): void {
  mcp.addTool({
    name: "list_issues",
    description: "Redmineの指定プロジェクトのチケット一覧を取得する",
    parameters,
    execute,
  });
}

type Issue = {
  id: number;
  subject: string;
  status: { name: string };
  priority: { name: string };
  author: { name: string };
  assigned_to?: { name: string };
  created_on: string;
  updated_on: string;
};

type IssuesResponse = {
  issues: Issue[];
  total_count: number;
  offset: number;
  limit: number;
};

const parameters = z.object({
  project_id: z.string().describe("プロジェクトIDまたは識別子"),
  limit: z.number().optional().default(25).describe("取得件数 (最大100)"),
  offset: z.number().optional().default(0).describe("オフセット"),
});

const execute = async ({ project_id, limit, offset }: z.infer<typeof parameters>) => {
  const url = new URL(`${REDMINE_BASE_URL}/issues.json`);
  url.searchParams.set("project_id", project_id);
  url.searchParams.set("limit", String(limit));
  url.searchParams.set("offset", String(offset));

  const data = await redmineFetch<IssuesResponse>(url);

  if (data.issues.length === 0) {
    return "チケットはありません。";
  }

  const lines = [
    `チケット一覧 (${data.offset + 1}〜${data.offset + data.issues.length} / 全${data.total_count}件)`,
    "",
    ...data.issues.map(
      (i) =>
        `[#${i.id}] ${i.subject}\n` +
        `    ステータス: ${i.status.name} | 優先度: ${i.priority.name}\n` +
        `    作成者: ${i.author.name}` +
        (i.assigned_to ? ` | 担当者: ${i.assigned_to.name}` : "") +
        `\n    作成日: ${i.created_on}`
    ),
  ];

  return lines.join("\n");
};
