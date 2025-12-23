/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useMemo } from 'react';
import { User, Claim, Transaction, ChartOfAccount, JournalEntry, Voucher, Currency, AccountType, JournalEntryLine, Provider } from '../../types';
import { translations } from '../../translations';
import { 
  HistoryIcon, 
  PlusIcon, 
  CreditCardIcon, 
  ActivityIcon, 
  SparklesIcon, 
  XMarkIcon, 
  ChevronDownIcon, 
  ChevronUpIcon,
  RectangleStackIcon,
  ShieldCheckIcon,
  CameraIcon,
  FileTextIcon,
  PrinterIcon,
  ShareIcon,
  SearchIcon,
  ArrowRightIcon,
  HospitalIcon,
  UserIcon,
  UsersIcon,
  ArrowUpRightIcon,
  AlertCircleIcon,
  SettingsIcon,
  DownloadIcon
} from '../icons';
import { runAccountingAudit } from '../../services/geminiService';

interface AccountingDashboardProps {
  user: User;
  claims: Claim[];
  transactions: Transaction[];
  lang: 'en' | 'ar';
}

const MOCK_ACCOUNTS: ChartOfAccount[] = [
  { id: 'acc_1', code: '1000', name: 'Cash on Hand', type: 'Asset', balance: 5000000, isSystem: true, currencyCode: 'YER' },
  { id: 'acc_2', code: '1001', name: 'Bank Al-Kuraimi', type: 'Asset', balance: 12000000, isSystem: true, currencyCode: 'YER' },
  { id: 'acc_3', code: '1100', name: 'Premium Receivable', type: 'Asset', balance: 2500000, isSystem: true, currencyCode: 'YER' },
  { id: 'acc_prov_1', code: '2100-01', name: 'Accounts Payable - Central Med', type: 'Liability', balance: 150000, isSystem: false, linkedEntityType: 'Provider', linkedEntityId: 'prov_1', currencyCode: 'YER' },
  { id: 'acc_4', code: '2000', name: 'General Accounts Payable', type: 'Liability', balance: 4500000, isSystem: true, currencyCode: 'YER' },
  { id: 'acc_5', code: '4000', name: 'Subscription Revenue', type: 'Revenue', balance: 15000000, isSystem: true, currencyCode: 'YER' },
  { id: 'acc_6', code: '5000', name: 'Claim Settlements', type: 'Expense', balance: 3200000, isSystem: true, currencyCode: 'YER' },
  { id: 'acc_7', code: '5001', name: 'Broker Commissions', type: 'Expense', balance: 450000, isSystem: true, currencyCode: 'YER' },
];

const AccountingDashboard: React.FC<AccountingDashboardProps> = ({ user, claims, transactions, lang }) => {
  const t = translations[lang];
  const [activeTab, setActiveTab] = useState<'overview' | 'coa' | 'journal' | 'vouchers' | 'entities' | 'currencies' | 'reports'>('overview');
  const [accounts, setAccounts] = useState<ChartOfAccount[]>(MOCK_ACCOUNTS);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [currencies, setCurrencies] = useState<Currency[]>([
    { code: 'YER', name: 'Yemeni Rial', rate: 1, symbol: 'ر.ي', isBase: true },
    { code: 'USD', name: 'US Dollar', rate: 535, symbol: '$', isBase: false },
    { code: 'SAR', name: 'Saudi Rial', rate: 142, symbol: 'ر.س', isBase: false },
  ]);
  
  const [isAddingEntry, setIsAddingEntry] = useState(false);
  const [isAddingVoucher, setIsAddingVoucher] = useState<'Receipt' | 'Payment' | null>(null);
  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [isAiAuditing, setIsAiAuditing] = useState(false);
  const [auditResult, setAuditResult] = useState<any>(null);

  const stats = useMemo(() => ({
    totalAssets: accounts.filter(a => a.type === 'Asset').reduce((s, a) => s + a.balance, 0),
    totalRevenue: accounts.filter(a => a.type === 'Revenue').reduce((s, a) => s + a.balance, 0),
    totalLiabilities: accounts.filter(a => a.type === 'Liability').reduce((s, a) => s + a.balance, 0),
    totalExpenses: accounts.filter(a => a.type === 'Expense').reduce((s, a) => s + a.balance, 0),
  }), [accounts]);

  const handleRunAudit = async () => {
    setIsAiAuditing(true);
    try {
      const result = await runAccountingAudit(journalEntries, accounts);
      setAuditResult(result);
    } catch (e) {
      console.error(e);
    }
    setIsAiAuditing(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview': return <AccountingOverview t={t} stats={stats} claims={claims} lang={lang} isAuditing={isAiAuditing} onAudit={handleRunAudit} auditResult={auditResult} />;
      case 'coa': return <ChartOfAccounts t={t} accounts={accounts} lang={lang} onAdd={() => setIsAddingAccount(true)} />;
      case 'journal': return <JournalModule t={t} entries={journalEntries} accounts={accounts} lang={lang} onAdd={() => setIsAddingEntry(true)} />;
      case 'vouchers': return <VouchersModule t={t} vouchers={vouchers} accounts={accounts} lang={lang} onAddReceipt={() => setIsAddingVoucher('Receipt')} onAddPayment={() => setIsAddingVoucher('Payment')} />;
      case 'entities': return <EntitiesLedger t={t} accounts={accounts} lang={lang} />;
      case 'currencies': return <CurrencyManager t={t} currencies={currencies} lang={lang} />;
      case 'reports': return <FinancialReports t={t} accounts={accounts} lang={lang} />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 p-1 bg-zinc-950 border border-zinc-800 rounded-2xl w-fit print:hidden">
        <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} label={t.overview} icon={<ActivityIcon className="w-4 h-4" />} />
        <TabButton active={activeTab === 'coa'} onClick={() => setActiveTab('coa')} label={t.chartOfAccounts} icon={<RectangleStackIcon className="w-4 h-4" />} />
        <TabButton active={activeTab === 'journal'} onClick={() => setActiveTab('journal')} label={t.journalEntries} icon={<HistoryIcon className="w-4 h-4" />} />
        <TabButton active={activeTab === 'vouchers'} onClick={() => setActiveTab('vouchers')} label={lang === 'ar' ? 'سندات' : 'Vouchers'} icon={<CreditCardIcon className="w-4 h-4" />} />
        <TabButton active={activeTab === 'entities'} onClick={() => setActiveTab('entities')} label={t.allAccounts} icon={<UsersIcon className="w-4 h-4" />} />
        <TabButton active={activeTab === 'currencies'} onClick={() => setActiveTab('currencies')} label={t.currencies} icon={<ActivityIcon className="w-4 h-4" />} />
        <TabButton active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} label={t.financialReports} icon={<FileTextIcon className="w-4 h-4" />} />
      </div>

      <div className="animate-in fade-in duration-500">
        {renderContent()}
      </div>

      {isAddingAccount && (
        <AddAccountModal 
          t={t} accounts={accounts} lang={lang}
          onClose={() => setIsAddingAccount(false)}
          onSave={(acc: ChartOfAccount) => setAccounts([...accounts, acc])}
        />
      )}

      {isAddingEntry && (
        <JournalEntryModal 
          t={t} accounts={accounts} lang={lang}
          onClose={() => setIsAddingEntry(false)} 
          onSave={(entry: JournalEntry) => setJournalEntries([entry, ...journalEntries])}
        />
      )}

      {isAddingVoucher && (
        <VoucherModal 
          t={t} type={isAddingVoucher} accounts={accounts} currencies={currencies} lang={lang}
          onClose={() => setIsAddingVoucher(null)}
          onSave={(v: Voucher) => setVouchers([v, ...vouchers])}
        />
      )}
    </div>
  );
};

