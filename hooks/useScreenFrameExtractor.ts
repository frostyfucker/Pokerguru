
import { useEffect, useRef } from 'react';
import type { VideoTrack } from 'livekit-client';

interface UseScreenFrameExtractorProps {
  track: VideoTrack | null;
  onFrame: (base64Frame: string) => void;
  interval: number;
}

export function useScreenFrameExtractor({ track, onFrame, interval }: UseScreenFrameExtractorProps): void {
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  useEffect(() => {
    if (!track) {
      return;
    }

    const videoEl = document.createElement('video');
    videoEl.muted = true;
    track.attach(videoEl);
    
    // We need to play the video to be able to capture frames
    videoEl.play().catch(e => console.error("Video play failed:", e));

    const intervalId = setInterval(() => {
        if (videoEl.readyState < videoEl.HAVE_METADATA || videoEl.videoWidth === 0) {
            return;
        }

        const canvas = document.createElement('canvas');
        canvas.width = videoEl.videoWidth;
        canvas.height = videoEl.videoHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);
        
        // Convert to base64 string, remove the 'data:image/jpeg;base64,' prefix
        const base64Image = canvas.toDataURL('image/jpeg').split(',')[1];
        if (base64Image) {
            onFrameRef.current(base64Image);
        }
    }, interval);

    return () => {
      clearInterval(intervalId);
      track.detach(videoEl);
    };
  }, [track, interval]);
}
