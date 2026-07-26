import { SpotifyOverlay } from "@/components/SpotifyOverlay";
import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

const Overlay = () => {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get("id");

  useEffect(() => {
    // Add overlay-mode class for Streamlabs/OBS browser source transparency
    document.body.classList.add('overlay-mode');
    document.body.style.backgroundColor = 'transparent';
    document.body.style.background = 'transparent';
    document.documentElement.style.backgroundColor = 'transparent';
    document.documentElement.style.background = 'transparent';
    
    const root = document.getElementById('root');
    if (root) {
      root.style.backgroundColor = 'transparent';
      root.style.background = 'transparent';
    }
    
    return () => {
      document.body.classList.remove('overlay-mode');
      document.body.style.backgroundColor = '';
      document.body.style.background = '';
      document.documentElement.style.backgroundColor = '';
      document.documentElement.style.background = '';
      if (root) {
        root.style.backgroundColor = '';
        root.style.background = '';
      }
    };
  }, []);

  return (
    <div className="w-screen h-screen" style={{ backgroundColor: 'transparent' }}>
      <SpotifyOverlay userId={userId} />
    </div>
  );
};

export default Overlay;
