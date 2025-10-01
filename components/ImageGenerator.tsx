import React, { useState, useCallback } from 'react';
import { generateImages } from '../services/geminiService';
import { CAMERA_ANGLES, SUPPORTED_MOODS } from '../constants';
import { type GeneratedImage } from '../types';
import Spinner from './Spinner';
import ImageCard from './ImageCard';

enum GenerationMode {
  MultiAngle = 'MultiAngle',
  MoodVariation = 'MoodVariation',
}

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [mode, setMode] = useState<GenerationMode>(GenerationMode.MultiAngle);
  const [selectedMood, setSelectedMood] = useState<string>(SUPPORTED_MOODS[0].prompt);

  const handleSubmit = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt.');
      return;
    }
    setIsLoading(true);
    setError('');
    setImages([]);

    try {
      if (mode === GenerationMode.MultiAngle) {
        const imagePromises = CAMERA_ANGLES.map(angle => 
          generateImages(`${prompt}, ${angle}`, 1)
        );
        
        const results = await Promise.all(imagePromises);
        
        const generatedImages: GeneratedImage[] = results.flat().map((base64Image, index) => ({
          src: `data:image/jpeg;base64,${base64Image}`,
          angle: CAMERA_ANGLES[index],
        }));
        
        setImages(generatedImages);
      } else { // MoodVariation
        const moodName = SUPPORTED_MOODS.find(m => m.prompt === selectedMood)?.name || 'Image';
        const styledPrompt = `${prompt}, in the style of ${selectedMood}`;
        const results = await generateImages(styledPrompt, 4);
        
        const generatedImages: GeneratedImage[] = results.map((base64Image, index) => ({
          src: `data:image/jpeg;base64,${base64Image}`,
          angle: `${moodName} #${index + 1}`,
        }));
        setImages(generatedImages);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, mode, selectedMood]);

  const SkeletonCard = () => (
      <div className="bg-gray-800 rounded-lg overflow-hidden aspect-square flex flex-col animate-pulse">
        <div className="w-full h-full bg-gray-700"></div>
        <div className="p-3 bg-gray-700/50">
           <div className="h-4 bg-gray-600 rounded w-3/4 mx-auto"></div>
        </div>
      </div>
  );

  const baseModeBtn = "w-full py-2 px-4 text-sm font-medium rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-purple-500";
  const activeModeBtn = "bg-purple-600 text-white";
  const inactiveModeBtn = "bg-gray-700 text-gray-300 hover:bg-gray-600";

  return (
    <div className="w-full max-w-5xl mx-auto flex flex-col items-center">
      <div className="w-full max-w-3xl mb-4 p-1 bg-gray-800 rounded-lg flex gap-1">
        <button 
          onClick={() => setMode(GenerationMode.MultiAngle)} 
          className={`${baseModeBtn} ${mode === GenerationMode.MultiAngle ? activeModeBtn : inactiveModeBtn}`}
        >
            Multi-Angle
        </button>
        <button 
          onClick={() => setMode(GenerationMode.MoodVariation)} 
          className={`${baseModeBtn} ${mode === GenerationMode.MoodVariation ? activeModeBtn : inactiveModeBtn}`}
        >
            Mood Variation
        </button>
      </div>

      {mode === GenerationMode.MoodVariation && (
        <div className="w-full max-w-3xl mb-4">
          <label htmlFor="mood-select" className="block mb-2 text-sm font-medium text-gray-400">Select a Mood/Style</label>
          <select 
            id="mood-select" 
            value={selectedMood} 
            onChange={e => setSelectedMood(e.target.value)}
            className="bg-gray-700 border border-gray-600 text-white text-sm rounded-lg focus:ring-purple-500 focus:border-purple-500 block w-full p-2.5"
          >
            {SUPPORTED_MOODS.map(mood => (
              <option key={mood.name} value={mood.prompt}>{mood.name}</option>
            ))}
          </select>
        </div>
      )}

      <div className="w-full max-w-3xl mb-6">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., A majestic lion on a rock..."
          className="w-full h-24 p-4 bg-gray-800 border border-gray-600 rounded-lg text-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
        />
        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="mt-3 w-full bg-purple-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-purple-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
        >
          {isLoading ? <Spinner size="sm" /> : 'Generate Images'}
        </button>
        {error && <p className="mt-2 text-red-400 text-center">{error}</p>}
      </div>
      
      <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading ? (
            [...Array(4)].map((_, i) => <SkeletonCard key={i} />)
        ) : (
            images.map(image => <ImageCard key={image.angle} src={image.src} label={image.angle} />)
        )}
      </div>
    </div>
  );
};

export default ImageGenerator;