// --- Sub Modules ---

const AccountingOverview = ({ t, stats, lang, isAuditing, onAudit, auditResult }: any) => (
  <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
    <StatCard icon={<HistoryIcon className="text-emerald-500" />} label={t.asset} value={`${stats.totalAssets.toLocaleString()} ${t.currency}`} trend="+12%" />
    <StatCard icon={<CreditCardIcon className="text-indigo-500" />} label={t.revenue} value={`${stats.totalRevenue.toLocaleString()} ${t.currency}`} trend="+25%" />
    <StatCard icon={<AlertCircleIcon className="text-red-500" />} label={t.liability} value={`${stats.totalLiabilities.toLocaleString()} ${t.currency}`} trend="-2%" />
    <StatCard icon={<ActivityIcon className="text-amber-500" />} label={t.expense} value={`${stats.totalExpenses.toLocaleString()} ${t.currency}`} trend="+5%" />

    <div className="lg:col-span-3 space-y-6 mt-4">
       <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-xl text-white">
          <div className="flex justify-between items-center mb-6">
             <h3 className="font-black text-indigo-400 uppercase text-xs tracking-widest flex items-center gap-2"><SparklesIcon className="w-4 h-4"/> AI Auditor Intelligence</h3>
             <button 
               onClick={onAudit}
               disabled={isAuditing}
               className="text-[10px] bg-indigo-600 px-4 py-2 rounded-xl font-black disabled:bg-zinc-800 flex items-center gap-2"
             >
               {isAuditing ? <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <SparklesIcon className="w-3.5 h-3.5"/>}
               {t.runAiAudit}
             </button>
          </div>
          
          <div className="space-y-4">
             {auditResult ? (
               <div className="space-y-4 animate-in fade-in duration-500">
                  <div className="flex items-center gap-4 p-4 bg-zinc-950 rounded-2xl border border-zinc-800 mb-2">
                     <div className="flex-1">
                        <p className="text-xs font-black text-indigo-400 uppercase mb-1">System Health Score</p>
                        <div className="h-2 w-full bg-zinc-800 rounded-full"><div className="h-full bg-indigo-500 rounded-full" style={{width: `${auditResult.overallHealthScore}%`}}></div></div>
                     </div>
                     <span className="text-2xl font-black text-white">{auditResult.overallHealthScore}%</span>
                  </div>
                  {auditResult.anomalies.map((ano: any, idx: number) => (
                    <AiAuditNote key={idx} type={ano.type.toLowerCase().includes('fraud') || ano.type.toLowerCase().includes('error') ? 'warning' : 'info'} text={ano.message} />
                  ))}
               </div>
             ) : (
               <>
                 <AiAuditNote type="match" text={lang === 'ar' ? 'تم مطابقة ٩٤٪ من مطالبات المستشفيات آلياً مع القيود المالية' : '94% of hospital claims matched with financial entries automatically.'} />
                 <AiAuditNote type="warning" text={lang === 'ar' ? 'تنبيه: محاولة تعديل قيد مؤرشف في قسم الصيدلية تم رصده ومنعه' : 'Warning: Attempt to modify archived pharmacy entry detected and blocked.'} />
                 <AiAuditNote type="info" text={lang === 'ar' ? 'اقتراح: تحويل رصيد فائض من حساب (YER) إلى (USD) لتقليل مخاطر التذبذب' : 'AI Advice: Transfer surplus YER balance to USD to mitigate fluctuation risk.'} />
               </>
             )}
          </div>
       </div>

       <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-xl text-white">
          <h3 className="font-bold mb-4">{t.valuation}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800">
                <p className="text-[10px] text-zinc-500 uppercase font-bold mb-2">Package: Golden Standard</p>
                <div className="flex justify-between text-xs mb-1"><span>Net Cost:</span><span className="font-bold">850 {t.currency}</span></div>
                <div className="flex justify-between text-xs mb-1"><span>Premium Rev:</span><span className="font-bold">1200 {t.currency}</span></div>
                <div className="h-1.5 w-full bg-zinc-800 rounded-full mt-2 overflow-hidden"><div className="bg-emerald-500 h-full w-[70%]"></div></div>
                <p className="text-[9px] text-emerald-400 mt-2">Valuation: Profitable (29% Margin)</p>
             </div>
             <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800">
                <p className="text-[10px] text-zinc-500 uppercase font-bold mb-2">Package: Essential Care</p>
                <div className="flex justify-between text-xs mb-1"><span>Net Cost:</span><span className="font-bold">580 {t.currency}</span></div>
                <div className="flex justify-between text-xs mb-1"><span>Premium Rev:</span><span className="font-bold">600 {t.currency}</span></div>
                <div className="h-1.5 w-full bg-zinc-800 rounded-full mt-2 overflow-hidden"><div className="bg-amber-500 h-full w-[96%]"></div></div>
                <p className="text-[9px] text-amber-400 mt-2">Valuation: High Risk (3% Margin)</p>
             </div>
          </div>
       </div>
    </div>
    
    <div className="lg:col-span-1 mt-4 space-y-4">
       <div className="bg-indigo-600/5 border border-indigo-500/20 rounded-3xl p-6 text-white h-full flex flex-col">
          <h4 className="font-black text-indigo-400 uppercase text-xs tracking-widest mb-6">{t.installmentSchedule}</h4>
          <div className="space-y-4 flex-1">
             <InstallmentItem name="Ahmad Al-Farsi" date="2024-03-15" amount={120} status="pending" />
             <InstallmentItem name="Sara Omar" date="2024-03-18" amount={120} status="upcoming" />
             <InstallmentItem name="Yaseen Ali" date="2024-03-12" amount={120} status="overdue" />
          </div>
          <button className="mt-6 w-full py-2.5 bg-indigo-600 rounded-xl text-[10px] font-black uppercase transition-all">Generate Invoices</button>
       </div>
    </div>
  </div>
);

