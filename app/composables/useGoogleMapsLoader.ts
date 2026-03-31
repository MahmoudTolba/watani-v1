let googleMapsPromise: Promise<any | null> | null = null;

export const useGoogleMapsLoader = () => {
  const runtimeConfig = useRuntimeConfig();

  const loadGoogleMaps = async () => {
    if (!process.client) return null;

    if ((window as any).google?.maps) {
      return (window as any).google.maps;
    }

    if (googleMapsPromise) {
      return googleMapsPromise;
    }

    const apiKey = runtimeConfig.public.googleMapsApiKey;
    if (!apiKey) {
      console.error("Google Maps API key is missing.");
      return null;
    }

    googleMapsPromise = new Promise((resolve) => {
      const existingScript = document.querySelector(
        "script[data-google-maps='true']"
      ) as HTMLScriptElement | null;

      if (existingScript) {
        existingScript.addEventListener(
          "load",
          () => resolve((window as any).google?.maps || null),
          { once: true }
        );
        existingScript.addEventListener("error", () => resolve(null), {
          once: true,
        });
        return;
      }

      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
        String(apiKey)
      )}&libraries=places&loading=async`;
      script.async = true;
      script.defer = true;
      script.dataset.googleMaps = "true";
      script.onload = () => resolve((window as any).google?.maps || null);
      script.onerror = () => resolve(null);
      document.head.appendChild(script);

      // Safety timeout
      setTimeout(() => resolve((window as any).google?.maps || null), 10000);
    });

    return googleMapsPromise;
  };

  return {
    loadGoogleMaps,
  };
};
