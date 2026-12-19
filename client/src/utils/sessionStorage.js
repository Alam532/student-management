const TOKEN_KEY = 'sms.auth.token';

export function getStoredToken() {
  return window.localStorage.getItem(TOKEN_KEY);
}

export function storeToken(token) {
  if (typeof token !== 'string' || token.length === 0) {
    throw new TypeError('A valid authentication token is required');
  }
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearStoredSession() {
  window.localStorage.removeItem(TOKEN_KEY);
}
