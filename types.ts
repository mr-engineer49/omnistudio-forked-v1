
export enum AppTab {
  CHAT = 'chat',
  LIVE = 'live',
  IMAGINE = 'imagine',
  EDIT = 'edit',
  VISION = 'vision',
  VIDEO = 'video',
  AUDIO = 'audio',
  SETTINGS = 'settings'
}

export type ImageSize = '1K' | '2K' | '4K';
export type AspectRatio = '1:1' | '2:3' | '3:2' | '3:4' | '4:3' | '9:16' | '16:9' | '21:9';

export type PlanType = 'Free' | 'Pro' | 'Enterprise';

export interface UsageStats {
  used: number;
  limit: number; // Monthly quota
  balance: number; // Purchased/Top-up tokens
  plan: PlanType;
}

export interface VoiceConfig {
  name: string;
  value: string;
  description: string;
  icon: string;
}

export const VOICES: VoiceConfig[] = [
  { name: 'Zephyr', value: 'Zephyr', description: 'Warm & Friendly', icon: 'fa-sun' },
  { name: 'Puck', value: 'Puck', description: 'Energetic & Youthful', icon: 'fa-bolt' },
  { name: 'Charon', value: 'Charon', description: 'Deep & Resonant', icon: 'fa-mountain' },
  { name: 'Kore', value: 'Kore', description: 'Professional & Clear', icon: 'fa-briefcase' },
  { name: 'Fenrir', value: 'Fenrir', description: 'Strong & Bold', icon: 'fa-shield-halved' },
  { name: 'Aoede', value: 'Aoede', description: 'Bright & Melodic', icon: 'fa-music' },
  { name: 'Orpheus', value: 'Orpheus', description: 'Calm & Soothing', icon: 'fa-leaf' }
];

export const TOKEN_COSTS = {
  FLASH: 1,      // Basic chat, transcription, edit
  PRO: 10,       // Thinking, Search, Vision Pro
  IMAGE: 25,     // Pro Image Generation
  VIDEO: 250,    // High-fidelity Veo Video (Expensive to encourage Pro)
  LIVE: 15       // Live Audio per minute
};

export const FEATURE_ACCESS: Record<PlanType, string[]> = {
  'Free': [
    'chat:flash', 
    'audio:transcribe', 
    'image:edit'
  ],
  'Pro': [
    'chat:flash', 
    'chat:think', 
    'chat:search', 
    'chat:maps', 
    'audio:transcribe', 
    'audio:tts', 
    'image:edit', 
    'image:pro', 
    'video:veo', 
    'vision:pro', 
    'live:api'
  ],
  'Enterprise': ['*'] // Master Access
};
