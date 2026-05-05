import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { apiPost } from "@/lib/api";
import { deleteToken, getToken, setToken } from "@/lib/secure-store";
import { registerForPushNotificationsAsync, setupNotificationHandler } from "@/lib/notifications";

interface ExpertProfile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  qualification: string;
  domain: string;
  yearsOfExp: number;
  visitRate: number;
  profilePicUrl: string | null;
  locality: string;
  district: string;
  state: string;
  pincode: string;
}

interface LoginResponse {
  token: string;
  expert: ExpertProfile;
}

interface AuthContextValue {
  expert: ExpertProfile | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateExpert: (patch: Partial<ExpertProfile>) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [expert, setExpert] = useState<ExpertProfile | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const pushTokenRef = useRef<string | null>(null);

  useEffect(() => {
    setupNotificationHandler();
    getToken().then((stored) => {
      if (stored) {
        try {
          const payload = JSON.parse(atob(stored.split(".")[1]!)) as {
            sub: string;
            email: string;
          };
          setTokenState(stored);
          setExpert({ id: payload.sub, email: payload.email } as ExpertProfile);
        } catch {
          void deleteToken();
        }
      }
      setIsLoading(false);
    });
  }, []);

  const login = async (email: string, password: string) => {
    const data = await apiPost<LoginResponse>("/api/v1/experts/login", {
      email,
      password,
    });
    await setToken(data.token);
    setTokenState(data.token);
    setExpert(data.expert);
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

  const updateExpert = (patch: Partial<ExpertProfile>) => {
    setExpert((prev) => prev ? { ...prev, ...patch } : prev);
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
    setExpert(null);
  };

  return (
    <AuthContext.Provider value={{ expert, token, isLoading, login, logout, updateExpert }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
