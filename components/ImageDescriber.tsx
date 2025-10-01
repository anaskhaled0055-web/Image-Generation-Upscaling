
import React, { useState, useCallback, useRef } from 'react';
import { describeImage } from '../services/geminiService';
import Spinner from './Spinner';

const ImageDescriber: React.FC = () => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
          setError('File is too large. Please upload an image smaller than 4MB.');
          return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setPrompt('');
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!imageFile || !imagePreview) {
      setError('Please upload an image first.');
      return;
    }
    setIsLoading(true);
    setError('');
    setPrompt('');
    setIsCopied(false);

    try {
      const base64Data = imagePreview.split(',')[1];
      const generatedPrompt = await describeImage(base64Data, imageFile.type);
      setPrompt(generatedPrompt);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, imagePreview]);

  const handleCopy = () => {
      if(prompt) {
          navigator.clipboard.writeText(prompt);
          setIsCopied(true);
          setTimeout(() => setIsCopied(false), 2000);
      }
  }

  const triggerFileInput = () => {
      fileInputRef.current?.click();
  };

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col lg:flex-row gap-8 items-start">
      <div className="w-full lg:w-1/2 flex flex-col items-center">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/png, image/jpeg, image/webp"
          className="hidden"
        />
        <div 
          className="w-full aspect-square bg-gray-700/50 rounded-lg border-2 border-dashed border-gray-500 flex items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-gray-700 transition-colors"
          onClick={triggerFileInput}
        >
          {imagePreview ? (
            <img src={imagePreview} alt="Upload preview" className="w-full h-full object-contain rounded-lg p-2" />
          ) : (
            <div className="text-center text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
              <p>Click to upload an image</p>
              <p className="text-sm">PNG, JPG, WEBP (Max 4MB)</p>
            </div>
          )}
        </div>
        <button
          onClick={handleSubmit}
          disabled={isLoading || !imageFile}
          className="mt-4 w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
        >
          {isLoading ? <Spinner size="sm" /> : 'Describe Image'}
        </button>
      </div>

      <div className="w-full lg:w-1/2">
        <h3 className="text-xl font-semibold text-gray-200 mb-2">Generated Prompt</h3>
        <div className="relative w-full h-80 bg-gray-800 rounded-lg p-4 border border-gray-600">
            {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-800/80 rounded-lg">
                    <Spinner />
                </div>
            )}
            <textarea
                readOnly
                value={prompt}
                placeholder="Your detailed image prompt will appear here..."
                className="w-full h-full bg-transparent text-gray-300 resize-none focus:outline-none"
            />
            {prompt && (
                 <button onClick={handleCopy} className="absolute bottom-3 right-3 bg-gray-700 hover:bg-gray-600 text-sm text-gray-200 py-1 px-3 rounded-md transition-colors">
                    {isCopied ? 'Copied!' : 'Copy'}
                </button>
            )}
        </div>
        {error && <p className="mt-2 text-red-400 text-center">{error}</p>}
      </div>
    </div>
  );
};

export default ImageDescriber;
