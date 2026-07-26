const PUBLISHED_APP_URL =
  "https://maison3dlaposte-a11y.github.io/Spotify-overlay/";

export const getPublicAppUrl = () => {
  const configuredUrl =
    import.meta.env.VITE_PUBLIC_APP_ORIGIN || PUBLISHED_APP_URL;

  return configuredUrl.endsWith("/") ? configuredUrl : `${configuredUrl}/`;
};

export const getSpotifyRedirectUri = () =>
  new URL("callback", getPublicAppUrl()).toString();

export const getOverlayUrl = (userId?: string) => {
  const url = new URL("overlay", getPublicAppUrl());

  if (userId) {
    url.searchParams.set("id", userId);
  }

  return url.toString();
};