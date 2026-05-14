import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useReports } from '@/hooks/useReports'
import { useUnits } from '@/hooks/useUnits'
import { deleteReport } from '@/lib/firestore'
import { Button } from '@/components/ui/button'
import { ReportForm } from '@/components/reports/ReportForm'
import type { ReportType } from '@/types'
import { useNavigate } from 'react-router-dom'


export function ReportsPage() {
  const { appUser } = useAuth()
  const navigate = useNavigate()
  const unitFilter = appUser?.role === 'representative' ? appUser.unitId ?? undefined : undefined
  const { filtered, loading, refetch } = useReports(unitFilter)
  const { units } = useUnits()
  const [type, setType] = useState<ReportType>('weekly')
  const [selectedUnit, setSelectedUnit] = useState<string>('all')
  const [showForm, setShowForm] = useState(false)

  const isAdmin = appUser?.role === 'admin'
  const isRepresentative = appUser?.role === 'representative'

  const displayedReports = filtered(type).filter(r =>
    selectedUnit === 'all' ? true : r.unitId === selectedUnit
  )

  const handleDelete = async (id: string) => {
    if (!confirm('Видалити звіт?')) return
    await deleteReport(id)
    refetch()
  }

  const unitName = (id: string) =>
    units.find(u => u.id === id)?.name ?? id

  return (
    <div className="p-6">
      {showForm && (
        <ReportForm
          units={units}
          defaultUnitId={isRepresentative ? appUser?.unitId ?? undefined : undefined}
          defaultType={type}
          onSuccess={() => { setShowForm(false); refetch() }}
          onCancel={() => setShowForm(false)}
        />
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-stone-100">ЗВІТИ</h1>
          <p className="text-stone-400 text-sm">Щотижневі та денні медичні звіти</p>
        </div>
        {(isAdmin || isRepresentative) && (
          <Button
            onClick={() => setShowForm(true)}
            className="bg-stone-700 hover:bg-stone-600 text-stone-100"
          >
            + ДОДАТИ ЗВІТ
          </Button>
        )}
      </div>

      {/* Фільтри */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex bg-stone-800 rounded-md p-1 gap-1">
          <button
            onClick={() => setType('weekly')}
            className={`px-3 py-1 rounded text-sm transition-colors ${
              type === 'weekly'
                ? 'bg-stone-600 text-stone-100'
                : 'text-stone-400 hover:text-stone-100'
            }`}
          >
            Тижневі
          </button>
          <button
            onClick={() => setType('daily')}
            className={`px-3 py-1 rounded text-sm transition-colors ${
              type === 'daily'
                ? 'bg-stone-600 text-stone-100'
                : 'text-stone-400 hover:text-stone-100'
            }`}
          >
            Денні
          </button>
        </div>

        {!isRepresentative && (
          <select
            value={selectedUnit}
            onChange={e => setSelectedUnit(e.target.value)}
            className="bg-stone-800 border border-stone-700 text-stone-100 text-sm rounded-md px-3 py-1.5"
          >
            <option value="all">Всі підрозділи</option>
            {units.map(u => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        )}
      </div>

      {/* Таблиця */}
      <div className="bg-stone-900 rounded-lg border border-stone-800 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-stone-800">
              <th className="text-left px-4 py-3 text-stone-400 font-medium">Підрозділ</th>
              <th className="text-left px-4 py-3 text-stone-400 font-medium">Період</th>
              <th className="text-center px-4 py-3 text-stone-400 font-medium">Санітарні</th>
              <th className="text-center px-4 py-3 text-stone-400 font-medium">Безповоротні</th>
              <th className="text-center px-4 py-3 text-stone-400 font-medium">Евакуйовано</th>
              <th className="text-center px-4 py-3 text-stone-400 font-medium">НРК</th>
              <th className="text-center px-4 py-3 text-stone-400 font-medium">Поранені</th>
              <th className="text-center px-4 py-3 text-stone-400 font-medium">Турнікети</th>
              <th className="text-center px-4 py-3 text-stone-400 font-medium">Дії</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="text-center py-8 text-stone-500">
                  Завантаження...
                </td>
              </tr>
            ) : displayedReports.length === 0 ? (
              <tr>
                <td colSpan={9} className="text-center py-8 text-stone-500">
                  Звітів не знайдено
                </td>
              </tr>
            ) : (
              displayedReports.map(r => (
                <tr key={r.id} className="border-b border-stone-800 hover:bg-stone-800/50 transition-colors">
                  <td className="px-4 py-3 text-stone-100">{unitName(r.unitId)}</td>
                  <td className="px-4 py-3 text-stone-300">{r.reportDate}</td>
                  <td className="px-4 py-3 text-center text-stone-300">{r.losses.sanitary}</td>
                  <td className="px-4 py-3 text-center text-stone-300">{r.losses.fatal}</td>
                  <td className="px-4 py-3 text-center text-stone-300">{r.evacuations.total}</td>
                  <td className="px-4 py-3 text-center text-stone-300">{r.evacNRK}</td>
                  <td className="px-4 py-3 text-center text-stone-300">{r.woundedAtPosition}</td>
                  <td className="px-4 py-3 text-center text-stone-300">{r.tourniquetSyndrome}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                          onClick={() => navigate(`/reports/${r.id}`)}
                          className="text-stone-400 hover:text-stone-100 transition-colors">
                          👁
                      </button>
                      {isAdmin && (
                        <>
                          <button className="text-stone-400 hover:text-stone-100 transition-colors">
                            ✏️
                          </button>
                          <button
                            onClick={() => handleDelete(r.id)}
                            className="text-stone-400 hover:text-red-400 transition-colors"
                          >
                            🗑️
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-3 text-stone-500 text-xs">
        СТОРІНКА 1 / 1
      </div>
    </div>
  )
}