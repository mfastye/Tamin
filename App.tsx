
import React, { useState, useEffect } from 'react';
import { AppState, User, UserRole, InsurancePackage, Claim, Transaction, MasterProduct, SystemDatabase, ChartOfAccount, Currency } from './types';
import Sidebar from './components/Sidebar';
import ClientDashboard from './components/dashboards/ClientDashboard';
import ProviderDashboard from './components/dashboards/ProviderDashboard';
import AdminDashboard from './components/dashboards/AdminDashboard';
import AccountingDashboard from './components/dashboards/AccountingDashboard';
import AuthScreen from './components/AuthScreen';
import { ShieldCheckIcon } from './components/icons';
import { translations } from './translations';
import LanguageToggle from './components/LanguageToggle';

const INITIAL_DB: SystemDatabase = {
  users: [
    { id: 'u_admin', name: 'Admin User', role: UserRole.ADMIN, phone: '000', username: 'admin', password: 'admin', isActive: true, createdAt: '2024-01-01' }
  ],
  providers: [],
  accounts: [
    { id: 'acc_1', code: '1100', name: 'Cash on Hand', type: 'Asset', balance: 5000000, isSystem: true, currencyCode: 'YER' },
    { id: 'acc_2', code: '1200', name: 'Main Bank Account', type: 'Asset', balance: 12000000, isSystem: true, currencyCode: 'YER' },
    { id: 'acc_3', code: '4100', name: 'Insurance Premium Revenue', type: 'Revenue', balance: 0, isSystem: true, currencyCode: 'YER' },
    { id: 'acc_4', code: '5100', name: 'Medical Claims Expense', type: 'Expense', balance: 0, isSystem: true, currencyCode: 'YER' },
  ],
  journalEntries: [],
  vouchers: [],
  packages: [
    { 
      id: 'pkg_1', 
      name: 'Golden Standard', 
      status: 'Active',
      price: 1200, 
      coverageLimit: 55000, 
      visitLimit: 12, 
      deductible: 10, 
      paymentMethod: 'Full',
      distributionType: 'LumpSum',
      createdBy: 'system',
      createdAt: '2024-01-01',
      categories: { 
        hospital: { active: true, limit: 30000, visitLimit: 5, productIds: ['mp_1', 'mp_2'] }, 
        lab: { active: true, limit: 5000, visitLimit: 10, productIds: ['mp_3'] }, 
        imaging: { active: true, limit: 10000, visitLimit: 4, productIds: [] },
        pharmacy: { active: true, limit: 5000, visitLimit: 24, productIds: [] }, 
        clinic: { active: true, limit: 5000, visitLimit: 12, productIds: [] } 
      } 
    }
  ],
  claims: [],
  currencies: [
    { code: 'YER', name: 'Yemeni Rial', rate: 1, symbol: 'ر.ي', isBase: true },
    { code: 'USD', name: 'US Dollar', rate: 535, symbol: '$', isBase: false },
  ],
  inventory: [
    { id: 'mp_1', name: 'General Consultation', categoryType: 'hospital' },
    { id: 'mp_2', name: 'Emergency Admission', categoryType: 'hospital' },
    { id: 'mp_3', name: 'Complete Blood Count (CBC)', categoryType: 'lab' },
  ],
  auditLogs: []
};

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.AUTH);
  const [user, setUser] = useState<User | null>(null);
  const [db, setDb] = useState<SystemDatabase>(INITIAL_DB);
  const [lang, setLang] = useState<'en' | 'ar'>('ar');

  const t = translations[lang];

  const handleLogin = (authenticatedUser: User) => {
    setUser(authenticatedUser);
    setAppState(AppState.DASHBOARD);
  };

  const handleLogout = () => {
    setUser(null);
    setAppState(AppState.AUTH);
  };

  // Generic DB update helper
  const updateDb = (key: keyof SystemDatabase, value: any) => {
    setDb(prev => ({ ...prev, [key]: value }));
  };

  const renderDashboard = () => {
    if (!user) return null;
    switch (user.role) {
      case UserRole.CLIENT:
        return <ClientDashboard lang={lang} user={user} packages={db.packages} claims={db.claims.filter(c => c.clientId === user.id)} />;
      case UserRole.PROVIDER:
        const providerData = db.providers.find(p => p.userId === user.id);
        return <ProviderDashboard lang={lang} user={user} providerData={providerData} onNewClaim={(c) => updateDb('claims', [c, ...db.claims])} />;
      case UserRole.ADMIN:
      case UserRole.REVIEWER:
        return (
          <AdminDashboard 
            lang={lang} 
            user={user} 
            claims={db.claims} 
            transactions={[]} 
            inventory={db.inventory} 
          />
        );
      case UserRole.ACCOUNTANT:
        return <AccountingDashboard lang={lang} user={user} claims={db.claims} transactions={[]} />;
      default:
        return <div className="p-10 text-center">Unauthorized Access</div>;
    }
  };

  return (
    <div 
      className={`min-h-screen bg-[#09090b] text-zinc-100 flex flex-col font-sans selection:bg-indigo-500/30 ${lang === 'ar' ? 'font-arabic' : ''}`}
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
    >
      {appState === AppState.AUTH ? (
        <AuthScreen lang={lang} setLang={setLang} onLogin={handleLogin} />
      ) : (
        <div className="flex flex-1 overflow-hidden">
          <Sidebar lang={lang} user={user!} onLogout={handleLogout} />
          <main className="flex-1 overflow-y-auto p-4 lg:p-8">
            <header className="mb-8 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <ShieldCheckIcon className="w-8 h-8 text-indigo-500" />
                  <div>
                    <h1 className="text-2xl font-bold leading-tight">{t.systemName}</h1>
                    <p className="text-zinc-500 text-sm">{t.welcomeBack}, {user?.name}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4 print:hidden">
                <LanguageToggle lang={lang} setLang={setLang} />
                <div className="px-3 py-1 rounded-full bg-zinc-800 text-xs font-mono border border-zinc-700 hidden md:block">
                  {new Date().toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-US')}
                </div>
              </div>
            </header>
            {renderDashboard()}
          </main>
        </div>
      )}
    </div>
  );
};

export default App;
