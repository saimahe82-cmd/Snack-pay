// Local API client. Same call surface as the supabase-js calls this app makes,
// backed by the Node server in /server (see server/index.mjs).
const BASE: string = (import.meta.env.VITE_API_URL as string | undefined) || "";

const TOKEN_KEY = "snackhub-token";

type Session = { access_token: string; user: { id: string; email: string } } | null;
type ApiError = { message: string } | null;

type Listener = (event: string, session: Session) => void;
const listeners = new Set<Listener>();
let currentSession: Session = null;

const getToken = () => (typeof localStorage === "undefined" ? null : localStorage.getItem(TOKEN_KEY));

const emit = (event: string, session: Session) => {
  currentSession = session;
  listeners.forEach((listener) => listener(event, session));
};

const setSession = (session: Session) => {
  if (session) localStorage.setItem(TOKEN_KEY, session.access_token);
  else localStorage.removeItem(TOKEN_KEY);
  emit(session ? "SIGNED_IN" : "SIGNED_OUT", session);
};

// Fetch with auth attached; throws { message } on non-2xx.
async function api(path: string, init?: RequestInit): Promise<any> {
  const token = getToken();
  const res = await fetch(BASE + path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  return body;
}

// Query builder: only the chains this app uses.
function from(table: string) {
  const state = {
    filters: [] as [string, string][],
    order: null as { column: string; ascending: boolean } | null,
    limit: null as number | null,
    single: false,
    insert: null as Record<string, unknown> | null,
  };

  const exec = async (): Promise<{ data: any; error: ApiError }> => {
    try {
      if (state.insert) {
        const data = await api(`/api/${table}`, {
          method: "POST",
          body: JSON.stringify(state.insert),
        });
        return { data, error: null };
      }
      const qs = new URLSearchParams();
      state.filters.forEach(([column, value]) => qs.set(column, value));
      if (state.order) {
        qs.set("order", state.order.column);
        qs.set("ascending", String(state.order.ascending));
      }
      if (state.limit != null) qs.set("limit", String(state.limit));
      const rows = await api(`/api/${table}?${qs}`);
      return { data: state.single ? rows[0] ?? null : rows, error: null };
    } catch (err) {
      return {
        data: state.single ? null : [],
        error: { message: (err as Error)?.message || "Request failed" },
      };    }
  };

  const builder: any = {
    select: () => builder,
    insert: (row: Record<string, unknown>) => ((state.insert = row), builder),
    eq: (column: string, value: unknown) => (state.filters.push([column, String(value)]), builder),
    order: (column: string, opts?: { ascending?: boolean }) => (
      (state.order = { column, ascending: opts?.ascending ?? true }), builder
    ),
    limit: (n: number) => ((state.limit = n), builder),
    maybeSingle: () => ((state.single = true), builder),
    then: (onFulfilled?: any, onRejected?: any) => exec().then(onFulfilled, onRejected),
  };
  return builder;
}

const auth = {
  onAuthStateChange(callback: Listener) {
    listeners.add(callback);
    return { data: { subscription: { unsubscribe: () => listeners.delete(callback) } } };
  },

  async getSession(): Promise<{ data: { session: Session } }> {
    if (!getToken()) return { data: { session: null } };
    try {
      const { session } = await api("/api/auth/session");
      if (!session) setSession(null);
      else currentSession = { ...session, access_token: getToken() as string };
      return { data: { session: currentSession } };
    } catch {
      setSession(null);
      return { data: { session: null } };
    }
  },

  async signInWithPassword({ email, password }: { email: string; password: string }) {
    try {
      const { session } = await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setSession(session);
      return { data: { session }, error: null };
    } catch (err) {
      return { data: { session: null }, error: { message: (err as Error).message } };
    }
  },

  async signUp({ email, password }: { email: string; password: string }) {
    try {
      const { session } = await api("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setSession(session);
      return { data: { session }, error: null };
    } catch (err) {
      return { data: { session: null }, error: { message: (err as Error).message } };
    }
  },

  async signOut() {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } finally {
      setSession(null);
    }
  },
};

export const supabase = { from, auth };
