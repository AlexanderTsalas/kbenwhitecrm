import React, { useRef, useState, useEffect } from 'react';
import { Bold, Italic, List, Heading1, LucideIcon, Maximize2, X, Minimize2 } from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: string;
  label?: string;
  icon?: LucideIcon;
  iconColor?: string;
  className?: string;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = React.memo(({ 
  value, 
  onChange, 
  placeholder, 
  minHeight = "100px",
  label,
  icon: Icon,
  iconColor = "text-gray-500",
  className = ""
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const expandedRef = useRef<HTMLTextAreaElement>(null);

  // Focus management when expanding
  useEffect(() => {
     if (isExpanded && expandedRef.current) {
         expandedRef.current.focus();
         // Try to preserve cursor position (basic)
         const len = value.length;
         expandedRef.current.setSelectionRange(len, len);
     }
  }, [isExpanded]);

  const insertFormat = (ref: React.RefObject<HTMLTextAreaElement | null>, startTag: string, endTag: string = '') => {
    const textarea = ref.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const before = text.substring(0, start);
    const selection = text.substring(start, end);
    const after = text.substring(end);

    const newText = `${before}${startTag}${selection}${endTag}${after}`;
    onChange(newText);
    
    // Restore focus and selection
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + startTag.length, end + startTag.length);
    }, 0);
  };

  const Toolbar = ({ targetRef }: { targetRef: React.RefObject<HTMLTextAreaElement | null> }) => (
     <div className="flex gap-1 select-none">
        <button onClick={() => insertFormat(targetRef, '**', '**')} className="p-1.5 hover:bg-gray-100 rounded text-gray-500 transition-colors" title="Bold" type="button">
          <Bold size={16} />
        </button>
        <button onClick={() => insertFormat(targetRef, '*', '*')} className="p-1.5 hover:bg-gray-100 rounded text-gray-500 transition-colors" title="Italic" type="button">
          <Italic size={16} />
        </button>
        <button onClick={() => insertFormat(targetRef, '\n- ')} className="p-1.5 hover:bg-gray-100 rounded text-gray-500 transition-colors" title="List" type="button">
          <List size={16} />
        </button>
        <button onClick={() => insertFormat(targetRef, '\n# ')} className="p-1.5 hover:bg-gray-100 rounded text-gray-500 transition-colors" title="Header" type="button">
          <Heading1 size={16} />
        </button>
     </div>
  );

  return (
    <>
      <div className={`border border-gray-200 rounded-xl overflow-hidden bg-white hover:shadow-md transition-shadow focus-within:ring-2 focus-within:ring-teal-500/30 flex flex-col ${className}`}>
        {label && (
          <div className="bg-gray-50/50 px-3 py-2 border-b border-gray-100 flex justify-between items-center shrink-0">
             <label className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2 select-none">
                {Icon && <Icon size={14} className={iconColor} />}
                {label}
             </label>
             <div className="flex items-center gap-2">
                <Toolbar targetRef={textareaRef} />
                <div className="w-px h-3 bg-gray-300 mx-1"></div>
                <button 
                  onClick={() => setIsExpanded(true)} 
                  className="p-1 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded transition-colors"
                  title="Πλήρης Οθόνη"
                  type="button"
                >
                  <Maximize2 size={14} />
                </button>
             </div>
          </div>
        )}
        <textarea
          ref={textareaRef}
          className="w-full p-4 text-sm text-gray-700 focus:outline-none resize-none font-sans leading-relaxed bg-transparent flex-1"
          style={{ minHeight }}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      </div>

      {/* Expanded Modal */}
      {isExpanded && (
        <div className="fixed inset-0 z-[100] bg-white flex flex-col animate-fade-in">
           <div className="max-w-5xl w-full mx-auto h-full flex flex-col bg-white shadow-2xl relative">
              
              {/* Toolbar Header */}
              <div className="flex justify-between items-center p-4 border-b border-gray-100 bg-white shrink-0">
                  <div className="flex items-center gap-3">
                     <div className={`p-2 rounded-lg ${iconColor ? iconColor.replace('text-', 'bg-').replace('500', '100') : 'bg-gray-100'}`}>
                        {Icon ? <Icon size={20} className={iconColor} /> : <Bold size={20} className="text-gray-400" />}
                     </div>
                     <div>
                        <h2 className="text-lg font-bold text-gray-800">{label || 'Επεξεργασία Κειμένου'}</h2>
                        <p className="text-xs text-gray-400">Λειτουργία Πλήρους Οθόνης</p>
                     </div>
                  </div>
                  <div className="flex items-center gap-4">
                     <div className="bg-gray-100 rounded-lg p-1 flex shadow-inner">
                        <Toolbar targetRef={expandedRef} />
                     </div>
                     <button 
                        onClick={() => setIsExpanded(false)}
                        className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition-colors"
                        title="Κλείσιμο"
                        type="button"
                     >
                        <Minimize2 size={24} />
                     </button>
                  </div>
              </div>
              
              {/* Editor Area */}
              <div className="flex-1 overflow-hidden relative bg-gray-50/30">
                 <textarea
                    ref={expandedRef}
                    autoFocus
                    className="w-full h-full p-8 text-lg text-gray-800 focus:outline-none resize-none font-sans leading-loose bg-transparent max-w-4xl mx-auto custom-scrollbar"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={placeholder}
                 />
              </div>
              
              {/* Footer */}
              <div className="p-4 border-t border-gray-100 bg-white flex justify-between items-center text-sm text-gray-400 shrink-0">
                 <div className="flex gap-4">
                    <span>Markdown υποστηρίζεται</span>
                    <span>{value.length} χαρακτήρες</span>
                 </div>
                 <button 
                    onClick={() => setIsExpanded(false)}
                    className="px-6 py-2 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 shadow-md hover:shadow-lg transition-all"
                    type="button"
                 >
                    Ολοκλήρωση & Επιστροφή
                 </button>
              </div>
           </div>
        </div>
      )}
    </>
  );
});