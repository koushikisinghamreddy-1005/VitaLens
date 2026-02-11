
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { ScanType, ScanResult, Language, User } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

let currentSource: AudioBufferSourceNode | null = null;
let audioContext: AudioContext | null = null;

function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer, data.byteOffset, data.byteLength / 2);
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

export const analyzeHealthImage = async (
  base64Image: string,
  type: ScanType,
  lang: Language,
  user: User
): Promise<ScanResult> => {
  const langMap: Record<Language, string> = {
    en: "English", es: "Spanish", hi: "Hindi", fr: "French", de: "German", te: "Telugu"
  };
  const targetLang = langMap[lang];

  let taskDescription = "";
  if (type === 'meal') {
    taskDescription = "Analyze this image of a meal. Identify items, estimate weights, and provide nutritional breakdown.";
  } else if (type === 'label') {
    taskDescription = "Analyze this nutrition label. Extract ingredients, check for additives, and evaluate healthiness based on the user's profile.";
  } else {
    taskDescription = "This is a product barcode or packaging. Identify the product and provide nutritional information if visible.";
  }

  const systemInstruction = `You are a professional nutrition expert.
  Task: ${taskDescription}
  
  CRITICAL: You MUST provide all text values in ${targetLang.toUpperCase()} script.
  - Translate "summary", "title", "micronutrients", "identifiedItems", "healthyImprovements", and "portionGuidance" fully into ${targetLang}.
  
  User Profile:
  - Goal: ${user.goal}
  - Conditions: ${user.healthConditions?.join(', ')}
  - Allergies: ${user.allergies}`;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: {
      parts: [
        { inlineData: { mimeType: "image/jpeg", data: base64Image } },
        { text: `${systemInstruction}\nReturn the analysis as a JSON object strictly following the required schema.` }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          summary: { type: Type.STRING },
          totalWeight: { type: Type.STRING },
          totalMacros: { type: Type.STRING },
          healthStatus: { type: Type.STRING, enum: ['recommended', 'warning', 'neutral'] },
          allergens: { type: Type.ARRAY, items: { type: Type.STRING } },
          micronutrients: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                label: { type: Type.STRING },
                value: { type: Type.STRING }
              }
            }
          },
          identifiedItems: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                weight: { type: Type.STRING },
                calories: { type: Type.STRING },
                macros: { type: Type.STRING }
              }
            }
          },
          healthyImprovements: { type: Type.ARRAY, items: { type: Type.STRING } },
          portionGuidance: { type: Type.STRING },
          nutrients: {
            type: Type.OBJECT,
            properties: {
              calories: { type: Type.STRING },
              protein: { type: Type.STRING },
              carbs: { type: Type.STRING },
              fats: { type: Type.STRING }
            }
          }
        },
        required: ["title", "summary", "totalWeight", "totalMacros", "healthStatus", "allergens", "micronutrients", "identifiedItems", "healthyImprovements", "portionGuidance", "nutrients"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
};

export const stopSpeech = () => {
  if (currentSource) {
    try {
      currentSource.stop();
    } catch (e) {}
    currentSource = null;
  }
};

export const playSpeech = async (text: string, lang: Language, onEnd?: () => void) => {
  stopSpeech();
  
  try {
    const langMap: Record<Language, string> = {
      en: "English", es: "Spanish", hi: "Hindi", fr: "French", de: "German", te: "Telugu"
    };

    const ttsAi = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const response = await ttsAi.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `Read this analysis text clearly in ${langMap[lang]}. Read exactly what is written: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { 
              voiceName: (lang === 'hi' || lang === 'te') ? 'Kore' : 'Zephyr' 
            },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!base64Audio) {
      if (onEnd) onEnd();
      return;
    }

    if (!audioContext) {
      audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    
    if (audioContext.state === 'suspended') {
      await audioContext.resume();
    }

    const audioBuffer = await decodeAudioData(
      decode(base64Audio),
      audioContext,
      24000,
      1
    );

    const source = audioContext.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContext.destination);
    
    source.onended = () => {
      if (currentSource === source) {
        currentSource = null;
        if (onEnd) onEnd();
      }
    };

    currentSource = source;
    source.start(0);
  } catch (error) {
    console.error("Audio Error:", error);
    if (onEnd) onEnd();
  }
};
