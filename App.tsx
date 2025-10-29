import React, { useState, useCallback } from 'react';
import { generateCaptionFromImage } from './services/geminiService';
import { ImageUploader } from './components/ImageUploader';
import { CaptionDisplay } from './components/CaptionDisplay';
import { GithubIcon } from './components/icons';

type CaptionLength = 'short' | 'medium' | 'long';
type Tone = 'Friendly' | 'Funny' | 'Inspirational' | 'Professional' | 'Witty';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState<string>('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [captionLength, setCaptionLength] = useState<CaptionLength>('medium');
  const [tone, setTone] = useState<Tone>('Friendly');
  const [includeEmojis, setIncludeEmojis] = useState<boolean>(true);

  const handleImageChange = (file: File) => {
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setCaption('');
    setHashtags([]);
    setError('');
  };

  const handleRemoveImage = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setImageFile(null);
    setPreviewUrl(null);
    setCaption('');
    setHashtags([]);
    setError('');
  };

  const handleGenerateCaption = useCallback(async () => {
    if (!imageFile) {
      setError('Please upload an image first.');
      return;
    }
    setIsLoading(true);
    setError('');
    setCaption('');
    setHashtags([]);

    try {
      const { caption: generatedCaption, hashtags: generatedHashtags } = await generateCaptionFromImage(imageFile, captionLength, tone, includeEmojis);
      setCaption(generatedCaption);
      setHashtags(generatedHashtags);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, captionLength, tone, includeEmojis]);

  const lengthOptions: { id: CaptionLength; label: string }[] = [
    { id: 'short', label: 'Short' },
    { id: 'medium', label: 'Medium' },
    { id: 'long', label: 'Long' },
  ];

  const toneOptions: { id: Tone; label: string }[] = [
    { id: 'Friendly', label: 'Friendly' },
    { id: 'Funny', label: 'Funny' },
    { id: 'Inspirational', label: 'Inspo' },
    { id: 'Professional', label: 'Pro' },
    { id: 'Witty', label: 'Witty' },
  ];


  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <main className="w-full max-w-2xl mx-auto flex flex-col items-center space-y-8">
        <header className="text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
            InstaCaption AI
          </h1>
          <p className="mt-2 text-lg text-gray-400">
            Upload a photo, and let AI craft the perfect caption for you.
          </p>
        </header>

        {!previewUrl ? (
          <ImageUploader onImageSelect={handleImageChange} />
        ) : (
          <div className="w-full bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-6 flex flex-col items-center">
            <div className="relative w-full max-w-md mb-6">
              <img src={previewUrl} alt="Selected preview" className="rounded-lg object-contain w-full max-h-96" />
              <button
                onClick={handleRemoveImage}
                className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-2 hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-red-500 transition-transform duration-200 hover:scale-110"
                aria-label="Remove image"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>

            <div className="w-full max-w-md mb-6 space-y-4">
              <div>
                <label className="block text-center text-sm font-medium text-gray-400 mb-2">Caption Length</label>
                <div className="grid grid-cols-3 gap-2 rounded-lg bg-gray-700 p-1">
                  {lengthOptions.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => setCaptionLength(option.id)}
                      className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-700 focus:ring-purple-500 ${
                        captionLength === option.id
                          ? 'bg-purple-500 text-white shadow'
                          : 'text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-center text-sm font-medium text-gray-400 mb-2">Tone</label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 rounded-lg bg-gray-700 p-1">
                  {toneOptions.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => setTone(option.id)}
                      className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-700 focus:ring-purple-500 ${
                        tone === option.id
                          ? 'bg-purple-500 text-white shadow'
                          : 'text-gray-300 hover:bg-gray-600'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-center pt-2">
                <input
                  id="include-emojis"
                  type="checkbox"
                  checked={includeEmojis}
                  onChange={(e) => setIncludeEmojis(e.target.checked)}
                  className="h-4 w-4 rounded border-gray-500 bg-gray-600 text-purple-500 focus:ring-purple-600 focus:ring-offset-gray-800"
                />
                <label htmlFor="include-emojis" className="ml-2 block text-sm text-gray-300">
                  Include Emojis
                </label>
              </div>
            </div>

            <button
              onClick={handleGenerateCaption}
              disabled={isLoading}
              className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-lg shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105"
            >
              {isLoading ? 'Generating...' : (caption ? '✨ Regenerate Caption' : '✨ Generate Caption')}
            </button>
          </div>
        )}

        <CaptionDisplay
          isLoading={isLoading}
          error={error}
          caption={caption}
          hashtags={hashtags}
        />
      </main>
      <footer className="mt-auto pt-8 text-center text-gray-500">
        <p>Built with React, Tailwind CSS, and the Gemini API.</p>
        <a 
          href="https://github.com/google/genai-js" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="inline-flex items-center gap-2 mt-2 hover:text-purple-400 transition-colors"
        >
          <GithubIcon className="w-5 h-5" />
          <span>View on GitHub</span>
        </a>
      </footer>
    </div>
  );
};

export default App;
