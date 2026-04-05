import { useState, useEffect, useCallback } from 'react'
import type { Account } from '../electron'

const isElectron = typeof window !== 'undefined' && !!window.electronAPI

export function useAccounts() {
  const [accounts, setAccounts] = useState<Account[]>([])
  const [activeAccountId, setActiveAccountId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [switching, setSwitching] = useState(false)

  const loadAccounts = useCallback(async () => {
    if (!isElectron) return
    try {
      const data = await window.electronAPI.getAccounts()
      setAccounts(data)
    } catch (err) {
      console.error('Failed to load accounts:', err)
    }
  }, [])

  useEffect(() => {
    loadAccounts()
  }, [loadAccounts])

  const addAccount = useCallback(async (data: Partial<Account>) => {
    if (!isElectron) return null
    setLoading(true)
    try {
      const account = await window.electronAPI.addAccount(data)
      await loadAccounts()
      return account
    } catch (err) {
      console.error('Failed to add account:', err)
      return null
    } finally {
      setLoading(false)
    }
  }, [loadAccounts])

  const removeAccount = useCallback(async (id: string) => {
    if (!isElectron) return
    setLoading(true)
    try {
      await window.electronAPI.removeAccount(id)
      if (activeAccountId === id) {
        setActiveAccountId(null)
        await window.electronAPI.hideSession()
      }
      await loadAccounts()
    } catch (err) {
      console.error('Failed to remove account:', err)
    } finally {
      setLoading(false)
    }
  }, [activeAccountId, loadAccounts])

  const selectAccount = useCallback(async (id: string) => {
    if (!isElectron) return
    if (id === activeAccountId) return
    
    setSwitching(true)
    try {
      await window.electronAPI.createSession(id)
      setActiveAccountId(id)
    } catch (err) {
      console.error('Failed to select account:', err)
    } finally {
      setSwitching(false)
    }
  }, [activeAccountId])

  const hideActiveSession = useCallback(async () => {
    if (!isElectron) return
    try {
      await window.electronAPI.hideSession()
      setActiveAccountId(null)
    } catch (err) {
      console.error('Failed to hide session:', err)
    }
  }, [])

  const updateBounds = useCallback(async (bounds: { x: number; y: number; width: number; height: number }) => {
    if (!isElectron) return
    try {
      await window.electronAPI.setSessionBounds(bounds)
    } catch (err) {
      console.error('Failed to update bounds:', err)
    }
  }, [])

  return {
    accounts,
    activeAccountId,
    loading,
    switching,
    addAccount,
    removeAccount,
    selectAccount,
    hideActiveSession,
    updateBounds,
    isElectron,
  }
}
