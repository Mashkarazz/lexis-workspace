// The live gateway is deliberately opt-in. Leave the flag off for the visual demo.
const baseUrl = import.meta.env.VITE_PIPELINE_API_URL || "/api";
export const pipelineLiveEnabled =
  import.meta.env.VITE_PIPELINE_LIVE === "true";

// Storage can be unavailable in a privacy-restricted browser context. A public
// landing page must still start even when the browser refuses session storage.
const sessionValue = (key) => {
  try {
    return window.sessionStorage.getItem(key) || "";
  } catch {
    return "";
  }
};
const saveSessionValue = (key, value) => {
  try {
    window.sessionStorage.setItem(key, value);
  } catch {}
};
const removeSessionValue = (key) => {
  try {
    window.sessionStorage.removeItem(key);
  } catch {}
};
let csrfToken = sessionValue("lexis_csrf");

async function request(path, options = {}) {
  const response = await fetch(baseUrl + path, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(csrfToken ? { "X-LEXIS-CSRF": csrfToken } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body.error || "Pipeline API request failed");
    error.issues = body.issues || [];
    error.status = response.status;
    throw error;
  }
  return body;
}

export const pipelineApi = {
  listRequests: (params = {}) =>
    request("/requests?" + new URLSearchParams(params)),
  getRequest: (id) => request("/requests/" + encodeURIComponent(id)),
  getArtifacts: (id) =>
    request("/requests/" + encodeURIComponent(id) + "/artifacts"),
  getAudit: (id) => request("/requests/" + encodeURIComponent(id) + "/audit"),
  login: async (email, password) => {
    const body = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    csrfToken = body.csrfToken || "";
    saveSessionValue("lexis_csrf", csrfToken);
    return body;
  },
  loginWithLocalTestAccount: async () => {
    const body = await request("/auth/local-test-login", { method: "POST" });
    csrfToken = body.csrfToken || "";
    saveSessionValue("lexis_csrf", csrfToken);
    return body;
  },
  requestPasswordReset: (email) =>
    request("/auth/password-reset/request", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  confirmPasswordReset: (token, password) =>
    request("/auth/password-reset/confirm", {
      method: "POST",
      body: JSON.stringify({ token, password }),
    }),
  register: async ({ name, email, password, company }) => {
    const body = await request("/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, password, company }),
    });
    csrfToken = body.csrfToken || "";
    saveSessionValue("lexis_csrf", csrfToken);
    return body;
  },
  logout: async () => {
    const body = await request("/auth/logout", { method: "POST" });
    csrfToken = "";
    removeSessionValue("lexis_csrf");
    return body;
  },
  me: () => request("/auth/me"),
  updateWorkspace: (name) =>
    request("/workspace", {
      method: "PATCH",
      body: JSON.stringify({ name }),
    }),
  changePassword: (currentPassword, nextPassword) =>
    request("/auth/password", {
      method: "PATCH",
      body: JSON.stringify({ currentPassword, nextPassword }),
    }),
  revokeOtherSessions: () => request("/auth/sessions", { method: "DELETE" }),
  listTeam: () => request("/team"),
  inviteTeamMember: (email, role) =>
    request("/team/invitations", {
      method: "POST",
      body: JSON.stringify({ email, role }),
    }),
  updateTeamMember: (id, payload) =>
    request("/team/" + encodeURIComponent(id), {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  acceptInvitation: (token, name, password) =>
    request("/auth/accept-invitation", {
      method: "POST",
      body: JSON.stringify({ token, name, password }),
    }),
  createRequest: (brief) =>
    request("/requests", { method: "POST", body: JSON.stringify({ brief }) }),
  createRequestFromTopic: (slug) =>
    request("/content-plan/" + encodeURIComponent(slug) + "/request", {
      method: "POST",
    }),
  updateBrief: (id, brief) =>
    request("/requests/" + encodeURIComponent(id) + "/brief", {
      method: "PATCH",
      body: JSON.stringify({ brief }),
    }),
  runNext: (id) =>
    request("/requests/" + encodeURIComponent(id) + "/run-next", {
      method: "POST",
      body: JSON.stringify({ confirmation: "RUN NEXT STAGE" }),
    }),
  runUntilIdle: (id, maxSteps = 20) =>
    request("/requests/" + encodeURIComponent(id) + "/run-until-idle", {
      method: "POST",
      body: JSON.stringify({ confirmation: "RUN UNTIL IDLE", maxSteps }),
    }),
  routeRevision: (id, payload) =>
    request("/requests/" + encodeURIComponent(id) + "/revisions", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  publish: (id) =>
    request("/requests/" + encodeURIComponent(id) + "/publish", {
      method: "POST",
      body: JSON.stringify({ confirmation: "PUBLISH ARTICLE" }),
    }),
  getPublicationPreview: (id) =>
    request("/requests/" + encodeURIComponent(id) + "/preview"),
  listTopics: (params = {}) =>
    request("/content-plan?" + new URLSearchParams(params)),
  getWorkspaceContentPlan: () => request("/workspace/content-plan"),
  generateWorkspaceContentPlan: (strategy) =>
    request("/workspace/content-plan/generate", { method: "POST", body: JSON.stringify({ strategy }) }),
  updateWorkspacePlanItem: (id, payload) =>
    request("/workspace/content-plan/items/" + encodeURIComponent(id), { method: "PATCH", body: JSON.stringify(payload) }),
  listQueue: () => request("/queue"),
  addToQueue: (requestIds) =>
    request("/queue", { method: "POST", body: JSON.stringify({ requestIds }) }),
  updateQueue: (requestId, payload) =>
    request("/queue/" + encodeURIComponent(requestId), {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  removeFromQueue: (requestId) =>
    request("/queue/" + encodeURIComponent(requestId), { method: "DELETE" }),
  runQueue: (limit = 1) =>
    request("/queue/run", {
      method: "POST",
      body: JSON.stringify({ confirmation: "RUN QUEUE", limit }),
    }),
  getReportSummary: () => request("/reports/summary"),
  subscribe: (handlers = {}) => {
    const stream = new EventSource(baseUrl + "/events", {
      withCredentials: true,
    });
    const forward = (type) => (event) => {
      let data = {};
      try {
        data = JSON.parse(event.data);
      } catch {}
      handlers.onEvent?.({ type, ...data });
    };
    stream.addEventListener("ready", forward("ready"));
    stream.addEventListener("requests.changed", forward("requests.changed"));
    stream.addEventListener("queue.changed", forward("queue.changed"));
    stream.addEventListener("heartbeat", forward("heartbeat"));
    stream.onerror = () => handlers.onError?.();
    stream.onopen = () => handlers.onOpen?.();
    return () => stream.close();
  },
};
