import { getToken } from "./secure-store";

const BASE_URL = process.env["EXPO_PUBLIC_API_URL"] ?? "http://localhost:3001";

async function apiFetch(path: string, options: RequestInit = {}): Promise<Response> {
  const token = await getToken();

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  if (!(options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  const url = `${BASE_URL}${path}`;
  console.log(`[api] ${options.method ?? "GET"} ${url}`);

  const res = await fetch(url, { ...options, headers });
  console.log(`[api] ${options.method ?? "GET"} ${url} → ${res.status}`);
  return res;
}

async function parseJson<T>(res: Response, label: string): Promise<T> {
  try {
    return await res.json() as T;
  } catch (err) {
    console.error(`[api] ${label}: failed to parse JSON response (${res.status})`, err);
    throw new Error(`Server returned an unexpected response (${res.status})`);
  }
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const res = await apiFetch(path, {
    method: "POST",
    body: JSON.stringify(body),
  });
  const data = await parseJson<T>(res, `POST ${path}`);
  if (!res.ok) {
    console.error(`[api] POST ${path} error ${res.status}:`, data);
    throw data;
  }
  return data;
}

export async function apiGet<T>(path: string): Promise<T> {
  const res = await apiFetch(path, { method: "GET" });
  const data = await parseJson<T>(res, `GET ${path}`);
  if (!res.ok) {
    console.error(`[api] GET ${path} error ${res.status}:`, data);
    throw data;
  }
  return data;
}

export async function apiPostForm<T>(path: string, formData: FormData): Promise<T> {
  const res = await apiFetch(path, { method: "POST", body: formData });
  const data = await parseJson<T>(res, `POST form ${path}`);
  if (!res.ok) {
    console.error(`[api] POST form ${path} error ${res.status}:`, data);
    throw data;
  }
  return data;
}

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  const res = await apiFetch(path, { method: "PATCH", body: JSON.stringify(body) });
  const data = await parseJson<T>(res, `PATCH ${path}`);
  if (!res.ok) {
    console.error(`[api] PATCH ${path} error ${res.status}:`, data);
    throw data;
  }
  return data;
}

export async function apiPatchForm<T>(path: string, formData: FormData): Promise<T> {
  const res = await apiFetch(path, { method: "PATCH", body: formData });
  const data = await parseJson<T>(res, `PATCH form ${path}`);
  if (!res.ok) {
    console.error(`[api] PATCH form ${path} error ${res.status}:`, data);
    throw data;
  }
  return data;
}
