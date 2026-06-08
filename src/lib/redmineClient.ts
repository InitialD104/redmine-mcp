import { REDMINE_API_KEY } from "../config.js";

type HttpMethod = "GET" | "POST" | "PUT" | "DELETE";

export async function redmineFetch<T>(
  url: URL,
  method: HttpMethod = "GET",
  body?: unknown
): Promise<T> {
  const response = await fetch(url.toString(), {
    method,
    headers: {
      "X-Redmine-API-Key": REDMINE_API_KEY,
      "Content-Type": "application/json",
    },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });

  if (!response.ok) {
    throw new Error(
      `Redmine API error: ${response.status} ${response.statusText}`
    );
  }

  // 204 No Content など、ボディが空のレスポンスに対応
  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
}
