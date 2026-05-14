import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { addReport } from '@/lib/firestore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import type { Unit, ReportType } from '@/types'

interface Props {
  units: Unit[]
  defaultUnitId?: string
  defaultType?: ReportType
  onSuccess: () => void
  onCancel: () => void
}

export function ReportForm({ units, defaultUnitId, defaultType = 'weekly', onSuccess, onCancel }: Props) {
  const { appUser } = useAuth()
  const [loading, setLoading] = useState(false)
  const [type, setType] = useState<ReportType>(defaultType)

  const [form, setForm] = useState({
    unitId: defaultUnitId ?? units[0]?.id ?? '',
    reportDate: new Date().toISOString().split('T')[0],
    situation: '',
    plans: '',
    issues: '',
    sanitaryLosses: 0,
    fatalLosses: 0,
    heavyEvac: 0,
    mediumEvac: 0,
    lightEvac: 0,
    fallenEvac: 0,
    woundedAtPosition: 0,
    evacNRK: 0,
    tourniquetSyndrome: 0,
  })

  const totalEvac = form.heavyEvac + form.mediumEvac + form.lightEvac + form.fallenEvac

  const set = (field: string, value: string | number) =>
    setForm(prev => ({ ...prev, [field]: value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!appUser) return
    setLoading(true)
    try {
      await addReport({
        type,
        reportDate: form.reportDate,
        reportWeekStart: type === 'weekly' ? form.reportDate : undefined,
        unitId: form.unitId,
        createdBy: appUser.id,
        creatorName: appUser.name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        situation: form.situation,
        plans: form.plans,
        issues: form.issues,
        losses: {
          sanitary: form.sanitaryLosses,
          fatal: form.fatalLosses,
        },
        evacuations: {
          total: totalEvac,
          heavy: form.heavyEvac,
          medium: form.mediumEvac,
          light: form.lightEvac,
          fallen: form.fallenEvac,
        },
        woundedAtPosition: form.woundedAtPosition,
        evacNRK: form.evacNRK,
        tourniquetSyndrome: form.tourniquetSyndrome,
      })
      onSuccess()
    } finally {
      setLoading(false)
    }
  }

  const numField = (label: string, field: string, value: number) => (
    <div className="space-y-1">
      <Label className="text-stone-400 text-xs uppercase tracking-wide">{label}</Label>
      <Input
        type="number"
        min={0}
        value={value}
        onChange={e => set(field, parseInt(e.target.value) || 0)}
        className="bg-stone-800 border-stone-700 text-stone-100 text-center"
      />
    </div>
  )

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }}>
      <div className="bg-stone-900 border border-stone-700 rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-4 border-b border-stone-800">
          <div>
            <h2 className="text-stone-100 font-bold">СТВОРИТИ НОВИЙ ЗВІТ</h2>
            <p className="text-stone-400 text-xs mt-0.5">Заповніть усі поля для подання звіту</p>
          </div>
          <button onClick={onCancel} className="text-stone-400 hover:text-stone-100">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {/* Тип + Підрозділ + Дата */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-stone-400 text-xs uppercase tracking-wide">Тип звіту</Label>
              <select
                value={type}
                onChange={e => setType(e.target.value as ReportType)}
                className="w-full bg-stone-800 border border-stone-700 text-stone-100 text-sm rounded-md px-3 py-2"
              >
                <option value="weekly">Тижневий</option>
                <option value="daily">Денний</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label className="text-stone-400 text-xs uppercase tracking-wide">Підрозділ</Label>
              <select
                value={form.unitId}
                onChange={e => set('unitId', e.target.value)}
                disabled={!!defaultUnitId}
                className="w-full bg-stone-800 border border-stone-700 text-stone-100 text-sm rounded-md px-3 py-2 disabled:opacity-50"
              >
                {units.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <Label className="text-stone-400 text-xs uppercase tracking-wide">
              {type === 'weekly' ? 'Звітний тиждень (початок)' : 'Дата'}
            </Label>
            <Input
              type="date"
              value={form.reportDate}
              onChange={e => set('reportDate', e.target.value)}
              className="bg-stone-800 border-stone-700 text-stone-100"
            />
          </div>

          {/* Стан справ */}
          <div className="space-y-1">
            <Label className="text-stone-400 text-xs uppercase tracking-wide">Загальний стан справ</Label>
            <textarea
              value={form.situation}
              onChange={e => set('situation', e.target.value)}
              placeholder="Коротко опишіть оперативну обстановку..."
              rows={3}
              className="w-full bg-stone-800 border border-stone-700 text-stone-100 text-sm rounded-md px-3 py-2 placeholder:text-stone-500 resize-none"
            />
          </div>

          {/* Втрати */}
          <div className="bg-stone-800/50 rounded-md p-3 space-y-3 border border-stone-700">
            <p className="text-stone-400 text-xs uppercase tracking-widest">Втрати</p>
            <div className="grid grid-cols-2 gap-3">
              {numField('Санітарні', 'sanitaryLosses', form.sanitaryLosses)}
              {numField('Безповоротні', 'fatalLosses', form.fatalLosses)}
            </div>
          </div>

          {/* Евакуації */}
          <div className="bg-stone-800/50 rounded-md p-3 space-y-3 border border-stone-700">
            <div className="flex items-center justify-between">
              <p className="text-stone-400 text-xs uppercase tracking-widest">Евакуації за тиждень</p>
              <p className="text-stone-400 text-xs">Всього: <span className="text-stone-100 font-bold">{totalEvac}</span></p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {numField('Важкі', 'heavyEvac', form.heavyEvac)}
              {numField('Середні', 'mediumEvac', form.mediumEvac)}
              {numField('Легкі', 'lightEvac', form.lightEvac)}
              {numField('Полеглі', 'fallenEvac', form.fallenEvac)}
            </div>
          </div>

          {/* Інше */}
          <div className="bg-stone-800/50 rounded-md p-3 space-y-3 border border-stone-700">
            <div className="grid grid-cols-3 gap-3">
              {numField('Поранені на позиціях', 'woundedAtPosition', form.woundedAtPosition)}
              {numField('Евакуйовано на НРК', 'evacNRK', form.evacNRK)}
              {numField('Турнікетні синдроми', 'tourniquetSyndrome', form.tourniquetSyndrome)}
            </div>
          </div>

          {/* Плани */}
          <div className="space-y-1">
            <Label className="text-stone-400 text-xs uppercase tracking-wide">Плани на тиждень</Label>
            <textarea
              value={form.plans}
              onChange={e => set('plans', e.target.value)}
              placeholder="Заходи, навчання, посилення..."
              rows={2}
              className="w-full bg-stone-800 border border-stone-700 text-stone-100 text-sm rounded-md px-3 py-2 placeholder:text-stone-500 resize-none"
            />
          </div>

          {/* Проблеми */}
          <div className="space-y-1">
            <Label className="text-stone-400 text-xs uppercase tracking-wide">Проблемні питання та потреби</Label>
            <textarea
              value={form.issues}
              onChange={e => set('issues', e.target.value)}
              placeholder="Дефіцит майна, технічні засоби..."
              rows={2}
              className="w-full bg-stone-800 border border-stone-700 text-stone-100 text-sm rounded-md px-3 py-2 placeholder:text-stone-500 resize-none"
            />
          </div>

          {/* Кнопки */}
          <div className="flex items-center justify-between pt-2 border-t border-stone-800">
            <button
              type="button"
              onClick={onCancel}
              className="text-stone-400 hover:text-stone-100 text-sm transition-colors"
            >
              СКАСУВАТИ
            </button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-stone-600 hover:bg-stone-500 text-stone-100"
            >
              {loading ? 'Збереження...' : 'ЗБЕРЕГТИ ЗВІТ'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}