const ChartOfAccounts = ({ t, accounts, lang, onAdd }: any) => {
  const tree = useMemo(() => {
    const types: AccountType[] = ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'];
    return types.map(type => ({
      name: t[type.toLowerCase() as keyof typeof t] || type,
      type,
      children: accounts.filter((a: any) => a.type === type)
    }));
  }, [accounts, t]);

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-xl text-white">
       <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/30">
          <h3 className="text-xl font-bold">{t.chartOfAccounts}</h3>
          <button onClick={onAdd} className="flex items-center gap-2 bg-indigo-600 px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-indigo-600/20 transition-all hover:bg-indigo-500">+ {t.addAccount}</button>
       </div>
       <div className="p-6 space-y-4">
          {tree.map(typeGroup => (
            <div key={typeGroup.type} className="space-y-2">
               <div className="flex items-center gap-2 text-zinc-500 uppercase text-[10px] font-black tracking-widest border-b border-zinc-800/50 pb-1">
                  <ChevronDownIcon className="w-3 h-3"/> {typeGroup.name}
               </div>
               <div className="pl-4 space-y-1">
                  {typeGroup.children.map((acc: any) => (
                    <div key={acc.id} className="flex justify-between items-center p-3 bg-zinc-950/50 border border-zinc-800/40 rounded-xl hover:border-zinc-700 transition-all group">
                       <div className="flex items-center gap-4">
                          <span className="text-[10px] font-mono text-zinc-600 group-hover:text-indigo-400">{acc.code}</span>
                          <span className="text-sm font-bold text-zinc-300">{acc.name}</span>
                          {acc.linkedEntityType && <span className="text-[8px] bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/20 font-bold uppercase">{acc.linkedEntityType} Account</span>}
                       </div>
                       <div className="flex items-center gap-6">
                          <span className="font-mono text-xs font-black text-emerald-500">{acc.balance.toLocaleString()} {t.currency}</span>
                          <button className="text-zinc-700 hover:text-white transition-colors opacity-0 group-hover:opacity-100"><SettingsIcon className="w-4 h-4"/></button>
                       </div>
                    </div>
                  ))}
               </div>
            </div>
          ))}
       </div>
    </div>
  );
};

