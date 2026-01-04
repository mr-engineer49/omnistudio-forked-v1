
import { UsageStats, PlanType, FEATURE_ACCESS } from '../types';
import { authService } from './authService';

const USAGE_DB_KEY = 'omnistudio_usage_db';

const PLAN_LIMITS: Record<PlanType, number> = {
  'Free': 100,
  'Pro': 50000,
  'Enterprise': 1000000
};

export const usageService = {
  getStats: (): UsageStats => {
    const user = authService.getCurrentUser();
    if (!user) {
      return { used: 0, limit: 100, balance: 0, plan: 'Free' };
    }

    const db = JSON.parse(localStorage.getItem(USAGE_DB_KEY) || '{}');
    if (!db[user.id]) {
      const initial: UsageStats = { 
        used: 0, 
        limit: PLAN_LIMITS[user.plan] || 100, 
        balance: 0, 
        plan: user.plan 
      };
      db[user.id] = initial;
      localStorage.setItem(USAGE_DB_KEY, JSON.stringify(db));
      return initial;
    }
    
    // Sync plan limit just in case it changed in auth
    const stats = db[user.id];
    stats.plan = user.plan;
    stats.limit = PLAN_LIMITS[user.plan];
    return stats;
  },

  saveStats: (stats: UsageStats) => {
    const user = authService.getCurrentUser();
    if (!user) return;
    const db = JSON.parse(localStorage.getItem(USAGE_DB_KEY) || '{}');
    db[user.id] = stats;
    localStorage.setItem(USAGE_DB_KEY, JSON.stringify(db));
    window.dispatchEvent(new CustomEvent('usage-updated'));
  },

  trackUsage: (tokens: number): boolean => {
    const stats = usageService.getStats();
    const totalAvailable = stats.limit + stats.balance;
    
    if (stats.used + tokens > totalAvailable) {
      return false;
    }
    
    stats.used += tokens;
    usageService.saveStats(stats);
    return true;
  },

  topup: (amount: number) => {
    const stats = usageService.getStats();
    stats.balance += amount;
    usageService.saveStats(stats);
  },

  upgradePlan: (plan: PlanType) => {
    // 1. Update the user profile
    authService.updateUserPlan(plan);
    
    // 2. Update usage database
    const stats = usageService.getStats();
    stats.plan = plan;
    stats.limit = PLAN_LIMITS[plan];
    stats.used = 0; // Reset usage for the new plan cycle
    
    usageService.saveStats(stats);
    
    // 3. Force UI sync
    window.dispatchEvent(new CustomEvent('auth-changed'));
    window.dispatchEvent(new CustomEvent('usage-updated'));
  },

  isFeatureLocked: (feature: string): boolean => {
    const stats = usageService.getStats();
    if (stats.plan === 'Enterprise') return false;
    return !FEATURE_ACCESS[stats.plan].includes(feature);
  },

  getTokensRemaining: (): number => {
    const stats = usageService.getStats();
    return (stats.limit + stats.balance) - stats.used;
  }
};
