
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="text-center p-6 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-10">
      <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
        AI Image Studio
      </h1>
      <p className="text-gray-400 mt-2">Your creative partner for image analysis and generation</p>
    </header>
  );
};

export default Header;
