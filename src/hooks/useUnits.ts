import { useState, useEffect } from 'react'
import { getUnits } from '@/lib/firestore'
import type { Unit } from '@/types'

export function useUnits() {
  const [units, setUnits] = useState<Unit[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = async () => {
    setLoading(true)
    try {
      const data = await getUnits()
      setUnits(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetch()
  }, [])

  return { units, loading, refetch: fetch }
}