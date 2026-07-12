import { useCallback, useEffect, useState } from 'react'
import { api, type Page } from '../api'
import type { Entity } from '../types'

export function usePage(endpoint: string) {
  const [rows, setRows] = useState<Entity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = useCallback(() => {
    setLoading(true)
    setError('')
    void api<Page<Entity>>(`${endpoint}?size=100`)
      .then(page => setRows(page.content))
      .catch(e => setError((e as Error).message))
      .finally(() => setLoading(false))
  }, [endpoint])
  useEffect(() => { load() }, [load])
  return { rows, loading, error, setError, load }
}

export function useEntities(endpoint: string) {
  const [rows, setRows] = useState<Entity[]>([])
  useEffect(() => { api<Page<Entity>>(`${endpoint}?size=100`).then(page => setRows(page.content)).catch(() => setRows([])) }, [endpoint])
  return rows
}

export function useEntity(endpoint: string) {
  const [row, setRow] = useState<Entity | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => {
    setLoading(true)
    setError('')
    api<Entity>(endpoint).then(setRow).catch(e => setError((e as Error).message)).finally(() => setLoading(false))
  }, [endpoint])
  return { row, loading, error }
}
