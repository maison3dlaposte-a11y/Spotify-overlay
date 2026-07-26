import { useEffect, useState, useRef } from "react";
import { Music } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface Track {
  title: string;
  artist: string;
  album: string;
  albumArt: string;
  isPlaying: boolean;
  progressMs?: number;
  durationMs?: number;
}

const formatTime = (ms: number) => {
  const seconds = Math.floor(ms / 1000);
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

interface SpotifyOverlayProps {
  userId?: string | null;
}

export const SpotifyOverlay = ({ userId }: SpotifyOverlayProps) => {
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [displayedTrack, setDisplayedTrack] = useState<Track | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState<"enter" | "exit" | null>(null);
  const [progress, setProgress] = useState(0);
  const [progressMs, setProgressMs] = useState(0);
  const previousTrackRef = useRef<string | null>(null);
  const lastFetchTimeRef = useRef<number>(0);

  const fetchCurrentTrack = async () => {
    try {
      // Build the full URL with query params for user-specific overlays
      const projectId = import.meta.env.VITE_SUPABASE_PROJECT_ID;
      const functionBaseUrl = `https://${projectId}.supabase.co/functions/v1/super-processor`;
      const url = userId ? `${functionBaseUrl}?user_id=${userId}` : functionBaseUrl;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
        },
      });
      
      if (!response.ok) {
        console.error('Error fetching track:', response.statusText);
        return;
      }
      
      const data = await response.json();
      const error = data?.error;
      
      if (error) {
        console.error('Error fetching track:', error);
        return;
      }

      if (data && data.isPlaying !== false) {
        const trackId = `${data.title}-${data.artist}`;
        
        // Update progress
        if (data.progressMs && data.durationMs) {
          setProgressMs(data.progressMs);
          setProgress((data.progressMs / data.durationMs) * 100);
          lastFetchTimeRef.current = Date.now();
        }
        
        // Check if track changed
        if (previousTrackRef.current && previousTrackRef.current !== trackId) {
          setIsAnimating("exit");
          
          setTimeout(() => {
            setDisplayedTrack(data);
            setIsAnimating("enter");
            
            setTimeout(() => {
              setIsAnimating(null);
            }, 400);
          }, 300);
        } else if (!previousTrackRef.current) {
          setDisplayedTrack(data);
          setIsAnimating("enter");
          setTimeout(() => setIsAnimating(null), 400);
        } else {
          setDisplayedTrack(data);
        }
        
        previousTrackRef.current = trackId;
        setCurrentTrack(data);
        setIsVisible(true);
      } else {
        if (isVisible) {
          setIsAnimating("exit");
          setTimeout(() => {
            setIsVisible(false);
            setDisplayedTrack(null);
            previousTrackRef.current = null;
          }, 300);
        }
      }
    } catch (error) {
      console.error('Failed to fetch current track:', error);
    }
  };

  // Interpolate progress between fetches
  useEffect(() => {
    if (!displayedTrack?.isPlaying || !displayedTrack?.durationMs) return;
    
    const interval = setInterval(() => {
      const elapsed = Date.now() - lastFetchTimeRef.current;
      const newProgressMs = progressMs + elapsed;
      const newProgress = Math.min((newProgressMs / displayedTrack.durationMs!) * 100, 100);
      setProgress(newProgress);
    }, 100);

    return () => clearInterval(interval);
  }, [displayedTrack, progressMs]);

  useEffect(() => {
    fetchCurrentTrack();
    const interval = setInterval(fetchCurrentTrack, 5000);
    return () => clearInterval(interval);
  }, []);

  if (!displayedTrack || !isVisible) return null;

  const animationClass = 
    isAnimating === "enter" 
      ? "animate-track-enter" 
      : isAnimating === "exit" 
        ? "animate-track-exit" 
        : "";

  return (
    <div className={`fixed bottom-8 left-8 ${animationClass}`}>
      <div className="bg-overlay-bg/90 border border-white/10 rounded-2xl shadow-2xl overflow-hidden w-[380px]">
        <div className="flex items-center gap-4 p-4 pb-3">
          {/* Album Art */}
          <div className="relative flex-shrink-0">
            <div className="w-20 h-20 rounded-xl overflow-hidden">
              <img
                src={displayedTrack.albumArt}
                alt={displayedTrack.album}
                className="w-full h-full object-cover rounded-xl animate-pulse-glow"
              />
            </div>
            {displayedTrack.isPlaying && (
              <div className="absolute -bottom-1 -right-1 bg-primary rounded-full p-1.5 shadow-lg shadow-primary/50">
                <Music className="w-3 h-3 text-primary-foreground" />
              </div>
            )}
          </div>

          {/* Track Info */}
          <div className="flex-1 min-w-0 overflow-hidden">
            <div className="overflow-hidden">
              <h3 className="text-foreground font-semibold text-lg whitespace-nowrap animate-marquee-scroll">
                {displayedTrack.title}
              </h3>
            </div>
            <div className="overflow-hidden">
              <p className="text-muted-foreground text-sm whitespace-nowrap animate-marquee-scroll">
                {displayedTrack.artist}
              </p>
            </div>
          </div>

          {/* Spotify Logo */}
          <div className="flex-shrink-0">
            <svg
              className="w-6 h-6 text-primary"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
            </svg>
          </div>
        </div>

        {/* Progress Bar */}
        {displayedTrack.durationMs && (
          <div className="px-4 pb-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground w-10 text-right">
                {formatTime(progressMs + (Date.now() - lastFetchTimeRef.current))}
              </span>
              <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary rounded-full transition-all duration-100 ease-linear"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-xs text-muted-foreground w-10">
                {formatTime(displayedTrack.durationMs)}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
