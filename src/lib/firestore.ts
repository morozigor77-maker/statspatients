import {
  collection, doc, getDocs, getDoc, addDoc, setDoc, updateDoc,
  deleteDoc, query, where, orderBy, Timestamp
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import type { Report, Unit, AppUser } from '@/types'

// ─── UNITS ───────────────────────────────────────────────
export async function getUnits(): Promise<Unit[]> {
  const snap = await getDocs(query(collection(db, 'units'), orderBy('order')))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Unit))
}

export async function addUnit(name: string, order: number) {
  return addDoc(collection(db, 'units'), { name, order })
}

export async function deleteUnit(id: string) {
  return deleteDoc(doc(db, 'units', id))
}

// ─── USERS ───────────────────────────────────────────────
export async function getUsers(): Promise<AppUser[]> {
  const snap = await getDocs(collection(db, 'users'))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as AppUser))
}

export async function addUser(id: string, data: Omit<AppUser, 'id'>) {
  return setDoc(doc(db, 'users', id), { ...data })
}

export async function deleteUser(id: string) {
  return deleteDoc(doc(db, 'users', id))
}

// ─── REPORTS ─────────────────────────────────────────────
export async function getReports(unitId?: string): Promise<Report[]> {
  const constraints = unitId
    ? [where('unitId', '==', unitId), orderBy('reportDate', 'desc')]
    : [orderBy('reportDate', 'desc')]
  const snap = await getDocs(query(collection(db, 'reports'), ...constraints))
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Report))
}

export async function getReport(id: string): Promise<Report | null> {
  const snap = await getDoc(doc(db, 'reports', id))
  if (!snap.exists()) return null
  return { id: snap.id, ...snap.data() } as Report
}

export async function addReport(data: Omit<Report, 'id'>) {
  return addDoc(collection(db, 'reports'), {
    ...data,
    createdAt: Timestamp.now().toDate().toISOString(),
    updatedAt: Timestamp.now().toDate().toISOString(),
  })
}

export async function updateReport(id: string, data: Partial<Report>) {
  return updateDoc(doc(db, 'reports', id), {
    ...data,
    updatedAt: Timestamp.now().toDate().toISOString(),
  })
}

export async function deleteReport(id: string) {
  return deleteDoc(doc(db, 'reports', id))
}