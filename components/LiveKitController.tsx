import React from 'react';
import { useState, useRef } from 'react';
import { Room, RoomEvent, LocalVideoTrack, ConnectionState } from 'livekit-client';
import { ScreenShareIcon, StopIcon } from './Icons';
import Spinner from './Spinner';

interface LiveKitControllerProps {
  onConnect: (track: LocalVideoTrack) => void;
  onDisconnect: () => void;
}

const LiveKitController: React.FC<LiveKitControllerProps> = ({ onConnect, onDisconnect }) => {
  const [livekitUrl, setLivekitUrl] = useState<string>('');
  const [livekitToken, setLivekitToken] = useState<string>('');
  const [connectionState, setConnectionState] = useState<ConnectionState>(ConnectionState.Disconnected);
  const [error, setError] = useState<string | null>(null);

  const roomRef = useRef<Room | null>(null);
  
  const handleConnect = async () => {
    if (!livekitUrl || !livekitToken) {
      setError('Please provide a LiveKit URL and Token.');
      return;
    }
    if (!livekitUrl.startsWith('wss://')) {
      setError('LiveKit URL must start with wss://');
      return;
    }

    setError(null);
    setConnectionState(ConnectionState.Connecting);

    const room = new Room({
      adaptiveStream: true,
      dynacast: true,
    });

    room.on(RoomEvent.ConnectionStateChanged, (state) => {
      setConnectionState(state);
      if (state === ConnectionState.Disconnected) {
        roomRef.current = null;
        onDisconnect();
      }
    });

    try {
      await room.connect(livekitUrl, livekitToken);
      const track = await room.localParticipant.setScreenShareEnabled(true, { audio: false });
      if (track && track.track) {
        onConnect(track.track as LocalVideoTrack);
        roomRef.current = room;
      } else {
        await room.disconnect();
        throw new Error('Could not start screen sharing. Please ensure you grant permission.');
      }
    } catch (err: any) {
      setError(`Failed to connect: ${err.message}`);
      setConnectionState(ConnectionState.Disconnected);
      if (room.state !== ConnectionState.Disconnected) {
        await room.disconnect();
      }
    }
  };

  const handleDisconnect = async () => {
    if (roomRef.current) {
      await roomRef.current.disconnect();
    }
  };

  const isConnected = connectionState === ConnectionState.Connected;
  const isConnecting = connectionState === ConnectionState.Connecting;

  return (
    <div className="bg-brand-secondary p-4 rounded-lg border border-brand-accent space-y-4 shadow-lg">
      <h2 className="text-lg font-bold text-white">Session Control</h2>
      {!isConnected && (
         <>
          <div className="space-y-1">
            <label htmlFor="livekit-url" className="block text-sm font-medium text-brand-text-secondary">LiveKit URL</label>
            <input
              id="livekit-url"
              type="text"
              value={livekitUrl}
              onChange={(e) => setLivekitUrl(e.target.value)}
              placeholder="wss://your-livekit-url"
              disabled={isConnecting}
              className="w-full bg-brand-accent p-2 rounded border border-gray-600 focus:ring-2 focus:ring-brand-action focus:outline-none transition-all duration-200"
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="livekit-token" className="block text-sm font-medium text-brand-text-secondary">Token</label>
            <input
              id="livekit-token"
              type="password"
              value={livekitToken}
              onChange={(e) => setLivekitToken(e.target.value)}
              placeholder="Your temporary token"
              disabled={isConnecting}
              className="w-full bg-brand-accent p-2 rounded border border-gray-600 focus:ring-2 focus:ring-brand-action focus:outline-none transition-all duration-200"
            />
          </div>
        </>
      )}

      {error && <p className="text-sm text-red-400 animate-fade-in">{error}</p>}
      
      {isConnected ? (
        <button
          onClick={handleDisconnect}
          className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded transition-colors duration-200"
        >
          <StopIcon className="w-5 h-5" />
          Stop Coaching
        </button>
      ) : (
        <button
          onClick={handleConnect}
          disabled={isConnecting}
          className="w-full flex items-center justify-center gap-2 bg-brand-action hover:bg-brand-action-hover disabled:bg-brand-accent disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded transition-colors duration-200"
        >
          {isConnecting ? (
            <>
              <Spinner /> Connecting...
            </>
          ) : (
             <>
              <ScreenShareIcon className="w-5 h-5" />
              Start Coaching
             </>
          )}
        </button>
      )}
    </div>
  );
};

export default LiveKitController;