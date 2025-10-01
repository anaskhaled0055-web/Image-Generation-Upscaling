import React, { useState, useCallback, useRef } from 'react';
import { upscaleImage } from '../services/geminiService';
import { UPSCALE_LEVELS } from '../constants';
import Spinner from './Spinner';

const ImageUpscaler: React.FC = () => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [resolution, setResolution] = useState<string>(UPSCALE_LEVELS[0]);
  const [upscaledImage, setUpscaledImage] = useState<string | null>(null);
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
      setUpscaledImage(null);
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
      setError('Please upload an image to upscale.');
      return;
    }
    setIsLoading(true);
    setError('');
    setUpscaledImage(null);

    try {
      const base64Data = imagePreview.split(',')[1];
      const result = await upscaleImage(base64Data, imageFile.type, resolution);
      setUpscaledImage(`data:image/jpeg;base64,${result[0]}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, imagePreview, resolution]);

  const triggerFileInput = () => {
      fileInputRef.current?.click();
  };

  const handleDownload = () => {
    if (upscaledImage) {
        const link = document.createElement('a');
        link.href = upscaledImage;
        link.download = `upscaled_${imageFile?.name || 'image'}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col lg:flex-row gap-8 items-start">
      {/* Left Column: Inputs */}
      <div className="w-full lg:w-1/2 flex flex-col gap-4">
        <div>
            <h3 className="text-xl font-semibold text-gray-200 mb-2">1. Upload Image</h3>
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
            <h3 className="text-xl font-semibold text-gray-200 mb-2">2. Select Quality</h3>
            <select 
                value={resolution} 
                onChange={e => setResolution(e.target.value)}
                className="bg-gray-800 border border-gray-600 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-3"
            >
                {UPSCALE_LEVELS.map(level => (
                    <option key={level} value={level}>{level} Resolution</option>
                ))}
            </select>
        </div>
        <button
          onClick={handleSubmit}
          disabled={isLoading || !imageFile}
          className="w-full bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
        >
          {isLoading ? <Spinner size="sm" /> : 'Upscale Image'}
        </button>
        {error && <p className="mt-2 text-red-400 text-center">{error}</p>}
      </div>

      {/* Right Column: Output */}
      <div className="w-full lg:w-1/2">
        <h3 className="text-xl font-semibold text-gray-200 mb-2">Result</h3>
        <div className="w-full aspect-square bg-gray-800 rounded-lg border border-gray-600 flex items-center justify-center relative group">
            {isLoading && <Spinner />}
            {!isLoading && !upscaledImage && (
                <p className="text-gray-400">Your upscaled image will appear here</p>
            )}
            {upscaledImage && (
                <>
                    <img src={upscaledImage} alt="Upscaled result" className="w-full h-full object-contain rounded-lg" />
                    <button 
                        onClick={handleDownload}
                        className="absolute bottom-4 right-4 bg-gray-900/70 text-white py-2 px-4 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-sm"
                    >
                        Download
                    </button>
                </>
            )}
        </div>
      </div>
    </div>
  );
};

export default ImageUpscaler;
