"use client";

import { useMemo, useState, useSyncExternalStore } from "react";

export type ApiEndpoint = {
  id: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  url: string;
  source: string;
  exampleBody?: unknown;
};

type ApiResult = {
  status: number;
  statusText: string;
  duration: number;
  body: unknown;
};

type EndpointGroup = {
  id: "auth" | "admin" | "candidate" | "other";
  label: string;
  endpoints: ApiEndpoint[];
};

const TOKEN_STORAGE_KEY = "api-console-token";
const TOKEN_CHANGE_EVENT = "api-console-token-change";

function subscribeToToken(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(TOKEN_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(TOKEN_CHANGE_EVENT, callback);
  };
}

function getSavedToken() {
  return window.localStorage.getItem(TOKEN_STORAGE_KEY) ?? "";
}

function bodyForEndpoint(endpoint?: ApiEndpoint) {
  return JSON.stringify(endpoint?.exampleBody ?? {}, null, 2);
}

function methodClass(method: ApiEndpoint["method"]) {
  return `method method-${method.toLowerCase()}`;
}

function formatBody(body: unknown) {
  return typeof body === "string" ? body : JSON.stringify(body, null, 2);
}

function tokenFromResponse(body: unknown): string | null {
  if (!body || typeof body !== "object") return null;

  const response = body as Record<string, unknown>;
  if (typeof response.token === "string") return response.token;

  if (response.data && typeof response.data === "object") {
    const data = response.data as Record<string, unknown>;
    if (typeof data.token === "string") return data.token;
  }

  return null;
}

function requestPath(value: string) {
  try {
    return new URL(value, window.location.origin).pathname.replace(/\/$/, "");
  } catch {
    return value.split("?")[0].replace(/\/$/, "");
  }
}

