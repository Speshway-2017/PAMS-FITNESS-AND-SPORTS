import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import api from "../lib/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("pams_current_user") || localStorage.getItem("titan_user");
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem("pams_auth_token") || localStorage.getItem("titan_token") || null;
    } catch (e) {
      return null;
    }
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      const t = localStorage.getItem("pams_auth_token") || localStorage.getItem("titan_token");
      return !!(t && t !== "null" && t !== "undefined");
    } catch (e) {
      return false;
    }
  });
  const [loading, setLoading] = useState(false);

  // Validate the current session token with the backend
  const checkAuth = useCallback(async () => {
    const storedToken = localStorage.getItem("pams_auth_token") || localStorage.getItem("titan_token");
    const storedUser = localStorage.getItem("pams_current_user") || localStorage.getItem("titan_user");

    if (!storedUser && (!storedToken || storedToken === "null" || storedToken === "undefined")) {
      setUser(null);
      setToken(null);
      setIsAuthenticated(false);
      setLoading(false);
      return false;
    }

    // Immediately restore cached session so page refresh retains active state without flashing or redirecting
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        setUser(parsed);
        setToken(storedToken || `session-${parsed.role || 'user'}`);
        setIsAuthenticated(true);
      } catch (e) {}
    }

    // If token exists, attempt background profile sync
    if (storedToken && storedToken !== "null" && storedToken !== "undefined" && !storedToken.startsWith("mock-") && !storedToken.startsWith("offline-")) {
      try {
        const res = await api.get("/api/auth/me", {
          headers: {
            Authorization: `Bearer ${storedToken}`,
          },
        });

        const verifiedUser = res.data?.data?.user || res.data?.user;
        if (verifiedUser) {
          setUser(verifiedUser);
          setToken(storedToken);
          setIsAuthenticated(true);
          localStorage.setItem("pams_current_user", JSON.stringify(verifiedUser));
          localStorage.setItem("titan_user", JSON.stringify(verifiedUser));
          localStorage.setItem("pams_auth_token", storedToken);
          localStorage.setItem("titan_token", storedToken);
        }
      } catch (error) {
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

  // Login handler
  const login = async (email, password) => {
    try {
      const cleanEmail = (email || "").toLowerCase().trim();
      const cleanPass = (password || "").trim();

      const res = await api.post("/api/auth/login", {
        email: cleanEmail,
        emailOrPhone: cleanEmail,
        password: cleanPass,
      });

      const loggedInUser = res.data?.data?.user || res.data?.user;
      const receivedToken = res.data?.data?.token || res.data?.token;

      if (loggedInUser && receivedToken) {
        localStorage.setItem("titan_token", receivedToken);
        localStorage.setItem("pams_auth_token", receivedToken);
        localStorage.setItem("titan_user", JSON.stringify(loggedInUser));
        localStorage.setItem("pams_current_user", JSON.stringify(loggedInUser));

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
      const cleanEmail = (email || "").toLowerCase().trim();
      const cleanPass = (password || "").trim();

      // Offline / network fallback for standard demo accounts or updated custom passwords if backend unreachable
      const customPass = localStorage.getItem("titan_user_custom_pass_" + cleanEmail);
      if (!error.response && (cleanPass === "Abhinani@4154" || (customPass && cleanPass === customPass))) {
        let fallbackRole = "customer";
        let fallbackName = "Alex Mercer";
        if (
          cleanEmail === "abhigangamolla@gmail.com" ||
          cleanEmail === "abhinani@gmail.com"
        ) {
          fallbackRole = "superadmin";
          fallbackName = "Abhishek G (Super Admin)";
        } else if (
          cleanEmail === "gymadmin@titangym.com" ||
          cleanEmail === "admin@titangym.com"
        ) {
          fallbackRole = "admin";
          fallbackName = "Gym Admin Vikram";
        } else if (cleanEmail === "receptionist@titangym.com") {
          fallbackRole = "receptionist";
          fallbackName = "Priya Sharma (Receptionist)";
        } else if (cleanEmail === "trainer@titangym.com") {
          fallbackRole = "trainer";
          fallbackName = "Coach Marcus Vance";
        } else if (cleanEmail === "customer@titangym.com") {
          fallbackRole = "customer";
          fallbackName = "Alex Mercer";
        }
        const fallbackUser = {
          _id: "offline_" + fallbackRole,
          name: fallbackName,
          email: cleanEmail,
          role: fallbackRole,
          membershipStatus: "vip",
          currentPlan: "Active Plan",
          status: "active",
        };
        const fallbackToken = "offline-jwt-token-" + fallbackRole;
        localStorage.setItem("titan_token", fallbackToken);
        localStorage.setItem("pams_auth_token", fallbackToken);
        localStorage.setItem("titan_user", JSON.stringify(fallbackUser));
        localStorage.setItem("pams_current_user", JSON.stringify(fallbackUser));
        setToken(fallbackToken);
        setUser(fallbackUser);
        setIsAuthenticated(true);
        return { success: true, user: fallbackUser, token: fallbackToken };
      }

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
      const res = await api.post("/api/auth/register", {
        name: userData.name.trim(),
        email: userData.email.toLowerCase().trim(),
        phone: (userData.phone || "").trim(),
        password: userData.password.trim(),
      });

      const registeredUser = res.data?.data?.user || res.data?.user;
      const receivedToken = res.data?.data?.token || res.data?.token;

      if (registeredUser && receivedToken) {
        localStorage.setItem("titan_token", receivedToken);
        localStorage.setItem("pams_auth_token", receivedToken);
        localStorage.setItem("titan_user", JSON.stringify(registeredUser));
        localStorage.setItem("pams_current_user", JSON.stringify(registeredUser));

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
  const logout = () => {
    try {
      localStorage.removeItem("titan_token");
      localStorage.removeItem("titan_user");
      localStorage.removeItem("titan_cart");
      localStorage.removeItem("pams_auth_token");
      localStorage.removeItem("pams_current_user");
      sessionStorage.removeItem("titan_token");
      sessionStorage.removeItem("titan_user");
    } catch (e) {
      console.error("Error during logout:", e);
    }
    setUser(null);
    setToken(null);
    setIsAuthenticated(false);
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
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export default AuthContext;