const JournalModule = ({ t, entries, accounts, lang, onAdd }: any) => (
  <div className="space-y-6">
     <div className="flex justify-between items-center text-white">
        <h3 className="text-xl font-bold">{t.journalEntries}</h3>
        <button onClick={onAdd} className="flex items-center gap-2 bg-indigo-600 px-5 py-2.5 rounded-xl text-xs font-black shadow-lg shadow-indigo-600/20 transition-all">+ {t.newEntry}</button>
     </div>
     <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-xl text-white">
        {entries.length === 0 ? (
          <div className="p-20 text-center text-zinc-600 flex flex-col items-center gap-4">
             <HistoryIcon className="w-12 h-12 opacity-20"/>
             <p className="italic text-sm">No journal entries posted. Start by creating a daily ledger entry.</p>
          </div>
        ) : (
          <table className="w-full text-left" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
             <thead className="bg-zinc-950 text-[10px] text-zinc-500 uppercase font-black border-b border-zinc-800">
                <tr>
                   <th className="px-6 py-4">Date</th>
                   <th className="px-6 py-4">Reference</th>
                   <th className="px-6 py-4">Description</th>
                   <th className="px-6 py-4">Status</th>
                   <th className="px-6 py-4 text-right">Debit / Credit</th>
                </tr>
             </thead>
             <tbody className="divide-y divide-zinc-800">
                {entries.map((je: any) => (
                  <tr key={je.id} className="hover:bg-zinc-800/30 transition-colors text-xs group">
                     <td className="px-6 py-4 font-mono opacity-60">{je.date}</td>
                     <td className="px-6 py-4 font-bold text-indigo-400">{je.reference}</td>
                     <td className="px-6 py-4 text-zinc-400">{je.description}</td>
                     <td className="px-6 py-4"><span className="bg-emerald-500/10 text-emerald-500 px-2 py-0.5 rounded-full font-bold uppercase text-[9px]">{je.status}</span></td>
                     <td className="px-6 py-4 text-right font-black text-white">
                        {je.lines.reduce((s: number, l: any) => s + l.debit, 0).toLocaleString()} {t.currency}
                        <button className="ml-4 opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-white"><ArrowUpRightIcon className="w-4 h-4 inline"/></button>
                     </td>
                  </tr>
                ))}
             </tbody>
          </table>
        )}
     </div>
  </div>
);

const EntitiesLedger = ({ t, accounts, lang }: any) => {
  const [view, setView] = useState<'Provider' | 'Client' | 'Agent'>('Provider');
  const filteredAccounts = useMemo(() => accounts.filter((a: any) => a.linkedEntityType === view), [accounts, view]);

  return (
    <div className="space-y-6">
       <div className="flex gap-2 p-1 bg-zinc-950 border border-zinc-800 rounded-xl w-fit">
          <TabMini active={view === 'Provider'} onClick={() => setView('Provider')} label={t.providerAccounts}/>
          <TabMini active={view === 'Client'} onClick={() => setView('Client')} label={t.clientAccounts}/>
          <TabMini active={view === 'Agent'} onClick={() => setView('Agent')} label={t.agentAccounts}/>
       </div>

       <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-white shadow-2xl">
          <div className="flex justify-between items-center mb-8">
             <div>
                <h3 className="text-xl font-bold">{t[view.toLowerCase() + 'Accounts' as keyof typeof t] || view}</h3>
                <p className="text-xs text-zinc-500">Dedicated subsidiary ledger for each registered entity.</p>
             </div>
             <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 px-3 py-1.5 rounded-xl">
                <SearchIcon className="w-4 h-4 text-zinc-600"/>
                <input type="text" placeholder="Search entity..." className="bg-transparent text-xs outline-none w-48" />
             </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
             {filteredAccounts.map((acc: any) => (
               <div key={acc.id} className="p-6 bg-zinc-950 border border-zinc-800 rounded-3xl group hover:border-indigo-500/40 transition-all relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-100 transition-opacity">
                     <ArrowUpRightIcon className="w-5 h-5 text-indigo-500"/>
                  </div>
                  <div className="flex items-center gap-3 mb-4">
                     <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-600 group-hover:text-indigo-400">
                        {view === 'Provider' ? <HospitalIcon className="w-5 h-5"/> : <UserIcon className="w-5 h-5"/>}
                     </div>
                     <div>
                        <p className="font-black text-sm">{acc.name}</p>
                        <p className="text-[10px] text-zinc-600 font-mono tracking-tighter">{acc.code}</p>
                     </div>
                  </div>
                  <div className="flex justify-between items-end">
                     <div>
                        <p className="text-[9px] text-zinc-500 uppercase font-black">Current Balance</p>
                        <p className={`text-xl font-black ${acc.balance > 0 ? 'text-emerald-500' : 'text-zinc-200'}`}>{acc.balance.toLocaleString()} <span className="text-xs">{t.currency}</span></p>
                     </div>
                     <button className="text-[10px] font-black text-indigo-400 hover:text-white underline uppercase">Statements</button>
                  </div>
               </div>
             ))}
             {filteredAccounts.length === 0 && (
               <div className="col-span-full py-12 text-center text-zinc-700 italic text-sm">No accounts found for this entity type.</div>
             )}
          </div>
       </div>
    </div>
  );
};

