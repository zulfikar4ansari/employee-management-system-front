import { createContext, useContext, useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null); // {mobile, employeeId, role}

  const loadFromStorage = () => {
    const token = localStorage.getItem("accessToken");
    if (!token) return setUser(null);

    try {
      const decoded = jwtDecode(token);
      setUser({
        mobile: decoded.sub,
        employeeId: decoded.employeeId,
        role: decoded.role,
      });
    } catch (e) {
      setUser(null);
    }
  };

  useEffect(() => {
    loadFromStorage();
  }, []);

  const login = (accessToken) => {
    localStorage.setItem("accessToken", accessToken);
    loadFromStorage();
  };

  const logout = () => {
    localStorage.removeItem("accessToken");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
