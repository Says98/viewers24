import React, { useEffect, useRef, useState } from 'react';

/**
 * CKEditor 4 wrapper component for React
 * Loads CKEditor from CDN and provides controlled input
 */
export const CKEditorField = ({ value, onChange, placeholder, height = 250 }) => {
  const editorRef = useRef(null);
  const instanceRef = useRef(null);
  const [isReady, setIsReady] = useState(false);
  const textareaId = useRef(`ckeditor-${Math.random().toString(36).substr(2, 9)}`);

  // Load CKEditor script
  useEffect(() => {
    if (window.CKEDITOR) {
      setIsReady(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdn.ckeditor.com/4.20.1/standard/ckeditor.js';
    script.async = true;
    script.onload = () => setIsReady(true);
    document.body.appendChild(script);

    return () => {
      // Cleanup script if component unmounts before load
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, []);

  // Initialize CKEditor instance
  useEffect(() => {
    if (!isReady || !editorRef.current) return;

    // Destroy existing instance if any
    if (instanceRef.current) {
      try {
        instanceRef.current.destroy();
      } catch (e) {
        console.warn('Error destroying CKEditor instance:', e);
      }
    }

    // Create new editor instance
    const editor = window.CKEDITOR.replace(textareaId.current, {
      height,
      toolbar: [
        { name: 'basicstyles', items: ['Bold', 'Italic', 'Underline', 'Strike'] },
        { name: 'paragraph', items: ['NumberedList', 'BulletedList', '-', 'Outdent', 'Indent'] },
        { name: 'colors', items: ['TextColor', 'BGColor'] },
        { name: 'links', items: ['Link', 'Unlink'] },
        { name: 'tools', items: ['Maximize'] }
      ],
      removePlugins: 'elementspath',
      resize_enabled: false
    });

    editor.on('instanceReady', () => {
      // Set initial value
      if (value) {
        editor.setData(value);
      }

      // Listen for changes
      editor.on('change', () => {
        const data = editor.getData();
        if (onChange) {
          onChange(data);
        }
      });

      editor.on('key', () => {
        const data = editor.getData();
        if (onChange) {
          onChange(data);
        }
      });
    });

    instanceRef.current = editor;

    // Cleanup on unmount
    return () => {
      if (instanceRef.current) {
        try {
          instanceRef.current.destroy();
          instanceRef.current = null;
        } catch (e) {
          console.warn('Error destroying CKEditor on unmount:', e);
        }
      }
    };
  }, [isReady, height]);

  // Update editor content when value prop changes externally
  useEffect(() => {
    if (!instanceRef.current) return;
    
    const currentData = instanceRef.current.getData();
    if (currentData !== value && value !== undefined) {
      instanceRef.current.setData(value || '');
    }
  }, [value]);

  // Method to insert text at cursor (for emoji/variable buttons)
  const insertText = (text) => {
    if (instanceRef.current) {
      instanceRef.current.insertHtml(text + ' ');
      instanceRef.current.focus();
    }
  };

  // Expose insertText method via ref
  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.insertText = insertText;
    }
  }, []);

  if (!isReady) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-8">
        <div className="text-center text-sm text-slate-500">
          <div className="mb-2">Loading editor...</div>
          <div className="h-1 w-32 overflow-hidden rounded-full bg-slate-200">
            <div className="h-full w-1/2 animate-pulse bg-amber-500"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={editorRef}>
      <textarea
        id={textareaId.current}
        name={textareaId.current}
        defaultValue={value || ''}
        placeholder={placeholder}
        className="form-control"
      />
    </div>
  );
};

/**
 * Quick action buttons for inserting emojis and variables
 */
export const EditorToolbar = ({ onInsert }) => {
  const emojis = ['😊', '🎉', '❤️', '👍', '🔥', '✨', '🛍️', '💐', '🎊', '🌟', '💯', '🙏'];
  const variables = [
    { label: '{name}', value: '{name}' },
    { label: '{phone}', value: '{phone}' },
    { label: '{event}', value: '{event}' },
    { label: '{eventDate}', value: '{eventDate}' },
    { label: '{eventLocation}', value: '{eventLocation}' }
  ];

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-600">
          Quick Emojis
        </label>
        <div className="flex flex-wrap gap-1">
          {emojis.map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => onInsert(emoji)}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-lg transition hover:border-amber-400 hover:bg-amber-50"
              title={`Insert ${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="mb-2 block text-xs font-bold uppercase tracking-wide text-slate-600">
          Variables (Auto-replaced)
        </label>
        <div className="flex flex-wrap gap-2">
          {variables.map((variable) => (
            <button
              key={variable.value}
              type="button"
              onClick={() => onInsert(variable.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-mono font-semibold text-slate-700 transition hover:border-amber-400 hover:bg-amber-50"
              title={`Insert ${variable.label}`}
            >
              {variable.label}
            </button>
          ))}
        </div>
      </div>
      <p className="text-xs text-slate-500">
        <span className="font-semibold">Tip:</span> Variables will be replaced with actual user data when sending messages.
      </p>
    </div>
  );
};
