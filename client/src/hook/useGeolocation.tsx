import { useCallback, useEffect, useRef, useState } from 'react';

export type GeoPosition = {
  lat: number;
  lon: number;
  accuracy?: number; // metros
  altitude?: number | null;
  altitudeAccuracy?: number | null;
  heading?: number | null;
  speed?: number | null;
  timestamp: number;
};

export type GeoError = {
  code: number;
  message: string;
};

export function useGeolocation() {
  const [position, setPosition] = useState<GeoPosition | null>(null);
  const [error, setError] = useState<GeoError | null>(null);
  const [loading, setLoading] = useState(false);

  const watchIdRef = useRef<number | null>(null);

  const defaultOptions: PositionOptions = {
    enableHighAccuracy: true,
    timeout: 10000, // 10s
    maximumAge: 0,
  };

  const toGeoPos = (p: GeolocationPosition): GeoPosition => ({
    lat: p.coords.latitude,
    lon: p.coords.longitude,
    accuracy: p.coords.accuracy,
    altitude: p.coords.altitude,
    altitudeAccuracy: p.coords.altitudeAccuracy,
    heading: p.coords.heading,
    speed: p.coords.speed,
    timestamp: p.timestamp,
  });

  const handleError = (e: GeolocationPositionError) => {
    setError({ code: e.code, message: e.message });
    setLoading(false);
  };

  const getCurrentPosition = useCallback(async (opts?: Partial<PositionOptions>) => {
    if (!('geolocation' in navigator)) {
      setError({ code: 0, message: 'Geolocation não suportada neste navegador' });
      return null;
    }

    setLoading(true);
    setError(null);

    const options: PositionOptions = { ...defaultOptions, ...(opts || {}) };

    return new Promise<GeoPosition | null>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const gp = toGeoPos(pos);
          setPosition(gp);
          setLoading(false);
          resolve(gp);
        },
        (err) => {
          handleError(err);
          resolve(null);
        },
        options,
      );
    });
  }, []);

  const startWatching = useCallback((opts?: Partial<PositionOptions>) => {
    if (!('geolocation' in navigator)) {
      setError({ code: 0, message: 'Geolocation não suportada neste navegador' });
      return null;
    }

    if (watchIdRef.current != null) return watchIdRef.current; // já assistindo

    setError(null);
    setLoading(true);
    const options: PositionOptions = { ...defaultOptions, ...(opts || {}) };

    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const gp = toGeoPos(pos);
        setPosition(gp);
        setLoading(false);
      },
      (err) => {
        handleError(err);
      },
      options,
    );

    watchIdRef.current = id;
    return id;
  }, []);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current != null && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  }, []);

  const checkPermission = useCallback(async (): Promise<PermissionState | 'unsupported'> => {
    if (!('permissions' in navigator)) return 'unsupported' as const;

    try {
      const status = await navigator.permissions.query({ name: 'geolocation' });
      return status.state as PermissionState;
    } catch {
      return 'unsupported' as const;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (watchIdRef.current != null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return {
    position,
    error,
    loading,
    getCurrentPosition,
    startWatching,
    stopWatching,
    checkPermission,
  };
}
