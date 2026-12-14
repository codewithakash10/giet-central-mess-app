(function (globalScope) {
  'use strict';

  // Optional: Paste your Google OAuth 2.0 Web Client ID here to enable one-tap
  // Google Sign-In for all visitors without prompting for setup:
  const DEFAULT_GOOGLE_CLIENT_ID = '';

  const STORAGE_KEYS = {
    clientId: 'giet_mess_google_client_id',
    user: 'giet_mess_user',
    favorites: 'giet_mess_favorites',
  };

  function decodeJwtPayload(token) {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length < 2) return null;
    try {
      const base64Url = parts[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
      const binary = atob(padded);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      const json = new TextDecoder().decode(bytes);
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  function getClientId() {
    if (typeof localStorage === 'undefined') return DEFAULT_GOOGLE_CLIENT_ID;
    return localStorage.getItem(STORAGE_KEYS.clientId) || DEFAULT_GOOGLE_CLIENT_ID;
  }

  function setClientId(clientId) {
    if (typeof localStorage === 'undefined') return;
    const trimmed = String(clientId || '').trim();
    if (trimmed) {
      localStorage.setItem(STORAGE_KEYS.clientId, trimmed);
    } else {
      localStorage.removeItem(STORAGE_KEYS.clientId);
    }
  }

  function getSavedUser() {
    if (typeof localStorage === 'undefined') return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.user);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveUser(user) {
    if (typeof localStorage === 'undefined') return;
    if (user) {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.user);
    }
  }

  function userFromGoogleCredential(credential) {
    const payload = decodeJwtPayload(credential);
    if (!payload || !payload.email) return null;
    return {
      provider: 'google',
      id: payload.sub || payload.email,
      name: payload.name || payload.email.split('@')[0],
      email: payload.email,
      picture: payload.picture || '',
      signedInAt: new Date().toISOString(),
    };
  }

  function createGuestStudentProfile(name, rollOrEmail) {
    const cleanName = String(name || '').trim() || 'GIET Student';
    const cleanEmail = String(rollOrEmail || '').trim() || 'student@giet.edu';
    return {
      provider: 'local',
      id: `local-${cleanEmail.toLowerCase()}`,
      name: cleanName,
      email: cleanEmail,
      picture: '',
      signedInAt: new Date().toISOString(),
    };
  }

  function loadGoogleGsiScript() {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined') return reject(new Error('No window'));
      if (window.google && window.google.accounts && window.google.accounts.id) {
        return resolve(window.google);
      }
      const existing = document.querySelector('script[data-giet-gsi="true"]');
      if (existing) {
        existing.addEventListener('load', () => resolve(window.google));
        existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In')));
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.setAttribute('data-giet-gsi', 'true');
      script.onload = () => resolve(window.google);
      script.onerror = () => reject(new Error('Failed to load Google Sign-In script'));
      document.head.appendChild(script);
    });
  }

  const exported = {
    STORAGE_KEYS,
    decodeJwtPayload,
    getClientId,
    setClientId,
    getSavedUser,
    saveUser,
    userFromGoogleCredential,
    createGuestStudentProfile,
    loadGoogleGsiScript,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exported;
  } else {
    globalScope.GIET_MESS_AUTH = exported;
  }
})(typeof window !== 'undefined' ? window : globalThis);
