import React, { useState, useRef } from 'react';
import { UploadCloud, Receipt, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const ReceiptUploader = ({ onUploadSuccess }) => {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const inputRef = useRef(null);
  const { token } = useAuth();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateFile = (file) => {
    if (!file) return false;
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setError("Please upload a valid image file (JPEG, PNG, WEBP).");
      return false;
    }
    setError(null);
    return true;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      }
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (validateFile(selectedFile)) {
        setFile(selectedFile);
      }
    }
  };

  const onButtonClick = () => {
    inputRef.current.click();
  };

  const handleUpload = async () => {
    if (!file) return;
    
    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const formData = new FormData();
      formData.append('file', file);

      // Dummy user id for now
      const currentUserId = 1; 

      const response = await fetch(`http://localhost:8000/upload-receipt`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        // In a real app we'd pass Auth headers linking to a real user instead of hardcoded deps 
        // Note: The FastAPI current_user is mocked or expected. 
        body: formData,
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || "Upload failed");
      }

      const data = await response.json();
      setSuccess(true);
      if(onUploadSuccess) onUploadSuccess(data);
      
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFile(null);
    setSuccess(false);
    setError(null);
  };

  return (
    <div className="w-full max-w-2xl mx-auto rounded-2xl overflow-hidden glass-card p-8">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
          AI Receipt Optimizer
        </h2>
        <p className="text-slate-400 mt-2">Upload your grocery receipt and let our AI categorize your spending.</p>
      </div>

      {!success ? (
        <div className="flex flex-col items-center">
          <div
            className={`w-full relative rounded-xl border-2 border-dashed p-12 transition-all duration-300 flex flex-col items-center justify-center cursor-pointer overflow-hidden
              ${dragActive ? 'border-emerald-400 bg-emerald-500/10 scale-[1.02]' : 'border-slate-600 hover:border-slate-500 hover:bg-slate-800/50'}
              ${file ? 'border-emerald-500/50 bg-slate-800/40' : ''}
            `}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={!file ? onButtonClick : undefined}
          >
            <input
              ref={inputRef}
              type="file"
              className="hidden"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleChange}
            />
            
            {!file ? (
              <>
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/20 pointer-events-none" />
                <div className="w-16 h-16 rounded-full bg-slate-800 flex items-center justify-center mb-4 shadow-lg ring-1 ring-white/10 group-hover:scale-110 transition-transform">
                  <UploadCloud className="w-8 h-8 text-emerald-400 animate-pulse-slow" />
                </div>
                <h3 className="text-xl font-semibold text-slate-200 mb-2">Drag & Drop receipt</h3>
                <p className="text-slate-400 text-sm mb-6">or click to browse from your device</p>
                <button 
                  className="px-6 py-2.5 rounded-full bg-slate-800 text-slate-200 font-medium hover:bg-slate-700 hover:text-white transition-colors border border-white/5"
                  onClick={(e) => {
                    e.stopPropagation();
                    onButtonClick();
                  }}
                >
                  Browse Files
                </button>
              </>
            ) : (
              <div className="flex flex-col items-center animate-in fade-in zoom-in duration-300">
                <Receipt className="w-16 h-16 text-emerald-400 mb-4" />
                <h3 className="text-lg font-medium text-slate-200 mb-1 line-clamp-1">{file.name}</h3>
                <p className="text-slate-400 text-sm">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                <div className="mt-6 flex gap-3 z-10">
                  <button 
                    onClick={(e) => { e.stopPropagation(); resetForm(); }}
                    className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors text-sm font-medium"
                    disabled={loading}
                  >
                    Remove
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleUpload(); }}
                    disabled={loading}
                    className="px-6 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold transition-colors flex items-center gap-2"
                  >
                    {loading ? (
                      <><Loader2 className="w-4 h-4 animate-spin" /> Processing AI...</>
                    ) : (
                      'Analyze Receipt'
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
          
          {error && (
            <div className="mt-4 p-4 rounded-lg bg-red-500/10 border border-red-500/20 flex items-start gap-3 w-full animate-in slide-in-from-bottom-2">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <div className="text-sm text-red-200">{error}</div>
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center py-8 animate-in zoom-in duration-500 text-center">
          <div className="w-20 h-20 rounded-full bg-emerald-500/20 flex items-center justify-center mb-6">
            <CheckCircle2 className="w-12 h-12 text-emerald-400" />
          </div>
          <h3 className="text-2xl font-bold text-white mb-2">Success!</h3>
          <p className="text-slate-400 mb-8 max-w-sm">
            Your receipt has been parsed and logged into your financial dashboard.
          </p>
          <button 
            onClick={resetForm}
            className="px-8 py-3 rounded-full bg-slate-800 hover:bg-slate-700 text-white font-medium transition-colors"
          >
            Upload Another
          </button>
        </div>
      )}
    </div>
  );
};

export default ReceiptUploader;
