/**
 * NASA Explorer Client Auth API
 * Full integration with Express backend + Mock fallback capability.
 */

// If VITE_API_BASE_URL is set, use it; otherwise use relative /api (proxied in Vite)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

export const authApi = {
  // Flag indicating if live backend or mock mode is active
  useMock: false,

  setMockMode(enable) {
    this.useMock = Boolean(enable);
  },

  async checkBackendHealth() {
    try {
      const res = await fetch(`${API_BASE_URL}/api/health`, { method: 'GET' });
      const data = await res.json();
      return data.status === 'online';
    } catch (_) {
      return false;
    }
  },

  getStoredToken() {
    return localStorage.getItem('nasa_explorer_token');
  },

  setStoredToken(token) {
    if (token) {
      localStorage.setItem('nasa_explorer_token', token);
    } else {
      localStorage.removeItem('nasa_explorer_token');
    }
  },

  getStoredUser() {
    try {
      const raw = localStorage.getItem('nasa_explorer_user');
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  },

  setStoredUser(user) {
    if (user) {
      localStorage.setItem('nasa_explorer_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('nasa_explorer_user');
    }
  },

  async register({ fullName, name, username, email, password, confirmPassword }) {
    const finalFullName = (fullName || name || '').trim();

    if (this.useMock) {
      return this._mockRegister({ fullName: finalFullName, username, email, password, confirmPassword });
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: finalFullName,
          username,
          email,
          password,
          confirmPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }
      return data;
    } catch (err) {
      // If backend unreachable and user hasn't forced live mode, attempt mock fallback
      if (err.message?.includes('Failed to fetch')) {
        console.warn('[AuthApi] Live backend unreachable, falling back to mock mode.');
        this.useMock = true;
        return this._mockRegister({ fullName: finalFullName, username, email, password, confirmPassword });
      }
      throw err;
    }
  },

  async verifyEmail(token) {
    if (this.useMock) {
      return this._mockVerifyEmail(token);
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/verify-email?token=${encodeURIComponent(token)}`, {
        headers: { Accept: 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Verification failed');
      }
      return data;
    } catch (err) {
      if (err.message?.includes('Failed to fetch')) {
        this.useMock = true;
        return this._mockVerifyEmail(token);
      }
      throw err;
    }
  },

  async login({ username, password }) {
    if (this.useMock) {
      return this._mockLogin({ username, password });
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // Sends & sets httpOnly refresh cookies
        body: JSON.stringify({ identifier: username, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        const error = new Error(data.error || 'Login failed');
        error.code = data.code;
        error.isVerified = data.isVerified;
        throw error;
      }

      if (data.accessToken) {
        this.setStoredToken(data.accessToken);
        this.setStoredUser(data.user);
      }
      return data;
    } catch (err) {
      if (err.message?.includes('Failed to fetch')) {
        console.warn('[AuthApi] Live backend unreachable, attempting mock login.');
        this.useMock = true;
        return this._mockLogin({ username, password });
      }
      throw err;
    }
  },

  async getProfile() {
    const token = this.getStoredToken();
    if (!token) return null;

    if (this.useMock) {
      return this.getStoredUser();
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/user/me`, {
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'include',
      });

      if (res.status === 401) {
        // Attempt silent refresh
        const refreshed = await this.refreshToken();
        if (refreshed) {
          return this.getProfile();
        }
        this.logout();
        return null;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch user profile');
      }

      this.setStoredUser(data.user);
      return data.user;
    } catch (err) {
      if (err.message?.includes('Failed to fetch')) {
        return this.getStoredUser();
      }
      return null;
    }
  },

  async refreshToken() {
    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      const data = await res.json();
      if (res.ok && data.accessToken) {
        this.setStoredToken(data.accessToken);
        if (data.user) this.setStoredUser(data.user);
        return true;
      }
    } catch (_) {}
    return false;
  },

  async logout() {
    if (!this.useMock) {
      try {
        await fetch(`${API_BASE_URL}/api/auth/logout`, {
          method: 'POST',
          credentials: 'include',
        });
      } catch (_) {}
    }
    this.setStoredToken(null);
    this.setStoredUser(null);
  },

  // --- Internal Mock Fallbacks ---
  _getMockUsers() {
    const KEY = 'nasa_explorer_mock_users';
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}

    const initial = [
      {
        id: 'demo-user-apollo-11',
        fullName: 'Commander Neil Armstrong',
        username: 'armstrong',
        email: 'armstrong@nasa.gov',
        password: 'ApolloPassword#1969',
        isVerified: true,
        createdAt: '1969-07-20T20:17:40Z',
      },
    ];
    try { localStorage.setItem(KEY, JSON.stringify(initial)); } catch (_) {}
    return initial;
  },

  _saveMockUsers(users) {
    try { localStorage.setItem('nasa_explorer_mock_users', JSON.stringify(users)); } catch (_) {}
  },

  async _mockRegister({ fullName, username, email, password, confirmPassword }) {
    await new Promise((r) => setTimeout(r, 400));
    const users = this._getMockUsers();

    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('An account with this email address already exists.');
    }
    if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
      throw new Error('This username is already taken by another explorer.');
    }
    if (password !== confirmPassword) {
      throw new Error('Passwords do not match.');
    }
    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters in length.');
    }

    const token = `mock-jwt-token-${Date.now()}`;
    const newUser = {
      id: `user-${Date.now()}`,
      fullName,
      username,
      email,
      password,
      isVerified: true,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    this._saveMockUsers(users);
    this.setStoredToken(token);
    this.setStoredUser({
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      full_name: newUser.fullName,
      is_verified: true,
    });

    return {
      success: true,
      message: 'Account registered successfully. Welcome to NASA Explorer.',
      accessToken: token,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        full_name: newUser.fullName,
        is_verified: true,
      },
    };
  },

  async _mockVerifyEmail() {
    return {
      success: true,
      message: 'Email verification is disabled. Accounts are activated immediately.',
      is_verified: true,
    };
  },

  async _mockLogin({ username, password }) {
    await new Promise((r) => setTimeout(r, 400));
    const users = this._getMockUsers();
    const user = users.find(
      (u) =>
        u.username.toLowerCase() === username.toLowerCase() ||
        u.email.toLowerCase() === username.toLowerCase()
    );

    if (!user || user.password !== password) {
      throw new Error('Invalid username/email or password credentials.');
    }

    const token = `mock-jwt-token-${user.id}-${Date.now()}`;
    const normalizedUser = {
      id: user.id,
      username: user.username,
      email: user.email,
      full_name: user.fullName,
      is_verified: true,
      created_at: user.createdAt,
    };

    this.setStoredToken(token);
    this.setStoredUser(normalizedUser);

    return {
      success: true,
      accessToken: token,
      user: normalizedUser,
    };
  },
};
