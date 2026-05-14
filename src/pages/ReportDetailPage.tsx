import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getReport } from '@/lib/firestore'
import { useUnits } from '@/hooks/useUnits'
import type { Report } from '@/types'

export function ReportDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { units } = useUnits()
  const [report, setReport] = useState<Report | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    getReport(id).then(r => {
      setReport(r)
      setLoading(false)
    })
  }, [id])

  const unitName = (unitId: string) =>
    units.find(u => u.id === unitId)?.name ?? unitId

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-stone-400">Завантаження...</p>
      </div>
    )
  }

  if (!report) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-red-400">Звіт не знайдено</p>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="flex items-center gap-3 mb-6">
        <button
          onClick={() => navigate('/reports')}
          className="text-stone-400 hover:text-stone-100 text-sm transition-colors"
        >
          ← ДО ЗВІТІВ
        </button>
        <span className="text-stone-600">|</span>
        <span className="text-stone-400 text-sm">
          Звітний період: {report.reportDate}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ліва панель */}
        <div className="bg-stone-900 rounded-lg border border-stone-800 p-5 space-y-4">
          <div>
            <h2 className="text-stone-100 font-bold text-lg">
              Звіт {unitName(report.unitId)} · {report.reportDate}
            </h2>
            <span className="text-stone-400 text-xs uppercase">
              {report.type === 'weekly' ? 'Тижневий' : 'Денний'}
            </span>
          </div>

          <div className="space-y-3 pt-2 border-t border-stone-800">
            <div>
              <p className="text-stone-400 text-xs uppercase tracking-wide mb-1">Стан та положення справ</p>
              <p className="text-stone-300 text-sm">{report.situation || '—'}</p>
            </div>

            <div>
              <p className="text-stone-400 text-xs uppercase tracking-wide mb-1">Втрати</p>
              <p className="text-stone-300 text-sm">
                Санітарні / Безповоротні: {report.losses.sanitary} / {report.losses.fatal}
              </p>
            </div>

            <div>
              <p className="text-stone-400 text-xs uppercase tracking-wide mb-1">Евакуації за тиждень</p>
              <div className="grid grid-cols-2 gap-1 text-sm text-stone-300">
                <span>Всього: {report.evacuations.total}</span>
                <span>Важкі: {report.evacuations.heavy}</span>
                <span>Середні: {report.evacuations.medium}</span>
                <span>Легкі: {report.evacuations.light}</span>
                <span>Полеглі: {report.evacuations.fallen}</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-sm">
              <div>
                <p className="text-stone-400 text-xs mb-0.5">Поранені на позиціях</p>
                <p className="text-stone-100 font-bold">{report.woundedAtPosition}</p>
              </div>
              <div>
                <p className="text-stone-400 text-xs mb-0.5">Евакуйовано на НРК</p>
                <p className="text-stone-100 font-bold">{report.evacNRK}</p>
              </div>
              <div>
                <p className="text-stone-400 text-xs mb-0.5">Турнікетні синдроми</p>
                <p className="text-stone-100 font-bold">{report.tourniquetSyndrome}</p>
              </div>
            </div>

            {report.plans && (
              <div>
                <p className="text-stone-400 text-xs uppercase tracking-wide mb-1">Плани на тиждень</p>
                <p className="text-stone-300 text-sm">{report.plans}</p>
              </div>
            )}

            {report.issues && (
              <div>
                <p className="text-stone-400 text-xs uppercase tracking-wide mb-1">Проблемні питання та потреби</p>
                <p className="text-stone-300 text-sm">{report.issues}</p>
              </div>
            )}

            <div className="pt-2 border-t border-stone-800 text-xs text-stone-500">
              <p>{report.createdAt?.slice(0, 10)}</p>
              <p>Підрозділ: {unitName(report.unitId)}</p>
            </div>
          </div>
        </div>

        {/* Права панель — заглушка для чарту */}
        <div className="bg-stone-900 rounded-lg border border-stone-800 p-5">
          <div>
            <h3 className="text-stone-100 font-bold">ДИНАМІКА ПІДРОЗДІЛУ</h3>
            <p className="text-stone-400 text-xs mt-0.5">Чарти будуть додані пізніше</p>
          </div>
        </div>
      </div>
    </div>
  )
}