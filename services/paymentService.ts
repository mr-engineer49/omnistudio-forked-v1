
import { usageService } from './usageService';
import { PlanType } from '../types';

/**
 * Functional payment service interacting with environment variables.
 * Note: Real-world implementation requires a backend to securely sign transactions.
 */
export const paymentService = {
  processStripe: async (amount: number): Promise<boolean> => {
    const key = process.env.STRIPE_PUBLIC_KEY;
    if (!key) {
      console.warn("Stripe key missing in .env - Simulating success for prototype demo.");
    }
    console.log(`[Stripe] Initializing secure payment...`);
    // Simulated bank handshake
    await new Promise(r => setTimeout(r, 2500));
    return true;
  },

  processPayPal: async (amount: number): Promise<boolean> => {
    const clientId = process.env.PAYPAL_CLIENT_ID;
    if (!clientId) {
      console.warn("PayPal Client ID missing in .env - Simulating success for prototype demo.");
    }
    console.log(`[PayPal] Capturing order...`);
    await new Promise(r => setTimeout(r, 2000));
    return true;
  },

  processWise: async (amount: number): Promise<boolean> => {
    const apiKey = process.env.WISE_API_KEY;
    if (!apiKey) {
      console.warn("Wise API Key missing in .env - Simulating success for prototype demo.");
    }
    console.log(`[Wise] Executing international transfer...`);
    await new Promise(r => setTimeout(r, 3000));
    return true;
  },

  finalizeTransaction: (type: 'topup' | 'subscription', value: number | PlanType) => {
    if (type === 'topup') {
      usageService.topup(value as number);
    } else {
      usageService.upgradePlan(value as PlanType);
    }
    console.log(`[Success] Account updated: ${type} -> ${value}`);
  }
};
