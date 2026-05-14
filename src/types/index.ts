export type Role = 'admin' | 'observer' | 'representative'

export type ReportType = 'daily' | 'weekly'

export interface Unit {
  id: string
  name: string
  order: number
}

export interface AppUser {
  id: string
  email: string
  name: string
  role: Role
  unitId: string | null
}

export interface Losses {
  sanitary: number
  fatal: number
}

export interface Evacuations {
  total: number
  heavy: number
  medium: number
  light: number
  fallen: number
}

export interface Report {
  id: string
  type: ReportType
  reportDate: string
  reportWeekStart?: string
  unitId: string
  unitName?: string
  createdBy: string
  creatorName: string
  createdAt: string
  updatedAt: string
  situation: string
  plans: string
  issues: string
  losses: Losses
  evacuations: Evacuations
  woundedAtPosition: number
  evacNRK: number
  tourniquetSyndrome: number
}