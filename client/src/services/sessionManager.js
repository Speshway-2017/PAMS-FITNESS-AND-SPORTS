/**
 * PAMS Fitness & Sports - Tab-Isolated Enterprise Session Manager
 *
 * Implements strict security policies:
 * 1. Tab-isolated session credentials (sessionStorage): Pasting a URL into a new tab
 *    starts with an empty session, redirecting immediately to the login screen.
 * 2. Cross-tab synchronization (BroadcastChannel + storage event fallback):
 *    Logging out from ANY tab immediately logs out ALL open tabs in real-time.
 * 3. Single active user per browser:
 *    Prevents multiple different users from logging in across different tabs.
 *    If a different user logs in on another tab, existing tabs terminate immediately.
 */

const SESSION_TOKEN_KEY = 'pams_auth_token';
const SESSION_USER_KEY = 'pams_current_user';
const LEGACY_TOKEN_KEY = 'titan_token';
const LEGACY_USER_KEY = 'titan_user';

const ACTIVE_ACCOUNT_EMAIL_KEY = 'pams_active_account_email';
const ACTIVE_ACCOUNT_ID_KEY = 'pams_active_account_id';
const ACTIVE_ACCOUNT_ROLE_KEY = 'pams_active_account_role';
const LOGOUT_SYNC_KEY = 'pams_logout_sync';
const SWITCH_SYNC_KEY = 'pams_switch_sync';

const CHANNEL_NAME = 'pams_enterprise_session_channel';

class SessionManager {
  constructor() {
    this.channel = null;
    this.listeners = new Set();
    this.initChannel();
  }

  initChannel() {
    if (typeof window !== 'undefined' && typeof window.BroadcastChannel !== 'undefined') {
      try {
        this.channel = new BroadcastChannel(CHANNEL_NAME);
        this.channel.onmessage = (event) => this.handleMessage(event.data);
      } catch (err) {
        console.warn('BroadcastChannel not supported or restricted; using storage events fallback.', err);
      }
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('storage', (event) => {
        if (event.key === LOGOUT_SYNC_KEY && event.newValue) {
          this.handleMessage({ type: 'LOGOUT', timestamp: event.newValue });
        } else if (event.key === SWITCH_SYNC_KEY && event.newValue) {
          try {
            const data = JSON.parse(event.newValue);
            this.handleMessage({ type: 'SESSION_SWITCH', ...data });
          } catch (e) {}
        } else if (event.key === ACTIVE_ACCOUNT_EMAIL_KEY && event.newValue) {
          this.handleMessage({ type: 'ACTIVE_USER_CHANGED', newEmail: event.newValue });
        }
      });
    }
  }

  handleMessage(data) {
    if (!data || !data.type) return;

    // Notify all registered listeners in this tab
    this.listeners.forEach((listener) => {
      try {
        listener(data);
      } catch (e) {
        console.error('Session listener error:', e);
      }
    });
  }

  /**
   * Subscribe to cross-tab session events
   * @param {Function} callback ({ type, ...payload }) => void
   * @returns {Function} unsubscribe
   */
  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  /**
   * Broadcast a message across all open tabs
   */
  broadcast(data) {
    if (this.channel) {
      try {
        this.channel.postMessage(data);
      } catch (e) {
        console.warn('Failed to broadcast session message:', e);
      }
    }
  }

  /**
   * Get active tab auth token from sessionStorage
   * Returns null if running in a new tab without an active login
   */
  getAuthToken() {
    if (typeof window === 'undefined') return null;
    try {
      return (
        sessionStorage.getItem(SESSION_TOKEN_KEY) ||
        sessionStorage.getItem(LEGACY_TOKEN_KEY) ||
        null
      );
    } catch (e) {
      return null;
    }
  }

