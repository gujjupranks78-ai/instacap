import { GoogleGenAI, Type } from "@google/genai";

// Assume API key is set in environment variables
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const generateCaptionFromImage = async (
  imageFile: File,
  length: 'short' | 'medium' | 'long',
  tone: string,
  includeEmojis: boolean
): Promise<{ caption: string, hashtags: string[] }> => {
  try {
    const imagePart = await fileToGenerativePart(imageFile);
    
    const prompt = `Generate a creative and engaging Instagram caption for this image. Follow these instructions:
- The caption should have a ${tone} tone.
- The caption's length should be ${length}.
- Provide between 3 and 5 relevant hashtags (without the '#' symbol).
- ${includeEmojis ? 'Sprinkle in a few relevant emojis naturally within the caption.' : 'Do not include any emojis in the caption.'}
- The caption should be upbeat and friendly.`;

    const textPart = {
      text: prompt,
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { parts: [imagePart, textPart] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            caption: {
              type: Type.STRING,
              description: "The creative and engaging Instagram caption."
            },
            hashtags: {
              type: Type.ARRAY,
              items: {
                type: Type.STRING,
                description: "A relevant hashtag, without the '#' symbol."
              },
              description: "An array of 3-5 relevant hashtags."
            }
          },
          required: ["caption", "hashtags"]
        }
      }
    });

    const text = response.text;

    if (!text) {
      if (response.promptFeedback?.blockReason) {
        throw new Error(`Request was blocked: ${response.promptFeedback.blockReason}. Please try a different image.`);
      }
      throw new Error("The AI returned an empty response. This might be due to a safety filter. Please try a different image.");
    }
    
    const result = JSON.parse(text);
    if (!result.caption || !result.hashtags) {
      throw new Error("The AI failed to generate a valid caption and hashtags. Please try again.");
    }
    return result;
  } catch (error) {
    console.error("Error generating caption:", error);
    if (error instanceof SyntaxError) {
      throw new Error("Failed to parse the AI's response. Please try again.");
    }
    throw new Error(error instanceof Error ? error.message : "Failed to generate caption. Please check the console for more details.");
  }
};