const VouchersModule = ({ t, vouchers, lang, onAddReceipt, onAddPayment }: any) => (
  <div className="space-y-6">
     <div className="flex justify-between items-center text-white">
        <h3 className="text-xl font-bold">{t.receiptVouchers} / {t.paymentVouchers}</h3>
        <div className="flex gap-2">
           <button onClick={onAddReceipt} className="bg-emerald-600 px-4 py-2.5 rounded-xl text-xs font-black shadow-lg shadow-emerald-600/20">+ {t.newReceipt}</button>
           <button onClick={onAddPayment} className="bg-red-600 px-4 py-2.5 rounded-xl text-xs font-black shadow-lg shadow-red-600/20">- {t.newPayment}</button>
        </div>
     </div>
     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vouchers.map((v: any) => (
          <div key={v.id} className="p-6 bg-zinc-900 border border-zinc-800 rounded-[2rem] hover:border-zinc-700 transition-all text-white group">
             <div className="flex justify-between mb-4">
                <span className={`text-[9px] font-black px-2 py-0.5 rounded border ${v.type === 'Receipt' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'} uppercase tracking-widest`}>{v.type}</span>
                <span className="text-[10px] font-mono text-zinc-500">{v.date}</span>
             </div>
             <p className="text-3xl font-black mb-1">{v.amount.toLocaleString()} <span className="text-xs font-normal text-zinc-500">{v.currencyCode}</span></p>
             <p className="text-xs text-zinc-400 font-medium mb-4 line-clamp-2">{v.description}</p>
             <div className="flex justify-between items-center pt-4 border-t border-zinc-800">
                <div className="flex gap-2">
                   {v.attachments.length > 0 && <div className="p-1.5 bg-zinc-800 rounded-lg text-emerald-500"><CameraIcon className="w-3.5 h-3.5"/></div>}
                   <span className="text-[10px] font-mono text-zinc-600 self-center">#{v.id.slice(-6)}</span>
                </div>
                <button className="p-2 hover:bg-zinc-800 rounded-xl transition-all"><PrinterIcon className="w-4 h-4 text-zinc-500 hover:text-white"/></button>
             </div>
          </div>
        ))}
     </div>
  </div>
);

const CurrencyManager = ({ t, currencies, lang }: any) => (
  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-white">
     <div className="flex justify-between items-center mb-10 border-b border-zinc-800 pb-6">
        <h3 className="text-xl font-bold flex items-center gap-3"><ActivityIcon className="w-6 h-6 text-indigo-500"/> {t.currencies}</h3>
        <button className="bg-zinc-800 px-5 py-2.5 rounded-xl text-xs font-black border border-zinc-700 hover:bg-zinc-700 transition-all">+ {t.addCurrency}</button>
     </div>
     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {currencies.map((c: any) => (
          <div key={c.code} className="p-6 bg-zinc-950 border border-zinc-800 rounded-[2rem] flex flex-col gap-6 relative overflow-hidden group">
             <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full"></div>
             <div className="flex justify-between items-center relative z-10">
                <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-2xl font-black text-indigo-400 group-hover:scale-110 transition-transform">
                   {c.symbol}
                </div>
                <div className="text-right">
                   <p className="font-black text-lg">{c.name}</p>
                   <p className="text-[10px] font-mono text-zinc-500 tracking-widest uppercase">{c.code}</p>
                </div>
             </div>
             <div className="p-4 bg-zinc-900/50 rounded-2xl border border-zinc-800 flex justify-between items-center relative z-10">
                <span className="text-[10px] font-black text-zinc-600 uppercase">{t.rate}</span>
                <span className="text-sm font-black text-emerald-500">{c.rate} {t.currency}</span>
             </div>
          </div>
        ))}
     </div>
  </div>
);

const FinancialReports = ({ t, accounts, lang }: any) => (
  <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
     <div className="xl:col-span-1 space-y-3">
        <ReportLink label={t.trialBalance} active />
        <ReportLink label={t.ledger} />
        <ReportLink label={lang === 'ar' ? 'بيان الدخل' : 'Income Statement'} />
        <ReportLink label={lang === 'ar' ? 'الميزانية العمومية' : 'Balance Sheet'} />
        <ReportLink label={t.valuation} />
     </div>
     <div className="xl:col-span-3 bg-zinc-900 border border-zinc-800 rounded-3xl p-10 text-white min-h-[600px] shadow-2xl">
        <div className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-6">
           <h4 className="text-2xl font-black text-indigo-400 tracking-tight">{t.trialBalance}</h4>
           <div className="flex gap-3">
              <button className="p-3 bg-zinc-800 hover:bg-zinc-700 rounded-xl transition-all"><PrinterIcon className="w-5 h-5"/></button>
              <button className="p-3 bg-indigo-600 hover:bg-indigo-500 rounded-xl transition-all"><DownloadIcon className="w-5 h-5"/></button>
           </div>
        </div>
        <table className="w-full text-sm" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
           <thead>
              <tr className="text-zinc-600 text-[10px] uppercase font-black tracking-widest border-b border-zinc-800">
                 <th className="px-4 py-4 text-left">Code</th>
                 <th className="px-4 py-4 text-left">{t.accountName}</th>
                 <th className="px-4 py-4 text-right">{t.debit}</th>
                 <th className="px-4 py-4 text-right">{t.credit}</th>
              </tr>
           </thead>
           <tbody className="divide-y divide-zinc-800">
              {accounts.map((acc: any) => (
                <tr key={acc.id} className="hover:bg-zinc-800/20">
                   <td className="px-4 py-4 font-mono text-zinc-500">{acc.code}</td>
                   <td className="px-4 py-4 font-bold">{acc.name}</td>
                   <td className="px-4 py-4 text-right font-mono text-emerald-500">{acc.type === 'Asset' || acc.type === 'Expense' ? acc.balance.toLocaleString() : '-'}</td>
                   <td className="px-4 py-4 text-right font-mono text-indigo-400">{acc.type === 'Liability' || acc.type === 'Revenue' || acc.type === 'Equity' ? acc.balance.toLocaleString() : '-'}</td>
                </tr>
              ))}
           </tbody>
        </table>
     </div>
  </div>
);

