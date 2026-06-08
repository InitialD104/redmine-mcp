import type { FastMCP } from "fastmcp";
import { z } from "zod";
import { REDMINE_BASE_URL } from "../config.js";
import { redmineFetch } from "../lib/redmineClient.js";

export function registerUpdateIssue(mcp: FastMCP): void {
  mcp.addTool({
    name: "update_issue",
    description: "Redmineのチケットを更新する（ステータス・担当者・コメントなど）",
    parameters,
    execute,
  });
}

const parameters = z.object({
  issue_id: z.number().describe("更新するチケットID"),
  subject: z.string().optional().describe("題名"),
  description: z.string().optional().describe("説明"),
  status_id: z
    .number()
    .optional()
    .describe("ステータスID (1: 新規, 2: 進行中, 3: 解決, 5: 終了)"),
  priority_id: z
    .number()
    .optional()
    .describe("優先度ID (1: 低め, 2: 通常, 3: 高め, 4: 急いで, 5: 今すぐ)"),
  assigned_to_id: z.number().optional().describe("担当者のユーザーID"),
  notes: z.string().optional().describe("コメント"),
});

const execute = async ({
  issue_id,
  subject,
  description,
  status_id,
  priority_id,
  assigned_to_id,
  notes,
}: z.infer<typeof parameters>) => {
  const url = new URL(`${REDMINE_BASE_URL}/issues/${issue_id}.json`);

  const body = {
    issue: {
      ...(subject !== undefined && { subject }),
      ...(description !== undefined && { description }),
      ...(status_id !== undefined && { status_id }),
      ...(priority_id !== undefined && { priority_id }),
      ...(assigned_to_id !== undefined && { assigned_to_id }),
      ...(notes !== undefined && { notes }),
    },
  };

  // Redmine の更新API はボディなしで 200/204 を返す
  await redmineFetch(url, "PUT", body);

  return `チケット #${issue_id} を更新しました。`;
};
