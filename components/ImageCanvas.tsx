import React, { useRef, useState, useEffect, useCallback } from 'react';
import { ProcessedImage, Rect } from '../types';
import { Ruler, Maximize, MousePointer2 } from 'lucide-react';

interface ImageCanvasProps {
  image: ProcessedImage;
  onUpdateSelection: (id: string, selection: Rect, naturalWidth: number, naturalHeight: number) => void;
}

const ImageCanvas: React.FC<ImageCanvasProps> = ({ image, onUpdateSelection }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [currentPos, setCurrentPos] = useState({ x: 0, y: 0 });
  
  // Temporary selection for visual feedback while dragging (in screen pixels)
  const [tempRect, setTempRect] = useState<Rect | null>(null);

  // Update image natural dimensions when loaded
  const handleImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget;
    // We only update if dimensions were not previously set or changed
    if (img.naturalWidth !== image.naturalWidth || img.naturalHeight !== image.naturalHeight) {
       // We pass the existing selection if it exists, effectively just updating dimensions
       // But usually, selection is null on first load.
       onUpdateSelection(image.id, image.selection || { x:0, y:0, width:0, height:0 }, img.naturalWidth, img.naturalHeight);
    }
  };

  const getRelativePos = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;
    
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault(); // Prevent text selection
    const pos = getRelativePos(e);
    setStartPos(pos);
    setCurrentPos(pos);
    setIsDrawing(true);
    setTempRect({ x: pos.x, y: pos.y, width: 0, height: 0 });
  };

  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const pos = getRelativePos(e);
    setCurrentPos(pos);

    const x = Math.min(startPos.x, pos.x);
    const y = Math.min(startPos.y, pos.y);
    const width = Math.abs(pos.x - startPos.x);
    const height = Math.abs(pos.y - startPos.y);

    setTempRect({ x, y, width, height });
  };

  const handleMouseUp = () => {
    if (!isDrawing || !tempRect || !imgRef.current) {
      setIsDrawing(false);
      return;
    }

    setIsDrawing(false);

    // Convert screen pixels to natural image pixels
    const img = imgRef.current;
    // Calculate scale factor: natural / displayed
    const scaleX = img.naturalWidth / img.clientWidth;
    const scaleY = img.naturalHeight / img.clientHeight;

    const naturalSelection: Rect = {
      x: tempRect.x * scaleX,
      y: tempRect.y * scaleY,
      width: tempRect.width * scaleX,
      height: tempRect.height * scaleY
    };

    // Ignore tiny accidental clicks
    if (naturalSelection.width > 5 && naturalSelection.height > 5) {
      onUpdateSelection(image.id, naturalSelection, img.naturalWidth, img.naturalHeight);
    }
    
    setTempRect(null);
  };

  // Convert stored natural selection back to CSS % for display
  const getSelectionStyle = () => {
    if (isDrawing && tempRect) {
      return {
        left: tempRect.x,
        top: tempRect.y,
        width: tempRect.width,
        height: tempRect.height,
      };
    }

    if (image.selection && imgRef.current) {
      // If we have a stored selection, we render it using percentages so it's responsive
      return {
        left: `${(image.selection.x / image.naturalWidth) * 100}%`,
        top: `${(image.selection.y / image.naturalHeight) * 100}%`,
        width: `${(image.selection.width / image.naturalWidth) * 100}%`,
        height: `${(image.selection.height / image.naturalHeight) * 100}%`,
      };
    }
    return null;
  };

  const selectionStyle = getSelectionStyle();
  const hasSelection = !!image.selection && image.selection.width > 0;

  return (
    <div className="flex flex-col h-full bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
      <div className="flex-none p-4 bg-white border-b border-slate-200 flex justify-between items-center">
         <h2 className="font-semibold text-slate-800 flex items-center gap-2">
            <Maximize size={18} />
            {image.name}
         </h2>
         <div className="text-sm text-slate-500 flex gap-4">
             {image.naturalWidth > 0 && <span>原始尺寸: {image.naturalWidth} x {image.naturalHeight}px</span>}
             {hasSelection && (
               <span className="font-mono text-emerald-600 font-bold bg-emerald-50 px-2 rounded">
                 选中文字高度: {Math.round(image.selection!.height)}px
               </span>
             )}
         </div>
      </div>

      <div className="flex-1 relative overflow-auto flex items-center justify-center p-4 bg-slate-50 select-none touch-none">
        <div 
          className="relative shadow-2xl inline-block"
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleMouseDown}
          onTouchMove={handleMouseMove}
          onTouchEnd={handleMouseUp}
        >
          {/* Main Image */}
          <img 
            ref={imgRef}
            src={image.previewUrl} 
            alt="Workspace" 
            className="max-w-full max-h-[70vh] object-contain pointer-events-none block select-none"
            onLoad={handleImageLoad}
          />

          {/* Selection Overlay */}
          {(selectionStyle) && (
             <div 
               className={`absolute border-2 ${isDrawing ? 'border-blue-500 bg-blue-500/10' : 'border-emerald-500 bg-emerald-500/20'} z-10 pointer-events-none`}
               style={{
                 ...selectionStyle,
                 position: 'absolute' 
               }}
             >
                {/* Dimensions Label */}
                <div className="absolute -top-6 left-0 bg-slate-800 text-white text-xs px-1 py-0.5 rounded shadow whitespace-nowrap z-20">
                   {isDrawing && tempRect ? `${Math.round(tempRect.height)}px` : 
                    image.selection ? `H: ${Math.round(image.selection.height)}px` : ''}
                </div>
             </div>
          )}

          {/* Guide Overlay when empty */}
          {!hasSelection && !isDrawing && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
               <div className="bg-black/50 text-white px-4 py-2 rounded-full backdrop-blur-sm flex items-center gap-2">
                  <MousePointer2 size={16} />
                  <span className="text-sm">拖拽框选一行文字</span>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageCanvas;
