import React, { useState, useEffect } from 'react';
import { 
  X, 
  ShieldCheck, 
  KeyRound, 
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface TeacherPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  checkpointCode: string;
  checkpointTitle: string;
  onValidate: (code: string) => void;
  isValidated: boolean;
}

export const TeacherPinModal: React.FC<TeacherPinModalProps> = ({
  isOpen,
  onClose,
  checkpointCode,
  checkpointTitle,
  onValidate,
  isValidated,
}) => {
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [success, setSuccess] = useState(isValidated);

  useEffect(() => {
    setSuccess(isValidated);
    if (!isOpen) {
      setPin('');
      setErrorMsg('');
    }
  }, [isValidated, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleVerify = () => {
    if (pin === '2025' || pin === '1234') {
      setSuccess(true);
      setErrorMsg('');
      onValidate(checkpointCode);
      try {
        confetti({
          particleCount: 70,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {
        // Confetti optional
      }
    } else {
      setErrorMsg('Clave incorrecta. Solicita revisión presencial al docente guía (Clave: 2025 o 1234).');
    }
  };

  const handleKeyClick = (digit: string) => {
    if (pin.length < 4) {
      setPin(prev => prev + digit);
    }
  };

  const handleClear = () => {
    setPin('');
    setErrorMsg('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkpoint-title"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-2xl shadow-2xl border border-sky-100 max-w-sm w-full overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* HEADER */}
        <div className="px-5 py-4 border-b border-sky-100 flex items-center justify-between bg-gradient-to-r from-[#0c4a6e] via-[#0369a1] to-[#0284c7] text-white">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/15 rounded-xl text-amber-200">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h3 id="checkpoint-title" className="font-bold text-xs uppercase tracking-wider">{checkpointCode}</h3>
              <p className="text-[11px] text-sky-100 font-medium">Validación Docente Presencial</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar validación docente"
            className="min-h-[40px] min-w-[40px] p-1 hover:bg-white/10 rounded-lg text-sky-100 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* CONTENT */}
        <div className="p-5 space-y-4 text-center">
          {success ? (
            <div className="space-y-3 py-2">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto border-4 border-emerald-200 shadow-sm animate-bounce">
                <ShieldCheck className="w-9 h-9" />
              </div>
              <h4 className="font-bold text-sm text-emerald-950 uppercase tracking-wide">
                ¡Punto de Control Aprobado!
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                El docente ha certificado el cumplimiento de los estándares de diseño y rigurosidad técnica en {checkpointTitle}.
              </p>
              <button
                onClick={onClose}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md transition"
              >
                Continuar con el Cuaderno
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-1">
                <h4 className="font-bold text-xs text-slate-800 uppercase tracking-wide">
                  Ingreso de Clave Docente
                </h4>
                <p className="text-[11px] text-slate-500">
                  El guía del Colegio Ekirayá ingresa su PIN institucional (2025 o 1234) tras revisar tu estación de trabajo.
                </p>
              </div>

              {/* PIN Display */}
              <div className="flex justify-center items-center gap-2 py-1">
                {[0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className={`w-9 h-11 rounded-xl border-2 flex items-center justify-center font-mono text-base font-black transition-all ${
                      pin.length > i
                        ? 'border-[#0284c7] bg-sky-50 text-slate-800 ring-2 ring-sky-300/40'
                        : 'border-sky-100 bg-slate-50 text-slate-300'
                    }`}
                  >
                    {pin.length > i ? '●' : ''}
                  </div>
                ))}
              </div>

              {errorMsg && (
                <div className="text-[11px] text-rose-700 bg-rose-50 p-2 rounded-lg border border-rose-200 flex items-center gap-1.5 justify-center">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Numeric Keypad */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].map((btn) => (
                  <button
                    key={btn}
                    onClick={() => {
                      if (btn === 'C') handleClear();
                      else if (btn === 'OK') handleVerify();
                      else handleKeyClick(btn);
                    }}
                    className={`py-2.5 rounded-xl font-bold text-xs transition active:scale-95 shadow-2xs ${
                      btn === 'OK'
                        ? 'bg-gradient-to-r from-[#0ea5e9] to-[#7dd3fc] hover:opacity-90 text-white col-span-1 font-black'
                        : btn === 'C'
                        ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                        : 'bg-white hover:bg-sky-50 text-slate-700 border border-sky-100'
                    }`}
                  >
                    {btn}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
