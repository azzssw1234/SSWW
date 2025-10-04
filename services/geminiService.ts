
import { GoogleGenAI } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const videoLoadingMessages = [
    "جارٍ إعداد مشهد الفيديو...",
    "يتم الآن تصيير الإطارات الأولى...",
    "تطبيق المؤثرات البصرية...",
    "الذكاء الاصطناعي يعمل بسحره...",
    "اللمسات الأخيرة على الفيديو الخاص بك...",
    "اكتمل التجميع تقريبًا..."
];

/**
 * Generates an image using the Gemini API.
 * @param prompt The text prompt to generate the image from.
 * @returns A promise that resolves to a base64 data URL of the generated image.
 */
export const generateImage = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/jpeg',
                aspectRatio: '16:9',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        } else {
            throw new Error("لم يتم إنشاء أي صور. قد يكون المحتوى غير مسموح به.");
        }
    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("فشل إنشاء الصورة. يرجى التحقق من الوصف والمحاولة مرة أخرى.");
    }
};

/**
 * Generates a video using the Gemini API, with polling for completion.
 * @param prompt The text prompt to generate the video from.
 * @param setLoadingMessage A callback to update the loading message in the UI.
 * @returns A promise that resolves to an object URL for the generated video.
 */
export const generateVideo = async (prompt: string, setLoadingMessage: (message: string) => void): Promise<string> => {
    try {
        let operation = await ai.models.generateVideos({
            model: 'veo-2.0-generate-001',
            prompt: prompt,
            config: {
                numberOfVideos: 1,
            }
        });

        let messageIndex = 0;
        setLoadingMessage(videoLoadingMessages[messageIndex]);

        while (!operation.done) {
            await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
            
            messageIndex = (messageIndex + 1) % videoLoadingMessages.length;
            setLoadingMessage(videoLoadingMessages[messageIndex]);

            operation = await ai.operations.getVideosOperation({ operation: operation });
        }
        
        if (operation.response?.generatedVideos && operation.response.generatedVideos.length > 0) {
            const downloadLink = operation.response.generatedVideos[0].video?.uri;
            if (!downloadLink) {
                throw new Error("رابط تنزيل الفيديو غير موجود في الاستجابة.");
            }
            
            setLoadingMessage("جاري تحميل الفيديو المكتمل...");

            // The API key must be appended to the download URL
            const videoResponse = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
            if (!videoResponse.ok) {
                throw new Error(`فشل تحميل الفيديو: ${videoResponse.statusText}`);
            }
            
            const videoBlob = await videoResponse.blob();
            return URL.createObjectURL(videoBlob);
        } else {
             throw new Error("لم يتم إنشاء أي فيديوهات. قد يكون المحتوى غير مسموح به.");
        }

    } catch (error) {
        console.error("Error generating video:", error);
        throw new Error(error instanceof Error ? error.message : "فشل إنشاء الفيديو. يرجى المحاولة مرة أخرى.");
    }
};
