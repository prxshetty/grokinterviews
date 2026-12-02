'use client';

import { useEffect, useState } from 'react';

interface VisitorCountState {
  visitors: number | null;
  available: boolean;
}

const REFRESH_INTERVAL_MS = 5 * 60 * 1000;

export function useVisitorCount(): VisitorCountState {
  const [state, setState] = useState<VisitorCountState>({
    visitors: null,
    available: false,
  });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const load = async () => {
      try {
        const response = await fetch('/api/analytics/visitors', {
          signal: controller.signal,
          cache: 'no-store',
        });
        if (!response.ok) {
          throw new Error(`Analytics request failed: ${response.status}`);
        }

        const data = (await response.json()) as VisitorCountState;
        if (active) {
          setState({
            visitors: data.visitors,
            available: data.available && data.visitors !== null,
          });
        }
      } catch (error) {
        if (
          active &&
          !(error instanceof DOMException && error.name === 'AbortError')
        ) {
          setState({ visitors: null, available: false });
        }
      }
    };

    void load();
    const interval = window.setInterval(load, REFRESH_INTERVAL_MS);

    return () => {
      active = false;
      controller.abort();
      window.clearInterval(interval);
    };
  }, []);

  return state;
}
