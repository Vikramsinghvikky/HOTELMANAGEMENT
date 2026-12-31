import { useState, useRef, useCallback, useEffect } from 'react';

export function useAccurateLocation() {
  const isSecureContext =
    typeof window !== 'undefined' ? Boolean(window.isSecureContext) : true;

  const [status, setStatus] = useState('IDLE'); // 'IDLE' | 'SAMPLING' | 'DONE' | 'ERROR'
  const [bestSample, setBestSample] = useState(null);
  const [sampleCount, setSampleCount] = useState(0);
  const [permissionState, setPermissionState] = useState('unknown'); // 'prompt' | 'granted' | 'denied' | 'unknown'
  const [errorCode, setErrorCode] = useState(null); // 'DENIED' | 'UNAVAILABLE' | 'TIMEOUT' | 'UNSUPPORTED' | null

  const watchIdRef = useRef(null);
  const timerRef = useRef(null);
  const safetyTimerRef = useRef(null);
  const resolvedRef = useRef(false);

  const stopWatching = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    let permStatus = null;
    try {
      if (navigator.permissions?.query) {
        navigator.permissions
          .query({ name: 'geolocation' })
          .then((res) => {
            permStatus = res;
            setPermissionState(res.state || 'unknown');
            res.onchange = () => {
              setPermissionState(res.state || 'unknown');
            };
          })
          .catch(() => {});
      }
    } catch {
      // ignore unsupported permissions API
    }
    return () => {
      if (permStatus) permStatus.onchange = null;
      stopWatching();
    };
  }, [stopWatching]);

  const requestLocation = useCallback(() => {
    return new Promise((resolve, reject) => {
      if (typeof navigator === 'undefined' || !navigator.geolocation) {
        setStatus('ERROR');
        setErrorCode('UNSUPPORTED');
        reject({ code: 0, mapped: 'UNSUPPORTED', message: 'Geolocation not supported' });
        return;
      }

      stopWatching();
      setStatus('SAMPLING');
      setBestSample(null);
      setSampleCount(0);
      setErrorCode(null);

      const samples = [];
      let currentBest = null;
      resolvedRef.current = false;

      const finishBest = () => {
        if (resolvedRef.current) return;
        resolvedRef.current = true;
        stopWatching();
        if (!currentBest) {
          setStatus('ERROR');
          setErrorCode('TIMEOUT');
          reject({ code: 3, mapped: 'TIMEOUT', message: 'GPS timeout' });
          return;
        }
        setStatus('DONE');
        resolve({
          lat: currentBest.lat,
          lng: currentBest.lng,
          accuracy: currentBest.accuracy,
          samples,
          client_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata',
        });
      };

      // Overall 12-second safety timeout
      safetyTimerRef.current = setTimeout(() => {
        finishBest();
      }, 12000);

      // Synchronously call watchPosition inside user gesture
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          if (resolvedRef.current) return;
          const reading = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: Math.round(pos.coords.accuracy || 50),
            timestamp: pos.timestamp || Date.now(),
          };
          samples.push(reading);
          setSampleCount(samples.length);

          if (!currentBest || reading.accuracy < currentBest.accuracy) {
            currentBest = reading;
            setBestSample(reading);
          }

          // Start hard 6-second timer once the first sample arrives
          if (samples.length === 1 && !timerRef.current) {
            timerRef.current = setTimeout(() => {
              finishBest();
            }, 6000);
          }

          if (samples.length >= 2 && reading.accuracy <= 45) {
            finishBest();
          }
        },
        (err) => {
          if (resolvedRef.current) return;
          if (currentBest) {
            finishBest();
            return;
          }
          resolvedRef.current = true;
          stopWatching();
          setStatus('ERROR');
          const mapped =
            err?.code === 1
              ? 'DENIED'
              : err?.code === 2
              ? 'UNAVAILABLE'
              : 'TIMEOUT';
          setErrorCode(mapped);
          reject({ code: err?.code || 3, mapped, message: err?.message || 'GPS error' });
        },
        { enableHighAccuracy: true, maximumAge: 0, timeout: 15000 }
      );
    });
  }, [stopWatching]);

  return {
    status,
    bestSample,
    sampleCount,
    permissionState,
    isSecureContext,
    errorCode,
    requestLocation,
    stopWatching,
  };
}