// --- Modals ---

const AddAccountModal = ({ t, accounts, lang, onClose, onSave }: any) => {
  const [formData, setFormData] = useState({ code: '', name: '', type: 'Asset' as AccountType, parentId: '', currencyCode: 'YER' });
  
  const handleSubmit = (e: React.FormEvent) => {
     e.preventDefault();
     onSave({ ...formData, id: 'acc_' + Date.now(), balance: 0, isSystem: false });
     onClose();
  };

  const inputClass = `w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 outline-none text-sm text-white focus:ring-1 focus:ring-indigo-500 transition-all`;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-10 shadow-2xl space-y-8 text-white">
         <div className="flex justify-between items-center border-b border-zinc-800 pb-6">
            <h3 className="text-2xl font-black uppercase flex items-center gap-3"><PlusIcon className="w-7 h-7 text-emerald-500"/> {t.addAccount}</h3>
            <button onClick={onClose} className="p-3 hover:bg-zinc-800 rounded-2xl transition-colors"><XMarkIcon className="w-6 h-6"/></button>
         </div>
         <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1">
               <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{t.accountCode}</label>
               <input required className={inputClass} value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} placeholder="e.g. 1105" />
            </div>
            <div className="space-y-1">
               <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{t.accountName}</label>
               <input required className={inputClass} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Account Title" />
            </div>
            <div className="space-y-1">
               <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{t.accountType}</label>
               <select className={inputClass} value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as AccountType})}>
                  <option value="Asset">{t.asset}</option>
                  <option value="Liability">{t.liability}</option>
                  <option value="Equity">{t.equity}</option>
                  <option value="Revenue">{t.revenue}</option>
                  <option value="Expense">{t.expense}</option>
               </select>
            </div>
            <div className="space-y-1">
               <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{t.parentAccount}</label>
               <select className={inputClass} value={formData.parentId} onChange={e => setFormData({...formData, parentId: e.target.value})}>
                  <option value="">None (Top Level)</option>
                  {accounts.map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
               </select>
            </div>
            <div className="flex gap-4 pt-4 border-t border-zinc-800">
               <button type="button" onClick={onClose} className="flex-1 py-4 bg-zinc-800 rounded-2xl font-bold">{t.cancel}</button>
               <button type="submit" className="flex-[2] py-4 bg-emerald-600 rounded-2xl font-black uppercase tracking-widest shadow-xl shadow-emerald-600/20">{t.saveAccount}</button>
            </div>
         </form>
      </div>
    </div>
  );
};

