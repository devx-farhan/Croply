import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { apiGet, apiPost } from "@/lib/api";
import { deleteToken, getToken, setToken } from "@/lib/secure-store";
import { registerForPushNotificationsAsync, setupNotificationHandler } from "@/lib/notifications";

interface FarmerProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  profilePicUrl: string | null;
  locality: string;
  district: string;
  state: string;
  pincode: string;
}

interface LoginResponse {
  token: string;
  farmer: FarmerProfile;
}

interface AuthContextValue {
  farmer: FarmerProfile | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [farmer, setFarmer] = useState<FarmerProfile | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const pushTokenRef = useRef<string | null>(null);

  useEffect(() => {
    setupNotificationHandler();
    void (async () => {
      const stored = await getToken();
      if (!stored) {
        setIsLoading(false);
        return;
      }
      try {
        const payload = JSON.parse(atob(stored.split(".")[1]!)) as {
          sub: string;
          email: string;
        };
        setTokenState(stored);
        setFarmer({ id: payload.sub, email: payload.email } as FarmerProfile);
        try {
          const data = await apiGet<{ farmer: FarmerProfile }>("/api/v1/farmers/me");
          setFarmer(data.farmer);
        } catch (err) {
          console.warn("[auth] failed to refresh farmer profile", err);
        }
      } catch {
        await deleteToken();
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const login = async (email: string, password: string) => {
    const data = await apiPost<LoginResponse>("/api/v1/farmers/login", {
      email,
      password,
    });
    await setToken(data.token);
    setTokenState(data.token);
    setFarmer(data.farmer);
    registerForPushNotificationsAsync().then(async (pushToken) => {
      if (!pushToken) return;
      pushTokenRef.current = pushToken;
      try {
        await apiPost("/api/v1/notifications/register-token", { token: pushToken, platform: "android" });
      } catch (e) {
        console.error("[auth] registerToken error:", e);
      }
    }).catch(() => {});
  };

  const logout = async () => {
    if (pushTokenRef.current) {
      try {
        await apiPost("/api/v1/notifications/unregister-token", { token: pushTokenRef.current });
      } catch {}
      pushTokenRef.current = null;
    }
    await deleteToken();
    setTokenState(null);
    setFarmer(null);
  };

  return (
    <AuthContext.Provider value={{ farmer, token, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
