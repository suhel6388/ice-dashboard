import { createContext, useContext, useEffect, useState } from "react";
import { supabase_client } from "../../utils/supabaseClient";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadSession = async () => {
      const { data: { session } } = await supabase_client.auth.getSession();

      if (!active) return;

      if (session?.user) {
        setUser(session.user);

        const { data: profile } = await supabase_client
          .from("profiles")
          .select("role")
          .eq("id", session.user.id)
          .maybeSingle();

        if (active) setRole(profile?.role || null);
      } else {
        setUser(null);
        setRole(null);
      }

      if (active) setLoading(false);
    };

    loadSession();

    const { data: listener } = supabase_client.auth.onAuthStateChange(
      (_event, session) => {
        loadSession();
      }
    );

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, role, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}