import { useFocusEffect } from 'expo-router'
import { useCallback, useRef, useState } from 'react'
import { errorMessage } from '../api/ApiError'

export function useFocusData<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const generation = useRef(0)
  const reload = useCallback(async () => {
    const request = ++generation.current
    setLoading(true); setError(null)
    try { const next = await load(); if (request === generation.current) setData(next) }
    catch (cause) { if (request === generation.current) setError(errorMessage(cause)) }
    finally { if (request === generation.current) setLoading(false) }
  }, [load])
  useFocusEffect(useCallback(() => { void reload(); return () => { generation.current += 1 } }, [reload]))
  return { data, loading, error, reload, setData }
}
