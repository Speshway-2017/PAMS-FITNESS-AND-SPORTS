import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import api from "../lib/api";
import sessionManager from "../services/sessionManager";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => sessionManager.getCurrentUser());
  const [token, setToken] = useState(() => sessionManager.getAuthToken());
  const [isAuthenticated, setIsAuthenticated] = useState(() => sessionManager.isAuthenticated());
  const [loading, setLoading] = useState(false);

  // Validate the current session token with the backend
  const checkAuth = useCallback(async () => {
    const storedToken = sessionManager.getAuthToken();
    const storedUser = sessionManager.getCurrentUser();

    if (!storedUser || !storedToken || storedToken === "null" || storedToken === "undefined") {
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
      setLoading(false);
      return false;
    }

    // Set verified tab session
    setUser(storedUser);
    setToken(storedToken);
    setIsAuthenticated(true);

    // If token exists, attempt background profile sync
    try {
      const res = await api.get("/api/auth/me", {
        headers: {
          Authorization: `Bearer ${storedToken}`,
        },
      });

      const verifiedUser = res.data?.data?.user || res.data?.user;
      if (verifiedUser) {
        const mergedUser = storedUser?.origin && !verifiedUser.origin
          ? { ...verifiedUser, origin: storedUser.origin }
          : verifiedUser;
        setUser(mergedUser);
        setToken(storedToken);
        setIsAuthenticated(true);
        sessionManager.setSession(mergedUser, storedToken);
      }
    } catch (error) {
      if (error.response?.status === 401) {
        // Session invalid on server
        sessionManager.clearSession();
        setUser(null);
        setToken(null);
        setIsAuthenticated(false);
      } else {
        console.warn(
          "Session verification in background:",
          error.response?.data?.message || error.message,
        );
      }
    }

    setLoading(false);
    return true;
  }, []);

  // Validate session on initial mount / app startup
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Multi-tab session synchronization listener
  useEffect(() => {
    const unsubscribe = sessionManager.subscribe((event) => {
      if (!event) return;

      if (event.type === 'LOGOUT') {
        // If any tab logs out, all open tabs log out immediately
        setUser(null);
        setToken(null);
        setIsAuthenticated(false);
        window.location.hash = '';
        window.dispatchEvent(new CustomEvent('pams:session_logout'));
      } else if (event.type === 'FORCE_LOGOUT_DIFFERENT_USER') {
        // Another tab logged in as a different user -> terminate this tab
        const currentEmail = (user?.email || '').toLowerCase().trim();
        const incomingEmail = (event.newUserEmail || '').toLowerCase().trim();
        if (currentEmail && incomingEmail && currentEmail !== incomingEmail) {
          sessionManager.clearSession();
          setUser(null);
          setToken(null);
          setIsAuthenticated(false);
          window.location.hash = '';
          alert(`Session Terminated: Another user account (${event.newUserEmail}) has logged in on this browser. Simultaneous logins of different accounts are not permitted.`);
          window.dispatchEvent(new CustomEvent('pams:session_logout'));
        }
      } else if (event.type === 'ACTIVE_USER_CHANGED') {
        const currentEmail = (user?.email || '').toLowerCase().trim();
        const newEmail = (event.newEmail || '').toLowerCase().trim();
        if (currentEmail && newEmail && currentEmail !== newEmail) {
          sessionManager.clearSession();
          setUser(null);
          setToken(null);
          setIsAuthenticated(false);
          window.location.hash = '';
          window.dispatchEvent(new CustomEvent('pams:session_logout'));
        }
      }
    });

    return () => unsubscribe();
  }, [user]);

  // Login handler
  const login = async (email, password) => {
    try {
      const cleanEmail = (email || "").toLowerCase().trim();
      const cleanPass = (password || "").trim();

      // Check if a different user is currently active on another tab
      const conflict = sessionManager.checkConflict(cleanEmail);
      if (conflict.hasConflict) {
        // Disconnect previous account across all tabs to enforce single-user rule
        sessionManager.terminateOtherUserSessions(cleanEmail);
      }

      const res = await api.post("/api/auth/login", {
        email: cleanEmail,
        emailOrPhone: cleanEmail,
        password: cleanPass,
      });

      const loggedInUser = res.data?.data?.user || res.data?.user;
      const receivedToken = res.data?.data?.token || res.data?.token;

      if (loggedInUser && receivedToken) {
        sessionManager.setSession(loggedInUser, receivedToken);
        setToken(receivedToken);
        setUser(loggedInUser);
        setIsAuthenticated(true);

        return { success: true, user: loggedInUser, token: receivedToken };
      } else {
        return {
          success: false,
          message:
            res.data?.message || "Login failed. Please check your credentials.",
        };
      }
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        (error.response?.status === 401
          ? "Invalid email or password. Please verify your credentials."
          : "Unable to connect to login server. Please try again.");
      return { success: false, message: errorMsg };
    }
  };

  // Signup / Register handler
  const signup = async (userData) => {
    try {
      const cleanEmail = userData.email.toLowerCase().trim();
      const conflict = sessionManager.checkConflict(cleanEmail);
      if (conflict.hasConflict) {
        sessionManager.terminateOtherUserSessions(cleanEmail);
      }

      const res = await api.post("/api/auth/register", {
        name: userData.name.trim(),
        email: cleanEmail,
        phone: (userData.phone || "").trim(),
        password: userData.password.trim(),
      });

      const registeredUser = res.data?.data?.user || res.data?.user;
      const receivedToken = res.data?.data?.token || res.data?.token;

      if (registeredUser && receivedToken) {
        sessionManager.setSession(registeredUser, receivedToken);
        setToken(receivedToken);
        setUser(registeredUser);
        setIsAuthenticated(true);

        return { success: true, user: registeredUser, token: receivedToken };
      } else {
        return {
          success: false,
          message: res.data?.message || "Registration failed.",
        };
      }
    } catch (error) {
      const errorMsg =
        error.response?.data?.message ||
        "Registration error. Please check your information.";
      return { success: false, message: errorMsg };
    }
  };

  // Logout handler
  const logout = async () => {
    try {
      const activeToken = sessionManager.getAuthToken();
      if (activeToken) {
        await api.post("/api/auth/logout", {}, {
          headers: { Authorization: `Bearer ${activeToken}` }
        }).catch(() => {});
      }
    } catch (e) {
      console.warn("Backend logout notification warning:", e.message);
    }

    sessionManager.clearSession();
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
    window.location.hash = '';
    window.dispatchEvent(new CustomEvent('pams:session_logout'));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        token,
        setToken,
        isAuthenticated,
        setIsAuthenticated,
        loading,
        login,
        signup,
        logout,
        checkAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    const currentUser = typeof sessionManager !== 'undefined' ? sessionManager.getCurrentUser() : null;
    const currentToken = typeof sessionManager !== 'undefined' ? sessionManager.getAuthToken() : null;
    return {
      user: currentUser,
      token: currentToken,
      isAuthenticated: !!(currentUser && currentToken),
      loading: false,
      login: async () => ({ success: false }),
      signup: async () => ({ success: false }),
      logout: () => {},
      checkAuth: async () => false,
      setUser: () => {},
      setToken: () => {},
    };
  }
  return context;
};

export default AuthContext;
