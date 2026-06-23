import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { COMPANY_DATA } from './constants';
import { Section, DataItem, ToastMessage, DocumentItem } from './types';
import { getAICompanyInsight } from './services/geminiService';

const Toast: React.FC<{ message: string; onClose: () => void }> = ({ message, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 2500);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 z-[250] w-[90%] max-w-xs animate-in fade-in slide-in-from-bottom-3 duration-200 no-print">
      <div className="bg-white border border-brand-primary/25 px-4 py-2.5 rounded-xl shadow-lg flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-brand-primary shrink-0" />
        <span className="text-xs font-bold text-gray-800 leading-tight">{message}</span>
      </div>
    </div>
  );
};

const ReportModal: React.FC<{ isOpen: boolean; onClose: () => void; onPrint: () => void }> = ({ isOpen, onClose, onPrint }) => {
  if (!isOpen) return null;

  const renderTable = (title: string, items: DataItem[]) => (
    <div className="mb-4 break-inside-avoid">
      <h3 className="text-xs sm:text-sm font-black mb-1.5 border-r-2 border-brand-primary pr-2 text-brand-primary">{title}</h3>
      <table className="w-full border-collapse border border-gray-150">
        <tbody>
          {items.map((item, i) => (
            <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
              <td className="border border-gray-150 p-1.5 text-[10px] font-bold text-brand-primary w-1/3 text-right">{item.label}</td>
              <td className="border border-gray-150 p-1.5 text-xs text-gray-800 text-right">{item.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-2 sm:p-4 bg-black/50 backdrop-blur-sm no-print">
      <div className="bg-white w-full max-w-2xl max-h-[96vh] rounded-2xl shadow-xl overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="p-3 border-b border-gray-100 flex justify-between items-center bg-gray-50 no-print">
          <div className="flex gap-2">
            <button onClick={onPrint} className="px-4 py-1.5 bg-brand-primary text-white rounded-full text-[11px] font-black hover:scale-102 transition-all shadow-md">تصدير PDF</button>
            <button onClick={onClose} className="px-4 py-1.5 bg-white border border-gray-200 text-gray-700 rounded-full text-[11px] font-black hover:bg-gray-100 transition-all">إغلاق</button>
          </div>
          <h2 className="text-xs sm:text-sm font-black text-brand-primary">معاينة التقرير الرسمي</h2>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-white printable-content">
          <div className="text-center border-b-2 border-brand-primary pb-4 mb-4">
            <div className="w-12 h-12 bg-brand-primary rounded-xl mx-auto mb-2 flex items-center justify-center text-white text-xl font-black shadow-sm">R</div>
            <h1 className="text-lg sm:text-xl font-black text-brand-primary mb-1">{COMPANY_DATA.profile.name}</h1>
            <p className="text-xs font-bold text-brand-secondary">{COMPANY_DATA.profile.tagline}</p>
            <div className="mt-2 flex justify-center gap-4 text-[10px] text-gray-500 font-bold">
              <span>تاريخ التقرير: {new Date().toLocaleDateString('ar-SA')}</span>
              <span>الرقم الموحد: {COMPANY_DATA.registry.items.find(i => i.label === 'الرقم الوطني الموحد للمنشأة' || i.label === 'الرقم الوطني الموحد')?.value}</span>
            </div>
          </div>

          <div className="mb-4 space-y-2 break-inside-avoid">
            <h3 className="text-sm font-black border-r-2 border-brand-primary pr-2 text-brand-primary">نبذة عن الشركة</h3>
            <p className="text-[11px] leading-relaxed text-gray-700 text-justify whitespace-pre-line">{COMPANY_DATA.profile.description}</p>
          </div>

          {/* Strategic framework summaries in print */}
          <div className="mb-4 grid grid-cols-2 gap-4 break-inside-avoid">
            <div>
              <h3 className="text-[10px] sm:text-xs font-black border-r-2 border-brand-primary pr-1.5 text-brand-primary mb-1">هدفنا</h3>
              <p className="text-[10px] text-gray-700 leading-relaxed text-justify whitespace-pre-line">{COMPANY_DATA.profile.goal}</p>
            </div>
            <div>
              <h3 className="text-[10px] sm:text-xs font-black border-r-2 border-brand-primary pr-1.5 text-brand-primary mb-1">رؤيتنا</h3>
              <p className="text-[10px] text-gray-700 leading-relaxed text-justify whitespace-pre-line">{COMPANY_DATA.profile.vision}</p>
            </div>
          </div>

          <div className="mb-4 grid grid-cols-2 gap-4 break-inside-avoid">
            <div>
              <h3 className="text-[10px] sm:text-xs font-black border-r-2 border-brand-primary pr-1.5 text-brand-primary mb-1">رسالتنا</h3>
              <p className="text-[10px] text-gray-700 leading-relaxed text-justify whitespace-pre-line">{COMPANY_DATA.profile.message}</p>
            </div>
            <div>
              <h3 className="text-[10px] sm:text-xs font-black border-r-2 border-brand-primary pr-1.5 text-brand-primary mb-1">مهمتنا</h3>
              <p className="text-[10px] text-gray-700 leading-relaxed text-justify whitespace-pre-line">{COMPANY_DATA.profile.mission}</p>
            </div>
          </div>

          {/* Values Section */}
          {COMPANY_DATA.profile.values && COMPANY_DATA.profile.values.length > 0 && (
            <div className="mb-4 break-inside-avoid">
              <h3 className="text-xs sm:text-sm font-black mb-2 border-r-2 border-brand-primary pr-2 text-brand-primary">قيمنا ومبادئنا</h3>
              <div className="grid grid-cols-2 gap-2">
                {COMPANY_DATA.profile.values.map((v, i) => (
                  <div key={i} className="border border-gray-100 rounded-lg p-2 bg-gray-50/50">
                    <h4 className="text-[11px] font-black text-brand-primary mb-0.5">{v.title}</h4>
                    <p className="text-[10px] text-gray-600 leading-tight">{v.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Philosophy & Ambition Section */}
          {(COMPANY_DATA.profile.philosophy || COMPANY_DATA.profile.ambition) && (
            <div className="mb-4 grid grid-cols-2 gap-4 break-inside-avoid">
              {COMPANY_DATA.profile.philosophy && (
                <div>
                  <h3 className="text-xs font-black mb-1 border-r-2 border-brand-primary pr-2 text-brand-primary">فلسفتنا العملية</h3>
                  <p className="text-[10px] text-gray-700 leading-tight text-justify whitespace-pre-line">{COMPANY_DATA.profile.philosophy}</p>
                </div>
              )}
              {COMPANY_DATA.profile.ambition && (
                <div>
                  <h3 className="text-xs font-black mb-1 border-r-2 border-brand-primary pr-2 text-brand-primary">طموح ريفانس</h3>
                  <p className="text-[10px] text-gray-700 leading-tight text-justify whitespace-pre-line">{COMPANY_DATA.profile.ambition}</p>
                </div>
              )}
            </div>
          )}

          {/* Vision 2030 Section */}
          {COMPANY_DATA.profile.vision2030 && (
            <div className="mb-4 p-3 bg-emerald-50 border border-emerald-100 rounded-xl break-inside-avoid">
              <h3 className="text-xs font-black mb-1 text-emerald-900 flex items-center gap-1.5">🇸🇦 ريفانس ورؤية المملكة 2030</h3>
              <p className="text-[10px] text-emerald-800 leading-relaxed text-justify whitespace-pre-line font-medium">{COMPANY_DATA.profile.vision2030}</p>
            </div>
          )}

          {/* Business Sectors */}
          {COMPANY_DATA.profile.businessSectors && COMPANY_DATA.profile.businessSectors.length > 0 && (
            <div className="mb-4 break-inside-avoid">
              <h3 className="text-xs sm:text-sm font-black mb-2 border-r-2 border-brand-primary pr-2 text-brand-primary">مجالات أعمالنا الرئيسية</h3>
              <div className="space-y-4">
                {COMPANY_DATA.profile.businessSectors.map((sector, i) => (
                  <div key={i} className="border border-gray-150 rounded-lg p-3 bg-white">
                    <h4 className="text-[11px] font-black text-brand-primary mb-0.5">{sector.title}</h4>
                    <p className="text-[10px] text-gray-500 mb-2">{sector.description}</p>
                    <div className="grid grid-cols-2 gap-2">
                      {sector.services.map((srv, j) => (
                        <div key={j} className="p-2 bg-gray-50 rounded border border-gray-100">
                          <h5 className="text-[10px] font-bold text-gray-800 mb-0.5">{srv.name}</h5>
                          <p className="text-[9px] text-gray-600 leading-snug">{srv.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Founder's Word */}
          {COMPANY_DATA.profile.founderWord && (
            <div className="mb-4 p-3 bg-amber-50/50 border border-amber-100 rounded-xl break-inside-avoid">
              <h3 className="text-xs font-black mb-1 text-amber-900">✍️ كلمة المؤسس</h3>
              <p className="text-[10px] text-amber-950 leading-relaxed text-justify whitespace-pre-line italic pr-2 border-r border-amber-300">{COMPANY_DATA.profile.founderWord}</p>
            </div>
          )}

          {renderTable("بيانات السجل التجاري", COMPANY_DATA.registry.items)}
          {COMPANY_DATA.bankAccount && renderTable(COMPANY_DATA.bankAccount.title, COMPANY_DATA.bankAccount.items)}
          {COMPANY_DATA.nationalAddress && renderTable(COMPANY_DATA.nationalAddress.title, COMPANY_DATA.nationalAddress.items)}
          {COMPANY_DATA.ecommerce && renderTable(COMPANY_DATA.ecommerce.title, COMPANY_DATA.ecommerce.items)}
          {renderTable("بيانات الاشتراكات", COMPANY_DATA.subscriptions.items)}
          {renderTable("بيانات التواصل", COMPANY_DATA.contact.items)}

          <div className="mb-4 break-inside-avoid">
            <h3 className="text-xs sm:text-sm font-black mb-1.5 border-r-2 border-brand-primary pr-2 text-brand-primary">حسابات التواصل الاجتماعي</h3>
            <div className="grid grid-cols-2 gap-2 border border-gray-100 rounded-xl p-3 bg-gray-50">
              {COMPANY_DATA.social.items.map((item, i) => (
                <div key={i} className="flex flex-col">
                  <span className="text-[9px] text-brand-secondary font-bold uppercase">{item.label}</span>
                  <span className="text-[10px] font-bold text-brand-primary break-all">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mb-4 break-inside-avoid">
            <h3 className="text-xs sm:text-sm font-black mb-1.5 border-r-2 border-brand-primary pr-2 text-brand-primary">الأنشطة المعتمدة</h3>
            <ul className="space-y-1.5 pr-4">
              {COMPANY_DATA.activities.items.map((item, i) => (
                <li key={i} className="text-[11px] text-gray-700 list-disc list-outside leading-tight font-medium">
                  {item.value}
                </li>
              ))}
            </ul>
          </div>

          <div className="mb-4 break-inside-avoid">
            <h3 className="text-xs sm:text-sm font-black mb-1.5 border-r-2 border-brand-primary pr-2 text-brand-primary">المستندات والوثائق</h3>
            <table className="w-full border-collapse border border-gray-150">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-gray-150 p-2 text-right text-brand-primary text-xs">المستند</th>
                  <th className="border border-gray-150 p-2 text-right text-brand-primary text-xs">الرابط المرجعي</th>
                </tr>
              </thead>
              <tbody>
                {COMPANY_DATA.documents.items.map((doc, i) => (
                  <tr key={i}>
                    <td className="border border-gray-150 p-2 font-bold text-[11px]">
                      <a href={doc.url} target="_blank" rel="noopener noreferrer" className="text-brand-primary underline">
                        {doc.name}
                      </a>
                    </td>
                    <td className="border border-gray-150 p-2 text-[9px] text-gray-400 font-mono break-all">{doc.url}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-8 pt-4 border-t border-gray-100 text-center text-gray-400 text-[10px] font-bold">
            <p>هذا التقرير تم توليده آلياً من منصة ريفانس المالية - جميع الحقوق محفوظة © {new Date().getFullYear()}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const DataRow: React.FC<{ item: DataItem; onCopy: (text: string) => void }> = ({ item, onCopy }) => {
  return (
    <div className="group flex items-center justify-between py-1.5 px-2.5 sm:py-2 sm:px-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-all">
      <div className="flex flex-col gap-0.5">
        <span className="text-[9px] sm:text-[10px] text-brand-primary font-bold uppercase tracking-wider text-right">{item.label}</span>
        <span className="text-xs sm:text-sm font-medium text-gray-900 text-right leading-relaxed">
          {item.value}
        </span>
      </div>
      <button
        onClick={() => onCopy(item.value)}
        className="no-print p-1 bg-gray-100 border border-gray-250 rounded-md text-gray-400 hover:text-brand-primary hover:bg-brand-primary/5 hover:border-brand-primary/20 transition-all opacity-40 group-hover:opacity-100"
        title="نسخ"
      >
        <span className="text-[9px] sm:text-[11px]">📋</span>
      </button>
    </div>
  );
};

const DataPill: React.FC<{ item: DataItem; onCopy: (text: string) => void }> = ({ item, onCopy }) => {
  return (
    <div className="group flex items-center justify-between py-1.5 px-2.5 sm:py-2 sm:px-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-all">
      <div className="flex flex-col gap-0.5">
        {item.label && <span className="text-[9px] sm:text-[10px] text-brand-primary font-bold uppercase tracking-wider text-right">{item.label}</span>}
        <span className="text-xs sm:text-sm font-medium text-gray-700 text-right leading-relaxed break-all">
          {item.value}
        </span>
      </div>
      <button
        onClick={() => onCopy(item.value)}
        className="no-print p-1 bg-gray-100 border border-gray-250 rounded-md text-gray-400 hover:text-brand-primary hover:bg-brand-primary/5 hover:border-brand-primary/20 transition-all opacity-40 group-hover:opacity-100"
        title="نسخ"
      >
        <span className="text-[9px] sm:text-[11px]">📋</span>
      </button>
    </div>
  );
};

const DocumentRow: React.FC<{ doc: DocumentItem }> = ({ doc }) => {
  return (
    <div className="flex items-center justify-between gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-brand-primary/30 transition-all group shadow-sm">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-brand-primary/5 text-brand-primary rounded-full text-xs shrink-0">
          📄
        </div>
        <a 
          href={doc.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="font-bold text-gray-950 text-right hover:text-brand-primary transition-colors text-xs sm:text-sm leading-tight"
        >
          {doc.name}
        </a>
      </div>
      <div className="flex gap-1 no-print shrink-0">
        <a 
          href={doc.url} 
          target="_blank" 
          rel="noopener noreferrer"
          className="px-2.5 py-1 bg-brand-primary text-white text-[10px] font-bold rounded-lg shadow-sm hover:bg-brand-primary/90 transition-all flex items-center justify-center gap-1"
        >
          <span>تحميل</span>
          <span className="text-[10px]">⬇️</span>
        </a>
      </div>
      <span className="hidden print:block text-[10px] text-black/50">{doc.url}</span>
    </div>
  );
};

const CompanyProfile: React.FC = () => {
  const p = COMPANY_DATA.profile;
  return (
    <section className="space-y-4 no-print">
      {/* Hero Header */}
      <div className="bg-white border-b-2 border-brand-secondary p-4 sm:p-6 md:p-8 relative overflow-hidden rounded-xl shadow-sm">
        <div className="absolute top-0 right-0 w-full h-full bg-brand-primary opacity-[0.015] pointer-events-none" />
        <div className="relative z-10 space-y-2.5 max-w-5xl mx-auto">
          <div className="space-y-1">
            <div className="w-8 sm:w-12 h-1 bg-brand-secondary mb-1.5" />
            <h2 className="text-base sm:text-xl md:text-2xl font-black text-brand-primary leading-tight">{p.name}</h2>
            <p className="text-brand-secondary font-bold text-xs sm:text-sm">{p.tagline}</p>
          </div>
          <p className="text-gray-700 text-xs sm:text-sm leading-relaxed text-justify max-w-4xl font-medium whitespace-pre-line">
            {p.description}
          </p>
        </div>
      </div>

      {/* Grid of Objective, Vision, Message, Mission */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-4 max-w-6xl mx-auto">
        {[
          { title: 'هدفنا', content: p.goal, icon: '🎯' },
          { title: 'رؤيتنا', content: p.vision, icon: '👁️' },
          { title: 'رسالتنا', content: p.message, icon: '✉️' },
          { title: 'مهمتنا', content: p.mission, icon: '🚀' },
        ].map((item, i) => (
          <div key={i} className="bg-white border border-gray-100 p-2.5 sm:p-4 rounded-xl shadow-sm hover:shadow-md transition-all group flex flex-col items-center text-center">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-brand-primary/5 flex items-center justify-center text-sm sm:text-base mb-2 group-hover:bg-brand-primary group-hover:text-white transition-all duration-500">
              {item.icon}
            </div>
            <h3 className="text-xs sm:text-sm font-black text-brand-primary mb-1">{item.title}</h3>
            <p className="text-gray-600 text-[10px] sm:text-xs leading-relaxed">{item.content}</p>
          </div>
        ))}
      </div>

      {/* Story */}
      <div className="bg-gray-50 border-y border-gray-100 p-4 sm:p-5 rounded-xl">
        <div className="max-w-5xl mx-auto space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-brand-primary text-white rounded-full flex items-center justify-center text-xs shadow-sm shrink-0">📖</div>
            <h3 className="text-xs sm:text-base font-black text-brand-primary">قصتنا</h3>
          </div>
          <p className="text-gray-700 text-xs sm:text-sm leading-relaxed opacity-90 whitespace-pre-line font-medium border-r-2 border-brand-secondary pr-3 sm:pr-4 text-justify">
            {p.story}
          </p>
        </div>
      </div>

      {/* Values */}
      {p.values && p.values.length > 0 && (
        <div className="max-w-6xl mx-auto space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-brand-primary text-white rounded-full flex items-center justify-center text-xs shadow-sm shrink-0">💎</div>
            <h3 className="text-xs sm:text-base font-black text-brand-primary">قيمنا ومبادئنا</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-2">
            {p.values.map((v, i) => (
              <div key={i} className="bg-white border-r-2 border-brand-primary border border-gray-100 rounded-xl p-2.5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-brand-secondary">القيمة {i + 1}</span>
                  <h4 className="text-xs font-black text-brand-primary">{v.title}</h4>
                  <p className="text-gray-600 text-[10px] leading-tight">{v.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Philosophy & Ambition */}
      {(p.philosophy || p.ambition) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-w-6xl mx-auto">
          {p.philosophy && (
            <div className="bg-white border border-gray-100 rounded-xl p-3 shadow-sm space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-brand-primary/5 flex items-center justify-center text-xs">💡</div>
                <h4 className="text-xs sm:text-sm font-black text-brand-primary">فلسفتنا العملية</h4>
              </div>
              <p className="text-gray-750 text-xs leading-relaxed">{p.philosophy}</p>
            </div>
          )}
          {p.ambition && (
            <div className="bg-white border border-gray-100 rounded-xl p-3 shadow-sm space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-brand-primary/5 flex items-center justify-center text-xs">📈</div>
                <h4 className="text-xs sm:text-sm font-black text-brand-primary">طموح ريفانس</h4>
              </div>
              <p className="text-gray-750 text-xs leading-relaxed">{p.ambition}</p>
            </div>
          )}
        </div>
      )}

      {/* Vision 2030 */}
      {p.vision2030 && (
        <div className="bg-emerald-950 text-white rounded-xl p-4 sm:p-5 md:p-6 relative overflow-hidden max-w-6xl mx-auto shadow-sm">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl" />
          <div className="relative z-10 flex flex-col md:flex-row gap-3 items-center justify-between">
            <div className="space-y-1.5 max-w-3xl text-right">
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-800/50 border border-emerald-500/30 text-emerald-300 text-[9px] font-bold">
                <span>🇸🇦</span>
                <span>رؤية المملكة 2030</span>
              </div>
              <h4 className="text-xs sm:text-base font-black text-white leading-tight">ريفانس ورؤية المملكة 2030</h4>
              <p className="text-emerald-100 text-[10px] sm:text-xs leading-relaxed text-justify">
                {p.vision2030}
              </p>
            </div>
            <div className="w-9 h-9 bg-white/5 flex items-center justify-center text-sm shrink-0 border border-white/10 rounded-full">
              🌴
            </div>
          </div>
        </div>
      )}

      {/* Business Sectors */}
      {p.businessSectors && p.businessSectors.length > 0 && (
        <div className="max-w-6xl mx-auto space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-brand-primary text-white rounded-full flex items-center justify-center text-xs shadow-sm shrink-0">💼</div>
            <h3 className="text-xs sm:text-base font-black text-brand-primary">مجالات أعمالنا الرئيسية</h3>
          </div>
          <div className="space-y-3">
            {p.businessSectors.map((sector, i) => (
              <div key={i} className="bg-white border border-gray-100 rounded-xl p-3.5 shadow-sm space-y-2.5">
                <div className="border-b border-gray-50 pb-1.5">
                  <h4 className="text-xs sm:text-sm font-black text-brand-primary leading-tight">{sector.title}</h4>
                  <p className="text-gray-500 mt-0.5 text-[10px] sm:text-[11px] leading-relaxed">{sector.description}</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {sector.services.map((service, sj) => (
                    <div key={sj} className="p-2 bg-gray-50/50 rounded-lg hover:bg-brand-primary/[0.01 ] border border-gray-50 hover:border-brand-primary/10 transition-all flex gap-2">
                      <div className="w-5 h-5 rounded-full bg-brand-primary/5 flex items-center justify-center text-[9px] font-bold text-brand-primary shrink-0">
                        {sj + 1}
                      </div>
                      <div className="space-y-0.5">
                        <h5 className="text-[11px] font-black text-brand-primary leading-tight">{service.name}</h5>
                        <p className="text-[9px] text-gray-600 leading-snug">{service.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Founder's Word */}
      {p.founderWord && (
        <div className="bg-amber-50/20 border-y border-amber-100 p-4 sm:p-5 rounded-xl">
          <div className="max-w-3xl mx-auto space-y-2 text-right">
            <div className="flex items-center gap-1.5">
              <span className="text-base">✍️</span>
              <h3 className="text-xs sm:text-sm font-black text-amber-900">كلمة المؤسس</h3>
            </div>
            <p className="text-amber-950 text-xs leading-relaxed whitespace-pre-line font-medium italic border-r-2 border-amber-200 pr-3 text-justify">
              {p.founderWord}
            </p>
            <div className="flex justify-end pt-1.5 border-t border-amber-100/50">
              <div className="text-right">
                <p className="text-[10px] sm:text-[11px] font-black text-amber-900">مؤسس ريفانس المالية</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

const App: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const handleCopy = useCallback((text: string, message: string = "تم النسخ بنجاح!") => {
    navigator.clipboard.writeText(text);
    const id = Date.now();
    setToasts(prev => [...prev, { id, message }]);
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const removeToast = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const filteredData = useMemo(() => {
    const term = searchTerm.toLowerCase();
    if (!term) return COMPANY_DATA;

    const filterItems = (items: DataItem[]) =>
      items.filter(i =>
        i.label.toLowerCase().includes(term) ||
        i.value.toLowerCase().includes(term)
      );

    return {
      registry: { ...COMPANY_DATA.registry, items: filterItems(COMPANY_DATA.registry.items) },
      contact: { ...COMPANY_DATA.contact, items: filterItems(COMPANY_DATA.contact.items) },
      subscriptions: { ...COMPANY_DATA.subscriptions, items: filterItems(COMPANY_DATA.subscriptions.items) },
      social: { ...COMPANY_DATA.social, items: filterItems(COMPANY_DATA.social.items) },
      activities: { ...COMPANY_DATA.activities, items: filterItems(COMPANY_DATA.activities.items) },
      ecommerce: COMPANY_DATA.ecommerce ? { ...COMPANY_DATA.ecommerce, items: filterItems(COMPANY_DATA.ecommerce.items) } : undefined,
      nationalAddress: COMPANY_DATA.nationalAddress ? { ...COMPANY_DATA.nationalAddress, items: filterItems(COMPANY_DATA.nationalAddress.items) } : undefined,
      bankAccount: COMPANY_DATA.bankAccount ? { ...COMPANY_DATA.bankAccount, items: filterItems(COMPANY_DATA.bankAccount.items) } : undefined,
      documents: COMPANY_DATA.documents
    };
  }, [searchTerm]);

  const generateAIInsight = async () => {
    setIsAiLoading(true);
    const insight = await getAICompanyInsight(COMPANY_DATA);
    setAiInsight(insight);
    setIsAiLoading(false);
  };

  const copySection = (section: Section) => {
    const content = section.items.map(i => `${i.label}: ${i.value}`).join('\n');
    handleCopy(content, `تم نسخ جميع بيانات ${section.title}`);
  };

  return (
    <>
      {/* Global Toasts Container */}
      <div className="fixed top-0 left-0 right-0 pointer-events-none z-[300] no-print">
        {toasts.map(toast => (
          <Toast 
            key={toast.id} 
            message={toast.message} 
            onClose={() => removeToast(toast.id)} 
          />
        ))}
      </div>

      <div className="max-w-5xl mx-auto space-y-4 pb-24 px-2 sm:px-4 md:space-y-6">
        {/* Top Action Bar - Print Only */}
        <div className="hidden print:block text-center border-b-2 border-brand-primary pb-4 mb-8 text-black">
          <h1 className="text-2xl font-black mb-1">{COMPANY_DATA.profile.name}</h1>
          <p className="text-sm font-bold text-brand-secondary">تقرير البيانات الرسمي</p>
          <p className="text-[10px] mt-2 text-gray-500">تاريخ الاستخراج: {new Date().toLocaleDateString('ar-SA')}</p>
        </div>

        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-3 bg-white p-3 sm:p-4 rounded-xl border border-gray-100 shadow-sm no-print">
          <div className="text-right flex items-center gap-2 sm:gap-4">
            <div className="w-9 h-9 sm:w-11 sm:h-11 bg-brand-primary rounded-lg flex items-center justify-center text-white text-base sm:text-xl font-black shadow-md shrink-0">R</div>
            <div>
              <h1 className="text-sm sm:text-base md:text-lg font-black text-brand-primary leading-tight">
                {COMPANY_DATA.profile.name}
              </h1>
              <p className="text-brand-secondary mt-0.5 text-[10px] sm:text-xs font-bold">
                {COMPANY_DATA.profile.tagline}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:items-center gap-2 lg:gap-3 dynamic-buttons-container">
            <div className="flex gap-1.5 w-full sm:w-auto">
              <button 
                onClick={() => setShowReport(true)}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-brand-primary text-white rounded-full text-[10.5px] sm:text-xs font-black transition-all shadow-sm hover:bg-brand-primary/90 active:scale-95 whitespace-nowrap"
              >
                <span>عرض التقرير</span>
                <span className="text-xs">📋</span>
              </button>
              
              <button 
                onClick={handlePrint}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-2 bg-white border border-brand-primary/40 text-brand-primary rounded-full text-[10.5px] sm:text-xs font-black transition-all hover:bg-brand-primary hover:text-white active:scale-95 whitespace-nowrap"
              >
                <span>طباعة PDF</span>
                <span className="text-xs">📄</span>
              </button>
            </div>

            <div className="relative w-full sm:w-44 mt-1 sm:mt-0">
              <input
                type="text"
                placeholder="ابحث في البيانات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-full py-1.5 pr-8 pl-3 focus:ring-1 focus:ring-brand-primary/30 focus:border-brand-primary outline-none transition-all text-[11px] sm:text-xs text-right font-medium"
              />
              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-40 text-xs sm:text-sm">🔎</span>
            </div>
          </div>
        </header>

        {/* Company Profile Section */}
        <CompanyProfile />

        {/* Main Grid */}
        <main className="grid grid-cols-1 md:grid-cols-12 gap-4">
          
          {/* Registry & Left Column */}
          <div className="md:col-span-7 space-y-4 sm:space-y-5">
            
            {/* Registry Card */}
            <section className="space-y-1.5">
              <header className="flex items-center justify-between border-b border-brand-primary/20 pb-1">
                <div className="flex items-center gap-1.5">
                  <div className="w-6 h-6 bg-brand-primary/5 rounded-full flex items-center justify-center text-xs no-print">📄</div>
                  <h2 className="text-xs sm:text-sm font-black text-brand-primary">{filteredData.registry.title}</h2>
                </div>
                <button 
                  onClick={() => copySection(COMPANY_DATA.registry)}
                  className="no-print text-[9px] sm:text-[10px] text-brand-secondary hover:text-brand-primary transition-all font-bold border-b border-brand-secondary/30"
                >
                  نسخ الكل 📎
                </button>
              </header>
              <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden">
                {filteredData.registry.items.length > 0 ? (
                  filteredData.registry.items.map((item, idx) => (
                    <DataRow key={idx} item={item} onCopy={handleCopy} />
                  ))
                ) : (
                  <div className="py-6 text-center opacity-40 no-print">
                    <p className="text-xs italic">لم يتم العثور على نتائج مطابقة</p>
                  </div>
                )}
              </div>
            </section>

            {/* Bank Accounts Card */}
            {filteredData.bankAccount && COMPANY_DATA.bankAccount && (
              <section className="space-y-1.5">
                <header className="flex items-center justify-between border-b border-brand-primary/20 pb-1">
                  <div className="flex items-center gap-1.5">
                    <div className="w-6 h-6 bg-brand-primary/5 rounded-full flex items-center justify-center text-xs no-print">🏦</div>
                    <h2 className="text-xs sm:text-sm font-black text-brand-primary">{COMPANY_DATA.bankAccount.title}</h2>
                  </div>
                  <button 
                    onClick={() => copySection(COMPANY_DATA.bankAccount!)}
                    className="no-print text-[9px] sm:text-[10px] text-brand-secondary hover:text-brand-primary transition-all font-bold border-b border-brand-secondary/30"
                  >
                    نسخ الكل 📎
                  </button>
                </header>
                <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden">
                  {filteredData.bankAccount.items.length > 0 ? (
                    filteredData.bankAccount.items.map((item, idx) => (
                      <DataRow key={idx} item={item} onCopy={handleCopy} />
                    ))
                  ) : (
                    <div className="py-6 text-center opacity-40 no-print">
                      <p className="text-xs italic">لم يتم العثور على نتائج مطابقة</p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* National Address Card */}
            {filteredData.nationalAddress && COMPANY_DATA.nationalAddress && (
              <section className="space-y-1.5">
                <header className="flex items-center justify-between border-b border-brand-primary/20 pb-1">
                  <div className="flex items-center gap-1.5">
                    <div className="w-6 h-6 bg-brand-primary/5 rounded-full flex items-center justify-center text-xs no-print">📍</div>
                    <h2 className="text-xs sm:text-sm font-black text-brand-primary">{COMPANY_DATA.nationalAddress.title}</h2>
                  </div>
                  <button 
                    onClick={() => copySection(COMPANY_DATA.nationalAddress!)}
                    className="no-print text-[9px] sm:text-[10px] text-brand-secondary hover:text-brand-primary transition-all font-bold border-b border-brand-secondary/30"
                  >
                    نسخ الكل 📎
                  </button>
                </header>
                <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden">
                  {filteredData.nationalAddress.items.length > 0 ? (
                    filteredData.nationalAddress.items.map((item, idx) => (
                      <DataRow key={idx} item={item} onCopy={handleCopy} />
                    ))
                  ) : (
                    <div className="py-6 text-center opacity-40 no-print">
                      <p className="text-xs italic">لم يتم العثور على نتائج مطابقة</p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Ecommerce Card */}
            {filteredData.ecommerce && COMPANY_DATA.ecommerce && (
              <section className="space-y-1.5">
                <header className="flex items-center justify-between border-b border-brand-primary/20 pb-1">
                  <div className="flex items-center gap-1.5">
                    <div className="w-6 h-6 bg-brand-primary/5 rounded-full flex items-center justify-center text-xs no-print">💻</div>
                    <h2 className="text-xs sm:text-sm font-black text-brand-primary">{COMPANY_DATA.ecommerce.title}</h2>
                  </div>
                  <button 
                    onClick={() => copySection(COMPANY_DATA.ecommerce!)}
                    className="no-print text-[9px] sm:text-[10px] text-brand-secondary hover:text-brand-primary transition-all font-bold border-b border-brand-secondary/30"
                  >
                    نسخ الكل 📎
                  </button>
                </header>
                <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden">
                  {filteredData.ecommerce.items.length > 0 ? (
                    filteredData.ecommerce.items.map((item, idx) => (
                      <DataRow key={idx} item={item} onCopy={handleCopy} />
                    ))
                  ) : (
                    <div className="py-6 text-center opacity-40 no-print">
                      <p className="text-xs italic">لم يتم العثور على نتائج مطابقة</p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* AI Insights Card */}
            <section className="bg-white border border-brand-primary/10 rounded-xl p-3 shadow-sm relative overflow-hidden group">
               <div className="absolute -right-20 -top-20 w-44 h-44 bg-brand-primary/5 rounded-full blur-[60px] no-print" />
               <div className="relative z-10 space-y-2.5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-1.5">
                      <div className="w-7 h-7 bg-brand-primary rounded-lg flex items-center justify-center text-white text-xs shadow-sm no-print">🤖</div>
                      <h3 className="text-xs sm:text-sm font-black text-brand-primary">التحليل الاستراتيجي الذكي</h3>
                    </div>
                    <button 
                      onClick={generateAIInsight}
                      disabled={isAiLoading}
                      className="no-print px-3 py-1.5 bg-brand-primary text-white rounded-full text-[10px] font-black shadow-sm hover:bg-brand-primary/95 disabled:opacity-50 transition-all pointer-events-auto"
                    >
                      {isAiLoading ? 'جاري التحليل...' : 'توليد ملخص تنفيذي'}
                    </button>
                  </div>
                  {aiInsight ? (
                    <div className="leading-relaxed text-gray-750 text-right text-[11px] sm:text-xs font-medium animate-in fade-in duration-500 bg-gray-50 p-2.5 rounded-lg border border-gray-100">
                      {aiInsight}
                    </div>
                  ) : (
                    <div className="no-print py-4 border border-dashed border-gray-200 rounded-lg flex flex-col items-center justify-center text-gray-405 gap-1">
                      <span className="text-base">✨</span>
                      <span className="text-[10px] font-bold italic text-center px-4">انقر لتوليد تحليل فوري لنشاط الشركة باستخدام الذكاء الاصطناعي</span>
                    </div>
                  )}
               </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="md:col-span-5 space-y-4 sm:space-y-5">
            
            {/* Contact Card */}
            <section className="space-y-1.5">
              <header className="flex items-center gap-1.5 border-b border-brand-primary/20 pb-1">
                <div className="w-6 h-6 bg-brand-primary/5 rounded-full flex items-center justify-center text-xs no-print">📞</div>
                <h2 className="text-xs sm:text-sm font-black text-brand-primary">{filteredData.contact.title}</h2>
              </header>
              <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden">
                {filteredData.contact.items.map((item, idx) => (
                  <DataRow key={idx} item={item} onCopy={handleCopy} />
                ))}
              </div>
            </section>

            {/* Subscriptions Card */}
            <section className="space-y-1.5">
              <header className="flex items-center gap-1.5 border-b border-brand-primary/20 pb-1">
                <div className="w-6 h-6 bg-brand-primary/5 rounded-full flex items-center justify-center text-xs no-print">💳</div>
                <h2 className="text-xs sm:text-sm font-black text-brand-primary">{filteredData.subscriptions.title}</h2>
              </header>
              <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden">
                {filteredData.subscriptions.items.map((item, idx) => (
                  <DataRow key={idx} item={item} onCopy={handleCopy} />
                ))}
              </div>
            </section>

            {/* Social Presence Card */}
            <section className="space-y-1.5">
              <header className="flex items-center gap-1.5 border-b border-brand-primary/20 pb-1">
                <div className="w-6 h-6 bg-brand-primary/5 rounded-full flex items-center justify-center text-xs no-print">🌐</div>
                <h2 className="text-xs sm:text-sm font-black text-brand-primary">{filteredData.social.title}</h2>
              </header>
              <div className="bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden">
                {filteredData.social.items.map((item, idx) => (
                  <DataPill key={idx} item={item} onCopy={handleCopy} />
                ))}
              </div>
            </section>

            {/* Business Activities Card */}
            <section className="space-y-1.5">
              <header className="flex items-center gap-1.5 border-b border-brand-primary/20 pb-1">
                <div className="w-6 h-6 bg-brand-primary/5 rounded-full flex items-center justify-center text-xs no-print">🏗️</div>
                <h2 className="text-xs sm:text-sm font-black text-brand-primary">{filteredData.activities.title}</h2>
              </header>
              <div className="space-y-1.5">
                {filteredData.activities.items.map((item, idx) => (
                  <div key={idx} className="p-2.5 bg-white rounded-lg text-[11px] sm:text-xs font-semibold text-gray-700 text-right leading-relaxed border border-gray-100 shadow-sm hover:border-brand-primary/30 transition-all">
                    {item.value}
                  </div>
                ))}
              </div>
            </section>

            {/* Official Documents Card */}
            <section className="space-y-1.5">
              <header className="flex items-center gap-1.5 border-b border-brand-primary/20 pb-1">
                <div className="w-6 h-6 bg-brand-primary/5 rounded-full flex items-center justify-center text-xs no-print">📁</div>
                <h2 className="text-xs sm:text-sm font-black text-brand-primary">{filteredData.documents.title}</h2>
              </header>
              <div className="space-y-1.5">
                {filteredData.documents.items.map((doc, idx) => (
                  <DocumentRow key={idx} doc={doc} />
                ))}
              </div>
            </section>
          </div>
        </main>

        {/* Footer Mobile Floating Bar */}
        <div className="fixed bottom-3 left-3 right-3 lg:hidden flex justify-between items-center p-1.5 bg-white/95 backdrop-blur-xl border border-gray-200 rounded-full shadow-lg z-[140] no-print">
            <button 
              onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})} 
              className="w-8 h-8 flex items-center justify-center bg-gray-50 rounded-full text-xs active:scale-90 transition-all border border-gray-100"
              title="العودة للأعلى"
            >
              🔝
            </button>
            <div className="h-5 w-[1px] bg-gray-200" />
            <button 
              onClick={() => setShowReport(true)} 
              className="flex-1 mx-2 py-1.5 bg-brand-primary text-white rounded-full text-[11px] font-black shadow-sm active:scale-95 transition-all text-center leading-none"
            >
              عرض التقرير
            </button>
            <div className="h-5 w-[1px] bg-gray-200" />
            <button 
              onClick={handlePrint} 
              className="w-8 h-8 flex items-center justify-center bg-gray-50 rounded-full text-xs active:scale-90 transition-all border border-gray-100"
              title="طباعة وتصدير PDF"
            >
              📄
            </button>
        </div>
      </div>

      {/* Report Modal */}
      <ReportModal 
        isOpen={showReport} 
        onClose={() => setShowReport(false)} 
        onPrint={handlePrint} 
      />
    </>
  );
};

export default App;
