import type { FastMCP } from "fastmcp";
import { z } from "zod";
import { REDMINE_BASE_URL } from "../config.js";
import { redmineFetch } from "../lib/redmineClient.js";

export function registerCreateIssue(mcp: FastMCP): void {
  mcp.addTool({
    name: "create_issue",
    description: "Redmineに新しいチケットを作成する",
    parameters,
    execute,
  });
}

type CreatedIssue = {
  id: number;
  subject: string;
  status: { name: string };
  priority: { name: string };
  author: { name: string };
  assigned_to?: { name: string };
  created_on: string;
};

type CreateIssueResponse = {
  issue: CreatedIssue;
};

const parameters = z.object({
  project_id: z.string().describe("プロジェクトIDまたは識別子"),
  subject: z.string().describe("題名"),
  description: z.string().optional().describe("説明"),
  priority_id: z
    .number()
    .optional()
    .describe("優先度ID (1: 低め, 2: 通常, 3: 高め, 4: 急いで, 5: 今すぐ)"),
  assigned_to_id: z.number().optional().describe("担当者のユーザーID"),
});

const execute = async ({
  project_id,
  subject,
  description,
  priority_id,
  assigned_to_id,
}: z.infer<typeof parameters>) => {
  const url = new URL(`${REDMINE_BASE_URL}/issues.json`);

  const body = {
    issue: {
      project_id,
      subject,
      ...(description !== undefined && { description }),
      ...(priority_id !== undefined && { priority_id }),
      ...(assigned_to_id !== undefined && { assigned_to_id }),
    },
  };

  const { issue } = await redmineFetch<CreateIssueResponse>(url, "POST", body);

  const lines = [
    "チケットを作成しました。",
    "",
    `[#${issue.id}] ${issue.subject}`,
    `ステータス: ${issue.status.name} | 優先度: ${issue.priority.name}`,
    `作成者: ${issue.author.name}` +
      (issue.assigned_to ? ` | 担当者: ${issue.assigned_to.name}` : ""),
    `作成日: ${issue.created_on}`,
  ];

  return lines.join("\n");
};
