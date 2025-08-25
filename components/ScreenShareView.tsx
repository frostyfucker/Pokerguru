
import React from 'react';
import { useEffect, useRef } from 'react';
import type { VideoTrack } from 'livekit-client';
import { ScreenShareIcon } from './Icons';

interface ScreenShareViewProps {
  track: VideoTrack | null;
}

const ScreenShareView: React.FC<ScreenShareViewProps> = ({ track }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && track) {
      track.attach(videoRef.current);
    }

    return () => {
      if (videoRef.current && track) {
        track.detach(videoRef.current);
      }
    };
  }, [track]);

  return (
    <div className="w-full h-full aspect-video bg-black rounded-md flex items-center justify-center relative overflow-hidden">
      {track ? (
        <video ref={videoRef} className="w-full h-full object-contain" />
      ) : (
        <div className="text-center text-brand-text-secondary">
          <ScreenShareIcon className="w-16 h-16 mx-auto mb-4" />
          <h3 className="text-lg font-semibold">Screen Share Preview</h3>
          <p>Your screen share will appear here once you start a session.</p>
        </div>
      )}
    </div>
  );
};

export default ScreenShareView;
