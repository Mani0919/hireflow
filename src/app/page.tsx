import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import ApiConsole, { type ApiEndpoint } from "./api-console";

export const dynamic = "force-dynamic";

const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;

function exampleBodyFor(
  method: ApiEndpoint["method"],
  url: string,
): unknown | undefined {
  if (method === "GET" || method === "DELETE") return undefined;

  if (url === "/api/auth/register") {
    return { name: "Mani", email: "mani@example.com", password: "password123", role: "CANDIDATE" };
  }
  if (url === "/api/auth/login") {
    return { email: "mani@example.com", password: "password123" };
  }
  if (url === "/api/auth/verify-otp") {
    return { email: "mani@example.com", otp: "1234" };
  }

  if (url === "/api/admin/companies" && method === "POST") {
    return { name: "Acme Technologies", description: "Software company", sector: "Technology", location: "Hyderabad" };
  }
  if (url === "/api/admin/companies/[id]" && method === "PATCH") {
    return { name: "Acme Technologies", location: "Bengaluru" };
  }

  if (url === "/api/admin/jobs" && method === "POST") {
    return { title: "Frontend Developer", description: "Build accessible web products", location: "Hyderabad", employmentType: "FULL_TIME", status: "OPEN", companyId: 1 };
  }
  if (url === "/api/admin/jobs/[id]" && method === "PUT") {
    return { title: "Senior Frontend Developer", location: "Remote" };
  }
  if (url === "/api/admin/jobs/[id]" && method === "PATCH") {
    return { status: "OPEN" };
  }

  if (url === "/api/candidate/applications" && method === "POST") {
    return { jobId: 1 };
  }
  if (url.endsWith("/applications/[id]/status")) {
    return { status: "SHORTLISTED" };
  }

  if (url === "/api/admin/interviews" && method === "POST") {
    return {
      applicationId: 1,
      scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      duration: "60 minutes",
      meetingUrl: "https://meet.example.com/interview",
    };
  }
  if (url === "/api/admin/interviews/[id]" && method === "PUT") {
    return {
      scheduledAt: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
      duration: "45 minutes",
      meetingUrl: "https://meet.example.com/rescheduled",
    };
  }
  if (url.endsWith("/interviews/[id]/status")) {
    return { status: "COMPLETED" };
  }
  if (url.endsWith("/interviews/[id]/feedback") && method === "POST") {
    return {
      rating: 4.5,
      technicalScore: 8,
      communicationScore: 9,
      comments: "Strong technical and communication skills.",
      recommendation: "STRONG_YES",
    };
  }
  if (url.startsWith("/api/admin/feedback/") && method === "PUT") {
    return { rating: 5, comments: "Updated interview feedback." };
  }

  if (url === "/api/candidate/profile" && method === "POST") {
    return { phone: "+91 9876543210", skills: ["TypeScript", "React", "Next.js"], resume: "https://example.com/resume.pdf", portfolio: "https://example.com" };
  }
  if (url === "/api/candidate/profile" && method === "PATCH") {
    return { phone: "+91 9876543210", portfolio: "https://portfolio.example.com" };
  }
  if (url === "/api/candidate/profile/resume" && method === "POST") {
    return { resume: "https://example.com/resume.pdf" };
  }
  if (url === "/api/candidate/profile/skills" && method === "POST") {
    return { skills: ["TypeScript", "React", "PostgreSQL"] };
  }
  if (url === "/api/candidate/profile/experience" && method === "POST") {
    return { companyName: "Acme Technologies", role: "Frontend Developer", startDate: "2024-01-01", endDate: "2025-06-30" };
  }
  if (url.includes("/profile/experience/[experienceId]") && method === "PATCH") {
    return { role: "Senior Frontend Developer", endDate: "2026-01-31" };
  }
  if (url === "/api/candidate/profile/education" && method === "POST") {
    return { instituteName: "Example University", specialization: "Computer Science", startDate: "2020-06-01", endDate: "2024-05-31", yearOfPassout: 2024 };
  }
  if (url.includes("/profile/education/[educationId]") && method === "PATCH") {
    return { specialization: "Computer Science and Engineering", yearOfPassout: 2024 };
  }

  return {};
}

function discoverMappedEndpoints(
  source: string,
  baseUrl: string,
  sourceFile: string,
): ApiEndpoint[] {
  const mappedEndpoints: ApiEndpoint[] = [];
  const routeMapPattern =
    /export\s+const\s+\w+(Get|Post|Put|Patch|Delete)Routes\s*=\s*\{([\s\S]*?)\}\s*satisfies/g;

  for (const match of source.matchAll(routeMapPattern)) {
    const method = match[1].toUpperCase() as ApiEndpoint["method"];
    const entries = match[2];
    const actionPattern = /^\s*([A-Za-z_$][\w$]*|"[^"]+"|'[^']+')\s*:/gm;

    for (const actionMatch of entries.matchAll(actionPattern)) {
      const action = actionMatch[1].replace(/^['"]|['"]$/g, "");
      const url = `${baseUrl}/${action}`;

      mappedEndpoints.push({
        id: `${method}-${url}`,
        method,
        url,
        source: sourceFile,
        exampleBody: exampleBodyFor(method, url),
      });
    }
  }

  return mappedEndpoints;
}

async function findRouteFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name);

      if (entry.isDirectory()) return findRouteFiles(entryPath);
      if (/^routes?\.(ts|js)$/.test(entry.name)) return [entryPath];
      return [];
    }),
  );

  return files.flat();
}

async function getEndpoints(): Promise<ApiEndpoint[]> {
  const apiDirectory = path.join(process.cwd(), "src", "app", "api");

  try {
    const routeFiles = await findRouteFiles(apiDirectory);
    const endpoints = await Promise.all(
      routeFiles.map(async (file) => {
        const source = await readFile(file, "utf8");
        const relativeDirectory = path.relative(apiDirectory, path.dirname(file));
        const url = `/api${relativeDirectory ? `/${relativeDirectory}` : ""}`.replaceAll(
          path.sep,
          "/",
        );

        const sourceFile = path.relative(process.cwd(), file).replaceAll(path.sep, "/");
        const directEndpoints = HTTP_METHODS.filter((method) => {
          const directExport = new RegExp(
            `export\\s+(?:async\\s+)?function\\s+${method}\\b`,
          );
          const namedExport = new RegExp(`export\\s*\\{[^}]*\\b${method}\\b`);
          return directExport.test(source) || namedExport.test(source);
        }).map((method) => ({
          id: `${method}-${url}`,
          method,
          url,
          source: sourceFile,
          exampleBody: exampleBodyFor(method, url),
        }));

        return [
          ...directEndpoints,
          ...discoverMappedEndpoints(source, url, sourceFile),
        ];
      }),
    );

    const discoveredEndpoints = endpoints.flat();

    return Array.from(
      new Map(
        discoveredEndpoints.map((endpoint) => [
          endpoint.id,
          endpoint,
        ]),
      ).values(),
    );
  } catch {
    return [];
  }
}

export default async function Home() {
  const endpoints = await getEndpoints();

  return <ApiConsole endpoints={endpoints} />;
}
