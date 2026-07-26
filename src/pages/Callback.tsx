import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Music2, Copy, Check, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getOverlayUrl, getSpotifyRedirectUri } from "@/lib/app-url";

const Callback = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [overlayUrl, setOverlayUrl] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const code = searchParams.get("code");
    const errorParam = searchParams.get("error");

    if (errorParam) {
      setStatus("error");
      setError("Autorisation Spotify refusée");
      return;
    }

    if (!code) {
      setStatus("error");
      setError("Code d'autorisation manquant");
      return;
    }

    const exchangeCode = async () => {
      try {
        const redirectUri = getSpotifyRedirectUri();
        const { data, error } = await supabase.functions.invoke("rapid-service", {
          body: { code, redirect_uri: redirectUri },
        });

        if (error || data?.error) {
          setStatus("error");
          setError(data?.error || "Erreur lors de la connexion");
          return;
        }

        const url = getOverlayUrl(data.userId);
        setOverlayUrl(url);
        setDisplayName(data.displayName);
        setStatus("success");
      } catch (e) {
        setStatus("error");
        setError("Erreur inattendue");
      }
    };

    exchangeCode();
  }, [searchParams]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(overlayUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="text-center space-y-6 max-w-xl">
        <Music2 className="w-12 h-12 mx-auto text-primary" />

        {status === "loading" && (
          <div className="space-y-3">
            <h1 className="text-2xl font-bold text-foreground">Connexion en cours...</h1>
            <p className="text-muted-foreground">On connecte ton Spotify 🎵</p>
          </div>
        )}

        {status === "error" && (
          <div className="space-y-3">
            <h1 className="text-2xl font-bold text-destructive">Erreur</h1>
            <p className="text-muted-foreground">{error}</p>
            <a href={import.meta.env.BASE_URL}>
              <Button variant="secondary">Retour à l'accueil</Button>
            </a>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-6">
            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-foreground">
                C'est bon {displayName} ! 🎉
              </h1>
              <p className="text-muted-foreground">
                Ton overlay Spotify est prêt. Copie ce lien dans OBS/Streamlabs :
              </p>
            </div>

            <div className="bg-card border border-border rounded-lg p-4 space-y-3">
              <div className="flex gap-2 items-center bg-muted p-3 rounded-md">
                <code className="flex-1 text-xs text-foreground break-all">
                  {overlayUrl}
                </code>
                <Button size="sm" variant="secondary" onClick={copyToClipboard}>
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Copié !" : "Copier"}
                </Button>
              </div>

              <a href={overlayUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="default" className="gap-2 w-full">
                  <ExternalLink className="w-4 h-4" />
                  Prévisualiser mon overlay
                </Button>
              </a>
            </div>

            <div className="text-sm text-muted-foreground space-y-1">
              <p>📺 Ajoute une source <strong>Navigateur</strong> dans OBS</p>
              <p>📐 Résolution : <strong>1920x1080</strong></p>
              <p>💡 Lance Spotify et joue une musique !</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Callback;
