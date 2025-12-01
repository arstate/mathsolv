import * as React from 'react';
import { useState, useEffect } from 'react';
import { CameraView } from './components/CameraView';
import { HistoryCard } from './components/HistoryCard';
import { ImageCropper } from './components/ImageCropper';
import { solveMathProblem } from './services/geminiService';
import { ScreenState, ScanHistoryItem, MathSolution } from './types';
import { Camera, ArrowLeft, Loader2, Trash2, Sparkles } from 'lucide-react';

const STORAGE_KEY = 'math_solv_history';

export default function App() {
  const [screen, setScreen] = useState<ScreenState>(ScreenState.HOME);
  const [history, setHistory] = useState<ScanHistoryItem[]>([]);
  const [currentScan, setCurrentScan] = useState<ScanHistoryItem | null>(null);
  const [tempImage, setTempImage] = useState<string | null>(null);
  
  // Load history on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  // Save history on update
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  }, [history]);

  // Step 1: Capture Image -> Go to Crop
  const handleCameraCapture = (base64Image: string) => {
    setTempImage(base64Image);
    setScreen(ScreenState.CROP);
  };

  // Step 2: Crop Confirmed -> Go to Analyze
  const handleCropComplete = async (croppedImage: string) => {
    setScreen(ScreenState.ANALYZING);
    try {
      const solution: MathSolution = await solveMathProblem(croppedImage);
      
      const newItem: ScanHistoryItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        imageUrl: croppedImage,
        solution: solution
      };

      setHistory(prev => [newItem, ...prev]);
      setCurrentScan(newItem);
      setScreen(ScreenState.RESULT);
    } catch (error) {
      console.error(error);
      alert("Gagal menganalisa gambar. Cek koneksi internet Anda atau coba lagi.");
      setScreen(ScreenState.HOME);
    }
  };

  const deleteHistoryItem = (id: string) => {
    setHistory(prev => prev.filter(item => item.id !== id));
    if (currentScan?.id === id) {
      setScreen(ScreenState.HOME);
    }
  };

  const renderHome = () => (
    <div className="min-h-screen pb-24 px-4 pt-6 max-w-md mx-auto">
      <header className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
          Math Solv <Sparkles className="text-yellow-500 w-6 h-6" />
        </h1>
        <p className="text-gray-500 mt-1">Asisten Matematika AI</p>
      </header>

      <div className="mb-6">
        <div 
          onClick={() => setScreen(ScreenState.CAMERA)}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white shadow-lg shadow-blue-200 active:scale-[0.98] transition-transform cursor-pointer flex items-center justify-between"
        >
          <div>
            <h2 className="text-xl font-bold">Pindai Soal Baru</h2>
            <p className="text-blue-100 text-sm mt-1">Solusi Aljabar, Kalkulus & Lainnya</p>
          </div>
          <div className="h-12 w-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <Camera size={24} />
          </div>
        </div>
      </div>

      <h2 className="text-lg font-bold text-gray-800 mb-4">Riwayat Pindai</h2>
      
      {history.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <div className="bg-gray-100 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-3">
             <Camera size={32} className="opacity-50" />
          </div>
          <p>Belum ada riwayat. Mulai memindai!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {history.map(item => (
            <HistoryCard 
              key={item.id} 
              item={item} 
              onClick={(clickedItem) => {
                setCurrentScan(clickedItem);
                setScreen(ScreenState.RESULT);
              }} 
            />
          ))}
        </div>
      )}
    </div>
  );

  const renderAnalyzing = () => (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white px-6">
      <Loader2 className="h-16 w-16 text-blue-600 animate-spin mb-6" />
      <h2 className="text-2xl font-bold text-gray-800 text-center">Menganalisa Soal...</h2>
      <p className="text-gray-500 mt-3 text-center max-w-xs">
        Gemini AI sedang membaca soal dan menghitung langkah pengerjaan.
      </p>
    </div>
  );

  const renderResult = () => {
    if (!currentScan) return null;
    const { solution } = currentScan;

    return (
      <div className="min-h-screen bg-gray-50 pb-8">
        {/* Header Image */}
        <div className="relative h-64 bg-black">
          <img 
            src={currentScan.imageUrl} 
            alt="Problem" 
            className="w-full h-full object-contain opacity-90" 
          />
          <div className="absolute top-4 left-4">
            <button 
              onClick={() => setScreen(ScreenState.HOME)}
              className="p-2 bg-black/50 text-white rounded-full backdrop-blur-md"
            >
              <ArrowLeft size={20} />
            </button>
          </div>
          <div className="absolute top-4 right-4">
             <button 
              onClick={() => {
                if(confirm('Hapus hasil pindai ini?')) deleteHistoryItem(currentScan.id);
              }}
              className="p-2 bg-red-500/80 text-white rounded-full backdrop-blur-md"
            >
              <Trash2 size={20} />
            </button>
          </div>
        </div>

        <div className="max-w-md mx-auto px-4 -mt-6 relative z-10">
          <div className="bg-white rounded-2xl shadow-xl p-6 mb-6">
            <div className="flex justify-between items-start mb-4">
               <div className="flex-1 mr-2">
                  <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">
                    Pertanyaan
                  </h2>
                  <p className="text-lg font-medium text-gray-900 leading-snug">
                    {solution.questionText}
                  </p>
               </div>
               <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-1 rounded font-bold whitespace-nowrap self-start">
                 {solution.solutionType}
               </span>
            </div>
            
            <div className="border-t border-gray-100 my-4 pt-4">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                Jawaban
              </h2>
              <div className="text-2xl font-bold text-green-600 bg-green-50 p-4 rounded-lg border border-green-100 break-words">
                {solution.finalAnswer}
              </div>
            </div>

             <div className="mt-4">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">
                Penjelasan
              </h2>
              <p className="text-gray-700 italic border-l-4 border-blue-500 pl-3 text-sm">
                {solution.explanation}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-lg p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <div className="h-2 w-2 bg-blue-500 rounded-full" />
              Langkah Penyelesaian
            </h3>
            <div className="space-y-4">
              {solution.steps.map((step, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold text-sm">
                    {idx + 1}
                  </div>
                  <div className="text-gray-700 pt-1 leading-relaxed text-sm">
                    {step}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      {screen === ScreenState.HOME && renderHome()}
      {screen === ScreenState.CAMERA && (
        <CameraView 
          onCapture={handleCameraCapture} 
          onClose={() => setScreen(ScreenState.HOME)} 
        />
      )}
      {screen === ScreenState.CROP && tempImage && (
        <ImageCropper
          imageSrc={tempImage}
          onCropComplete={handleCropComplete}
          onCancel={() => {
            setTempImage(null);
            setScreen(ScreenState.CAMERA);
          }}
        />
      )}
      {screen === ScreenState.ANALYZING && renderAnalyzing()}
      {screen === ScreenState.RESULT && renderResult()}
    </>
  );
}