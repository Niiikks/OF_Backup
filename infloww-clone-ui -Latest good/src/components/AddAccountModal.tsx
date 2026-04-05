import { useState } from 'react'
import { X, Globe2, Shield, Fingerprint, ChevronDown, RefreshCw } from 'lucide-react'
import type { Account, AccountProxy, AccountFingerprint } from '../electron'

interface AddAccountModalProps {
  open: boolean
  onClose: () => void
  onAdd: (data: Partial<Account>) => Promise<Account | null>
}

const platformOptions = [
  { value: 'OnlyFans', label: 'OnlyFans', url: 'https://onlyfans.com' },
  { value: 'Fansly', label: 'Fansly', url: 'https://fansly.com' },
  { value: 'Custom', label: 'Custom URL', url: '' },
]

const timezoneOptions = [
  'America/New_York', 'America/Los_Angeles', 'America/Chicago', 'America/Denver',
  'Europe/London', 'Europe/Berlin', 'Europe/Paris', 'Europe/Moscow',
  'Asia/Tokyo', 'Asia/Shanghai', 'Asia/Dubai', 'Asia/Kolkata',
  'Australia/Sydney', 'Pacific/Auckland',
]

const platformChoices = ['Win32', 'MacIntel', 'Linux x86_64']

const screenResolutions = [
  '1920x1080', '2560x1440', '1366x768', '1536x864', '1440x900', '1680x1050', '3840x2160',
]

function generateMacAddress() {
  const hexDigits = "0123456789ABCDEF";
  let macAddress = "";
  for (let i = 0; i < 6; i++) {
    macAddress += hexDigits.charAt(Math.floor(Math.random() * 16));
    macAddress += hexDigits.charAt(Math.floor(Math.random() * 16));
    if (i != 5) macAddress += "-";
  }
  return macAddress;
}

function generateDeviceName() {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let suffix = "";
  for (let i = 0; i < 7; i++) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `DESKTOP-${suffix}`;
}

