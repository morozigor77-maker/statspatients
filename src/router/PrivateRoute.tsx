import { Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import type { Role } from '@/types'

interface Props {
  children: React.ReactNode
  allowedRoles?: Role[]
}

export function PrivateRoute({ children, allowedRoles }: Props) {
  const { user, appUser, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-stone-950">
        <div className="text-stone-400 text-sm">Завантаження...</div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!appUser) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-stone-950">
        <div className="text-red-400 text-sm">
          Доступ заборонено. Зверніться до адміністратора.
        </div>
      </div>
    )
  }

  if (allowedRoles && !allowedRoles.includes(appUser.role)) {
    return <Navigate to="/reports" replace />
  }

  return <>{children}</>
}