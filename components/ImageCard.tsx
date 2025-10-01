
import React from 'react';

interface ImageCardProps {
  src: string;
  label: string;
}

const ImageCard: React.FC<ImageCardProps> = ({ src, label }) => {
  return (
    <div className="bg-gray-800 rounded-lg overflow-hidden shadow-lg transform hover:scale-105 transition-transform duration-300">
      <img src={src} alt={label} className="w-full h-auto aspect-square object-cover" />
      <div className="p-3 bg-gray-700/50">
        <p className="text-center font-semibold text-gray-200">{label}</p>
      </div>
    </div>
  );
};

export default ImageCard;
