
import React, { useState } from 'react';
import { User, Claim, Provider, ProviderProduct, ProviderDocument } from '../../types';
import { translations } from '../../translations';
import { 
  PlusIcon, 
  CameraIcon, 
  ScanIcon, 
  ShieldCheckIcon, 
  AlertCircleIcon, 
  ArrowUpRightIcon, 
  CreditCardIcon, 
  ChevronDownIcon, 
  SparklesIcon, 
  FilmIcon,
  Maximize2Icon,
  // Fix: Added missing XMarkIcon import
  XMarkIcon
} from '../icons';

interface ProviderDashboardProps {
  user: User;
  onNewClaim: (claim: Claim) => void;
  lang: 'en' | 'ar';
  providerData?: Provider; 
}

const ProviderDashboard: React.FC<ProviderDashboardProps> = ({ user, onNewClaim, lang, providerData }) => {
  const t = translations[lang];
  const [loading, setLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [selectedProductId, setSelectedProductId] = useState('');
  const [memberId, setMemberId] = useState('');
  const [showDocViewer, setShowDocViewer] = useState(false);

  const availableProducts = providerData?.categories.flatMap(c => c.products) || [
    { id: 'prod_mock_1', name: lang === 'ar' ? 'معاينة عامة' : 'General Consultation', price: 5000, commissionPercent: 10 },
    { id: 'prod_mock_2', name: lang === 'ar' ? 'رقود عام (يوم)' : 'General Ward (Day)', price: 30000, commissionPercent: 10 }
  ];

  const selectedProduct = availableProducts.find(p => p.id === selectedProductId);

  const simulateScan = async () => {
    if (!selectedProductId) {
       alert(lang === 'ar' ? 'الرجاء اختيار الخدمة أولاً' : 'Please select a service first');
       return;
    }
    setLoading(true);
    setTimeout(() => {
      setAiAnalysis({ 
        status: 'Approved', 
        reason: lang === 'ar' ? 'تمت مراجعة الروشتة ومطابقتها' : 'Prescription reviewed and matched.' 
      });
      setLoading(false);
    }, 2000);
  };

  const handleCreateClaim = () => {
    if (!selectedProduct || !memberId) return;
    const amount = selectedProduct.price;
    const commissionAmount = amount * (selectedProduct.commissionPercent / 100);

    onNewClaim({
      id: 'cl_' + Math.random().toString(36).substr(2, 9),
      clientId: memberId,
      providerId: user.id,
      productId: selectedProduct.id,
      amount: amount,
      commissionAmount: commissionAmount,
      serviceType: selectedProduct.name,
      status: aiAnalysis?.status || 'Pending',
      date: new Date().toISOString().split('T')[0]
    });

    setAiAnalysis(null);
    setSelectedProductId('');
    setMemberId('');
    
    alert(lang === 'ar' 
      ? `تمت العملية بنجاح. المبلغ: ${amount} ${t.currency}، العمولة المستقطعة: ${commissionAmount} ${t.currency}`
      : `Success. Amount: ${amount} ${t.currency}, Commission: ${commissionAmount} ${t.currency}`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-500 pb-12">
      {/* Document Section Link */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 flex justify-between items-center shadow-lg">
         <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 rounded-2xl">
               <FilmIcon className="w-6 h-6 text-emerald-500" />
            </div>
            <div>
               <h3 className="font-bold text-white text-sm">{t.archiveDocs}</h3>
               <p className="text-[10px] text-zinc-500">{providerData?.documents.length || 0} {t.archive}</p>
            </div>
         </div>
         <button 
           onClick={() => setShowDocViewer(true)}
           className="px-6 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-zinc-300 rounded-xl transition-all"
         >
           {t.viewDocs}
         </button>
      </div>

      <div className="bg-zinc-900 border border-zinc-800 rounded-[2rem] p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/5 blur-3xl rounded-full"></div>
        
        <h2 className="text-2xl font-bold mb-8 flex items-center gap-3 tracking-tight">
          <PlusIcon className="w-7 h-7 text-indigo-500" />
          {t.submitClaim}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
           <div className="space-y-6">
              <div className="space-y-2">
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">{t.memberId}</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={memberId}
                    onChange={(e) => setMemberId(e.target.value)}
                    placeholder={lang === 'ar' ? 'أدخل الرقم (مثلاً 123)...' : 'Enter ID (e.g. 123)...'} 
                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-2xl py-3.5 px-4 focus:ring-2 focus:ring-indigo-500 outline-none text-white transition-all shadow-inner" 
                  />
                  <button className="p-3.5 bg-zinc-800 rounded-2xl hover:bg-zinc-700 transition-all border border-zinc-700">
                    <ScanIcon className="w-6 h-6 text-indigo-400" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">{t.selectProduct}</label>
                <div className="relative">
                  <select 
                    value={selectedProductId}
                    onChange={(e) => setSelectedProductId(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl py-4 px-4 outline-none appearance-none text-zinc-200 focus:ring-2 focus:ring-indigo-500 transition-all shadow-inner"
                  >
                    <option value="">-- {t.selectProduct} --</option>
                    {availableProducts.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.price.toLocaleString()} {t.currency})</option>
                    ))}
                  </select>
                  <ChevronDownIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-600 pointer-events-none" />
                </div>
              </div>
           </div>

           <div className="space-y-2">
              <label className="block text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">{t.aiAudit}</label>
              <div onClick={simulateScan} className={`h-[156px] border-2 border-dashed rounded-[1.5rem] flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${aiAnalysis ? 'border-emerald-500 bg-emerald-500/5' : 'border-zinc-800 hover:border-indigo-500/50 bg-zinc-950 shadow-inner'}`}>
                {loading ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
                    <p className="text-[10px] text-indigo-400 font-mono animate-pulse">{t.analyzing}</p>
                  </div>
                ) : aiAnalysis ? (
                  <div className="text-center animate-in zoom-in duration-300">
                    <ShieldCheckIcon className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                    <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-[2px]">{t.identityVerified}</p>
                    <p className="text-[9px] text-zinc-500 mt-1 max-w-[150px] mx-auto">{aiAnalysis.reason}</p>
                  </div>
                ) : (
                  <div className="text-center opacity-60 group-hover:opacity-100 transition-opacity">
                    <CameraIcon className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
                    <p className="text-[10px] text-zinc-500 font-black uppercase tracking-widest">{lang === 'ar' ? 'انقر لمسح الملاحظات الطبية' : 'Scan Medical Notes'}</p>
                  </div>
                )}
              </div>
           </div>
        </div>

        {selectedProduct && (
          <div className="mb-8 p-6 bg-zinc-950/80 rounded-3xl border border-zinc-800 shadow-xl animate-in fade-in slide-in-from-bottom-2">
             <div className="flex justify-between items-center mb-4">
               <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">{lang === 'ar' ? 'تفاصيل الفاتورة والعمولة' : 'Billing & Commission Details'}</span>
               <div className="p-2 bg-indigo-500/10 rounded-lg"><SparklesIcon className="w-4 h-4 text-indigo-500"/></div>
             </div>
             <div className="grid grid-cols-2 gap-8">
                <div className="space-y-1">
                   <p className="text-[10px] text-zinc-500 uppercase">{t.totalEarned}</p>
                   <p className="text-2xl font-black text-white">{selectedProduct.price.toLocaleString()} <span className="text-xs text-zinc-500">{t.currency}</span></p>
                </div>
                <div className="space-y-1">
                   <p className="text-[10px] text-zinc-500 uppercase">{t.companyCommissions}</p>
                   <p className="text-2xl font-black text-amber-500">{(selectedProduct.price * (selectedProduct.commissionPercent / 100)).toLocaleString()} <span className="text-xs text-zinc-500">{t.currency}</span></p>
                </div>
             </div>
             <div className="mt-4 pt-4 border-t border-zinc-800 flex justify-between items-center">
                <span className="text-xs font-bold text-zinc-400">{t.netAfterCommission}</span>
                <span className="text-lg font-bold text-emerald-500">{(selectedProduct.price - (selectedProduct.price * (selectedProduct.commissionPercent / 100))).toLocaleString()} {t.currency}</span>
             </div>
          </div>
        )}

        <button 
          disabled={!selectedProductId || !memberId || loading}
          onClick={handleCreateClaim} 
          className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-600 disabled:cursor-not-allowed text-white rounded-[1.5rem] font-black text-sm shadow-2xl shadow-indigo-600/30 flex items-center justify-center gap-3 transition-all transform active:scale-[0.98]"
        >
          {t.processClaim} <ArrowUpRightIcon className="w-5 h-5" />
        </button>
      </div>

      {showDocViewer && providerData && (
        <ProviderDocViewer 
          t={t} 
          lang={lang} 
          documents={providerData.documents} 
          onClose={() => setShowDocViewer(false)} 
        />
      )}
    </div>
  );
};

