import type { FastMCP } from "fastmcp";
import { z } from "zod";
import { REDMINE_BASE_URL } from "../config.js";
import { redmineFetch } from "../lib/redmineClient.js";

export function registerGetIssue(mcp: FastMCP): void {
  mcp.addTool({
    name: "get_issue",
    description: "Redmineのチケット詳細を取得する（説明・コメント・添付ファイルを含む）",
    parameters,
    execute,
  });
}

type Journal = {
  id: number;
  user: { name: string };
  notes: string;
  created_on: string;
};

type Attachment = {
  id: number;
  filename: string;
  filesize: number;
  content_url: string;
};

type IssueDetail = {
  id: number;
  subject: string;
  description?: string;
  status: { name: string };
  priority: { name: string };
  author: { name: string };
  assigned_to?: { name: string };
  journals?: Journal[];
  attachments?: Attachment[];
  created_on: string;
  updated_on: string;
};

type IssueDetailResponse = {
  issue: IssueDetail;
};

const parameters = z.object({
  issue_id: z.number().describe("チケットID"),
});

const execute = async ({ issue_id }: z.infer<typeof parameters>) => {
  const url = new URL(`${REDMINE_BASE_URL}/issues/${issue_id}.json`);
  url.searchParams.set("include", "journals,attachments");

  const { issue } = await redmineFetch<IssueDetailResponse>(url);

  const lines = [
    `[#${issue.id}] ${issue.subject}`,
    `ステータス: ${issue.status.name} | 優先度: ${issue.priority.name}`,
    `作成者: ${issue.author.name}` +
      (issue.assigned_to ? ` | 担当者: ${issue.assigned_to.name}` : ""),
    `作成日: ${issue.created_on} | 更新日: ${issue.updated_on}`,
  ];

  if (issue.description) {
    lines.push("", "【説明】", issue.description);
  }

  if (issue.attachments && issue.attachments.length > 0) {
    lines.push(
      "",
      "【添付ファイル】",
      ...issue.attachments.map(
        (a) =>
          `  - ${a.filename} (${Math.round(a.filesize / 1024)}KB)\n    ${a.content_url}`
      )
    );
  }

  if (issue.journals && issue.journals.length > 0) {
    const commentJournals = issue.journals.filter((j) => j.notes.trim() !== "");
    if (commentJournals.length > 0) {
      lines.push(
        "",
        "【コメント】",
        ...commentJournals.map(
          (j) => `  [${j.created_on}] ${j.user.name}\n  ${j.notes}`
        )
      );
    }
  }

  return lines.join("\n");
};
