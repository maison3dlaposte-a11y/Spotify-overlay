import { Music2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { getOverlayUrl, getSpotifyRedirectUri } from "@/lib/app-url";
import { useState } from "react";

const Index = () => {
  const overlayUrl = getOverlayUrl();
  const [connecting, setConnecting] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(overlayUrl);
  };

  const connectSpotify = async () => {
    setConnecting(true);
    try {
      const redirectUri = getSpotifyRedirectUri();
      const { data, error } = await supabase.functions.invoke('bright-api', {
        body: { redirect_uri: redirectUri },
      });

      if (error || !data?.authUrl) {
        console.error('Failed to get auth URL:', error);
        setConnecting(false);
        return;
      }

      window.location.href = data.authUrl;
    } catch (e) {
      console.error('Error:', e);
      setConnecting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="text-center space-y-8 max-w-2xl">
        <div className="space-y-4">
          <Music2 className="w-16 h-16 mx-auto text-primary" />
          <h1 className="text-4xl font-bold text-foreground">
            Spotify Overlay pour Stream
          </h1>
          <p className="text-lg text-muted-foreground">
            Affiche ta musique en direct sur ton stream Twitch/YouTube
          </p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 space-y-4">
          <h2 className="text-xl font-semibold text-foreground">
            🎵 Connecte ton Spotify
          </h2>
          <p className="text-sm text-muted-foreground">
            Connecte ton compte Spotify pour obtenir ton lien d'overlay personnel.
            Partage-le à tes srahb pour qu'ils aient le leur aussi !
          </p>
          <Button 
            onClick={connectSpotify} 
            className="gap-2 w-full" 
            size="lg"
            disabled={connecting}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
            </svg>
            {connecting ? "Connexion..." : "Connecter mon Spotify"}
          </Button>
        </div>

        <div className="bg-card border border-border rounded-lg p-6 space-y-4">
          <h2 className="text-xl font-semibold text-foreground">
            📺 Configuration OBS/Streamlabs
          </h2>
          <ol className="text-left text-muted-foreground space-y-2 text-sm">
            <li>1. Ajoute une source <strong>Navigateur</strong></li>
            <li>2. Colle cette URL :</li>
          </ol>
          
          <div className="flex gap-2 items-center bg-muted p-3 rounded-md">
            <code className="flex-1 text-xs text-foreground break-all">
              {overlayUrl}
            </code>
            <Button
              size="sm"
              variant="secondary"
              onClick={copyToClipboard}
            >
              Copier
            </Button>
          </div>

          <div className="text-left text-muted-foreground space-y-2 text-sm">
            <li>3. Configure la résolution : <strong>1920x1080</strong></li>
            <li>4. L'overlay apparaîtra en bas à gauche ✨</li>
          </div>

          <a
            href={overlayUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex"
          >
            <Button variant="default" className="gap-2">
              <ExternalLink className="w-4 h-4" />
              Prévisualiser l'overlay
            </Button>
          </a>
        </div>

        <div className="text-sm text-muted-foreground">
          💡 Astuce : Lance Spotify et joue une musique pour voir l'overlay en action
        </div>
      </div>
    </div>
  );
};

export default Index;
