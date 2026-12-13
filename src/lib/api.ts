export interface UserProfile {
  id: number;
  nombre: string;
  correo: string;
  creadoEn: string;
}

export interface LoginRecord {
  id: number;
  fechaHora: string;
}

export interface HealthResponse {
  ok: boolean;
  databaseConfigured: boolean;
  databaseConnected: boolean;
}

export interface DashboardResponse {
  user: UserProfile;
  sesionActiva: boolean;
  ultimoIngreso: string | null;
  totalIngresos: number;
  historial: LoginRecord[];
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  headers.set('X-Requested-With', 'XMLHttpRequest');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  let data: unknown = null;
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    data = await response.json();
  }

  if (!response.ok) {
    const errorMessage =
      typeof data === 'object' &&
      data !== null &&
      'error' in data &&
      typeof (data as { error: unknown }).error === 'string'
        ? (data as { error: string }).error
        : 'Ocurrió un error al comunicarse con el servidor.';
    throw new ApiError(errorMessage, response.status);
  }

  return data as T;
}

export function fetchHealth(): Promise<HealthResponse> {
  return request<HealthResponse>('/api/health');
}

export function registerUser(payload: {
  nombre: string;
  correo: string;
  password: string;
  confirmPassword: string;
}): Promise<{ message: string; user: UserProfile }> {
  return request<{ message: string; user: UserProfile }>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginUser(payload: {
  correo: string;
  password: string;
}): Promise<{
  message: string;
  user: UserProfile;
  ultimoIngreso: string;
}> {
  return request<{
    message: string;
    user: UserProfile;
    ultimoIngreso: string;
  }>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function logoutUser(): Promise<{ message: string }> {
  return request<{ message: string }>('/api/auth/logout', {
    method: 'POST',
  });
}

export function fetchCurrentUser(): Promise<{
  authenticated: boolean;
  user: UserProfile;
}> {
  return request<{ authenticated: boolean; user: UserProfile }>('/api/auth/me');
}

export function fetchDashboard(): Promise<DashboardResponse> {
  return request<DashboardResponse>('/api/dashboard');
}
