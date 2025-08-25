import React from 'react';
import { useState, useCallback } from 'react';
import type { LocalVideoTrack } from 'livekit-client';
import LiveKitController from './components/LiveKitController';
import CoachingView from './components/CoachingView';
import ScreenShareView from './components/ScreenShareView';
import { useScreenFrameExtractor } from './hooks/useScreenFrameExtractor';
import { streamCoachingAdvice } from './services/geminiService';
import { FRAME_CAPTURE_INTERVAL } from './constants';
import { PokerChipIcon } from './components/Icons';

export default function App(): React.ReactNode {
  const [screenTrack, setScreenTrack] = useState<LocalVideoTrack | null>(null);
  const [coachingAdvice, setCoachingAdvice] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const handleFrame = useCallback(async (base64Frame: string) => {
    if (isAnalyzing) return;

    setIsAnalyzing(true);
    setCoachingAdvice('');
    setError('');

    try {
      await streamCoachingAdvice({
        base64Frame,
        onChunk: (chunk) => {
          setCoachingAdvice(prev => prev + chunk);
        },
        onError: (err) => {
          console.error('Error getting coaching advice:', err);
          setError(`Failed to get advice from Gemini: ${err.message}`);
          setCoachingAdvice('');
          setIsAnalyzing(false);
        },
        onComplete: () => {
          setIsAnalyzing(false);
        }
      });
    } catch (err) {
      console.error('Unhandled error in streaming process:', err);
      setError('An unexpected error occurred during analysis.');
      setIsAnalyzing(false);
    }
  }, [isAnalyzing]);

  useScreenFrameExtractor({
    track: screenTrack,
    onFrame: handleFrame,
    interval: FRAME_CAPTURE_INTERVAL,
  });

  const handleConnect = (track: LocalVideoTrack) => {
    setScreenTrack(track);
    setCoachingAdvice('Connected. Waiting for the next frame to analyze...');
    setError('');
  };

  const handleDisconnect = () => {
    setScreenTrack(null);
    setCoachingAdvice('');
    setError('');
    setIsAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-brand-primary flex flex-col items-center justify-center p-4 lg:p-6 font-sans">
      <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        
        <aside className="lg:col-span-1 flex flex-col gap-4 lg:gap-6">
          <header className="bg-brand-secondary p-4 rounded-lg border border-brand-accent shadow-lg">
            <div className="flex items-center gap-4">
              <PokerChipIcon className="w-10 h-10 text-brand-action flex-shrink-0" />
              <div>
                <h1 className="text-xl font-bold text-white">Gemini Poker Coach</h1>
                <p className="text-sm text-brand-text-secondary">Real-time AI-powered strategy</p>
              </div>
            </div>
          </header>

          <LiveKitController
            onConnect={handleConnect}
            onDisconnect={handleDisconnect}
          />
          
          <CoachingView
            advice={coachingAdvice}
            isAnalyzing={isAnalyzing}
            error={error}
            isConnected={!!screenTrack}
          />
        </aside>

        <main className="lg:col-span-2 bg-brand-secondary rounded-lg border border-brand-accent shadow-lg flex items-center justify-center p-4 min-h-[480px] lg:min-h-0">
          <ScreenShareView track={screenTrack} />
        </main>
      </div>
    </div>
  );
}