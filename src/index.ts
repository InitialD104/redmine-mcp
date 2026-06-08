import { FastMCP } from "fastmcp";
import { registerListProjects } from "./tools/listProjects.js";
import { registerListIssues } from "./tools/listIssues.js";
import { registerGetIssue } from "./tools/getIssue.js";
import { registerListProjectMembers } from "./tools/listProjectMembers.js";
import { registerCreateIssue } from "./tools/createIssue.js";
import { registerUpdateIssue } from "./tools/updateIssue.js";

const mcp = new FastMCP({
  name: "redmine-mcp",
  version: "1.0.0",
});

// ツール登録
registerListProjects(mcp);
registerListIssues(mcp);
registerGetIssue(mcp);
registerListProjectMembers(mcp);
registerCreateIssue(mcp);
registerUpdateIssue(mcp);

mcp.start({ transportType: "stdio" });