  /**
   * Get active tab user profile from sessionStorage
   */
  getCurrentUser() {
    if (typeof window === 'undefined') return null;
    try {
      const raw =
        sessionStorage.getItem(SESSION_USER_KEY) ||
        sessionStorage.getItem(LEGACY_USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Returns whether this specific tab has an authenticated session
   */
  isAuthenticated() {
    const token = this.getAuthToken();
    const user = this.getCurrentUser();
    return !!(token && user && token !== 'null' && token !== 'undefined');
  }

  /**
   * Get the globally active account email on this browser across all tabs
   */
  getActiveBrowserEmail() {
    if (typeof window === 'undefined') return null;
    try {
      return localStorage.getItem(ACTIVE_ACCOUNT_EMAIL_KEY) || null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Check if logging in as candidateEmail conflicts with an active session of a different user
   */
  checkConflict(candidateEmail) {
    if (!candidateEmail) return { hasConflict: false };
    const cleanCandidate = candidateEmail.toLowerCase().trim();
    const activeEmail = this.getActiveBrowserEmail();

    if (activeEmail && activeEmail.toLowerCase().trim() !== cleanCandidate) {
      return {
        hasConflict: true,
        activeEmail,
      };
    }
    return { hasConflict: false };
  }

  /**
   * Save an authenticated session for this tab and lock browser to this user
   */
  setSession(user, token) {
    if (!user || !token) return;
    try {
      const cleanEmail = (user.email || '').toLowerCase().trim();
      const userId = user._id || user.id || '';
      const role = user.role || 'customer';

      // 1. Tab-isolated session credentials
      sessionStorage.setItem(SESSION_TOKEN_KEY, token);
      sessionStorage.setItem(LEGACY_TOKEN_KEY, token);
      sessionStorage.setItem(SESSION_USER_KEY, JSON.stringify(user));
      sessionStorage.setItem(LEGACY_USER_KEY, JSON.stringify(user));

      // 2. Clear old legacy localStorage tokens to ensure new tabs cannot auto-login
      localStorage.removeItem(SESSION_TOKEN_KEY);
      localStorage.removeItem(LEGACY_TOKEN_KEY);
      localStorage.removeItem(SESSION_USER_KEY);
      localStorage.removeItem(LEGACY_USER_KEY);

      // 3. Register single active browser account
      localStorage.setItem(ACTIVE_ACCOUNT_EMAIL_KEY, cleanEmail);
      localStorage.setItem(ACTIVE_ACCOUNT_ID_KEY, userId);
      localStorage.setItem(ACTIVE_ACCOUNT_ROLE_KEY, role);

      // 4. Broadcast login success / switch to all other tabs
      const payload = {
        type: 'LOGIN_SUCCESS',
        email: cleanEmail,
        userId,
        timestamp: Date.now(),
      };
      this.broadcast(payload);
      localStorage.setItem(SWITCH_SYNC_KEY, JSON.stringify(payload));
    } catch (e) {
      console.error('Error saving session:', e);
    }
  }

  /**
   * Terminate all other tabs holding different user sessions
   */
  terminateOtherUserSessions(newUserEmail) {
    const cleanEmail = (newUserEmail || '').toLowerCase().trim();
    const payload = {
      type: 'FORCE_LOGOUT_DIFFERENT_USER',
      newUserEmail: cleanEmail,
      timestamp: Date.now(),
    };
    this.broadcast(payload);
    try {
      localStorage.setItem(SWITCH_SYNC_KEY, JSON.stringify(payload));
    } catch (e) {}
  }

  /**
   * Terminate session across this tab and broadcast to all open tabs
   */
  clearSession() {
    try {
      // 1. Clear this tab's sessionStorage
      sessionStorage.removeItem(SESSION_TOKEN_KEY);
      sessionStorage.removeItem(LEGACY_TOKEN_KEY);
      sessionStorage.removeItem(SESSION_USER_KEY);
      sessionStorage.removeItem(LEGACY_USER_KEY);
      sessionStorage.removeItem('pams_current_view');

      // 2. Clear browser-level active account lock and legacy tokens
      localStorage.removeItem(ACTIVE_ACCOUNT_EMAIL_KEY);
      localStorage.removeItem(ACTIVE_ACCOUNT_ID_KEY);
      localStorage.removeItem(ACTIVE_ACCOUNT_ROLE_KEY);
      localStorage.removeItem(SESSION_TOKEN_KEY);
      localStorage.removeItem(LEGACY_TOKEN_KEY);
      localStorage.removeItem(SESSION_USER_KEY);
      localStorage.removeItem(LEGACY_USER_KEY);
      localStorage.removeItem('pams_current_view');
      localStorage.removeItem('titan_cart');

      // 3. Broadcast logout to all other open tabs
      const timestamp = Date.now().toString();
      this.broadcast({ type: 'LOGOUT', timestamp });
      localStorage.setItem(LOGOUT_SYNC_KEY, timestamp);
    } catch (e) {
      console.error('Error clearing session:', e);
    }
  }
}

// Singleton session manager instance
export const sessionManager = new SessionManager();
export default sessionManager;

