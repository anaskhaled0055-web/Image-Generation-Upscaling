import React, { useState } from 'react';
import Header from './components/Header';
import ImageDescriber from './components/ImageDescriber';
import ImageGenerator from './components/ImageGenerator';
import ImageFuser from './components/ImageFuser';
import ImageUpscaler from './components/ImageUpscaler';
import TabButton from './components/TabButton';
import { Tab } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>(Tab.Describe);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-center mb-8 border-b border-gray-700">
          <TabButton 
            label="Describe Image" 
            isActive={activeTab === Tab.Describe} 
            onClick={() => setActiveTab(Tab.Describe)} 
          />
          <TabButton 
            label="Generate Images" 
            isActive={activeTab === Tab.Generate} 
            onClick={() => setActiveTab(Tab.Generate)} 
          />
          <TabButton 
            label="Fusion" 
            isActive={activeTab === Tab.Fusion} 
            onClick={() => setActiveTab(Tab.Fusion)} 
          />
          <TabButton 
            label="Upscale" 
            isActive={activeTab === Tab.Upscale} 
            onClick={() => setActiveTab(Tab.Upscale)} 
          />
        </div>

        <div className="bg-gray-800/50 p-6 sm:p-8 rounded-b-lg rounded-tr-lg min-h-[500px]">
          {activeTab === Tab.Describe && <ImageDescriber />}
          {activeTab === Tab.Generate && <ImageGenerator />}
          {activeTab === Tab.Fusion && <ImageFuser />}
          {activeTab === Tab.Upscale && <ImageUpscaler />}
        </div>
      </main>
    </div>
  );
};

export default App;
