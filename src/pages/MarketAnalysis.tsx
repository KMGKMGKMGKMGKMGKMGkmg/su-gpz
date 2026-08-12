import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { LineChart } from 'lucide-react'
import { PageHeader } from '../components/Misc'
import DataTable, { type ColumnDef } from '../components/DataTable'
import { Badge } from '../components/Badge'
import { useStore } from '../store/useStore'
import { formatCurrency } from '../lib/format'
import PriceAnalysisModal from '../components/PriceAnalysisModal'
import type { Need } from '../types'

interface Row {
  need: Need
  count: number
  min: number
  avg: number
  max: number
}

export default function MarketAnalysis() {
  const { needs, priceSources, deptName } = useStore()
  const [params, setParams] = useSearchParams()
  const openId = params.get('open')

  const rows: Row[] = useMemo(() => needs.filter((n) => n.status !== 'Отклонено').map((need) => {
    const sources = priceSources.filter((p) => p.needId === need.id)
    const prices = sources.map((p) => p.price)
    return {
      need, count: sources.length,
      min: prices.length ? Math.min(...prices) : 0,
      avg: prices.length ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length) : 0,
      max: prices.length ? Math.max(...prices) : 0,
    }
  }), [needs, priceSources])

  const columns: ColumnDef<Row>[] = [
    { key: 'code', label: 'Код', render: (r) => <span className="font-medium text-brand-700">{r.need.code}</span>, sortValue: (r) => r.need.code },
    { key: 'name', label: 'Наименование', render: (r) => r.need.name, sortValue: (r) => r.need.name },
    { key: 'dept', label: 'Подразделение', render: (r) => deptName(r.need.departmentId), sortValue: (r) => deptName(r.need.departmentId) },
    { key: 'count', label: 'Источников', render: (r) => (r.count > 0 ? <Badge tone="brand">{r.count}</Badge> : <Badge>нет данных</Badge>), align: 'center', sortValue: (r) => r.count },
    { key: 'min', label: 'Минимум', render: (r) => (r.count ? formatCurrency(r.min) : '—'), align: 'right', sortValue: (r) => r.min },
    { key: 'avg', label: 'Среднее', render: (r) => (r.count ? formatCurrency(r.avg) : '—'), align: 'right', sortValue: (r) => r.avg },
    { key: 'max', label: 'Максимум', render: (r) => (r.count ? formatCurrency(r.max) : '—'), align: 'right', sortValue: (r) => r.max },
    { key: 'rec', label: 'Рекомендованная', render: (r) => (r.count ? <span className="font-semibold text-brand-700">{formatCurrency(r.avg)}</span> : '—'), align: 'right', sortValue: (r) => r.avg },
    { key: 'need_price', label: 'Цена в потребности', render: (r) => formatCurrency(r.need.price, r.need.currency), align: 'right', sortValue: (r) => r.need.price },
  ]

  return (
    <div>
      <PageHeader title="Анализ рынка цен" subtitle="Источники цен по каждой потребности, расчёт рекомендованной цены" />
      <DataTable
        columns={columns}
        data={rows}
        getRowId={(r) => r.need.id}
        searchableText={(r) => `${r.need.code} ${r.need.name} ${deptName(r.need.departmentId)}`}
        onRowClick={(r) => setParams({ open: r.need.id })}
        exportFileName="analiz_rynka"
        rightActions={<span className="ml-1 inline-flex items-center gap-1 text-[11.5px] text-slate-400"><LineChart size={13} /> Нажмите на строку для управления источниками</span>}
      />
      {openId && <PriceAnalysisModal needId={openId} onClose={() => setParams({})} />}
    </div>
  )
}