const JournalEntryModal = ({ t, accounts, lang, onClose, onSave }: any) => {
  const [lines, setLines] = useState<JournalEntryLine[]>([{ accountId: '', debit: 0, credit: 0 }, { accountId: '', debit: 0, credit: 0 }]);
  const [desc, setDesc] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);

  const totalDebit = lines.reduce((s, l) => s + l.debit, 0);
  const totalCredit = lines.reduce((s, l) => s + l.credit, 0);
  const isBalanced = totalDebit > 0 && totalDebit === totalCredit;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
     const files = e.target.files;
     if (files) {
        Array.from(files).forEach(f => {
           const reader = new FileReader();
           reader.onload = (le) => setAttachments(prev => [...prev, le.target?.result as string]);
           reader.readAsDataURL(f);
        });
     }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBalanced) return;
    onSave({
      id: 'je_' + Date.now(),
      date: new Date().toISOString().split('T')[0],
      reference: 'JE-' + Math.floor(Math.random()*10000),
      description: desc,
      lines,
      attachments,
      status: 'Posted',
      createdBy: 'Smart System',
      aiVerified: true
    });
    onClose();
  };

  const inputClass = `w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 outline-none text-xs text-white focus:ring-1 focus:ring-indigo-500 transition-all`;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md">
      <div className="w-full max-w-5xl bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-10 shadow-2xl space-y-8 text-white overflow-hidden max-h-[95vh] flex flex-col relative">
         <div className="flex justify-between items-center border-b border-zinc-800 pb-6">
            <h3 className="text-2xl font-black flex items-center gap-4 uppercase tracking-tighter"><HistoryIcon className="w-8 h-8 text-indigo-500" /> {t.newEntry}</h3>
            <button onClick={onClose} className="p-3 hover:bg-zinc-800 rounded-2xl transition-colors"><XMarkIcon className="w-7 h-7"/></button>
         </div>
         <div className="flex-1 overflow-y-auto pr-4 space-y-8 py-2">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               <div className="lg:col-span-2 space-y-6">
                  <div className="space-y-1">
                     <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{t.description}</label>
                     <input className={inputClass + " py-4 text-sm"} value={desc} onChange={e => setDesc(e.target.value)} placeholder="E.g., Monthly claim settlement for Central Med..." />
                  </div>
                  <div className="space-y-3">
                     <div className="flex justify-between items-center"><label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Entry Breakdown</label></div>
                     {lines.map((line, idx) => (
                       <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-zinc-950/50 p-5 rounded-[1.5rem] border border-zinc-800 animate-in slide-in-from-right-2">
                          <div className="md:col-span-2 space-y-1">
                             <select className={inputClass} value={line.accountId} onChange={e => {
                               const next = [...lines];
                               next[idx].accountId = e.target.value;
                               setLines(next);
                             }}>
                               <option value="">-- Select Account --</option>
                               {accounts.map((a: any) => <option key={a.id} value={a.id}>{a.code} | {a.name}</option>)}
                             </select>
                          </div>
                          <div className="space-y-1"><input type="number" className={inputClass} placeholder="Debit" value={line.debit || ''} onChange={e => {
                            const next = [...lines];
                            next[idx].debit = Number(e.target.value);
                            next[idx].credit = 0;
                            setLines(next);
                          }} /></div>
                          <div className="space-y-1 flex gap-2"><input type="number" className={inputClass} placeholder="Credit" value={line.credit || ''} onChange={e => {
                            const next = [...lines];
                            next[idx].credit = Number(e.target.value);
                            next[idx].debit = 0;
                            setLines(next);
                          }} /><button type="button" onClick={() => setLines(lines.filter((_, i) => i !== idx))} className="p-2 text-zinc-700 hover:text-red-500"><XMarkIcon className="w-4 h-4"/></button></div>
                       </div>
                     ))}
                     <button type="button" onClick={() => setLines([...lines, { accountId: '', debit: 0, credit: 0 }])} className="text-xs text-indigo-400 font-bold hover:underline px-2">+ Add ledger line</button>
                  </div>
               </div>
               <div className="space-y-6">
                  <div className="bg-zinc-950/80 p-6 rounded-3xl border border-zinc-800 h-fit space-y-4">
                     <h5 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">{t.attachments} & Archive</h5>
                     <div className="relative h-32 border-2 border-dashed border-zinc-800 rounded-2xl flex flex-col items-center justify-center text-zinc-600 hover:border-indigo-500/50 hover:bg-zinc-900 transition-all cursor-pointer overflow-hidden">
                        <input type="file" multiple accept="image/*" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                        <CameraIcon className="w-8 h-8 mb-2" />
                        <p className="text-[9px] font-bold">Snap or Upload Document</p>
                     </div>
                     <div className="flex gap-2 overflow-x-auto py-2">
                        {attachments.map((at, ai) => (
                          <div key={ai} className="w-16 h-20 bg-zinc-900 rounded-lg shrink-0 overflow-hidden border border-zinc-800 relative group">
                             <img src={at} className="w-full h-full object-cover" />
                             <button type="button" onClick={() => setAttachments(attachments.filter((_, i) => i !== ai))} className="absolute top-0 right-0 bg-red-500 p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"><XMarkIcon className="w-3 h-3"/></button>
                          </div>
                        ))}
                     </div>
                  </div>
                  <div className="bg-zinc-950 p-6 rounded-3xl border border-zinc-800 space-y-4">
                     <div className="flex justify-between items-center text-xs"><span>Total Debit:</span><span className="font-mono text-emerald-400">{totalDebit.toLocaleString()}</span></div>
                     <div className="flex justify-between items-center text-xs"><span>Total Credit:</span><span className="font-mono text-indigo-400">{totalCredit.toLocaleString()}</span></div>
                     {!isBalanced && totalDebit > 0 && <div className="p-2 bg-red-500/10 text-red-500 text-[10px] font-bold text-center border border-red-500/20 rounded-lg animate-pulse">! UNBALANCED LEDGER</div>}
                  </div>
               </div>
            </div>
         </div>
         <div className="pt-6 border-t border-zinc-800 flex justify-end gap-4">
            <button onClick={onClose} className="px-8 py-4 bg-zinc-800 hover:bg-zinc-700 rounded-2xl font-bold transition-all">Cancel</button>
            <button onClick={handleSubmit} disabled={!isBalanced} className="px-12 py-4 bg-indigo-600 disabled:bg-zinc-800 disabled:text-zinc-600 hover:bg-indigo-500 rounded-2xl font-black shadow-2xl shadow-indigo-600/30 transition-all uppercase tracking-widest">{t.post}</button>
         </div>
      </div>
    </div>
  );
};

