
import { GoogleGenAI, Type, Modality, GenerateContentResponse } from "@google/genai";
import { AspectRatio, ImageSize } from "../types";

// Base64 encoding/decoding helpers
export function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decode(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

// Manual decoding for raw PCM audio data as required by Gemini Live/TTS APIs.
export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

async function handleApiError(error: any) {
  const message = error?.message || String(error);
  if (message.includes("Requested entity was not found") || message.includes("Permission denied")) {
    console.warn("API Key issue detected, re-prompting key selection...");
    await (window as any).aistudio.openSelectKey();
    return true;
  }
  return false;
}

export const geminiService = {
  ensureKey: async (): Promise<boolean> => {
    const hasKey = await (window as any).aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await (window as any).aistudio.openSelectKey();
    }
    return true;
  },

  // Chat with Thinking, Search, or Maps Grounding
  chat: async (prompt: string, options: { 
    useThinking?: boolean; 
    useSearch?: boolean; 
    useMaps?: boolean; 
    location?: { lat: number, lng: number } 
  }): Promise<{ text: string, sources?: any[] }> => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      let model = 'gemini-3-flash-preview'; 
      let config: any = {};

      if (options.useThinking) {
        model = 'gemini-3-pro-preview';
        config.thinkingConfig = { thinkingBudget: 32768 };
      } else if (options.useSearch) {
        model = 'gemini-3-flash-preview';
        config.tools = [{ googleSearch: {} }];
      } else if (options.useMaps) {
        // Maps grounding is only supported in Gemini 2.5 series models.
        model = 'gemini-2.5-flash-preview';
        config.tools = [{ googleMaps: {} }];
        if (options.location) {
          config.toolConfig = { retrievalConfig: { latLng: { latitude: options.location.lat, longitude: options.location.lng } } };
        }
      }

      const response = await ai.models.generateContent({
        model,
        contents: prompt,
        config
      });

      return { 
        text: response.text || '', 
        sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks 
      };
    } catch (err) {
      if (await handleApiError(err)) return geminiService.chat(prompt, options);
      throw err;
    }
  },

  // Image Generation (Pro)
  generateImagePro: async (prompt: string, aspectRatio: AspectRatio, size: ImageSize): Promise<string> => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-image-preview',
        contents: { parts: [{ text: prompt }] },
        config: { imageConfig: { aspectRatio, imageSize: size } }
      });

      const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
      if (part?.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
      throw new Error('No image returned');
    } catch (err) {
      if (await handleApiError(err)) return geminiService.generateImagePro(prompt, aspectRatio, size);
      throw err;
    }
  },

  // Image Editing
  editImage: async (base64Image: string, mimeType: string, prompt: string): Promise<string> => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ inlineData: { data: base64Image, mimeType } }, { text: prompt }]
        }
      });
      const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
      if (part?.inlineData) return `data:image/png;base64,${part.inlineData.data}`;
      throw new Error('Edit failed');
    } catch (err) {
      if (await handleApiError(err)) return geminiService.editImage(base64Image, mimeType, prompt);
      throw err;
    }
  },

  // Media Analysis (Gemini 3 Pro)
  analyzeMedia: async (base64: string, mimeType: string, prompt: string): Promise<string> => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: {
          parts: [{ inlineData: { data: base64, mimeType } }, { text: prompt }]
        }
      });
      return response.text || 'Analysis empty';
    } catch (err) {
      if (await handleApiError(err)) return geminiService.analyzeMedia(base64, mimeType, prompt);
      throw err;
    }
  },

  // Video Generation (Veo)
  generateVideo: async (
    prompt: string, 
    aspectRatio: '16:9' | '9:16', 
    sourceImage?: { data: string, mimeType: string },
    onStatus?: (status: string) => void
  ): Promise<string> => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const payload: any = {
        model: 'veo-3.1-fast-generate-preview',
        prompt,
        config: { numberOfVideos: 1, resolution: '720p', aspectRatio }
      };
      if (sourceImage) {
        payload.image = { imageBytes: sourceImage.data, mimeType: sourceImage.mimeType };
      }

      const statusCycle = [
        "Analyzing cinematic spatial context...",
        "Synthesizing motion vectors and neural consistency...",
        "Optimizing temporal coherence and lighting...",
        "Applying high-fidelity rendering passes...",
        "Finalizing bitstream for production delivery..."
      ];
      let statusIdx = 0;

      if (onStatus) onStatus("Initializing Veo 3.1 Neural Network...");

      let operation = await ai.models.generateVideos(payload);
      
      while (!operation.done) {
        if (onStatus) {
          onStatus(statusCycle[statusIdx % statusCycle.length]);
          statusIdx++;
        }
        await new Promise(r => setTimeout(r, 10000));
        operation = await ai.operations.getVideosOperation({ operation });
      }

      if (onStatus) onStatus("Optimizing and fetching cinematic asset...");
      
      const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
      const res = await fetch(`${uri}&key=${process.env.API_KEY}`);
      if (!res.ok) {
        if (res.status === 403 || res.status === 404) {
          await (window as any).aistudio.openSelectKey();
          return geminiService.generateVideo(prompt, aspectRatio, sourceImage, onStatus);
        }
        throw new Error(`Fetch failed: ${res.status}`);
      }
      const blob = await res.blob();
      return URL.createObjectURL(blob);
    } catch (err) {
      if (await handleApiError(err)) return geminiService.generateVideo(prompt, aspectRatio, sourceImage, onStatus);
      throw err;
    }
  },

  // TTS
  textToSpeech: async (text: string, voice: string): Promise<AudioBuffer> => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } }
        }
      });
      const data = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      return await decodeAudioData(decode(data!), ctx, 24000, 1);
    } catch (err) {
      if (await handleApiError(err)) return geminiService.textToSpeech(text, voice);
      throw err;
    }
  },

  // Audio Transcription
  transcribe: async (base64: string, mimeType: string): Promise<string> => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: { parts: [{ inlineData: { data: base64, mimeType } }, { text: "Transcribe this audio exactly." }] }
      });
      return response.text || '';
    } catch (err) {
      if (await handleApiError(err)) return geminiService.transcribe(base64, mimeType);
      throw err;
    }
  }
};
