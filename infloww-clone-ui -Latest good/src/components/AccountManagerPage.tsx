import { useState } from 'react'
import {
  Plus,
  Trash2,
  Globe2,
  Shield,
  Fingerprint,
  MoreVertical,
  RefreshCw,
  ArrowLeft,
  ArrowRight,
  Search,
  WifiOff,
} from 'lucide-react'
import { useAccounts } from '../hooks/useAccounts'
import AddAccountModal from './AddAccountModal'
import BrowserContainer from './BrowserContainer'
import type { Account } from '../electron'

export default function AccountManagerPage() {
  const {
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
  } = useAccounts()

  const [showAddModal, setShowAddModal] = useState(false)
  const [contextMenuId, setContextMenuId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  const activeAccount = accounts.find((a) => a.id === activeAccountId) || null

  const filteredAccounts = accounts.filter((a) =>
    a.name.toLowerCase().includes(searchQuery.toLowerCase())
  )


  const handleGoBack = async () => {
    if (!activeAccountId || !isElectron) return
    await window.electronAPI.goBack(activeAccountId)
  }

  const handleGoForward = async () => {
    if (!activeAccountId || !isElectron) return
    await window.electronAPI.goForward(activeAccountId)
  }

  const handleReload = async () => {
    if (!activeAccountId || !isElectron) return
    await window.electronAPI.reloadSession(activeAccountId)
  }

  const handleRemove = async (id: string) => {
    setContextMenuId(null)
    if (window.confirm('Are you sure you want to remove this account? Session data will be deleted.')) {
      await removeAccount(id)
    }
  }

  return (
    <div className="acm-shell">
      <div className="acm-body">
        {/* Sidebar */}
        <aside className="acm-sidebar">
          <div className="acm-sidebar-header">
            <div className="acm-sidebar-search">
              <Search size={15} />
              <input
                type="text"
                placeholder="Search accounts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="acm-account-list">
            {filteredAccounts.map((account) => (
              <AccountCard
                key={account.id}
                account={account}
                isActive={account.id === activeAccountId}
                onSelect={() => selectAccount(account.id)}
                showMenu={contextMenuId === account.id}
                onToggleMenu={() => setContextMenuId(contextMenuId === account.id ? null : account.id)}
                onRemove={() => handleRemove(account.id)}
              />
            ))}
            {filteredAccounts.length === 0 && accounts.length > 0 && (
              <div className="acm-no-results">No matches found</div>
            )}
            {accounts.length === 0 && (
              <div className="acm-empty-accounts">
                <div className="acm-empty-icon">
                  <Globe2 size={32} />
                </div>
                <p>No accounts yet</p>
                <span>Add your first account to get started</span>
              </div>
            )}
          </div>

          <div className="acm-sidebar-footer">
            <button
              className="acm-add-btn"
              onClick={() => setShowAddModal(true)}
              disabled={loading}
            >
              <Plus size={18} />
              <span>Add Account</span>
            </button>
          </div>
        </aside>

        {/* Main content - Browser view */}
        <main className="acm-main">
          {activeAccount && (
            <div className="acm-session-bar">
              <div className="acm-session-info">
                <div className="acm-session-avatar" style={{ backgroundColor: activeAccount.color }}>
                  {activeAccount.initials}
                </div>
                <div className="acm-session-meta">
                  <strong>{activeAccount.name}</strong>
                  <span>{activeAccount.platform}</span>
                </div>
              </div>

              <div className="acm-browser-controls acm-browser-controls-inline">
                <button className="acm-nav-btn" onClick={handleGoBack} title="Back">
                  <ArrowLeft size={16} />
                </button>
                <button className="acm-nav-btn" onClick={handleGoForward} title="Forward">
                  <ArrowRight size={16} />
                </button>
                <button className="acm-nav-btn" onClick={handleReload} title="Reload">
                  <RefreshCw size={14} />
                </button>
                <div className="acm-url-bar">
                  <Globe2 size={14} />
                  <span>{activeAccount.url}</span>
                </div>
              </div>

              <div className="acm-session-indicators">
                {activeAccount.proxy ? (
                  <div className="acm-indicator acm-indicator-proxy" title="Proxy active">
                    <Shield size={13} />
                    <span>Proxy</span>
                  </div>
                ) : (
                  <div className="acm-indicator acm-indicator-no-proxy" title="No proxy">
                    <WifiOff size={13} />
                    <span>Direct</span>
                  </div>
                )}
                <div className="acm-indicator acm-indicator-fp" title="Fingerprint active">
                  <Fingerprint size={13} />
                  <span>FP Active</span>
                </div>
              </div>

              <button className="acm-session-close" onClick={hideActiveSession} title="Close session view">
                Close
              </button>
            </div>
          )}

          <BrowserContainer
            activeAccountId={activeAccountId}
            onBoundsUpdate={updateBounds}
            switching={switching}
          />
        </main>
      </div>

      <AddAccountModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={addAccount}
      />
    </div>
  )
}

function AccountCard({
  account,
  isActive,
  onSelect,
  showMenu,
  onToggleMenu,
  onRemove,
}: {
  account: Account
  isActive: boolean
  onSelect: () => void
  showMenu: boolean
  onToggleMenu: () => void
  onRemove: () => void
}) {
  return (
    <div className={`acm-account-card ${isActive ? 'acm-account-card-active' : ''}`}>
      <button className="acm-account-card-main" onClick={onSelect}>
        <div className="acm-account-avatar" style={{ backgroundColor: account.color }}>
          {account.initials}
          <span className={`acm-account-status-dot ${account.status === 'active' ? 'acm-dot-active' : ''}`} />
        </div>
        <div className="acm-account-info">
          <strong>{account.name}</strong>
          <span>{account.platform}</span>
        </div>
        <div className="acm-account-badges">
          {account.proxy && (
            <span className="acm-badge acm-badge-proxy" title="Proxy configured">
              <Shield size={11} />
            </span>
          )}
          <span className="acm-badge acm-badge-fp" title="Fingerprint active">
            <Fingerprint size={11} />
          </span>
        </div>
      </button>

      <div className="acm-account-menu-zone">
        <button className="acm-account-menu-btn" onClick={onToggleMenu}>
          <MoreVertical size={15} />
        </button>
        {showMenu && (
          <div className="acm-context-menu">
            <button className="acm-context-item acm-context-danger" onClick={onRemove}>
              <Trash2 size={14} />
              Remove Account
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
