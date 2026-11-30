const API_BASE_URL = 'http://127.0.0.1:8000/api';

const ACCESS_KEY = 'shopy_dg_access_token';
const REFRESH_KEY = 'shopy_dg_refresh_token';
const USER_KEY = 'shopy_dg_username';

/**
 * Obtiene los tokens almacenados en localStorage.
 * También sincroniza con las claves estándar 'access' y 'refresh' para compatibilidad.
 */
export function getStoredTokens() {
  const access = localStorage.getItem('access') || localStorage.getItem(ACCESS_KEY);
  const refresh = localStorage.getItem('refresh') || localStorage.getItem(REFRESH_KEY);
  const username = localStorage.getItem(USER_KEY) || '';
  return { access, refresh, username };
}

/**
 * Guarda access y refresh en localStorage.
 */
export function saveTokens({ access, refresh, username }) {
  if (access) {
    localStorage.setItem('access', access);
    localStorage.setItem(ACCESS_KEY, access);
  }
  if (refresh) {
    localStorage.setItem('refresh', refresh);
    localStorage.setItem(REFRESH_KEY, refresh);
  }
  if (username) {
    localStorage.setItem(USER_KEY, username);
  }
}

/**
 * Elimina todos los tokens de localStorage al cerrar sesión.
 */
export function clearTokens() {
  localStorage.removeItem('access');
  localStorage.removeItem('refresh');
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  localStorage.removeItem(USER_KEY);
}

/**
 * Inicia sesión enviando username y password a POST /api/token/
 */
export async function loginWithJWT(username, password) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/token/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });
  } catch (networkErr) {
    throw new Error(
      'No se pudo conectar con el servidor Django (http://127.0.0.1:8000). Asegúrate de que el backend esté encendido con "python manage.py runserver".'
    );
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail =
      data.detail ||
      'Credenciales inválidas. Verifica tu usuario y contraseña de SHOPY-DG.';
    throw new Error(detail);
  }

  saveTokens({ access: data.access, refresh: data.refresh, username });
  return data;
}

/**
 * Solicita un nuevo access token enviando el refresh token a POST /api/token/refresh/
 */
export async function refreshAccessToken() {
  const { refresh } = getStoredTokens();
  if (!refresh) {
    throw new Error('No existe un refresh token disponible.');
  }

  const response = await fetch(`${API_BASE_URL}/token/refresh/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ refresh }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.access) {
    clearTokens();
    throw new Error(data.detail || 'El refresh token expiró o es inválido.');
  }

  saveTokens({ access: data.access });
  return data.access;
}

/**
 * Consume GET /api/publico (sin requerir token)
 */
export async function fetchPublicEndpoint() {
  const response = await fetch(`${API_BASE_URL}/publico`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  const data = await response.json().catch(() => ({}));
  return { status: response.status, ok: response.ok, data };
}

/**
 * Consume GET /api/privado enviando Authorization: Bearer <access_token>.
 * Si recibe 401, intenta refrescar automáticamente con /api/token/refresh/.
 */
export async function fetchPrivateEndpoint() {
  let { access } = getStoredTokens();
  if (!access) {
    const err = new Error('No hay token JWT en localStorage.');
    err.status = 401;
    throw err;
  }

  let response = await fetch(`${API_BASE_URL}/privado`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${access}`,
    },
  });

  // Si el access token expiró o es inválido (401), intentamos refrescarlo una vez
  if (response.status === 401) {
    try {
      const newAccess = await refreshAccessToken();
      response = await fetch(`${API_BASE_URL}/privado`, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${newAccess}`,
        },
      });
    } catch (refreshError) {
      clearTokens();
      const err = new Error('Tu sesión JWT expiró. Inicia sesión nuevamente.');
      err.status = 401;
      throw err;
    }
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401) {
      clearTokens();
    }
    const err = new Error(data.detail || 'Acceso no autorizado al recurso privado.');
    err.status = response.status;
    throw err;
  }

  return {
    status: response.status,
    data,
    accessToken: getStoredTokens().access,
  };
}
