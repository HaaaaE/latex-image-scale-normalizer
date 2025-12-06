import React from 'react';
import { ProcessedImage } from '../types';
import { Trash2, Copy, CheckCircle2, AlertCircle, FileText, ArrowUp, ArrowDown } from 'lucide-react';

interface SidebarProps {
  images: ProcessedImage[];
  currentIndex: number;
  baseWidth: number;
  onSetBaseWidth: (val: number) => void;
  onSelectImage: (index: number) => void;
  onDeleteImage: (id: string) => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  images, 
  currentIndex, 
  baseWidth, 
  onSetBaseWidth, 
  onSelectImage,
  onDeleteImage,
  onImport
}) => {

  const copyToClipboard = () => {
    const latexCode = images.map(img => {
        const widthStr = img.calculatedLatexWidth ? img.calculatedLatexWidth.toFixed(3) : '??';
        return `\\includegraphics[width=${widthStr}\\textwidth]{${img.name}}`;
    }).join('\n');
    
    navigator.clipboard.writeText(latexCode).then(() => {
        alert('LaTeX代码已复制到剪贴板！');
    });
  };

  return (
    <div className="flex flex-col h-full bg-white border-l border-slate-200 w-full lg:w-96 shadow-xl z-20">
      
      {/* Header / Import */}
      <div className="p-4 border-b border-slate-100 bg-slate-50">
        <h1 className="text-xl font-bold text-slate-800 mb-4">LaTeX 图片配平</h1>
        <label className="block w-full cursor-pointer bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded text-center transition-colors shadow-sm">
          <span>+ 导入图片 (JPG/PNG)</span>
          <input 
            type="file" 
            multiple 
            accept="image/png, image/jpeg" 
            className="hidden" 
            onChange={onImport}
          />
        </label>
      </div>

      {/* Settings */}
      <div className="p-4 border-b border-slate-100">
        <label className="block text-sm font-medium text-slate-700 mb-1">
          基准宽度 (第1张图片)
        </label>
        <div className="flex items-center gap-2">
            <span className="text-slate-400 font-mono text-sm">\width=</span>
            <input 
              type="number" 
              step="0.01"
              min="0.1"
              max="1.0"
              value={baseWidth}
              onChange={(e) => onSetBaseWidth(parseFloat(e.target.value))}
              className="block w-full border border-slate-300 rounded px-2 py-1 text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
            <span className="text-slate-400 font-mono text-sm">\textwidth</span>
        </div>
        <p className="text-xs text-slate-500 mt-2 leading-relaxed">
           以此为标准，计算其他图片宽度，使框选的文字高度在最终文档中一致。
        </p>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {images.length === 0 ? (
            <div className="text-center py-10 text-slate-400">
                <FileText className="w-12 h-12 mx-auto mb-2 opacity-20" />
                <p>暂无图片</p>
            </div>
        ) : (
            images.map((img, idx) => {
                const isSelected = idx === currentIndex;
                const isRef = idx === 0;
                const isDone = !!img.selection;

                return (
                    <div 
                      key={img.id}
                      onClick={() => onSelectImage(idx)}
                      className={`group flex items-center p-2 rounded cursor-pointer border transition-all ${
                          isSelected 
                            ? 'bg-blue-50 border-blue-300 ring-1 ring-blue-200' 
                            : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                      }`}
                    >
                        <div className="relative w-16 h-12 bg-slate-200 rounded overflow-hidden flex-shrink-0 border border-slate-100">
                            <img src={img.previewUrl} className="w-full h-full object-cover" alt="thumb" />
                            {isRef && <div className="absolute top-0 left-0 bg-slate-800 text-white text-[10px] px-1 rounded-br">基准</div>}
                        </div>
                        
                        <div className="ml-3 flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                                <p className="text-sm font-medium text-slate-700 truncate" title={img.name}>{img.name}</p>
                                {isDone ? 
                                    <CheckCircle2 size={16} className="text-emerald-500 flex-shrink-0" /> : 
                                    <AlertCircle size={16} className="text-amber-400 flex-shrink-0" />
                                }
                            </div>
                            <div className="flex justify-between items-end mt-1">
                                <span className="text-xs text-slate-500 font-mono">
                                    {img.calculatedLatexWidth ? `${img.calculatedLatexWidth.toFixed(3)}\\tw` : '--'}
                                </span>
                                {isRef && !isDone && <span className="text-[10px] text-red-500">请先标注基准图</span>}
                            </div>
                        </div>

                        <button 
                            onClick={(e) => { e.stopPropagation(); onDeleteImage(img.id); }}
                            className="ml-2 p-1 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            <Trash2 size={14} />
                        </button>
                    </div>
                );
            })
        )}
      </div>

      {/* Results / Footer */}
      {images.length > 0 && (
          <div className="p-4 bg-slate-50 border-t border-slate-200">
             <div className="flex justify-between mb-2">
                 <h3 className="font-semibold text-sm text-slate-700">计算结果</h3>
                 <button 
                   onClick={copyToClipboard}
                   className="text-xs flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium"
                 >
                     <Copy size={12} /> 复制全部
                 </button>
             </div>
             <div className="bg-slate-800 rounded p-2 overflow-x-auto">
                 <pre className="text-xs font-mono text-emerald-400">
                    {images.map((img, i) => (
                        <div key={img.id}>
                            <span className="text-slate-500">% {img.name}</span><br/>
                            \includegraphics[width={<span className="text-white font-bold">{img.calculatedLatexWidth?.toFixed(3) || '??'}</span>\textwidth]&#123;{img.name}&#125;
                        </div>
                    ))}
                 </pre>
             </div>
          </div>
      )}
    </div>
  );
};

export default Sidebar;
