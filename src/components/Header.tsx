import { useMemo, useRef, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Bell, ChevronDown, FileText, ClipboardList, GitCompareArrows, Building2, FileBox } from 'lucide-react'
import { useStore } from '../store/useStore'
import { ROLE_LABELS, type Role } from '../types'
import { formatDateTime } from '../lib/format'
import NotificationPanel from './NotificationPanel'

export default function Header() {
  const navigate = useNavigate()
  const { needs, gpzItems, adjustments, departments, documents, currentUser, currentRole, setRole, notifications } = useStore()
  const [query, setQuery] = useState('')
  const [showResults, setShowResults] = useState(false)
  const [showNotif, setShowNotif] = useState(false)
  const [showUser, setShowUser] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setShowResults(false)
    }
    window.addEventListener('mousedown', onClick)
    return () => window.removeEventListener('mousedown', onClick)
  }, [])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (q.length < 2) return null
    const matchNeeds = needs.filter((n) => n.name.toLowerCase().includes(q) || n.code.toLowerCase().includes(q)).slice(0, 4)
    const matchGpz = gpzItems.filter((g) => g.name.toLowerCase().includes(q) || g.code.toLowerCase().includes(q)).slice(0, 4)
    const matchAdj = adjustments.filter((a) => a.number.toLowerCase().includes(q) || a.reason.toLowerCase().includes(q)).slice(0, 3)
    const matchDept = departments.filter((d) => d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q)).slice(0, 3)
    const matchDocs = documents.filter((d) => d.fileName.toLowerCase().includes(q)).slice(0, 3)
    return { matchNeeds, matchGpz, matchAdj, matchDept, matchDocs }
  }, [query, needs, gpzItems, adjustments, departments, documents])

  const unread = notifications.filter((n) => !n.read).length
  const user = currentUser()
  const dept = departments.find((d) => d.id === user.departmentId)

  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-slate-200 bg-white px-5">
      <div ref={boxRef} className="relative w-full max-w-md">
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(e) => { setQuery(e.target.value); setShowResults(true) }}
          onFocus={() => setShowResults(true)}
          placeholder="Глобальный поиск: потребности, ГПЗ, документы, подразделения..."
          className="w-full rounded border border-slate-300 bg-slate-50 py-1.5 pl-8 pr-3 text-[13px] outline-none focus:border-brand-500 focus:bg-white"
        />
        {showResults && results && (
          <div className="absolute left-0 top-10 z-30 max-h-96 w-[420px] overflow-y-auto rounded border border-slate-200 bg-white shadow-lg">
            {results.matchNeeds.length === 0 && results.matchGpz.length === 0 && results.matchAdj.length === 0 && results.matchDept.length === 0 && results.matchDocs.length === 0 && (
              <div className="p-4 text-center text-[13px] text-slate-400">Ничего не найдено</div>
            )}
            {results.matchNeeds.length > 0 && (
              <SearchGroup title="Потребности" icon={<FileText size={13} />}>
                {results.matchNeeds.map((n) => (
                  <SearchItem key={n.id} label={n.name} sub={n.code} onClick={() => { navigate(`/needs?open=${n.id}`); setShowResults(false) }} />
                ))}
              </SearchGroup>
            )}
            {results.matchGpz.length > 0 && (
              <SearchGroup title="Позиции ГПЗ" icon={<ClipboardList size={13} />}>
                {results.matchGpz.map((g) => (
                  <SearchItem key={g.id} label={g.name} sub={g.code} onClick={() => { navigate(`/gpz?open=${g.id}`); setShowResults(false) }} />
                ))}
              </SearchGroup>
            )}
            {results.matchAdj.length > 0 && (
              <SearchGroup title="Корректировки" icon={<GitCompareArrows size={13} />}>
                {results.matchAdj.map((a) => (
                  <SearchItem key={a.id} label={a.reason} sub={a.number} onClick={() => { navigate('/adjustments'); setShowResults(false) }} />
                ))}
              </SearchGroup>
            )}
            {results.matchDept.length > 0 && (
              <SearchGroup title="Подразделения" icon={<Building2 size={13} />}>
                {results.matchDept.map((d) => (
                  <SearchItem key={d.id} label={d.name} sub={d.code} onClick={() => { navigate(`/divisions?open=${d.id}`); setShowResults(false) }} />
                ))}
              </SearchGroup>
            )}
            {results.matchDocs.length > 0 && (
              <SearchGroup title="Документы" icon={<FileBox size={13} />}>
                {results.matchDocs.map((d) => (
                  <SearchItem key={d.id} label={d.fileName} sub={formatDateTime(d.uploadedAt)} onClick={() => setShowResults(false)} />
                ))}
              </SearchGroup>
            )}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-2">
        <div className="relative">
          <button onClick={() => { setShowNotif((v) => !v); setShowUser(false) }} className="relative flex h-9 w-9 items-center justify-center rounded text-slate-500 hover:bg-slate-100">
            <Bell size={17} />
            {unread > 0 && <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent-600 text-[9px] font-semibold text-white">{unread}</span>}
          </button>
          {showNotif && <NotificationPanel onClose={() => setShowNotif(false)} />}
        </div>

        <div className="relative">
          <button onClick={() => { setShowUser((v) => !v); setShowNotif(false) }} className="flex items-center gap-2 rounded px-2 py-1.5 hover:bg-slate-100">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-700 text-[11px] font-semibold text-white">{user.initials}</div>
            <div className="text-left leading-tight">
              <div className="text-[12.5px] font-medium text-slate-700">{user.name}</div>
              <div className="text-[10.5px] text-slate-400">{ROLE_LABELS[currentRole]} · {dept?.code}</div>
            </div>
            <ChevronDown size={14} className="text-slate-400" />
          </button>
          {showUser && (
            <div className="absolute right-0 top-11 z-30 w-72 rounded border border-slate-200 bg-white p-3 shadow-lg">
              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">Демо-режим: смена роли</div>
              <select
                value={currentRole}
                onChange={(e) => setRole(e.target.value as Role)}
                className="w-full rounded border border-slate-300 px-2 py-1.5 text-[13px] outline-none focus:border-brand-500"
              >
                {(Object.keys(ROLE_LABELS) as Role[]).map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
              </select>
              <div className="mt-3 border-t border-slate-100 pt-2 text-[12px] text-slate-500">
                <div>Подразделение: {dept?.name}</div>
                <div>E-mail: {user.email}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function SearchGroup({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="border-b border-slate-100 py-1.5 last:border-0">
      <div className="flex items-center gap-1.5 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">{icon}{title}</div>
      {children}
    </div>
  )
}

function SearchItem({ label, sub, onClick }: { label: string; sub: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full flex-col items-start px-3 py-1.5 text-left hover:bg-brand-50">
      <span className="text-[13px] text-slate-700">{label}</span>
      <span className="text-[11px] text-slate-400">{sub}</span>
    </button>
  )
}
