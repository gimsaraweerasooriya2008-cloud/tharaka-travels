export default function AdminConfirmDialog({ open, title = 'Please confirm', message, confirmLabel = 'Delete', onConfirm, onCancel, busy = false }) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/55 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel?.() }}>
      <section role="alertdialog" aria-modal="true" aria-labelledby="admin-confirm-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-3 grid h-11 w-11 place-items-center rounded-full bg-rose-50 text-xl text-rose-600">!</div>
        <h3 id="admin-confirm-title" className="text-lg font-extrabold text-slate-900">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-slate-600">{message}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" disabled={busy} onClick={onCancel} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-50">Cancel</button>
          <button type="button" disabled={busy} onClick={onConfirm} className="rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700 disabled:opacity-50">{busy ? 'Deleting…' : confirmLabel}</button>
        </div>
      </section>
    </div>
  )
}