const ProviderDocViewer = ({ t, documents, onClose }: any) => {
  const [selectedDoc, setSelectedDoc] = useState<ProviderDocument | null>(documents[0] || null);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md text-white">
      <div className="w-full max-w-6xl bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-8 shadow-2xl flex flex-col h-[85vh]">
        <div className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-4">
           <h3 className="text-xl font-bold flex items-center gap-2">
             <FilmIcon className="w-6 h-6 text-emerald-500"/>
             {t.archiveDocs}
           </h3>
           <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-xl transition-colors"><XMarkIcon className="w-6 h-6"/></button>
        </div>

        <div className="flex-1 flex gap-8 min-h-0">
           <div className="w-64 border-r border-zinc-800 pr-4 overflow-y-auto space-y-2">
              {documents.length === 0 ? (
                <div className="p-4 text-center text-zinc-600 text-sm italic">{t.noDocs}</div>
              ) : (
                documents.map((doc: ProviderDocument) => (
                  <button 
                    key={doc.id}
                    onClick={() => setSelectedDoc(doc)}
                    className={`w-full text-left p-3 rounded-xl border transition-all ${selectedDoc?.id === doc.id ? 'bg-indigo-500/10 border-indigo-500/50' : 'bg-zinc-950 border-zinc-800 hover:border-zinc-700'}`}
                  >
                     <p className={`text-xs font-bold ${selectedDoc?.id === doc.id ? 'text-indigo-400' : 'text-zinc-200'}`}>{doc.name}</p>
                     <p className="text-[10px] text-zinc-500 mt-1 uppercase">{doc.type}</p>
                  </button>
                ))
              )}
           </div>

           <div className="flex-1 flex flex-col min-h-0 bg-zinc-950/50 rounded-2xl border border-zinc-800 p-4 overflow-hidden">
              {selectedDoc ? (
                <div className="flex flex-col h-full">
                   <div className="mb-4">
                      <h4 className="font-bold text-indigo-400">{selectedDoc.name}</h4>
                      <p className="text-xs text-zinc-500">{selectedDoc.uploadDate} • {selectedDoc.description}</p>
                   </div>
                   <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
                      {selectedDoc.pages.map((page, idx) => (
                        <div key={idx} className="relative">
                           <div className="absolute top-2 left-2 bg-black/60 px-2 py-1 rounded text-[10px] font-mono text-white z-10">{idx + 1} / {selectedDoc.pages.length}</div>
                           <img src={page} className="w-full rounded-lg border border-zinc-800 shadow-lg" />
                        </div>
                      ))}
                   </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center text-zinc-700 italic">{t.noDocs}</div>
              )}
           </div>
        </div>
        <button onClick={onClose} className="mt-8 py-4 bg-zinc-800 hover:bg-zinc-700 rounded-2xl font-bold">{t.cancel}</button>
      </div>
    </div>
  );
};

export default ProviderDashboard;
