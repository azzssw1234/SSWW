
import React, { useState, useCallback } from 'react';
import { OutputType } from './types';
import { generateImage, generateVideo } from './services/geminiService';
import { LoadingSpinner } from './components/LoadingSpinner';

// Helper component for the header
const Header: React.FC = () => (
  <header className="text-center p-4 md:p-6">
    <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-teal-300">
      منشئ المحتوى التعليمي بالذكاء الاصطناعي
    </h1>
    <p className="text-gray-400 mt-2">
      حوّل أفكارك التعليمية إلى صور وفيديوهات جذابة
    </p>
  </header>
);

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [outputType, setOutputType] = useState<OutputType>('image');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingMessage, setLoadingMessage] = useState<string>('');
  const [generatedContent, setGeneratedContent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      setError('الرجاء إدخال وصف لإنشاء المحتوى.');
      return;
    }

    setIsLoading(true);
    setGeneratedContent(null);
    setError(null);

    try {
      if (outputType === 'image') {
        setLoadingMessage('جاري إنشاء الصورة...');
        const imageUrl = await generateImage(prompt);
        setGeneratedContent(imageUrl);
      } else {
        setLoadingMessage('جاري تهيئة طلب الفيديو...');
        const videoUrl = await generateVideo(prompt, setLoadingMessage);
        setGeneratedContent(videoUrl);
      }
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.'
      );
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  }, [prompt, outputType]);

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-4">
      <div className="w-full max-w-4xl mx-auto">
        <Header />
        <main className="mt-6">
          <div className="bg-gray-800/50 backdrop-blur-sm p-6 rounded-2xl border border-gray-700 shadow-2xl shadow-blue-500/10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Controls Column */}
              <div className="md:col-span-1 flex flex-col space-y-6">
                <div>
                  <label className="block text-lg font-medium text-gray-300 mb-2">1. اختر النوع</label>
                  <div className="flex bg-gray-700/60 rounded-lg p-1">
                    <button
                      onClick={() => setOutputType('image')}
                      className={`w-full py-2 rounded-md transition-colors text-sm font-semibold ${outputType === 'image' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-600/50'}`}
                    >
                      صورة
                    </button>
                    <button
                      onClick={() => setOutputType('video')}
                      className={`w-full py-2 rounded-md transition-colors text-sm font-semibold ${outputType === 'video' ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-600/50'}`}
                    >
                      فيديو
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="prompt" className="block text-lg font-medium text-gray-300 mb-2">2. أدخل الوصف</label>
                  <textarea
                    id="prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={
                      outputType === 'image'
                        ? 'مثال: رسم توضيحي لبركان ينفجر مع تسميات للحمم والرماد'
                        : 'مثال: فيديو قصير يوضح دورة حياة الفراشة'
                    }
                    className="w-full h-48 p-3 bg-gray-700/60 border border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-shadow resize-none"
                    disabled={isLoading}
                  />
                </div>

                <button
                  onClick={handleGenerate}
                  disabled={isLoading || !prompt}
                  className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-teal-500 text-white font-bold rounded-lg hover:from-blue-700 hover:to-teal-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all transform hover:scale-105 shadow-lg"
                >
                  {isLoading ? '... جاري الإنشاء' : '✨ إنشاء المحتوى'}
                </button>
              </div>

              {/* Output Column */}
              <div className="md:col-span-2">
                <div className="w-full h-full aspect-video bg-gray-900/70 rounded-xl border-2 border-dashed border-gray-600 flex items-center justify-center p-4">
                  {isLoading ? (
                    <div className="text-center">
                      <LoadingSpinner />
                      <p className="mt-4 text-lg text-gray-300 animate-pulse">{loadingMessage}</p>
                    </div>
                  ) : error ? (
                    <div className="text-center text-red-400">
                      <p className="font-bold">حدث خطأ</p>
                      <p className="text-sm mt-2">{error}</p>
                    </div>
                  ) : generatedContent ? (
                    outputType === 'image' ? (
                      <img src={generatedContent} alt="المحتوى الذي تم إنشاؤه" className="max-w-full max-h-full object-contain rounded-lg" />
                    ) : (
                      <video src={generatedContent} controls className="max-w-full max-h-full object-contain rounded-lg" />
                    )
                  ) : (
                    <div className="text-center text-gray-500">
                      <p className="text-lg">سيظهر المحتوى الذي تم إنشاؤه هنا</p>
                      <p className="text-sm mt-1">اختر النوع، اكتب وصفًا، ثم اضغط على "إنشاء"</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
