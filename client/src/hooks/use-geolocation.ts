import { useState, useCallback } from "react";

interface GeolocationState {
  loading: boolean;
  error: string | null;
  location: { latitude: number; longitude: number } | null;
}

interface GeolocationOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
}

export function useGeolocation(options: GeolocationOptions = {}) {
  const [state, setState] = useState<GeolocationState>({
    loading: false,
    error: null,
    location: null,
  });

  const getCurrentPosition = useCallback(() => {
    if (!navigator.geolocation) {
      setState(prev => ({ 
        ...prev, 
        error: "Geolokatsiya xizmati qo'llab-quvvatlanmaydi" 
      }));
      return;
    }

    setState(prev => ({ ...prev, loading: true, error: null }));

    const defaultOptions: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 300000,
      ...options,
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setState({
          loading: false,
          error: null,
          location: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
        });
      },
      (error) => {
        let errorMessage = "Geolokatsiya xatosi";
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Geolokatsiya ruxsati rad etildi";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Joylashuv ma'lumoti mavjud emas";
            break;
          case error.TIMEOUT:
            errorMessage = "Geolokatsiya so'rovi vaqti tugadi";
            break;
        }
        
        setState({
          loading: false,
          error: errorMessage,
          location: null,
        });
      },
      defaultOptions
    );
  }, [options]);

  return {
    ...state,
    getCurrentPosition,
  };
}
