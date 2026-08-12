import { useState } from 'react'
import * as XLSX from 'xlsx'
import Modal from './Modal'
import Button from './Button'
import { useStore } from '../store/useStore'
import { suggestClassification } from '../lib/classify'
import { UploadCloud, CheckCircle2, XCircle, AlertCircle } from 'lucide-react'
import type { Need } from '../types'

interface Row {
  index: number
  name: string
  quantity: number
  unit: string
  price: number
  departmentCode: string
  month: number
  year: number
  status: 'valid' | 'duplicate' | 'error'
  error?: string
}

export default function ImportNeedsModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { departments, users, needs, findDuplicates, bulkImportNeeds } = useStore()
  const [rows, setRows] = useState<Row[] | null>(null)
  const [fileName, setFileName] = useState('')
  const [imported, setImported] = useState<number | null>(null)

  function reset() {
    setRows(null)
    setFileName('')
    setImported(null)
  }

  function handleFile(file: File) {
    setFileName(file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      const data = e.target?.result
      const wb = XLSX.read(data, { type: 'binary' })
      const sheet = wb.Sheets[wb.SheetNames[0]]
      const json: any[] = XLSX.utils.sheet_to_json(sheet)
      processRows(json)
    }
    reader.readAsBinaryString(file)
  }

  function processRows(json: any[]) {
    const parsed: Row[] = json.map((r, i) => {
      const name = String(r['Наименование'] ?? r['name'] ?? '').trim()
      const quantity = Number(r['Количество'] ?? r['quantity'] ?? 0)
      const unit = String(r['Единица измерения'] ?? r['unit'] ?? 'шт')
      const price = Number(r['Цена'] ?? r['price'] ?? 0)
      const departmentCode = String(r['Подразделение'] ?? r['department'] ?? '').trim()
      const month = Number(r['Месяц'] ?? r['month'] ?? 1)
      const year = Number(r['Год'] ?? r['year'] ?? 2026)

      let error: string | undefined
      if (!name) error = 'Не указано наименование'
      else if (!quantity || quantity <= 0) error = 'Некорректное количество'
      else if (!price || price <= 0) error = 'Некорректная цена'
      else if (!departments.find((d) => d.code === departmentCode)) error = 'Подразделение не найдено'

      let status: Row['status'] = error ? 'error' : 'valid'
      if (!error) {
        const dept = departments.find((d) => d.code === departmentCode)!
        const dup = findDuplicates({ name, category: suggestClassification(name).category, departmentId: dept.id, unit, plannedMonth: month })
        if (dup.length > 0 && dup[0].score > 0.7) status = 'duplicate'
      }
      return { index: i + 1, name, quantity, unit, price, departmentCode, month, year, status, error }
    })
    setRows(parsed)
  }

  function loadSampleFile() {
    const sample = [
      { 'Наименование': 'Поставка перчаток защитных', 'Категория': 'Спецодежда и СИЗ', 'Количество': 300, 'Единица измерения': 'компл', 'Цена': 4500, 'Подразделение': 'УОТ', 'Месяц': 9, 'Год': 2026 },
      { 'Наименование': 'Поставка спецодежды для работников производственных цехов', 'Категория': 'Спецодежда и СИЗ', 'Количество': 150, 'Единица измерения': 'компл', 'Цена': 35000, 'Подразделение': 'УОТ', 'Месяц': 3, 'Год': 2026 },
      { 'Наименование': 'Приобретение картриджей для принтеров', 'Категория': 'ИТ и связь', 'Количество': 80, 'Единица измерения': 'шт', 'Цена': 12500, 'Подразделение': 'УИТ', 'Месяц': 10, 'Год': 2026 },
      { 'Наименование': '', 'Категория': '', 'Количество': 0, 'Единица измерения': '', 'Цена': 0, 'Подразделение': 'УИТ', 'Месяц': 5, 'Год': 2026 },
      { 'Наименование': 'Услуги по грузоперевозке оборудования', 'Категория': 'Услуги', 'Количество': 6, 'Единица измерения': 'усл.ед', 'Цена': 220000, 'Подразделение': 'НЕТКОД', 'Месяц': 4, 'Год': 2026 },
    ]
    setFileName('demo_import_gpz.xlsx (пример)')
    processRows(sample)
  }

  function confirmImport() {
    if (!rows) return
    const valid = rows.filter((r) => r.status === 'valid')
    const toAdd: Array<Omit<Need, 'id' | 'code' | 'amount' | 'createdAt' | 'status' | 'inGpz'>> = valid.map((r) => {
      const dept = departments.find((d) => d.code === r.departmentCode)!
      const respUser = users.find((u) => u.departmentId === dept.id) ?? users[0]
      const cls = suggestClassification(r.name)
      return {
        name: r.name, description: '', category: cls.category, subcategory: cls.subcategory,
        classifierCode: cls.classifierCode, procurementType: cls.procurementType, quantity: r.quantity,
        unit: r.unit, price: r.price, currency: 'KZT', plannedMonth: r.month, year: r.year,
        departmentId: dept.id, responsibleUserId: respUser.id, justification: 'Импортировано из Excel',
        priority: 'Средний', comment: '',
      }
    })
    const count = bulkImportNeeds(toAdd)
    setImported(count)
  }

  const validCount = rows?.filter((r) => r.status === 'valid').length ?? 0
  const dupCount = rows?.filter((r) => r.status === 'duplicate').length ?? 0
  const errorCount = rows?.filter((r) => r.status === 'error').length ?? 0

  return (
    <Modal
      open={open}
      onClose={() => { reset(); onClose() }}
      title="Импорт потребностей из Excel"
      subtitle="Файл проверяется перед импортом: строки не загружаются автоматически"
      width="xl"
      footer={
        rows && imported === null ? (
          <>
            <Button variant="secondary" onClick={() => { reset(); onClose() }}>Отмена</Button>
            <Button variant="primary" disabled={validCount === 0} onClick={confirmImport}>Импортировать валидные строки ({validCount})</Button>
          </>
        ) : (
          <Button variant="primary" onClick={() => { reset(); onClose() }}>Закрыть</Button>
        )
      }
    >
      {!rows && (
        <div className="flex flex-col items-center justify-center gap-3 rounded border border-dashed border-slate-300 p-10 text-center">
          <UploadCloud size={30} className="text-slate-300" />
          <div className="text-[13px] text-slate-500">Загрузите файл .xlsx / .csv со списком потребностей</div>
          <input
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            className="text-[12.5px]"
          />
          <div className="text-[11px] text-slate-400">или</div>
          <Button size="sm" variant="secondary" onClick={loadSampleFile}>Загрузить демонстрационный файл</Button>
        </div>
      )}

      {rows && imported === null && (
        <div>
          <div className="mb-1 text-[12.5px] text-slate-500">Файл: {fileName}</div>
          <div className="mb-3 grid grid-cols-4 gap-2.5">
            <StatBox label="Всего строк" value={rows.length} />
            <StatBox label="Валидных" value={validCount} tone="success" />
            <StatBox label="Дубликаты" value={dupCount} tone="warning" />
            <StatBox label="Ошибки" value={errorCount} tone="danger" />
          </div>
          <div className="scrollbar-thin max-h-72 overflow-y-auto rounded border border-slate-200">
            <table className="w-full text-left text-[12px]">
              <thead className="sticky top-0 bg-slate-100 text-[10.5px] uppercase text-slate-500">
                <tr><th className="px-2 py-1.5">№</th><th className="px-2 py-1.5">Наименование</th><th className="px-2 py-1.5">Кол-во</th><th className="px-2 py-1.5">Цена</th><th className="px-2 py-1.5">Подразделение</th><th className="px-2 py-1.5">Статус</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.index} className="border-t border-slate-100">
                    <td className="px-2 py-1.5">{r.index}</td>
                    <td className="px-2 py-1.5">{r.name || <span className="text-slate-300">—</span>}</td>
                    <td className="px-2 py-1.5">{r.quantity}</td>
                    <td className="px-2 py-1.5">{r.price}</td>
                    <td className="px-2 py-1.5">{r.departmentCode}</td>
                    <td className="px-2 py-1.5">
                      {r.status === 'valid' && <span className="inline-flex items-center gap-1 text-emerald-600"><CheckCircle2 size={13} /> Валидна</span>}
                      {r.status === 'duplicate' && <span className="inline-flex items-center gap-1 text-amber-600"><AlertCircle size={13} /> Дубликат</span>}
                      {r.status === 'error' && <span className="inline-flex items-center gap-1 text-accent-600"><XCircle size={13} /> {r.error}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {imported !== null && (
        <div className="flex flex-col items-center gap-2 py-8 text-center">
          <CheckCircle2 size={34} className="text-emerald-500" />
          <div className="text-[14px] font-medium text-slate-700">Импортировано {imported} записей</div>
          <div className="text-[12.5px] text-slate-400">Строки с ошибками и дубликатами пропущены</div>
        </div>
      )}
    </Modal>
  )
}

function StatBox({ label, value, tone }: { label: string; value: number; tone?: 'success' | 'warning' | 'danger' }) {
  const colors: Record<string, string> = { success: 'text-emerald-600', warning: 'text-amber-600', danger: 'text-accent-600' }
  return (
    <div className="rounded border border-slate-200 bg-slate-50 p-2.5 text-center">
      <div className={`text-lg font-semibold ${tone ? colors[tone] : 'text-brand-800'}`}>{value}</div>
      <div className="text-[10.5px] uppercase text-slate-400">{label}</div>
    </div>
  )
}
