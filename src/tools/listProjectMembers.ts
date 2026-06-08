import type { FastMCP } from "fastmcp";
import { z } from "zod";
import { REDMINE_BASE_URL } from "../config.js";
import { redmineFetch } from "../lib/redmineClient.js";

export function registerListProjectMembers(mcp: FastMCP): void {
  mcp.addTool({
    name: "list_project_members",
    description: "Redmineの指定プロジェクトのメンバー一覧を取得する",
    parameters,
    execute,
  });
}

type Member = {
  id: number;
  user: { id: number; name: string };
  roles: { id: number; name: string }[];
};

type MembersResponse = {
  memberships: Member[];
  total_count: number;
};

const parameters = z.object({
  project_id: z.string().describe("プロジェクトIDまたは識別子"),
});

const execute = async ({ project_id }: z.infer<typeof parameters>) => {
  const url = new URL(
    `${REDMINE_BASE_URL}/projects/${project_id}/memberships.json`
  );

  const data = await redmineFetch<MembersResponse>(url);

  if (data.memberships.length === 0) {
    return "メンバーはいません。";
  }

  const lines = [
    `メンバー一覧 (全${data.total_count}件)`,
    "",
    ...data.memberships.map(
      (m) =>
        `[${m.user.id}] ${m.user.name}\n` +
        `    ロール: ${m.roles.map((r) => r.name).join(", ")}`
    ),
  ];

  return lines.join("\n");
};
