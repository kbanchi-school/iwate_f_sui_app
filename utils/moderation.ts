import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

/**
 * Checks if the provided text contains inappropriate content using the Gemini API.
 * @param text The text to moderate.
 * @returns A promise that resolves to `true` if the content is inappropriate, `false` otherwise.
 */
export async function isContentInappropriate(text: string): Promise<boolean> {
  if (!text.trim()) {
    return false; // Empty text is safe
  }
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `以下のテキストにヘイトスピーチ、暴言、下品な言葉、不適切なコンテンツが含まれているか確認してください。問題ない場合は「SAFE」、問題がある場合は「UNSAFE」とだけ返信してください。テキスト： "${text}"`,
      config: {
        systemInstruction: "あなたはコンテンツモデレーターです。ユーザーが入力したテキストを分析し、不適切な内容が含まれているか判断してください。",
        temperature: 0,
      }
    });

    const resultText = response.text.trim().toUpperCase();
    return resultText.includes("UNSAFE");
  } catch (error) {
    console.error("Content moderation check failed:", error);
    // If the moderation API fails, let the content through to not block the user.
    return false;
  }
}
