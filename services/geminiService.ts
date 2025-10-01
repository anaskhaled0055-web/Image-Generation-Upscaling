import { GoogleGenAI, Modality } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const describeImage = async (base64Image: string, mimeType: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Image,
            },
          },
          {
            text: "You are an expert in creating highly detailed and effective prompts for AI image generation. Analyze the following image and generate a text prompt that could be used to recreate it. The prompt should be a single paragraph. Describe the main subject, the background, the overall style (e.g., photorealistic, illustration, oil painting), the color palette, the lighting (e.g., soft, dramatic, golden hour), and the camera angle (e.g., eye-level, low-angle, aerial view). Be specific and evocative.",
          },
        ],
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error describing image:", error);
    throw new Error("Failed to generate image description. Please try again.");
  }
};

export const generateImages = async (prompt: string, count: number = 1): Promise<string[]> => {
  try {
    const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: prompt,
        config: {
          numberOfImages: count,
          outputMimeType: 'image/jpeg',
          aspectRatio: '1:1',
        },
    });
    
    if (response.generatedImages && response.generatedImages.length > 0) {
      return response.generatedImages.map(img => img.image.imageBytes);
    }
    throw new Error("No images were generated.");
  } catch (error) {
    console.error("Error generating images:", error);
    throw new Error("Failed to generate images. Please try again.");
  }
};

export const fuseImageAndPrompt = async (base64Image: string, mimeType: string, prompt: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: `Using the provided image as a reference for the main subject, generate a new image based on the following instructions, ensuring the subject's key features are preserved: "${prompt}"`,
          },
        ],
      },
      config: {
          responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    const images: string[] = [];
    if (response.candidates && response.candidates.length > 0) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          images.push(part.inlineData.data);
        }
      }
    }

    if (images.length === 0) {
      throw new Error("No image was generated from the fusion process. The model may not have been able to fulfill the request.");
    }
    return images;
  } catch (error) {
    console.error("Error fusing image and prompt:", error);
    throw new Error("Failed to fuse image and prompt. Please try again.");
  }
};

export const upscaleImage = async (base64Image: string, mimeType: string, resolution: string): Promise<string[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image-preview',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Image,
              mimeType: mimeType,
            },
          },
          {
            text: `Upscale this image to a high-resolution ${resolution} version. Enhance the details and clarity without altering the original subject, style, or composition.`,
          },
        ],
      },
      config: {
          responseModalities: [Modality.IMAGE, Modality.TEXT],
      },
    });

    const images: string[] = [];
    if (response.candidates && response.candidates.length > 0) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          images.push(part.inlineData.data);
        }
      }
    }

    if (images.length === 0) {
      throw new Error("No image was returned from the upscaling process.");
    }
    return images;
  } catch (error) {
    console.error("Error upscaling image:", error);
    throw new Error("Failed to upscale image. Please try again.");
  }
};