export default function ApiConsole({ endpoints }: { endpoints: ApiEndpoint[] }) {
  const [selectedId, setSelectedId] = useState(endpoints[0]?.id ?? "");
  const [requestUrl, setRequestUrl] = useState(endpoints[0]?.url ?? "");
  const [requestBody, setRequestBody] = useState(bodyForEndpoint(endpoints[0]));
  const token = useSyncExternalStore(subscribeToToken, getSavedToken, () => "");
  const [result, setResult] = useState<ApiResult | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const selected = useMemo(
    () => endpoints.find((endpoint) => endpoint.id === selectedId) ?? endpoints[0],
    [endpoints, selectedId],
  );

  const endpointGroups = useMemo<EndpointGroup[]>(() => {
    const groups: EndpointGroup[] = [
      { id: "auth", label: "Authentication", endpoints: [] },
      { id: "admin", label: "Admin", endpoints: [] },
      { id: "candidate", label: "Candidate", endpoints: [] },
      { id: "other", label: "Other", endpoints: [] },
    ];

    for (const endpoint of endpoints) {
      const group = endpoint.url.startsWith("/api/auth/")
        ? groups[0]
        : endpoint.url.startsWith("/api/admin/")
          ? groups[1]
          : endpoint.url.startsWith("/api/candidate/")
            ? groups[2]
            : groups[3];

      group.endpoints.push(endpoint);
    }

    return groups.filter((group) => group.endpoints.length > 0);
  }, [endpoints]);

  function saveToken(value: string) {
    const normalizedToken = value.replace(/^Bearer\s+/i, "").trim();

    if (normalizedToken) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, normalizedToken);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }

    window.dispatchEvent(new Event(TOKEN_CHANGE_EVENT));
  }

  async function sendRequest() {
    if (!selected) return;

    setLoading(true);
    setClientError(null);
    setResult(null);
    const startedAt = performance.now();

    try {
      const hasBody = !["GET", "DELETE"].includes(selected.method);
      let body: string | undefined;

      if (hasBody) {
        JSON.parse(requestBody);
        body = requestBody;
      }

      const headers: Record<string, string> = {};
      const trimmedToken = token.trim();

      if (hasBody) headers["Content-Type"] = "application/json";
      if (trimmedToken) {
        headers.Authorization = trimmedToken.startsWith("Bearer ")
          ? trimmedToken
          : `Bearer ${trimmedToken}`;
      }

      const response = await fetch(requestUrl, {
        method: selected.method,
        headers,
        body,
      });
      const text = await response.text();
      let responseBody: unknown = text;

      try {
        responseBody = text ? JSON.parse(text) : null;
      } catch {
        // Keep non-JSON responses readable.
      }

      if (response.ok && requestPath(requestUrl) === "/api/auth/login") {
        const loginToken = tokenFromResponse(responseBody);
        if (loginToken) {
          saveToken(loginToken);
        } else {
          setClientError("Login succeeded, but no JWT token was found in the response");
        }
      }

      setResult({
        status: response.status,
        statusText: response.statusText,
        duration: Math.round(performance.now() - startedAt),
        body: responseBody,
      });
    } catch (error) {
      setClientError(error instanceof Error ? error.message : "The request failed");
    } finally {
      setLoading(false);
    }
  }

  const failed = result !== null && result.status >= 400;
  const succeeded = result !== null && result.status < 400;

  return (
    <main className="console-shell">
      <header className="console-header">
        <div>
          <p className="eyebrow">Developer workspace</p>
          <h1>API Console</h1>
        </div>
        <div className="live-badge"><span /> Live route discovery</div>
      </header>

      <div className="console-grid">
        <aside className="endpoint-sidebar">
          <div className="section-title">
            <span>Endpoints</span>
            <b>{endpoints.length}</b>
          </div>
          <div className="endpoint-list">
            {endpoints.length === 0 ? (
              <p className="empty-copy">Add a `route.ts` file inside `src/app/api`.</p>
            ) : (
              endpointGroups.map((group) => (
                <section className={`endpoint-group group-${group.id}`} key={group.id}>
                  <div className="endpoint-group-title">
                    <span className="group-dot" />
                    <span>{group.label}</span>
                    <b>{group.endpoints.length}</b>
                  </div>
                  {group.endpoints.map((endpoint) => (
                    <button
                      className={`endpoint-item ${endpoint.id === selected?.id ? "active" : ""}`}
                      key={endpoint.id}
                      onClick={() => {
                        setSelectedId(endpoint.id);
                        setRequestUrl(endpoint.url);
                        setRequestBody(bodyForEndpoint(endpoint));
                        setResult(null);
                        setClientError(null);
                      }}
                    >
                      <span className={methodClass(endpoint.method)}>{endpoint.method}</span>
                      <span>{endpoint.url}</span>
                    </button>
                  ))}
                </section>
              ))
            )}
          </div>
          <p className="discovery-note">Routes are discovered from your API folder when this page loads.</p>
        </aside>

        <section className="request-workspace">
          {selected ? (
            <>
              <div className="request-heading">
                <div>
                  <p className="eyebrow">Request builder</p>
                  <h2>{selected.url}</h2>
                  <code>{selected.source}</code>
                </div>
              </div>

              <div className="url-bar">
                <span className={methodClass(selected.method)}>{selected.method}</span>
                <input
                  aria-label="API URL"
                  value={requestUrl}
                  onChange={(event) => setRequestUrl(event.target.value)}
                />
                <button onClick={sendRequest} disabled={loading}>
                  {loading ? "Sending…" : "Send request"}
                </button>
              </div>

              <label className="token-field">
                <span>Authorization token {token && "· saved"}</span>
                <div>
                  <code>Bearer</code>
                  <input
                    aria-label="Bearer token"
                    autoComplete="off"
                    placeholder="Paste JWT token"
                    type="password"
                    value={token}
                    onChange={(event) => saveToken(event.target.value)}
                  />
                  {token && (
                    <button type="button" onClick={() => saveToken("")}>
                      Clear
                    </button>
                  )}
                </div>
              </label>

              {!['GET', 'DELETE'].includes(selected.method) && (
                <div className="editor-card">
                  <div className="editor-toolbar">
                    <span>JSON body</span>
                    <button
                      type="button"
                      onClick={() => setRequestBody(bodyForEndpoint(selected))}
                    >
                      Reset example
                    </button>
                  </div>
                  <textarea
                    aria-label="JSON request body"
                    spellCheck={false}
                    value={requestBody}
                    onChange={(event) => setRequestBody(event.target.value)}
                  />
                </div>
              )}
            </>
          ) : (
            <div className="no-route"><h2>No API routes found</h2><p>Create an exported HTTP method to begin.</p></div>
          )}

          <section className="response-grid">
            <article className="response-panel error-panel">
              <div className="response-title"><span className="status-dot error-dot" /> Errors <small>4xx / 5xx</small></div>
              {clientError || failed ? (
                <pre>{clientError ?? formatBody(result?.body)}</pre>
              ) : (
                <p className="response-empty">Request errors will appear here.</p>
              )}
            </article>
            <article className="response-panel success-panel">
              <div className="response-title">
                <span className="status-dot success-dot" /> Success
                {succeeded && <small>{result.status} · {result.duration} ms</small>}
              </div>
              {succeeded ? <pre>{formatBody(result.body)}</pre> : <p className="response-empty">Successful response data and status code will appear here.</p>}
            </article>
          </section>
        </section>
      </div>
    </main>
  );
}
