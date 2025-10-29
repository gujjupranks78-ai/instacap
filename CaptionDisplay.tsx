import React, { useState, useEffect } from 'react';
import { Loader } from './Loader';
import { CopyIcon, CheckIcon } from './icons';

interface CaptionDisplayProps {
  isLoading: boolean;
  error: string;
  caption: string;
  hashtags: string[];
}

export const CaptionDisplay: React.FC<CaptionDisplayProps> = ({ isLoading, error, caption, hashtags }) => {
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (caption) {
      setIsCopied(false);
    }
  }, [caption]);

  const handleCopy = () => {
    if (caption) {
      const formattedHashtags = hashtags.map(tag => `#${tag}`).join(' ');
      const textToCopy = `${caption}\n\n${formattedHashtags}`;
      navigator.clipboard.writeText(textToCopy);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="w-full flex flex-col items-center justify-center p-6 bg-gray-800 border border-gray-700 rounded-xl min-h-[150px]">
        <Loader />
        <p className="mt-4 text-gray-400">AI is thinking...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full p-6 bg-red-900/20 border border-red-500/50 text-red-300 rounded-xl min-h-[150px] flex items-center justify-center">
        <p>{error}</p>
      </div>
    );
  }

  if (!caption) {
    return null;
  }

  return (
    <div className="w-full p-6 bg-gray-800 border border-gray-700 rounded-xl shadow-lg relative animate-fade-in">
      <button
        onClick={handleCopy}
        className="absolute top-4 right-4 p-2 bg-gray-700 rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-purple-500 transition-colors"
        aria-label="Copy caption"
      >
        {isCopied ? <CheckIcon className="w-5 h-5 text-green-400" /> : <CopyIcon className="w-5 h-5 text-gray-400" />}
      </button>
      <div className="text-gray-200 whitespace-pre-wrap prose prose-invert prose-p:my-2">
        <p>{caption}</p>
        {hashtags && hashtags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {hashtags.map((tag, index) => (
              <span key={index} className="text-purple-400 hover:text-purple-300">
                #{tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};