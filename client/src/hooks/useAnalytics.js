import { useState, useEffect, useCallback } from 'react';
import { analyticsApi, metricsApi } from '../api';
import toast from 'react-hot-toast';

function useAsync(fn, deps = [], options = {}) {
  const { interval, defaultData = null } = options;
  const [data, setData] = useState(defaultData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const run = useCallback(async () => {
    try {
      setLoading(true);
      const result = await fn();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err.message);
      if (!interval) toast.error(err.message);
    } finally {
      setLoading(false);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    run();
    if (interval) {
      const id = setInterval(run, interval);
      return () => clearInterval(id);
    }
  }, [run, interval]);

  return { data, loading, error, refetch: run };
}

export function useRealtimeMetrics(windowMin = 5) {
  return useAsync(
    async () => {
      const res = await metricsApi.realtime(windowMin);
      return res.data;
    },
    [windowMin],
    { interval: 15000 }
  );
}

export function useDailyMetrics(date) {
  return useAsync(
    async () => {
      const res = await metricsApi.daily(date);
      return res.data;
    },
    [date]
  );
}

export function useTimeSeries(params) {
  return useAsync(
    async () => {
      const res = await analyticsApi.timeSeries(params);
      return res.data;
    },
    [JSON.stringify(params)]
  );
}

export function useEventsByType(params) {
  return useAsync(
    async () => {
      const res = await analyticsApi.byType(params);
      return res.data;
    },
    [JSON.stringify(params)]
  );
}

export function useTopPages(params) {
  return useAsync(
    async () => {
      const res = await analyticsApi.topPages(params);
      return res.data;
    },
    [JSON.stringify(params)]
  );
}

export function useDeviceBreakdown(params) {
  return useAsync(
    async () => {
      const res = await analyticsApi.devices(params);
      return res.data;
    },
    [JSON.stringify(params)]
  );
}

export function useSystemStats() {
  return useAsync(
    async () => {
      const res = await metricsApi.system();
      return res.data;
    },
    [],
    { interval: 60000 }
  );
}
