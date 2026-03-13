import { createContext, useContext } from 'react'

const AdminContext = createContext(null)

export function AdminProvider({ admin, children }) {
  return <AdminContext.Provider value={admin}>{children}</AdminContext.Provider>
}

export function useAdmin() {
  const ctx = useContext(AdminContext)
  if (!ctx) throw new Error('useAdmin must be used inside AdminLayout')
  return ctx
}