export default function AddAccountModal({ open, onClose, onAdd }: AddAccountModalProps) {
  const [step, setStep] = useState<'basic' | 'proxy' | 'fingerprint'>('basic')
  const [saving, setSaving] = useState(false)

  // Basic
  const [name, setName] = useState('')
  const [platform, setPlatform] = useState('OnlyFans')
  const [customUrl, setCustomUrl] = useState('')

  // Proxy
  const [proxyEnabled, setProxyEnabled] = useState(false)
  const [proxyProtocol, setProxyProtocol] = useState('http')
  const [proxyHost, setProxyHost] = useState('')
  const [proxyPort, setProxyPort] = useState('')
  const [proxyUsername, setProxyUsername] = useState('')
  const [proxyPassword, setProxyPassword] = useState('')

  // Fingerprint
  const [fpPlatform, setFpPlatform] = useState('Win32')
  const [fpTimezone, setFpTimezone] = useState('America/New_York')
  const [fpScreen, setFpScreen] = useState('1536x864')
  const [fpLanguage, setFpLanguage] = useState('en-US')
  const [fpConcurrency, setFpConcurrency] = useState('8')
  const [fpMemory, setFpMemory] = useState('8')
  const [fpWebglVendor, setFpWebglVendor] = useState('Google Inc. (NVIDIA)')
  const [fpWebglRenderer, setFpWebglRenderer] = useState('ANGLE (NVIDIA, NVIDIA GeForce GTX 1660 SUPER Direct3D11 vs_5_0 ps_5_0)')
  const [fpDeviceName, setFpDeviceName] = useState(() => generateDeviceName())
  const [fpMacAddress, setFpMacAddress] = useState(() => generateMacAddress())
  const [fpWebrtcMode, setFpWebrtcMode] = useState('forward')

  const [proxyCheckState, setProxyCheckState] = useState<{
    status: 'idle' | 'checking' | 'success' | 'error'
    ip?: string
    country?: string
    error?: string
  }>({ status: 'idle' })

  const [dynamicTimezones, setDynamicTimezones] = useState<string[]>([])

  if (!open) return null

  const resetForm = () => {
    setStep('basic')
    setName('')
    setPlatform('OnlyFans')
    setCustomUrl('')
    setProxyEnabled(false)
    setProxyHost('')
    setProxyPort('')
    setProxyUsername('')
    setProxyPassword('')
    setProxyProtocol('http')
    setFpPlatform('Win32')
    setFpTimezone('America/New_York')
    setFpScreen('1536x864')
    setFpLanguage('en-US')
    setFpConcurrency('8')
    setFpMemory('8')
    setFpDeviceName(generateDeviceName())
    setFpMacAddress(generateMacAddress())
    setFpWebrtcMode('forward')
    setProxyCheckState({ status: 'idle' })
    setDynamicTimezones([])
  }

  const handleSubmit = async () => {
    if (!name.trim()) return

    setSaving(true)
    const selectedPlatform = platformOptions.find((p) => p.value === platform)
    const url = platform === 'Custom' ? customUrl : selectedPlatform?.url || 'https://onlyfans.com'

    const [screenW, screenH] = fpScreen.split('x').map(Number)

    const proxy: AccountProxy | null = proxyEnabled && proxyHost
      ? {
          protocol: proxyProtocol,
          host: proxyHost,
          port: proxyPort,
          username: proxyUsername,
          password: proxyPassword,
        }
      : null

    const fingerprint: AccountFingerprint = {
      seedId: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 15),
      deviceName: fpDeviceName,
      macAddress: fpMacAddress,
      platform: fpPlatform,
      vendor: fpPlatform === 'MacIntel' ? 'Apple Computer, Inc.' : 'Google Inc.',
      languages: [fpLanguage, fpLanguage.split('-')[0]],
      screen: { width: screenW || 1920, height: screenH || 1080 },
      timezone: fpTimezone,
      hardwareConcurrency: parseInt(fpConcurrency) || 8,
      deviceMemory: parseInt(fpMemory) || 8,
      maxTouchPoints: 0,
      colorDepth: 24,
      webglVendor: fpWebglVendor,
      webglRenderer: fpWebglRenderer,
      canvasNoise: Math.random() * 0.01,
      webrtcMode: fpWebrtcMode as 'forward' | 'disable' | 'real',
    }

    const result = await onAdd({
      name: name.trim(),
      platform,
      url,
      proxy,
      fingerprint,
    })

    setSaving(false)
    if (result) {
      resetForm()
      onClose()
    }
  }

  const handleCheckProxy = async () => {
    setProxyCheckState({ status: 'checking' })
    const testProxy: AccountProxy = {
      protocol: proxyProtocol,
      host: proxyHost,
      port: proxyPort,
      username: proxyUsername,
      password: proxyPassword,
    }
    
    try {
      const data = await window.electronAPI.checkProxy(testProxy)
      if (data && data.ip) {
        setProxyCheckState({
          status: 'success',
          ip: data.ip,
          country: data.countryCode,
        })
        if (data.timezone) {
          if (!timezoneOptions.includes(data.timezone) && !dynamicTimezones.includes(data.timezone)) {
             setDynamicTimezones(prev => [...prev, data.timezone])
          }
          setFpTimezone(data.timezone)
        }
      } else {
        setProxyCheckState({
           status: 'error',
           error: 'Failed to connect'
        })
      }
    } catch {
      setProxyCheckState({
        status: 'error',
        error: 'Network Error'
      })
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container modal-lg" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div className="modal-header-left">
            <div className="modal-icon-wrapper">
              {step === 'basic' && <Globe2 size={20} />}
              {step === 'proxy' && <Shield size={20} />}
              {step === 'fingerprint' && <Fingerprint size={20} />}
            </div>
            <div>
              <h2 className="modal-title">Add New Account</h2>
              <p className="modal-subtitle">
                {step === 'basic' && 'Account details and platform'}
                {step === 'proxy' && 'Proxy configuration for IP isolation'}
                {step === 'fingerprint' && 'Browser fingerprint settings'}
              </p>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Steps indicator */}
        <div className="modal-steps">
          <button
            className={`modal-step ${step === 'basic' ? 'modal-step-active' : ''}`}
            onClick={() => setStep('basic')}
          >
            <span className="modal-step-num">1</span>
            Account
          </button>
          <button
            className={`modal-step ${step === 'proxy' ? 'modal-step-active' : ''}`}
            onClick={() => setStep('proxy')}
          >
            <span className="modal-step-num">2</span>
            Proxy
          </button>
          <button
            className={`modal-step ${step === 'fingerprint' ? 'modal-step-active' : ''}`}
            onClick={() => setStep('fingerprint')}
          >
            <span className="modal-step-num">3</span>
            Fingerprint
          </button>
        </div>

        {/* Body */}
        <div className="modal-body">
          {step === 'basic' && (
            <div className="modal-form-grid">
              <div className="modal-field">
                <label>Account Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Nova Sage Main"
                  className="modal-input"
                  autoFocus
                />
              </div>

              <div className="modal-field">
                <label>Platform</label>
                <div className="modal-select-wrapper">
                  <select
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    className="modal-select"
                  >
                    {platformOptions.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="modal-select-chevron" />
                </div>
              </div>

              {platform === 'Custom' && (
                <div className="modal-field modal-field-full">
                  <label>Custom URL</label>
                  <input
                    type="url"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="modal-input"
                  />
                </div>
              )}
            </div>
          )}

          {step === 'proxy' && (
            <div className="modal-form-grid">
              <div className="modal-field modal-field-full">
                <div className="modal-toggle-row">
                  <div>
                    <label>Enable Proxy</label>
                    <p className="modal-field-hint">Route traffic through a proxy for IP isolation</p>
                  </div>
                  <button
                    className={`modal-toggle ${proxyEnabled ? 'modal-toggle-on' : ''}`}
                    onClick={() => setProxyEnabled(!proxyEnabled)}
                  >
                    <span />
                  </button>
                </div>
              </div>

              {proxyEnabled && (
                <>
                  <div className="modal-field">
                    <label>Protocol</label>
                    <div className="modal-select-wrapper">
                      <select
                        value={proxyProtocol}
                        onChange={(e) => setProxyProtocol(e.target.value)}
                        className="modal-select"
                      >
                        <option value="http">HTTP</option>
                        <option value="https">HTTPS</option>
                        <option value="socks5">SOCKS5</option>
                      </select>
                      <ChevronDown size={16} className="modal-select-chevron" />
                    </div>
                  </div>

                  <div className="modal-field">
                    <label>Host</label>
                    <input
                      type="text"
                      value={proxyHost}
                      onChange={(e) => setProxyHost(e.target.value)}
                      placeholder="proxy.example.com"
                      className="modal-input"
                    />
                  </div>

                  <div className="modal-field">
                    <label>Port</label>
                    <input
                      type="text"
                      value={proxyPort}
                      onChange={(e) => setProxyPort(e.target.value)}
                      placeholder="8080"
                      className="modal-input"
                    />
                  </div>

                  <div className="modal-field">
                    <label>Username <span className="modal-optional">(optional)</span></label>
                    <input
                      type="text"
                      value={proxyUsername}
                      onChange={(e) => setProxyUsername(e.target.value)}
                      placeholder="username"
                      className="modal-input"
                    />
                  </div>

                  <div className="modal-field">
                    <label>Password <span className="modal-optional">(optional)</span></label>
                    <input
                      type="password"
                      value={proxyPassword}
                      onChange={(e) => setProxyPassword(e.target.value)}
                      placeholder="••••••••"
                      className="modal-input"
                    />
                  </div>

                  <div className="modal-field modal-field-full" style={{ marginTop: 10 }}>
                    <button 
                      type="button"
                      className="modal-btn modal-btn-secondary" 
                      onClick={handleCheckProxy} 
                      disabled={proxyCheckState.status === 'checking'}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 8, width: 'auto' }}
                    >
                      <RefreshCw size={14} className={proxyCheckState.status === 'checking' ? 'animate-spin' : ''} />
                      {proxyCheckState.status === 'checking' ? 'Checking...' : 'Check Proxy'}
                    </button>
                    {proxyCheckState.status === 'success' && (
                      <div style={{ color: '#4ade80', fontSize: 13, marginTop: 12 }}>
                        <div>✔ Connected: {proxyCheckState.ip} ({proxyCheckState.country})</div>
                        <div style={{ color: '#9ca3af', fontSize: 12, marginTop: 4 }}>
                          Timezone automatically set to: <strong style={{color: '#fff'}}>{fpTimezone}</strong>
                        </div>
                      </div>
                    )}
                    {proxyCheckState.status === 'error' && (
                      <div style={{ color: '#f87171', fontSize: 13, marginTop: 12 }}>
                        ✖ Connection failed: {proxyCheckState.error}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {step === 'fingerprint' && (
            <div className="modal-form-grid">
              <div className="modal-field modal-field-full">
                <div className="modal-toggle-row">
                  <div>
                    <label>WebRTC Mode</label>
                    <p className="modal-field-hint">
                      {fpWebrtcMode === 'forward' && 'Forward: API active, only proxy IP visible (recommended)'}
                      {fpWebrtcMode === 'disable' && 'Disabled: WebRTC completely blocked'}
                      {fpWebrtcMode === 'real' && 'Real: No WebRTC protection (not recommended)'}
                    </p>
                  </div>
                  <div className="modal-select-wrapper" style={{ width: 140 }}>
                    <select value={fpWebrtcMode} onChange={(e) => setFpWebrtcMode(e.target.value)} className="modal-select">
                      <option value="forward">Forward</option>
                      <option value="disable">Disable</option>
                      <option value="real">Real</option>
                    </select>
                    <ChevronDown size={16} className="modal-select-chevron" />
                  </div>
                </div>
              </div>

              <div className="modal-field">
                <label>OS Platform</label>
                <div className="modal-select-wrapper">
                  <select value={fpPlatform} onChange={(e) => setFpPlatform(e.target.value)} className="modal-select">
                    {platformChoices.map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="modal-select-chevron" />
                </div>
              </div>

              <div className="modal-field">
                <label>Timezone</label>
                <div className="modal-select-wrapper">
                  <select value={fpTimezone} onChange={(e) => setFpTimezone(e.target.value)} className="modal-select">
                    {[...timezoneOptions, ...dynamicTimezones].map((tz) => (
                      <option key={tz} value={tz}>{tz}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="modal-select-chevron" />
                </div>
              </div>

              <div className="modal-field">
                <label>Screen Resolution</label>
                <div className="modal-select-wrapper">
                  <select value={fpScreen} onChange={(e) => setFpScreen(e.target.value)} className="modal-select">
                    {screenResolutions.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                  <ChevronDown size={16} className="modal-select-chevron" />
                </div>
              </div>

              <div className="modal-field">
                <label>Language</label>
                <input
                  type="text"
                  value={fpLanguage}
                  onChange={(e) => setFpLanguage(e.target.value)}
                  placeholder="en-US"
                  className="modal-input"
                />
              </div>

              <div className="modal-field">
                <label>CPU Cores</label>
                <input
                  type="number"
                  min="1"
                  max="128"
                  value={fpConcurrency}
                  onChange={(e) => setFpConcurrency(e.target.value)}
                  placeholder="8"
                  className="modal-input"
                />
              </div>

              <div className="modal-field">
                <label>RAM (GB)</label>
                <input
                  type="number"
                  min="1"
                  max="512"
                  value={fpMemory}
                  onChange={(e) => setFpMemory(e.target.value)}
                  placeholder="8"
                  className="modal-input"
                />
              </div>

              <div className="modal-field">
                <label>Device Name (OS)</label>
                <div className="modal-input-with-btn">
                  <input
                    type="text"
                    value={fpDeviceName}
                    onChange={(e) => setFpDeviceName(e.target.value)}
                    className="modal-input"
                  />
                  <button
                    type="button"
                    className="modal-regen-btn"
                    onClick={() => setFpDeviceName(generateDeviceName())}
                    title="Regenerate"
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              </div>

              <div className="modal-field">
                <label>MAC Address</label>
                <div className="modal-input-with-btn">
                  <input
                    type="text"
                    value={fpMacAddress}
                    onChange={(e) => setFpMacAddress(e.target.value)}
                    className="modal-input"
                  />
                  <button
                    type="button"
                    className="modal-regen-btn"
                    onClick={() => setFpMacAddress(generateMacAddress())}
                    title="Regenerate"
                  >
                    <RefreshCw size={14} />
                  </button>
                </div>
              </div>

              <div className="modal-field modal-field-full">
                <label>WebGL Vendor</label>
                <input
                  type="text"
                  value={fpWebglVendor}
                  onChange={(e) => setFpWebglVendor(e.target.value)}
                  className="modal-input"
                />
              </div>

              <div className="modal-field modal-field-full">
                <label>WebGL Renderer</label>
                <input
                  type="text"
                  value={fpWebglRenderer}
                  onChange={(e) => setFpWebglRenderer(e.target.value)}
                  className="modal-input"
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          {step !== 'basic' && (
            <button
              className="modal-btn modal-btn-secondary"
              onClick={() => setStep(step === 'fingerprint' ? 'proxy' : 'basic')}
            >
              Back
            </button>
          )}
          <div className="modal-footer-spacer" />
          {step !== 'fingerprint' ? (
            <button
              className="modal-btn modal-btn-primary"
              onClick={() => setStep(step === 'basic' ? 'proxy' : 'fingerprint')}
              disabled={step === 'basic' && !name.trim()}
            >
              Next
            </button>
          ) : (
            <button
              className="modal-btn modal-btn-primary"
              onClick={handleSubmit}
              disabled={saving || !name.trim()}
            >
              {saving ? 'Creating...' : 'Create Account'}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
