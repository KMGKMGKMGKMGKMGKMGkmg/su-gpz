export default function Logo({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-gradient-to-br from-brand-600 to-brand-800 text-[13px] font-bold tracking-tight text-white border border-brand-400/40">
        KMG
      </div>
      {!collapsed && (
        <div className="leading-tight">
          <div className="text-[13px] font-semibold tracking-wide text-white">СУ ГПЗ</div>
          <div className="text-[10px] text-brand-200">KazMunayGas Group</div>
        </div>
      )}
    </div>
  )
}
