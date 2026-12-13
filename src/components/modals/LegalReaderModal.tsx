import React, { useState, useEffect } from 'react';
import { X, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LegalReaderModalProps {
  isOpen: boolean;
  initialTab?: 'terms' | 'privacy';
  onClose: () => void;
}

export const LegalReaderModal: React.FC<LegalReaderModalProps> = ({
  isOpen,
  initialTab = 'terms',
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'terms' | 'privacy'>(initialTab);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0a0b0d]/50 backdrop-blur-xs"
        />

        {/* Modal Window: Flat, light mode, 0 shadows */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="relative w-full max-w-lg max-h-[85vh] flex flex-col bg-[#ffffff] rounded-[28px] border border-[#dedfe2] z-10 overflow-hidden"
        >
          {/* Modal Header */}
          <div className="px-6 pt-5 pb-3 border-b border-[#dedfe2] flex items-center justify-between shrink-0 bg-[#ffffff]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#0052ff]/10 text-[#0052ff] flex items-center justify-center shrink-0">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display font-extrabold text-base text-[#0a0b0d] leading-tight">
                  {activeTab === 'terms' ? 'Términos y Condiciones' : 'Política de Tratamiento de Datos'}
                </h3>
                <p className="text-[11px] text-[#8a919e]">
                  Marco legal colombiano • Ley 1581 de 2012 y Dec. 1377 de 2013
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-[#dedfe2] bg-[#ffffff] hover:bg-[#f7f8f9] text-[#5b616e] hover:text-[#0a0b0d] flex items-center justify-center transition-colors cursor-pointer"
              title="Cerrar documento"
              aria-label="Cerrar documento legal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Segmented Filter Pills */}
          <div className="px-6 py-2.5 shrink-0 bg-[#f7f8f9] border-b border-[#dedfe2] flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('terms')}
              className={`flex-1 py-1.5 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer ${activeTab === 'terms' ? 'bg-[#0052ff] text-white' : 'bg-white border border-[#dedfe2] text-[#4f566b] hover:bg-[#f7f8f9]'}`}
            >
              Términos y Condiciones
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('privacy')}
              className={`flex-1 py-1.5 px-3 rounded-full text-xs font-semibold transition-all cursor-pointer ${activeTab === 'privacy' ? 'bg-[#0052ff] text-white' : 'bg-white border border-[#dedfe2] text-[#4f566b] hover:bg-[#f7f8f9]'}`}
            >
              Política de Privacidad
            </button>
          </div>

          {/* Document Scrollable Content */}
          <div className="px-6 py-4 overflow-y-auto flex-1 space-y-4 text-xs text-[#5b616e] leading-relaxed">
            {activeTab === 'terms' ? (
              <div className="space-y-3.5">
                <div>
                  <h4 className="font-bold text-sm text-[#0a0b0d] mb-1">
                    1. Naturaleza y Propósito del Servicio
                  </h4>
                  <p>
                    KOPAR es una aplicación digital diseñada para la gestión transparente, presupuestación y liquidación sugerida de gastos compartidos del hogar entre personas convivientes. KOPAR no es una entidad financiera, no presta servicios de captación masiva de dineros, ni realiza intermediación bancaria.
                  </p>
                </div>

                <div className="pt-2 border-t border-[#dedfe2]">
                  <h4 className="font-bold text-sm text-[#0a0b0d] mb-1">
                    2. Exclusión de Manejo o Custodia de Fondos
                  </h4>
                  <p>
                    La plataforma no custodia, transfiere ni debita fondos económicos reales. Todas las transacciones dinerarias entre integrantes del hogar se efectúan de manera libre y voluntaria a través de los canales bancarios o billeteras electrónicas externas que ellos mismos seleccionen (tales como Nequi, Daviplata, transferencias interbancarias o efectivo).
                  </p>
                </div>

                <div className="pt-2 border-t border-[#dedfe2]">
                  <h4 className="font-bold text-sm text-[#0a0b0d] mb-1">
                    3. Responsabilidad sobre los Datos y Acuerdos
                  </h4>
                  <p>
                    Cada usuario es responsable exclusivo de la veracidad de los gastos, recibos, montos y porcentajes de repartición registrados en el hogar. KOPAR no interviene en discrepancias o disputas privadas entre convivientes respecto a sus acuerdos financieros internos.
                  </p>
                </div>

                <div className="pt-2 border-t border-[#dedfe2]">
                  <h4 className="font-bold text-sm text-[#0a0b0d] mb-1">
                    4. Seguridad de la Cuenta
                  </h4>
                  <p>
                    El usuario se compromete a mantener la confidencialidad de sus credenciales de acceso y a notificar oportunamente cualquier uso indebido o no autorizado de su cuenta.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                <div>
                  <h4 className="font-bold text-sm text-[#0a0b0d] mb-1">
                    1. Marco Normativo (Habeas Data Colombiano)
                  </h4>
                  <p>
                    En estricto cumplimiento de la Ley Estatutaria 1581 de 2012, el Decreto Reglamentario 1377 de 2013 y normas concordantes de la República de Colombia, KOPAR actúa como Responsable del Tratamiento de los datos personales suministrados voluntariamente por los usuarios.
                  </p>
                </div>

                <div className="pt-2 border-t border-[#dedfe2]">
                  <h4 className="font-bold text-sm text-[#0a0b0d] mb-1">
                    2. Datos Recolectados y Finalidad del Tratamiento
                  </h4>
                  <p>
                    Los datos solicitados (nombre completo, dirección de correo electrónico, fotografía de avatar opcional y registros de gastos del hogar) son recolectados con la única finalidad de:
                  </p>
                  <ul className="list-disc pl-4 mt-1.5 space-y-1">
                    <li>Identificar al usuario ante los demás integrantes autorizados del hogar.</li>
                    <li>Permitir el cálculo exacto de balances, deudas y liquidaciones colaborativas.</li>
                    <li>Facilitar la sincronización, historial y respaldo de las finanzas del hogar.</li>
                  </ul>
                  <p className="mt-1.5">
                    KOPAR no comercializa, no transfiere ni cede datos personales a terceros con fines comerciales o de publicidad no solicitada.
                  </p>
                </div>

                <div className="pt-2 border-t border-[#dedfe2]">
                  <h4 className="font-bold text-sm text-[#0a0b0d] mb-1">
                    3. Derechos del Titular (Derechos ARCO)
                  </h4>
                  <p>
                    De conformidad con el artículo 8 de la Ley 1581 de 2012, el titular de los datos personales tiene derecho a:
                  </p>
                  <ul className="list-disc pl-4 mt-1.5 space-y-1">
                    <li>Conocer, actualizar y rectificar sus datos personales frente a KOPAR.</li>
                    <li>Solicitar prueba de la autorización otorgada para el tratamiento.</li>
                    <li>Ser informado sobre el uso específico que se le ha dado a sus datos.</li>
                    <li>Revocar la autorización o solicitar la supresión de sus datos en cualquier momento cuando considere vulnerados sus derechos.</li>
                    <li>Acceder de forma gratuita a los datos personales que hayan sido objeto de tratamiento.</li>
                  </ul>
                </div>

                <div className="pt-2 border-t border-[#dedfe2]">
                  <h4 className="font-bold text-sm text-[#0a0b0d] mb-1">
                    4. Canales de Atención y Ejercicio de Derechos
                  </h4>
                  <p>
                    Para formular consultas, reclamos o ejercer sus derechos de Habeas Data, el titular puede contactar a nuestro equipo a través del correo oficial <span className="font-mono text-[#0052ff] font-semibold">privacidad@kopar.app</span> o mediante los canales de soporte integrados en la aplicación.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-3.5 border-t border-[#dedfe2] bg-[#f7f8f9] flex items-center justify-between shrink-0">
            <span className="text-[11px] text-[#8a919e]">
              KOPAR • Finanzas Transparentes
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-full bg-[#0052ff] hover:bg-[#0045d8] text-[#ffffff] text-xs font-bold transition-all cursor-pointer active:scale-[0.99]"
            >
              Entendido y cerrar
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
