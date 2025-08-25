import { GoogleGenAI } from "@google/genai";
import { POKER_COACH_PROMPT, GEMINI_MODEL } from '../constants';

if (!process.env.API_KEY) {
    console.warn("Gemini API key not found. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

interface StreamCoachingAdviceParams {
    base64Frame: string;
    onChunk: (chunk: string) => void;
    onError: (error: Error) => void;
    onComplete: () => void;
}

export async function streamCoachingAdvice({
    base64Frame,
    onChunk,
    onError,
    onComplete,
}: StreamCoachingAdviceParams): Promise<void> {
    if (!process.env.API_KEY) {
        onError(new Error("API key for Gemini is not configured."));
        return;
    }

    try {
        const imagePart = {
            inlineData: {
                mimeType: 'image/jpeg',
                data: base64Frame,
            },
        };

        const textPart = {
            text: POKER_COACH_PROMPT,
        };

        const responseStream = await ai.models.generateContentStream({
            model: GEMINI_MODEL,
            contents: { parts: [textPart, imagePart] },
        });

        for await (const chunk of responseStream) {
            onChunk(chunk.text);
        }
        onComplete();
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error) {
            onError(error);
        } else {
            onError(new Error("An unknown error occurred while analyzing the image."));
        }
    }
}
