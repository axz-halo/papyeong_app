import { GoogleGenerativeAI, Part } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY || "");

export async function analyzeWithGemini(
  systemPrompt: string,
  userPrompt: string,
  imageBase64Array: { data: string; mediaType: string }[]
): Promise<string> {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: systemPrompt,
  });

  const imageParts: Part[] = imageBase64Array.map((img) => ({
    inlineData: {
      mimeType: img.mediaType,
      data: img.data,
    },
  }));

  const result = await model.generateContent([
    ...imageParts,
    { text: userPrompt },
  ]);

  const response = result.response;
  return response.text();
}

export async function fetchImageAsBase64(
  url: string
): Promise<{ data: string; mediaType: string }> {
  const response = await fetch(url);
  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const base64 = buffer.toString("base64");

  const contentType = response.headers.get("content-type") || "image/jpeg";

  return {
    data: base64,
    mediaType: contentType,
  };
}
