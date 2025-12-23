
import React from 'react';
import { User, InsurancePackage, Claim } from '../../types';
import { translations } from '../../translations';
import { CreditCardIcon, QrCodeIcon, ArrowUpRightIcon, HeartPulseIcon } from '../icons';

interface ClientDashboardProps {
  user: User;
  packages: InsurancePackage[];
  claims: Claim[];
  lang: 'en' | 'ar';
}

const ClientDashboard: React.FC<ClientDashboardProps> = ({ user, packages, claims, lang }) => {
  const t = translations[lang];
  const activePackage = packages.find(p => p.id === user.packageId);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-1">
          <div className="relative group perspective">
            <div className={`relative bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-800 p-6 rounded-[2.5rem] shadow-2xl text-white overflow-hidden transform transition-transform duration-700 ${lang === 'ar' ? 'group-hover:-rotate-y-12' : 'group-hover:rotate-y-12'}`}>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10 blur-3xl"></div>
              <div className="flex justify-between items-start mb-12">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">{t.digitalMember}</p>
                  <p className="text-xl font-bold">{user.name}</p>
                </div>
                <div className="p-3 bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20">
                  <QrCodeIcon className="w-6 h-6" />
                </div>
              </div>
              <div className="space-y-4 text-left" dir="ltr">
                <p className="font-mono text-lg tracking-widest">
                  {user.id.toUpperCase().match(/.{1,4}/g)?.join(' ')}
                </p>
                <div className="flex justify-between items-end" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                  <div>
                    <p className="text-[10px] opacity-60">{lang === 'ar' ? 'الباقة' : 'Package'}</p>
                    <p className="text-sm font-bold">{activePackage?.name}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-400">{t.coverageActive}</span>
            <span className="text-xs text-emerald-500 font-mono">{t.until} 2026-03-12</span>
          </div>
        </div>

        <div className="xl:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-6 bg-zinc-900 border border-zinc-800 rounded-3xl">
             <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-indigo-500/10 rounded-xl">
                  <HeartPulseIcon className="w-6 h-6 text-indigo-500" />
                </div>
                <span className="text-xs font-bold text-zinc-500">{t.totalUtilization}</span>
             </div>
             <p className="text-3xl font-bold text-white mb-2">{(user.balance || 0).toLocaleString()} SAR</p>
             <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden mb-4">
                <div className="bg-indigo-500 h-full w-[45%]"></div>
             </div>
             <p className="text-xs text-zinc-500">{t.remaining}: <span className="text-zinc-200">27,500 SAR</span></p>
          </div>

          <div className="p-6 bg-zinc-900 border border-zinc-800 rounded-3xl">
             <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-amber-500/10 rounded-xl">
                  <CreditCardIcon className="w-6 h-6 text-amber-500" />
                </div>
                <span className="text-xs font-bold text-zinc-500">{t.yearlyVisits}</span>
             </div>
             <p className="text-3xl font-bold text-white mb-2">04 / {activePackage?.visitLimit}</p>
             <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden mb-4">
                <div className="bg-amber-500 h-full w-[33%]"></div>
             </div>
             <p className="text-xs text-zinc-500">{lang === 'ar' ? 'تبقت ٨ زيارات لعام ٢٠٢٤' : '8 visits remaining for 2024'}</p>
          </div>
        </div>
      </div>

      <section className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
          <h3 className="font-bold">{t.medicalHistory}</h3>
          <button className="text-xs text-indigo-400 font-bold flex items-center gap-1 hover:underline">
            {t.exportRecords} <ArrowUpRightIcon className="w-3 h-3" />
          </button>
        </div>
        <div className="divide-y divide-zinc-800">
          {claims.length === 0 ? (
            <div className="p-12 text-center text-zinc-500 italic text-sm">
              {lang === 'ar' ? 'لا يوجد سجل مطالبات حديث' : 'No recent medical claims found.'}
            </div>
          ) : (
            claims.map(claim => (
              <div key={claim.id} className="p-4 flex items-center justify-between hover:bg-zinc-800/50 transition-colors">
                <div className="flex gap-4 items-center">
                  <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center">
                    <HeartPulseIcon className="w-5 h-5 text-zinc-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{claim.serviceType}</p>
                    <p className="text-[10px] text-zinc-500">{claim.date}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white">{claim.amount} SAR</p>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${claim.status === 'Approved' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>{claim.status}</span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default ClientDashboard;
