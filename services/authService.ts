
import { PlanType } from '../types';

export interface User {
  id: string;
  email: string;
  name: string;
  plan: PlanType;
}

const USERS_KEY = 'omnistudio_users_db';
const SESSION_KEY = 'omnistudio_session';

export const authService = {
  getUsers: (): User[] => {
    const stored = localStorage.getItem(USERS_KEY);
    return stored ? JSON.parse(stored) : [];
  },

  getCurrentUser: (): User | null => {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  },

  register: async (name: string, email: string, password: string): Promise<User> => {
    // Artificial delay
    await new Promise(r => setTimeout(r, 1000));
    
    const users = authService.getUsers();
    if (users.find(u => u.email === email)) {
      throw new Error("Email already registered");
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      email,
      plan: 'Free'
    };

    localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));
    authService.setSession(newUser);
    return newUser;
  },

  login: async (email: string, password: string): Promise<User> => {
    await new Promise(r => setTimeout(r, 1000));
    
    const users = authService.getUsers();
    const user = users.find(u => u.email === email);
    
    // In a real app, you'd verify password hash here
    if (!user || password !== 'password123') { // Simple mock password for demo
       if (!user) throw new Error("User not found");
       throw new Error("Invalid password (use 'password123')");
    }

    authService.setSession(user);
    return user;
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY);
    window.dispatchEvent(new CustomEvent('auth-changed'));
  },

  setSession: (user: User) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    window.dispatchEvent(new CustomEvent('auth-changed'));
  },

  updateUserPlan: (plan: PlanType) => {
    const user = authService.getCurrentUser();
    if (!user) return;
    
    const updatedUser = { ...user, plan };
    authService.setSession(updatedUser);
    
    const users = authService.getUsers();
    const updatedUsers = users.map(u => u.id === user.id ? updatedUser : u);
    localStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
  }
};