const VoucherModal = ({ t, type, accounts, currencies, lang, onClose, onSave }: any) => {
  const [formData, setFormData] = useState<Partial<Voucher>>({
    type, amount: 0, currencyCode: 'YER', fromToAccountId: '', contraAccountId: accounts[0]?.id || '', description: '', attachments: []
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ ...formData, id: 'v_' + Date.now(), date: new Date().toISOString().split('T')[0], status: 'Approved', referenceNo: 'VOU-' + Math.floor(Math.random()*9000) });
    onClose();
  };

  const inputClass = `w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 outline-none text-sm text-white focus:ring-1 focus:ring-indigo-500 transition-all`;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-10 shadow-2xl space-y-8 text-white animate-in zoom-in-95 duration-300">
         <div className="flex justify-between items-center border-b border-zinc-800 pb-6">
            <h3 className="text-2xl font-black flex items-center gap-4 uppercase">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${type === 'Receipt' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}><CreditCardIcon className="w-6 h-6" /></div>
              {type === 'Receipt' ? t.newReceipt : t.newPayment}
            </h3>
            <button onClick={onClose} className="p-3 hover:bg-zinc-800 rounded-2xl transition-colors"><XMarkIcon className="w-6 h-6"/></button>
         </div>
         <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-1">
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{t.price}</label>
                  <input required type="number" className={inputClass} value={formData.amount || ''} onChange={e => setFormData({...formData, amount: Number(e.target.value)})} />
               </div>
               <div className="space-y-1">
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Currency</label>
                  <select className={inputClass} value={formData.currencyCode} onChange={e => setFormData({...formData, currencyCode: e.target.value})}>
                     {currencies.map((c: any) => <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>)}
                  </select>
               </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="space-y-1">
                  <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{lang === 'ar' ? 'من / إلى حساب' : 'From / To'}</label>
                  <select required className={inputClass} value={formData.fromToAccountId} onChange={e => setFormData({...formData, fromToAccountId: e.target.value})}>
                     <option value="">-- Select --</option>
                     {accounts.map((a: any) => <option key={a.id} value={a.id}>{a.code} | {a.name}</option>)}
                  </select>
               </div>
               <div className="space-y-1">
                  <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{lang === 'ar' ? 'وسيط النقد' : 'Contra Account'}</label>
                  <select required className={inputClass} value={formData.contraAccountId} onChange={e => setFormData({...formData, contraAccountId: e.target.value})}>
                     {accounts.filter((a: any) => a.code.startsWith('10')).map((a: any) => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
               </div>
            </div>
            <div className="space-y-1">
               <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">{t.description}</label>
               <textarea rows={2} className={inputClass} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Narrative statement..." />
            </div>
            <div className="flex gap-4 pt-6 border-t border-zinc-800">
               <button type="button" onClick={onClose} className="flex-1 py-4 bg-zinc-800 hover:bg-zinc-700 rounded-2xl font-bold">Cancel</button>
               <button type="submit" className={`flex-[2] py-4 rounded-2xl font-black shadow-xl tracking-widest transition-all ${type === 'Receipt' ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20' : 'bg-red-600 hover:bg-red-500 shadow-red-600/20'}`}>POST VOUCHER</button>
            </div>
         </form>
      </div>
    </div>
  );
};

// --- Helpers ---

const TabMini = ({ active, onClick, label }: any) => (
  <button onClick={onClick} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${active ? 'bg-indigo-600 text-white shadow-lg' : 'text-zinc-600 hover:text-zinc-300'}`}>{label}</button>
);

const ReportLink = ({ label, active }: any) => (
  <button className={`w-full text-left px-6 py-4 rounded-2xl font-bold text-sm border transition-all ${active ? 'bg-indigo-600 text-white border-indigo-500 shadow-xl' : 'bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-200'}`}>
     {label}
  </button>
);

const InstallmentItem = ({ name, date, amount, status }: any) => {
  const colors = { overdue: 'text-red-400', upcoming: 'text-indigo-400', pending: 'text-amber-400' };
  return (
    <div className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800/50">
       <div className="flex flex-col"><span className="text-[11px] font-bold">{name}</span><span className="text-[9px] text-zinc-600 font-mono">{date}</span></div>
       <div className="text-right"><p className="text-xs font-black">{amount} SAR</p><span className={`text-[8px] font-black uppercase ${colors[status as keyof typeof colors]}`}>{status}</span></div>
    </div>
  );
};

const AiAuditNote = ({ type, text }: { type: 'match' | 'warning' | 'info', text: string }) => {
  const icons = { match: <ShieldCheckIcon className="w-4 h-4 text-emerald-500"/>, warning: <AlertCircleIcon className="w-4 h-4 text-red-500"/>, info: <SparklesIcon className="w-4 h-4 text-indigo-400"/> };
  const styles = { match: 'bg-emerald-500/5 border-emerald-500/10 text-emerald-200', warning: 'bg-red-500/5 border-red-500/10 text-red-200', info: 'bg-indigo-500/5 border-indigo-500/10 text-indigo-200' };
  return (
    <div className={`flex items-center gap-3 p-4 rounded-2xl border ${styles[type]} animate-in slide-in-from-left-4`}>
       <div className="shrink-0">{icons[type]}</div>
       <p className="text-[11px] font-medium leading-relaxed">{text}</p>
    </div>
  );
};

const StatCard = ({ icon, label, value, trend }: any) => (
  <div className="bg-zinc-900 border border-zinc-800 p-6 rounded-3xl relative overflow-hidden group hover:border-zinc-700 transition-all text-white">
    <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-all duration-700"></div>
    <div className="flex justify-between items-start mb-4 relative z-10">
      <div className="p-3 bg-zinc-950 rounded-2xl border border-zinc-800 shadow-inner">{icon}</div>
      <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/5 px-2 py-0.5 rounded-lg">{trend}</span>
    </div>
    <p className="text-[10px] font-bold text-zinc-500 mb-1 relative z-10 uppercase tracking-widest">{label}</p>
    <p className="text-2xl font-black text-white tracking-tight relative z-10">{value}</p>
  </div>
);

const TabButton = ({ active, onClick, label, icon }: any) => (
  <button onClick={onClick} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900'}`}>
    {icon} {label}
  </button>
);

export default AccountingDashboard;