import { useState, useEffect } from 'react'
import { getReports } from '@/lib/firestore'
import type { Report, ReportType } from '@/types'

export function useReports(unitId?: string) {
  const [reports, setReports] = useState<Report[]>([])
  const [loading, setLoading] = useState(true)

  const fetch = async () => {
    setLoading(true)
    try {
      const data = await getReports(unitId)
      setReports(data)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetch()
  }, [unitId])

  const filtered = (type: ReportType) =>
    reports.filter(r => r.type === type)

  return { reports, filtered, loading, refetch: fetch }
}