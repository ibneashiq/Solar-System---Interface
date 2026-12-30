import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Camera, Info, X } from 'lucide-react';
import type { ComponentId, Language } from '../types/solar';
import { HARDWARE_DOCS } from '../data/hardwareDocs';
import { UI_TEXT } from '../data/i18n';

interface ReferenceModalProps {
  componentId: ComponentId | null;
  lang: Language;
  onClose: () => void;
}

function FallbackSchematic({ id }: { id: ComponentId }) {
  if (id === 'solar') {
    return (
      <svg viewBox="0 0 360 150" className="h-36 w-full max-w-sm" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <g key={i} transform={`translate(${24 + i * 80}, 20)`}>
            <rect width="68" height="96" rx="4" fill="#0f2942" stroke="#38bdf8" strokeWidth="2" />
            <line x1="0" y1="32" x2="68" y2="32" stroke="#38bdf8" strokeOpacity="0.45" />
            <line x1="0" y1="64" x2="68" y2="64" stroke="#38bdf8" strokeOpacity="0.45" />
            <line x1="34" y1="0" x2="34" y2="96" stroke="#38bdf8" strokeOpacity="0.45" />
            <text x="34" y="118" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">
              585W
            </text>
          </g>
        ))}
      </svg>
    );
  }
  if (id === 'db-box') {
    return (
      <svg viewBox="0 0 360 150" className="h-36 w-full max-w-sm" aria-hidden="true">
        <rect x="20" y="14" width="320" height="122" rx="10" fill="#1e293b" stroke="#64748b" strokeWidth="2" />
        <circle cx="180" cy="34" r="8" fill="#ef4444" />
        <text x="200" y="38" fill="#fca5a5" fontSize="11" fontWeight="700">K.E</text>
        {['1', '2', '3', '4/0', '5'].map((n, i) => (
          <g key={n} transform={`translate(${40 + i * 58}, 56)`}>
            <rect width="46" height="62" rx="4" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
            <rect x="11" y="16" width="24" height="18" rx="2" fill={i === 0 ? '#3b82f6' : i === 2 || i === 4 ? '#ef4444' : '#64748b'} />
            <text x="23" y="54" textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700">{n}</text>
          </g>
        ))}
      </svg>
    );
  }
  if (id === 'inverter') {
    return (
      <svg viewBox="0 0 360 150" className="h-36 w-full max-w-sm" aria-hidden="true">
        <rect x="95" y="10" width="170" height="130" rx="10" fill="#1d4ed8" fillOpacity="0.45" stroke="#60a5fa" strokeWidth="2" />
        <rect x="132" y="26" width="96" height="44" rx="4" fill="#0f172a" stroke="#475569" />
        <rect x="152" y="34" width="56" height="20" rx="2" fill="#0ea5e9" fillOpacity="0.3" />
        <circle cx="180" cy="96" r="14" fill="#0f172a" stroke="#38bdf8" strokeWidth="3" />
        <text x="180" y="130" textAnchor="middle" fill="#dbeafe" fontSize="11" fontWeight="700">VEYRON II 2500-24</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 360 150" className="h-36 w-full max-w-sm" aria-hidden="true">
      <rect x="120" y="12" width="120" height="126" rx="10" fill="#e2e8f0" fillOpacity="0.15" stroke="#cbd5e1" strokeWidth="2" />
      <rect x="160" y="12" width="40" height="126" fill="#0f172a" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x="172" y={108 - i * 12} width="16" height="6" rx="1" fill="#38bdf8" />
      ))}
      <text x="180" y="34" textAnchor="middle" fill="#e2e8f0" fontSize="10" fontWeight="700">DJDC</text>
    </svg>
  );
}

export function ReferenceModal({ componentId, lang, onClose }: ReferenceModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [imgFailed, setImgFailed] = useState(false);

  const doc = componentId ? HARDWARE_DOCS[componentId] : null;

  useEffect(() => {
    setImgFailed(false);
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (componentId && !dialog.open) {
      dialog.showModal();
    } else if (!componentId && dialog.open) {
      dialog.close();
    }
  }, [componentId]);

  // Fallback for browsers without <dialog closedby="any"> support (Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const outside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    let pressedOutside = false;
    const onDown = (e: PointerEvent) => {
      pressedOutside = outside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && outside(e)) dialog.close();
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="ref-modal-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      className="m-auto w-[min(94vw,680px)] rounded-2xl border border-slate-700 bg-slate-900 p-0 text-slate-100 shadow-2xl shadow-black/60"
    >
      {doc && (
        <div className="flex max-h-[88dvh] flex-col">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 border-b border-slate-800 px-5 py-4">
            <div className="flex items-start gap-3">
              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                <Camera className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h1 id="ref-modal-title" className="text-base font-bold text-slate-50 sm:text-lg">
                  {doc.title[lang]}
                </h1>
                <p className="text-xs text-slate-400">{doc.subtitle[lang]}</p>
              </div>
            </div>

            <form method="dialog">
              <button
                type="submit"
                autoFocus
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-300 transition hover:border-slate-500 hover:text-white"
                aria-label={UI_TEXT.closeModal[lang]}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          {/* Scrollable Body */}
          <div className="space-y-4 overflow-y-auto px-5 py-4">
            {/* Reference Photo / Fallback */}
            <div className="overflow-hidden rounded-xl border border-slate-700/80 bg-slate-950">
              {!imgFailed ? (
                <img
                  src={doc.imagePath}
                  alt={doc.title[lang]}
                  className="max-h-72 w-full object-contain"
                  onError={() => setImgFailed(true)}
                />
              ) : (
                <div className="flex flex-col items-center gap-2 px-4 py-5 text-center">
                  <FallbackSchematic id={doc.id} />
                  <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
                    <Info className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                    {UI_TEXT.photoMissingTitle[lang]}
                  </p>
                  <p className="text-xs text-slate-400">
                    {UI_TEXT.photoMissingHint[lang]}{' '}
                    <code className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-cyan-300">
                      {doc.expectedFilename}
                    </code>
                  </p>
                </div>
              )}
            </div>

            {/* Plain explanation */}
            <p className="text-sm leading-relaxed text-slate-300">{doc.description[lang]}</p>

            {/* Safety Warning */}
            <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-3.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-amber-300">
                  {UI_TEXT.safetyTitle[lang]}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-amber-100/90 sm:text-sm">
                  {doc.safetyWarning[lang]}
                </p>
              </div>
            </div>

            {/* Controls / LEDs Legend */}
            <div>
              <h2 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                {UI_TEXT.controlsLegendTitle[lang]}
              </h2>
              <div className="space-y-2">
                {doc.items.map((item) => (
                  <div
                    key={item.badge}
                    className="flex items-start gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                  >
                    <span
                      className={`mt-0.5 inline-flex shrink-0 items-center justify-center rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${item.color}`}
                    >
                      {item.badge}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-100 sm:text-sm">
                        {item.label[lang]}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-400">{item.desc[lang]}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex justify-end border-t border-slate-800 px-5 py-3">
            <form method="dialog">
              <button
                type="submit"
                className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-100 transition hover:border-slate-500 hover:bg-slate-700"
              >
                {UI_TEXT.closeModal[lang]}
              </button>
            </form>
          </div>
        </div>
      )}
    </dialog>
  );
}
