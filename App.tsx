import React, { useState, useEffect, useCallback } from 'react';
import { ProcessedImage, Rect } from './types';
import { generateId, calculateLatexWidths } from './utils';
import ImageCanvas from './components/ImageCanvas';
import Sidebar from './components/Sidebar';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const App: React.FC = () => {
  const [images, setImages] = useState<ProcessedImage[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(-1);
  const [baseWidth, setBaseWidth] = useState<number>(0.8);

  // Recalculate widths whenever images or baseWidth changes
  useEffect(() => {
    setImages(prevImages => calculateLatexWidths(prevImages, baseWidth));
  }, [baseWidth]); 
  // Note: We don't depend on 'images' here to avoid infinite loops. 
  // The 'handleUpdateSelection' updates the images state, which triggers calculation internally.

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newImages: ProcessedImage[] = Array.from(e.target.files).map((file: File) => ({
        id: generateId(),
        file,
        previewUrl: URL.createObjectURL(file),
        name: file.name,
        naturalWidth: 0,
        naturalHeight: 0,
        selection: null
      }));

      setImages(prev => {
        const updated = [...prev, ...newImages];
        return calculateLatexWidths(updated, baseWidth);
      });
      
      if (currentIndex === -1 && newImages.length > 0) {
        setCurrentIndex(0);
      } else if (currentIndex === -1 && images.length > 0) {
          setCurrentIndex(images.length); // Select the first of the new batch if we were at end? Logic simplifies to just select current.
      }
    }
  };

  const handleUpdateSelection = (id: string, selection: Rect, naturalWidth: number, naturalHeight: number) => {
    setImages(prev => {
      const updated = prev.map(img => {
        if (img.id === id) {
          return { ...img, selection, naturalWidth, naturalHeight };
        }
        return img;
      });
      return calculateLatexWidths(updated, baseWidth);
    });
  };

  const handleDeleteImage = (id: string) => {
    const targetIndex = images.findIndex(img => img.id === id);
    const newImages = images.filter(img => img.id !== id);
    
    // Revoke URL to avoid memory leaks
    const imgToDelete = images.find(img => img.id === id);
    if (imgToDelete) URL.revokeObjectURL(imgToDelete.previewUrl);

    setImages(calculateLatexWidths(newImages, baseWidth));

    if (newImages.length === 0) {
      setCurrentIndex(-1);
    } else if (currentIndex >= targetIndex) {
       // If we deleted the current or a previous image, adjust index
       setCurrentIndex(Math.max(0, currentIndex - 1));
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  const handleNext = () => {
    if (currentIndex < images.length - 1) setCurrentIndex(currentIndex + 1);
  };

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-slate-200 overflow-hidden font-sans">
      
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full">
        
        {/* Toolbar/Header for Mobile (Simplification) */}
        
        {/* Canvas Area */}
        <div className="flex-1 p-4 relative flex flex-col min-h-0">
           {currentIndex !== -1 && images[currentIndex] ? (
             <>
                <div className="flex-1 min-h-0">
                    <ImageCanvas 
                        image={images[currentIndex]} 
                        onUpdateSelection={handleUpdateSelection}
                    />
                </div>
                
                {/* Navigation Controls */}
                <div className="h-16 flex items-center justify-center gap-6 mt-4 flex-none">
                    <button 
                        onClick={handlePrev} 
                        disabled={currentIndex === 0}
                        className="p-3 rounded-full bg-white shadow text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-blue-50 transition-colors"
                    >
                        <ChevronLeft size={24} />
                    </button>
                    
                    <div className="px-6 py-2 bg-white rounded-full shadow font-medium text-slate-700 min-w-[120px] text-center">
                        {currentIndex + 1} / {images.length}
                    </div>

                    <button 
                        onClick={handleNext} 
                        disabled={currentIndex === images.length - 1}
                        className="p-3 rounded-full bg-white shadow text-slate-700 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-blue-50 transition-colors"
                    >
                        <ChevronRight size={24} />
                    </button>
                </div>
             </>
           ) : (
             <div className="flex-1 flex flex-col items-center justify-center text-slate-400">
                <div className="bg-slate-100 p-8 rounded-full mb-4">
                    <svg className="w-16 h-16 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                </div>
                <h2 className="text-xl font-semibold text-slate-600">开始使用</h2>
                <p className="max-w-md text-center mt-2">在右侧面板导入图片，然后框选图片中的文字区域以统一字体大小。</p>
             </div>
           )}
        </div>
      </div>

      {/* Sidebar */}
      <Sidebar 
        images={images}
        currentIndex={currentIndex}
        baseWidth={baseWidth}
        onSetBaseWidth={setBaseWidth}
        onSelectImage={setCurrentIndex}
        onDeleteImage={handleDeleteImage}
        onImport={handleImport}
      />
    </div>
  );
};

export default App;