import { create } from 'zustand';

export const useAppStore = create((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  activeCustomerId: null,
  isMounted: false,
  darkMode: false,

  toggleDarkMode: () => set((state) => {
    const nextVal = !state.darkMode;
    if (typeof window !== 'undefined') {
      localStorage.setItem('dark_mode', String(nextVal));
      if (nextVal) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
    return { darkMode: nextVal };
  }),

  login: (user, token) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_user', JSON.stringify(user));
      localStorage.setItem('auth_token', token);
    }
    set({ user, token, isAuthenticated: true });
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_user');
      localStorage.removeItem('auth_token');
    }
    set({ user: null, token: null, isAuthenticated: false, activeCustomerId: null });
  },

  setActiveCustomerId: (id) => set({ activeCustomerId: id }),
  setMounted: () => set({ isMounted: true }),
}));

// Helper to synchronize store with local storage upon mounting
export function useSyncAuth() {
  const login = useAppStore((state) => state.login);
  const logout = useAppStore((state) => state.logout);
  const setMounted = useAppStore((state) => state.setMounted);

  return () => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('auth_user');
      const storedToken = localStorage.getItem('auth_token');
      if (storedUser && storedToken) {
        try {
          login(JSON.parse(storedUser), storedToken);
        } catch (e) {
          logout();
        }
      }

      const storedDark = localStorage.getItem('dark_mode');
      if (storedDark === 'true') {
        useAppStore.setState({ darkMode: true });
        document.documentElement.classList.add('dark');
      } else {
        useAppStore.setState({ darkMode: false });
        document.documentElement.classList.remove('dark');
      }
    }
    setMounted();
  };
}
