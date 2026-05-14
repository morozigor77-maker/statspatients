import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import {
  LayoutDashboard,
  FileText,
  BarChart2,
  Users,
  LogOut,
} from 'lucide-react'

export function Sidebar() {
  const { appUser, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
      isActive
        ? 'bg-stone-700 text-stone-100'
        : 'text-stone-400 hover:text-stone-100 hover:bg-stone-800'
    }`

  return (
    <aside className="w-56 min-h-screen bg-stone-900 border-r border-stone-800 flex flex-col">
      <div className="px-4 py-5 border-b border-stone-800">
        <h1 className="text-stone-100 font-bold text-sm tracking-widest uppercase">
          Stats Patients
        </h1>
        <p className="text-stone-500 text-xs mt-0.5 truncate">{appUser?.name}</p>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {appUser?.role !== 'representative' && (
          <NavLink to="/dashboard" className={linkClass}>
            <LayoutDashboard size={16} />
            Дашборд
          </NavLink>
        )}

        <NavLink to="/reports" className={linkClass}>
          <FileText size={16} />
          Звіти
        </NavLink>

        {appUser?.role !== 'representative' && (
          <NavLink to="/analytics" className={linkClass}>
            <BarChart2 size={16} />
            Аналітика
          </NavLink>
        )}

        {appUser?.role === 'admin' && (
          <NavLink to="/admin" className={linkClass}>
            <Users size={16} />
            Адмін
          </NavLink>
        )}
      </nav>

      <div className="p-3 border-t border-stone-800">
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="w-full justify-start gap-3 text-stone-400 hover:text-stone-100 hover:bg-stone-800 text-sm"
        >
          <LogOut size={16} />
          Вийти
        </Button>
      </div>
    </aside>
  )
}