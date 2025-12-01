import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Camera, X, RefreshCcw } from 'lucide-react';

interface CameraViewProps {
  onCapture: (base64Image: string) => void;
  onClose: () => void;
}

export const CameraView: React.FC<CameraViewProps> = ({ onCapture, onClose }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');

  const startCamera = useCallback(async () => {
    try {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        }
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setError(null);
      }
    } catch (err) {
      console.error("Camera Error:", err);
      setError("Tidak dapat mengakses kamera. Pastikan izin telah diberikan.");
    }
  }, [facingMode]);

  useEffect(() => {
    startCamera();
    
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        onCapture(imageData);
      }
    }
  };

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      <div className="absolute top-4 right-4 z-10 flex gap-4">
         <button onClick={toggleCamera} className="p-2 bg-black/50 rounded-full text-white backdrop-blur-md">
          <RefreshCcw size={24} />
        </button>
        <button onClick={onClose} className="p-2 bg-black/50 rounded-full text-white backdrop-blur-md">
          <X size={24} />
        </button>
      </div>

      <div className="flex-1 relative overflow-hidden flex items-center justify-center">
        {error ? (
          <div className="text-white text-center p-6">
            <p className="text-red-400 mb-2 font-bold">Error</p>
            <p>{error}</p>
          </div>
        ) : (
          <video 
            ref={videoRef} 
            className="absolute min-w-full min-h-full object-cover" 
            autoPlay 
            playsInline 
            muted 
          />
        )}
        
        {/* Guide overlay */}
        <div className="absolute border-2 border-white/50 rounded-lg w-3/4 h-1/3 pointer-events-none"></div>
        <p className="absolute bottom-32 text-white/80 text-sm font-medium bg-black/40 px-3 py-1 rounded-full">
          Posisikan soal di dalam kotak
        </p>
      </div>

      <div className="h-24 bg-black flex items-center justify-center pb-6">
        <button 
          onClick={handleCapture}
          className="h-16 w-16 bg-white rounded-full border-4 border-gray-300 shadow-lg active:scale-95 transition-transform flex items-center justify-center"
        >
          <div className="h-14 w-14 bg-white rounded-full border-2 border-black" />
        </button>
      </div>
      
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};