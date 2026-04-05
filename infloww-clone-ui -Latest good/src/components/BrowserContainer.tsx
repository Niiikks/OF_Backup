import { useRef, useEffect, useCallback } from 'react'

interface BrowserContainerProps {
  activeAccountId: string | null
  onBoundsUpdate: (bounds: { x: number; y: number; width: number; height: number }) => void
  switching: boolean
}

export default function BrowserContainer({ activeAccountId, onBoundsUpdate, switching }: BrowserContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  const updateBounds = useCallback(() => {
    if (!containerRef.current) return
    const rect = containerRef.current.getBoundingClientRect()
    // Scale for devicePixelRatio is handled by Electron
    onBoundsUpdate({
      x: Math.round(rect.left),
      y: Math.round(rect.top),
      width: Math.round(rect.width),
      height: Math.round(rect.height),
    })
  }, [onBoundsUpdate])

  useEffect(() => {
    updateBounds()
    window.addEventListener('resize', updateBounds)
    return () => window.removeEventListener('resize', updateBounds)
  }, [updateBounds, activeAccountId])

  // Also update bounds after a small delay when switching
  useEffect(() => {
    if (activeAccountId) {
      const timer = setTimeout(updateBounds, 100)
      return () => clearTimeout(timer)
    }
  }, [activeAccountId, updateBounds])

  return (
    <div className="browser-container" ref={containerRef}>
      {switching && (
        <div className="browser-loading">
          <div className="browser-loading-spinner" />
          <span>Loading session...</span>
        </div>
      )}
      {!activeAccountId && !switching && (
        <div className="browser-empty">
          <div className="browser-empty-icon">
            <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
              <rect x="8" y="12" width="48" height="40" rx="6" stroke="currentColor" strokeWidth="3" />
              <line x1="8" y1="22" x2="56" y2="22" stroke="currentColor" strokeWidth="3" />
              <circle cx="16" cy="17" r="2" fill="currentColor" />
              <circle cx="22" cy="17" r="2" fill="currentColor" />
              <circle cx="28" cy="17" r="2" fill="currentColor" />
            </svg>
          </div>
          <h3>Select an account</h3>
          <p>Choose an account from the sidebar to open its browser session</p>
        </div>
      )}
    </div>
  )
}
