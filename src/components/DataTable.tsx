import { useMemo, useState } from 'react'
import { ChevronUp, ChevronDown, Search, Columns3, Download, ChevronLeft, ChevronRight } from 'lucide-react'
import * as XLSX from 'xlsx'
import Button from './Button'

export interface ColumnDef<T> {
  key: string
  label: string
  render: (row: T) => React.ReactNode
  sortValue?: (row: T) => string | number
  filterOptions?: string[]
  filterValue?: (row: T) => string
  align?: 'left' | 'right' | 'center'
  width?: string
  exportValue?: (row: T) => string | number
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[]
  data: T[]
  getRowId: (row: T) => string
  searchableText?: (row: T) => string
  onRowClick?: (row: T) => void
  exportFileName?: string
  rightActions?: React.ReactNode
  emptyLabel?: string
  maxHeight?: string
}

const PAGE_SIZES = [10, 25, 50, 100]

export default function DataTable<T>({
  columns, data, getRowId, searchableText, onRowClick, exportFileName, rightActions, emptyLabel, maxHeight,
}: DataTableProps<T>) {
  const [search, setSearch] = useState('')
  const [colFilters, setColFilters] = useState<Record<string, string>>({})
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [showColumnPicker, setShowColumnPicker] = useState(false)
  const [visibleCols, setVisibleCols] = useState<Set<string>>(new Set(columns.map((c) => c.key)))

  const filtered = useMemo(() => {
    let rows = data
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      rows = rows.filter((r) => (searchableText ? searchableText(r) : '').toLowerCase().includes(q))
    }
    for (const [key, val] of Object.entries(colFilters)) {
      if (!val) continue
      const col = columns.find((c) => c.key === key)
      if (!col?.filterValue) continue
      rows = rows.filter((r) => col.filterValue!(r) === val)
    }
    return rows
  }, [data, search, colFilters, columns, searchableText])

  const sorted = useMemo(() => {
    if (!sortKey) return filtered
    const col = columns.find((c) => c.key === sortKey)
    if (!col?.sortValue) return filtered
    const copy = [...filtered]
    copy.sort((a, b) => {
      const va = col.sortValue!(a)
      const vb = col.sortValue!(b)
      const cmp = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb), 'ru')
      return sortDir === 'asc' ? cmp : -cmp
    })
    return copy
  }, [filtered, sortKey, sortDir, columns])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize)
  const activeColumns = columns.filter((c) => visibleCols.has(c.key))

  function toggleSort(key: string) {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    else { setSortKey(key); setSortDir('asc') }
  }

  function toggleCol(key: string) {
    setVisibleCols((prev) => {
      const next = new Set(prev)
      if (next.has(key)) { if (next.size > 1) next.delete(key) } else next.add(key)
      return next
    })
  }

  function exportExcel() {
    const rows = sorted.map((r) => {
      const obj: Record<string, string | number> = {}
      activeColumns.forEach((c) => { obj[c.label] = c.exportValue ? c.exportValue(r) : String(c.render(r)) })
      return obj
    })
    const ws = XLSX.utils.json_to_sheet(rows)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Данные')
    XLSX.writeFile(wb, `${exportFileName ?? 'export'}.xlsx`)
  }

  const filterableCols = columns.filter((c) => c.filterOptions && c.filterOptions.length > 0)

  return (
    <div className="card flex flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 p-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={15} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Поиск по таблице..."
            className="w-full rounded border border-slate-300 py-1.5 pl-8 pr-3 text-[13px] outline-none focus:border-brand-500"
          />
        </div>
        {filterableCols.map((c) => (
          <select
            key={c.key}
            value={colFilters[c.key] ?? ''}
            onChange={(e) => { setColFilters((f) => ({ ...f, [c.key]: e.target.value })); setPage(1) }}
            className="rounded border border-slate-300 px-2 py-1.5 text-[12px] text-slate-600 outline-none focus:border-brand-500"
          >
            <option value="">{c.label}: все</option>
            {c.filterOptions!.map((opt) => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        ))}
        <div className="relative">
          <Button size="sm" variant="secondary" icon={<Columns3 size={14} />} onClick={() => setShowColumnPicker((v) => !v)}>Столбцы</Button>
          {showColumnPicker && (
            <div className="absolute right-0 top-9 z-20 w-56 rounded border border-slate-200 bg-white p-2 shadow-lg">
              {columns.map((c) => (
                <label key={c.key} className="flex items-center gap-2 rounded px-2 py-1 text-[12px] hover:bg-slate-50">
                  <input type="checkbox" checked={visibleCols.has(c.key)} onChange={() => toggleCol(c.key)} />
                  {c.label}
                </label>
              ))}
            </div>
          )}
        </div>
        {exportFileName && <Button size="sm" variant="secondary" icon={<Download size={14} />} onClick={exportExcel}>Экспорт</Button>}
        {rightActions}
      </div>

      <div className="scrollbar-thin overflow-auto" style={{ maxHeight: maxHeight ?? '560px' }}>
        <table className="w-full text-left text-[13px]">
          <thead className="sticky top-0 z-10 bg-brand-900 text-white">
            <tr>
              {activeColumns.map((c) => (
                <th
                  key={c.key}
                  style={{ width: c.width }}
                  onClick={() => c.sortValue && toggleSort(c.key)}
                  className={`whitespace-nowrap px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wide ${c.sortValue ? 'cursor-pointer select-none' : ''} ${c.align === 'right' ? 'text-right' : c.align === 'center' ? 'text-center' : 'text-left'}`}
                >
                  <span className="inline-flex items-center gap-1">
                    {c.label}
                    {sortKey === c.key && (sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.length === 0 && (
              <tr><td colSpan={activeColumns.length} className="px-3 py-10 text-center text-slate-400">{emptyLabel ?? 'Нет данных'}</td></tr>
            )}
            {pageRows.map((row, i) => (
              <tr
                key={getRowId(row)}
                onClick={() => onRowClick?.(row)}
                className={`border-b border-slate-100 ${i % 2 === 1 ? 'bg-slate-50/60' : 'bg-white'} ${onRowClick ? 'cursor-pointer hover:bg-brand-50/60' : ''}`}
              >
                {activeColumns.map((c) => (
                  <td key={c.key} className={`px-3 py-2 align-middle ${c.align === 'right' ? 'text-right' : c.align === 'center' ? 'text-center' : 'text-left'}`}>
                    {c.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 px-3 py-2 text-[12px] text-slate-500">
        <div>Показано {pageRows.length ? (currentPage - 1) * pageSize + 1 : 0}–{(currentPage - 1) * pageSize + pageRows.length} из {sorted.length}</div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span>Строк:</span>
            <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1) }} className="rounded border border-slate-300 px-1.5 py-1 outline-none">
              {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-1">
            <button disabled={currentPage <= 1} onClick={() => setPage((p) => p - 1)} className="rounded p-1 disabled:opacity-30 hover:bg-slate-100"><ChevronLeft size={16} /></button>
            <span>{currentPage} / {totalPages}</span>
            <button disabled={currentPage >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded p-1 disabled:opacity-30 hover:bg-slate-100"><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>
    </div>
  )
}
