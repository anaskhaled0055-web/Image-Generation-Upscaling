import React, { useState, useCallback, useRef } from 'react';
import { fuseImageAndPrompt } from '../services/geminiService';
import Spinner from './Spinner';
import ImageCard from './ImageCard';

const ImageFuser: React.FC = () => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
          setError('File is too large. Please upload an image smaller than 4MB.');
          return;
      }
      setImageFile(file);
      setGeneratedImages([]);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setError('');
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = useCallback(async () => {
    if (!imageFile || !imagePreview) {
      setError('Please upload an image subject.');
      return;
    }
    if (!prompt.trim()) {
      setError('Please enter a prompt to describe the scene.');
      return;
    }
    setIsLoading(true);
    setError('');
    setGeneratedImages([]);

    try {
      const base64Data = imagePreview.split(',')[1];
      const fusedImages = await fuseImageAndPrompt(base64Data, imageFile.type, prompt);
      setGeneratedImages(fusedImages.map(img => `data:image/jpeg;base64,${img}`));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, imagePreview, prompt]);

  const triggerFileInput = () => {
      fileInputRef.current?.click();
  };

  const SkeletonCard = () => (
    <div className="w-full aspect-square bg-gray-700 rounded-lg animate-pulse"></div>
  );

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col lg:flex-row gap-8 items-start">
      {/* Left Column: Inputs */}
      <div className="w-full lg:w-1/2 flex flex-col gap-4">
        <div>
            <h3 className="text-xl font-semibold text-gray-200 mb-2">1. Upload Subject</h3>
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
        </div>
        <div>
            <h3 className="text-xl font-semibold text-gray-200 mb-2">2. Describe Scene</h3>
            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., standing in front of Burj Khalifa at sunset, elegant traditional Saudi outfit"
                className="w-full h-32 p-4 bg-gray-800 border border-gray-600 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
            />
        </div>
         <button
          onClick={handleSubmit}
          disabled={isLoading || !imageFile || !prompt}
          className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
        >
          {isLoading ? <Spinner size="sm" /> : 'Fuse Image & Prompt'}
        </button>
        {error && <p className="mt-2 text-red-400 text-center">{error}</p>}
      </div>

      {/* Right Column: Output */}
      <div className="w-full lg:w-1/2">
        <h3 className="text-xl font-semibold text-gray-200 mb-2">Result</h3>
        <div className="w-full aspect-square bg-gray-800 rounded-lg border border-gray-600 flex items-center justify-center">
            {isLoading && <Spinner />}
            {!isLoading && generatedImages.length === 0 && (
                <p className="text-gray-400">Your fused image will appear here</p>
            )}
            {!isLoading && generatedImages.length > 0 && (
                <ImageCard src={generatedImages[0]} label="Fused Result" />
            )}
        </div>
      </div>
    </div>
  );
};

export default ImageFuser;
