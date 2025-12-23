import React, { useState, useEffect, useMemo, useRef } from 'react';
import { User, Claim, Transaction, InsurancePackage, CategoryConfig, AuditEntry, Provider, ProviderType, RiskLevel, ProviderStatus, ProviderCategory, ProviderProduct, ProviderDocument, PaymentMethod, CeilingDistribution, MasterProduct, SubUser, UserRole, AccountantPermissions } from '../../types';
import { translations } from '../../translations';
import { 
  ShieldCheckIcon, 
  ActivityIcon, 
  HistoryIcon, 
  UsersIcon, 
  ArrowUpRightIcon, 
  AlertCircleIcon, 
  SparklesIcon, 
  PlusIcon, 
  HospitalIcon, 
  CreditCardIcon, 
  SettingsIcon, 
  ShieldIcon, 
  XMarkIcon, 
  HeartPulseIcon, 
  CameraIcon,
  LayoutDashboardIcon,
  UserIcon,
  LogOutIcon,
  ScanIcon,
  ArrowRightIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  KeyIcon,
  FilmIcon,
  PrinterIcon,
  ShareIcon,
  FileTextIcon,
  DownloadIcon,
  Maximize2Icon,
  RectangleStackIcon
} from '../icons';
import AccountingDashboard from './AccountingDashboard';

const INITIAL_PACKAGES: InsurancePackage[] = [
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
    createdBy: 'u_admin_master',
    creatorName: 'System Admin',
    createdAt: '2024-01-01 10:00:00',
    auditLog: [],
    categories: { 
      hospital: { active: true, limit: 30000, visitLimit: 5, productIds: ['mp_1', 'mp_2'] }, 
      lab: { active: true, limit: 5000, visitLimit: 10, productIds: ['mp_3'] }, 
      imaging: { active: true, limit: 10000, visitLimit: 4, productIds: [] },
      pharmacy: { active: true, limit: 5000, visitLimit: 24, productIds: [] }, 
      clinic: { active: true, limit: 5000, visitLimit: 12, productIds: [] } 
    } 
  },
];

const MASTER_INVENTORY: MasterProduct[] = [
  { id: 'mp_1', name: 'General Consultation', categoryType: 'hospital' },
  { id: 'mp_2', name: 'Emergency Admission', categoryType: 'hospital' },
  { id: 'mp_3', name: 'Complete Blood Count (CBC)', categoryType: 'lab' },
  { id: 'mp_4', name: 'Lipid Profile', categoryType: 'lab' },
  { id: 'mp_5', name: 'Chest X-Ray', categoryType: 'imaging' },
  { id: 'mp_6', name: 'MRI Scan', categoryType: 'imaging' },
  { id: 'mp_7', name: 'Amoxicillin 500mg', categoryType: 'pharmacy' },
  { id: 'mp_8', name: 'Paracetamol 500mg', categoryType: 'pharmacy' },
];

const MOCK_PROVIDERS: Provider[] = [
  { 
    id: 'prov_1', 
    name: 'Central Medical Center', 
    type: 'Hospital', 
    status: 'Verified', 
    licenseNumber: 'MED-10029', 
    city: 'Riyadh', 
    facilityPhone: '0112223334',
    contactPerson: 'Dr. Ahmad', 
    phone: '050111222', 
    email: 'contact@centralmed.sa', 
    bankAccount: 'SA901000...', 
    riskLevel: 'Low', 
    createdBy: 'u_admin_master', 
    creatorName: 'System Admin', 
    createdAt: '2023-12-01 09:00:00',
    balance: 150000,
    username: 'central_med',
    password: 'password123',
    isUserActive: true,
    documents: [{ 
      id: 'doc_1', 
      name: 'Central_Agreement_2024', 
      type: 'Contract', 
      uploadDate: '2023-12-01', 
      description: 'Primary medical partnership agreement',
      pages: ['https://placehold.co/400x600/18181b/ffffff?text=Page+1', 'https://placehold.co/400x600/18181b/ffffff?text=Page+2']
    }],
    auditLog: [],
    categories: [
      {
        id: 'cat_1',
        name: 'hospital',
        products: [
          { id: 'prod_1', name: 'General Consultation', price: 5000, commissionPercent: 10 },
          { id: 'prod_2', name: 'Emergency Admission', price: 25000, commissionPercent: 15 }
        ]
      }
    ],
    subUsers: [
      { id: 'su_1', name: 'Branch Manager - Olaya', username: 'olaya_mgr', role: 'Reviewer', isActive: true }
    ]
  }
];

const AdminDashboard: React.FC<AdminDashboardProps> = ({ user, claims, transactions, lang, inventory: initialInventory }) => {
  const t = translations[lang];
  const [activeTab, setActiveTab] = useState<'overview' | 'claims' | 'policies' | 'network' | 'inventory' | 'users' | 'accounting' | 'audit'>('overview');
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [packages, setPackages] = useState<InsurancePackage[]>(INITIAL_PACKAGES);
  const [providers, setProviders] = useState<Provider[]>(MOCK_PROVIDERS);
  const [inventory, setInventory] = useState<MasterProduct[]>(initialInventory || MASTER_INVENTORY);
  const [isAddingPackage, setIsAddingPackage] = useState(false);
  const [isAddingProvider, setIsAddingProvider] = useState(false);
  const [editingProvider, setEditingProvider] = useState<Provider | null>(null);
  const [selectedProviderForStatement, setSelectedProviderForStatement] = useState<Provider | null>(null);
  const [viewingDocumentsFor, setViewingDocumentsFor] = useState<Provider | null>(null);
  const [staffUsers, setStaffUsers] = useState<User[]>([]);

  const totalCompanyCommissions = useMemo(() => {
    return claims.filter(c => c.status === 'Approved').reduce((sum, c) => sum + c.commissionAmount, 0);
  }, [claims]);

  useEffect(() => {
    setAiInsight(lang === 'ar' ? "المراقب المالي الذكي: الأنظمة مستقرة. تم رصد استهلاك مرتفع في فئة الأدوية." : "AI Financial Auditor: Systems stable. Noted high utilization in Pharmacy category.");
  }, [lang]);

  const handleAddPackage = (newPkg: InsurancePackage) => {
    setPackages([newPkg, ...packages]);
    setIsAddingPackage(false);
  };

  const handleAddInventory = (prod: MasterProduct) => {
    setInventory([...inventory, prod]);
  };

  const handleAddProvider = (newProv: Provider) => {
    setProviders([newProv, ...providers]);
    setIsAddingProvider(false);
  };

  const handleUpdateProvider = (updatedProv: Provider) => {
    setProviders(prev => prev.map(p => p.id === updatedProv.id ? updatedProv : p));
    setEditingProvider(null);
  };

  const handleToggleStatus = (pkgId: string) => {
    setPackages(prev => prev.map(pkg => pkg.id === pkgId ? { ...pkg, status: pkg.status === 'Active' ? 'Inactive' : 'Active' } : pkg));
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab t={t} claims={claims} aiInsight={aiInsight} lang={lang} packagesCount={packages.length} providersCount={providers.length} totalCommissions={totalCompanyCommissions} />;
      case 'claims':
        return <ClaimsTab t={t} claims={claims} lang={lang} />;
      case 'policies':
        return <PoliciesTab t={t} lang={lang} user={user} packages={packages} inventory={inventory} isAdding={isAddingPackage} setIsAdding={setIsAddingPackage} onAdd={handleAddPackage} onToggle={handleToggleStatus} />;
      case 'network':
        return (
          <NetworkTab 
            t={t} lang={lang} user={user} providers={providers} 
            isAdding={isAddingProvider} setIsAdding={setIsAddingProvider} onAdd={handleAddProvider}
            onEdit={setEditingProvider} onToggleAccount={(id: string) => {}} 
            onViewStatement={setSelectedProviderForStatement} onViewDocuments={setViewingDocumentsFor}
            inventory={inventory}
          />
        );
      case 'inventory':
        return <InventoryTab t={t} lang={lang} inventory={inventory} onAdd={handleAddInventory} />;
      case 'users':
        return <UsersTab t={t} lang={lang} staff={staffUsers} onAddStaff={(u: User) => setStaffUsers([...staffUsers, u])} />;
      case 'accounting':
        return <AccountingDashboard user={user} claims={claims} transactions={transactions} lang={lang} />;
      case 'audit':
        return <AuditTab t={t} lang={lang} packages={packages} providers={providers} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 p-1 bg-zinc-900 border border-zinc-800 rounded-2xl w-fit print:hidden">
        <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} label={t.overview} icon={<ActivityIcon className="w-4 h-4" />} />
        <TabButton active={activeTab === 'claims'} onClick={() => setActiveTab('claims')} label={t.allClaims} icon={<CreditCardIcon className="w-4 h-4" />} />
        <TabButton active={activeTab === 'accounting'} onClick={() => setActiveTab('accounting')} label={t.accounting} icon={<HistoryIcon className="w-4 h-4" />} />
        <TabButton active={activeTab === 'policies'} onClick={() => setActiveTab('policies')} label={t.managePolicies} icon={<ShieldIcon className="w-4 h-4" />} />
        <TabButton active={activeTab === 'network'} onClick={() => setActiveTab('network')} label={t.networkProviders} icon={<HospitalIcon className="w-4 h-4" />} />
        <TabButton active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} label={t.inventory} icon={<RectangleStackIcon className="w-4 h-4" />} />
        <TabButton active={activeTab === 'users'} onClick={() => setActiveTab('users')} label={t.userManagement} icon={<UsersIcon className="w-4 h-4" />} />
        <TabButton active={activeTab === 'audit'} onClick={() => setActiveTab('audit')} label={t.auditLogs} icon={<ShieldIcon className="w-4 h-4" />} />
      </div>

      <div className="animate-in fade-in duration-500">
        {renderContent()}
      </div>

      {editingProvider && (
        <EditProviderModal t={t} lang={lang} user={user} provider={editingProvider} onSave={handleUpdateProvider} onClose={() => setEditingProvider(null)} inventory={inventory} />
      )}

      {selectedProviderForStatement && (
        <StatementModal t={t} lang={lang} provider={selectedProviderForStatement} claims={claims.filter(c => c.providerId === selectedProviderForStatement.id)} onClose={() => setSelectedProviderForStatement(null)} />
      )}

      {viewingDocumentsFor && (
        <DocumentViewerModal t={t} lang={lang} provider={viewingDocumentsFor} onClose={() => setViewingDocumentsFor(null)} />
      )}
    </div>
  );
};

// --- Sub-Components ---

const InventoryTab = ({ t, lang, inventory, onAdd }: any) => {
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ name: '', categoryType: 'hospital' });

  const categories = ['hospital', 'lab', 'imaging', 'pharmacy', 'clinic'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({ id: 'mp_' + Math.random().toString(36).substr(2, 5), ...formData });
    setIsAdding(false);
    setFormData({ name: '', categoryType: 'hospital' });
  };

  const inputClass = `w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2.5 px-4 outline-none text-sm text-white focus:ring-1 focus:ring-indigo-500 transition-all`;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
           <h3 className="text-xl font-bold tracking-tight text-white">{t.globalProducts}</h3>
           <p className="text-xs text-zinc-500 mt-1">{lang === 'ar' ? 'يتم تحديد الأسعار والعمولات لاحقاً عند الاتفاق مع كل مزود' : 'Pricing and commissions are defined per-provider agreement.'}</p>
        </div>
        {!isAdding && (
          <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all shadow-lg text-white">
            <PlusIcon className="w-4 h-4" /> {t.addToInventory}
          </button>
        )}
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="p-8 bg-zinc-900 border border-indigo-500/20 rounded-[2rem] shadow-2xl space-y-6 animate-in slide-in-from-top-4">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                 <label className="text-[10px] font-bold text-zinc-500 uppercase">{t.productName}</label>
                 <input required type="text" className={inputClass} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="space-y-1">
                 <label className="text-[10px] font-bold text-zinc-500 uppercase">{t.serviceCategory}</label>
                 <select className={inputClass} value={formData.categoryType} onChange={e => setFormData({...formData, categoryType: e.target.value})}>
                    {categories.map(cat => <option key={cat} value={cat}>{t[cat as keyof typeof t] || cat}</option>)}
                 </select>
              </div>
           </div>
           <div className="flex justify-end gap-3 pt-4">
              <button type="button" onClick={() => setIsAdding(false)} className="px-6 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-xl text-white text-sm">{t.cancel}</button>
              <button type="submit" className="px-8 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-white text-sm font-bold shadow-lg">{t.addToInventory}</button>
           </div>
        </form>
      )}

      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-xl">
        <table className="w-full text-left" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
           <thead className="bg-zinc-950 text-[10px] text-zinc-600 uppercase font-black tracking-widest border-b border-zinc-800">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">{t.productName}</th>
                <th className="px-6 py-4">{t.serviceCategory}</th>
                <th className="px-6 py-4 text-right">{t.actions}</th>
              </tr>
           </thead>
           <tbody className="divide-y divide-zinc-800">
              {inventory.map((item: MasterProduct) => (
                <tr key={item.id} className="hover:bg-zinc-800/30 text-xs text-zinc-300">
                  <td className="px-6 py-4 font-mono opacity-40">{item.id}</td>
                  <td className="px-6 py-4 font-bold text-white">{item.name}</td>
                  <td className="px-6 py-4"><span className="bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-500/20">{t[item.categoryType as keyof typeof t] || item.categoryType}</span></td>
                  <td className="px-6 py-4 text-right">
                    <button className="text-zinc-600 hover:text-red-400 transition-colors"><XMarkIcon className="w-4 h-4"/></button>
                  </td>
                </tr>
              ))}
           </tbody>
        </table>
      </div>
    </div>
  );
};

interface AddProviderFormProps {
  t: any;
  lang: 'en' | 'ar';
  onCancel: () => void;
  onSave: (provider: Provider) => void;
  inventory: MasterProduct[];
}

const AddProviderForm = ({ t, lang, onCancel, onSave, inventory }: AddProviderFormProps) => {
  const [formData, setFormData] = useState<Partial<Provider>>({ 
    name: '', type: 'Hospital', licenseNumber: '', city: '', phone: '', email: '', 
    facilityPhone: '', contactPerson: '', username: '', password: ''
  });
  const [tempCategories, setTempCategories] = useState<ProviderCategory[]>([]);
  const [docArchive, setDocArchive] = useState<ProviderDocument[]>([]);
  
  const inputClass = `w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 outline-none text-sm text-white focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-zinc-700`;

  const masterCategoryTypes = useMemo<string[]>(() => {
    return Array.from(new Set(inventory.map((item: MasterProduct) => item.categoryType)));
  }, [inventory]);

  const addCategory = () => {
    const available = masterCategoryTypes.find(type => !tempCategories.some(c => c.name === type)) || (masterCategoryTypes[0] as string);
    if (!available) return;
    setTempCategories([...tempCategories, { id: 'c_' + Date.now(), name: available, products: [] }]);
  };

  const removeCategory = (id: string) => setTempCategories(tempCategories.filter(c => c.id !== id));

  const addProduct = (catId: string, masterProductId: string) => {
    const masterProd = inventory.find((p: MasterProduct) => p.id === masterProductId);
    if (!masterProd) return;
    setTempCategories(tempCategories.map(c => {
      if (c.id === catId) {
        if (c.products.some(p => p.name === masterProd.name)) return c;
        return { ...c, products: [...c.products, { id: 'p_' + Date.now(), name: masterProd.name, price: 0, commissionPercent: 10 }] };
      }
      return c;
    }));
  };

  const updateProduct = (catId: string, prodId: string, field: string, value: any) => {
    setTempCategories(tempCategories.map(c => {
      if (c.id === catId) {
        return {
          ...c,
          products: c.products.map(p => p.id === prodId ? { ...p, [field]: value } : p)
        };
      }
      return c;
    }));
  };

  const removeProduct = (catId: string, prodId: string) => {
    setTempCategories(tempCategories.map(c => {
      if (c.id === catId) {
        return { ...c, products: c.products.filter(p => p.id !== prodId) };
      }
      return c;
    }));
  };

  const addEmptyDoc = () => {
    const newDoc: ProviderDocument = {
      id: 'doc_' + Date.now(),
      name: lang === 'ar' ? 'وثيقة جديدة' : 'New Document',
      type: 'Contract',
      uploadDate: new Date().toISOString().split('T')[0],
      description: '',
      pages: []
    };
    setDocArchive([...docArchive, newDoc]);
  };

  const handlePageUpload = (docId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (loadEvt) => {
          const base64 = loadEvt.target?.result as string;
          setDocArchive(prev => prev.map(d => d.id === docId ? { ...d, pages: [...d.pages, base64] } : d));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ 
      ...formData, 
      id: 'prov_' + Date.now(), 
      status: 'Verified', 
      documents: docArchive, 
      categories: tempCategories, 
      auditLog: [],
      balance: 0,
      isUserActive: true,
      subUsers: []
    } as Provider);
  };

  return (
    <div className="bg-zinc-900 border border-indigo-500/30 p-8 rounded-[2rem] shadow-2xl mb-8 animate-in slide-in-from-top-4">
      <form onSubmit={handleSubmit} className="space-y-6 text-white">
        <div className="flex justify-between items-center mb-4">
           <h4 className="text-xl font-bold flex items-center gap-2"><HospitalIcon className="w-6 h-6 text-indigo-500"/> {t.addProvider}</h4>
           <button type="button" onClick={onCancel} className="p-2 hover:bg-zinc-800 rounded-lg transition-all"><XMarkIcon className="w-5 h-5 text-zinc-500"/></button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="space-y-1">
             <label className="text-[10px] font-bold text-zinc-600 uppercase">{t.providerName}</label>
             <input required type="text" placeholder={t.providerName} className={inputClass} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
          </div>
          <div className="space-y-1">
             <label className="text-[10px] font-bold text-zinc-500 uppercase">{t.location}</label>
             <input required type="text" placeholder={t.location} className={inputClass} value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} />
          </div>
          <div className="space-y-1">
             <label className="text-[10px] font-bold text-zinc-600 uppercase">{t.licenseNumber}</label>
             <input required type="text" placeholder={t.licenseNumber} className={inputClass} value={formData.licenseNumber} onChange={e => setFormData({...formData, licenseNumber: e.target.value})} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-zinc-950/50 p-6 rounded-2xl border border-zinc-800">
           <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-600 uppercase">{t.facilityPhone}</label>
              <input required type="text" className={inputClass} value={formData.facilityPhone} onChange={e => setFormData({...formData, facilityPhone: e.target.value})} />
           </div>
           <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-600 uppercase">{t.authorizedManager}</label>
              <input required type="text" className={inputClass} value={formData.contactPerson} onChange={e => setFormData({...formData, contactPerson: e.target.value})} />
           </div>
           <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-600 uppercase">{t.authorizedPhone}</label>
              <input required type="text" className={inputClass} value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-indigo-500/5 p-6 rounded-2xl border border-indigo-500/10">
           <div className="space-y-1">
              <label className="text-[10px] font-bold text-indigo-400 uppercase">{t.username}</label>
              <input required type="text" className={inputClass} value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} />
           </div>
           <div className="space-y-1">
              <label className="text-[10px] font-bold text-indigo-400 uppercase">{t.password}</label>
              <input required type="password" className={inputClass} value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} />
           </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-zinc-800">
           <div className="flex justify-between items-center">
              <h5 className="text-sm font-black text-emerald-400 uppercase tracking-widest">{t.archiveDocs}</h5>
              <button type="button" onClick={addEmptyDoc} className="flex items-center gap-2 text-xs font-bold text-white bg-emerald-600 px-4 py-2 rounded-xl">
                <PlusIcon className="w-4 h-4"/> {t.addDocument}
              </button>
           </div>
           <div className="grid grid-cols-1 gap-4">
              {docArchive.map((doc, idx) => (
                <div key={doc.id} className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 grid grid-cols-1 md:grid-cols-2 gap-4 animate-in zoom-in-95">
                   <div className="space-y-2">
                      <input className={inputClass} value={doc.name} onChange={e => {
                        const next = [...docArchive];
                        next[idx].name = e.target.value;
                        setDocArchive(next);
                      }} placeholder={t.docName} />
                      <select className={inputClass} value={doc.type} onChange={e => {
                        const next = [...docArchive];
                        next[idx].type = e.target.value;
                        setDocArchive(next);
                      }}>
                        <option value="Contract">{t.contract}</option>
                        <option value="License">{t.medicalLicense}</option>
                        <option value="Tax">{t.taxCertificate}</option>
                      </select>
                   </div>
                   <div className="flex flex-col justify-between">
                      <div className="flex gap-2 items-center mb-2">
                        <label className="text-[10px] text-zinc-500 uppercase font-bold">{t.pagesCount}: {doc.pages.length}</label>
                        <div className="relative">
                          <input type="file" multiple accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handlePageUpload(doc.id, e)} />
                          <button type="button" className="bg-zinc-800 px-3 py-1 rounded-lg text-[10px] font-bold">+ {t.addPage}</button>
                        </div>
                        <button type="button" onClick={() => setDocArchive(docArchive.filter(d => d.id !== doc.id))} className="ml-auto text-red-500"><XMarkIcon className="w-4 h-4"/></button>
                      </div>
                      <div className="flex gap-1 overflow-x-auto">
                        {doc.pages.map((p, pi) => <div key={pi} className="w-12 h-16 bg-zinc-900 rounded border border-zinc-800 shrink-0"><img src={p} className="w-full h-full object-cover" /></div>)}
                      </div>
                   </div>
                </div>
              ))}
           </div>
        </div>

        <div className="space-y-6 pt-4 border-t border-zinc-800">
           <div className="flex justify-between items-center">
              <h5 className="text-sm font-black text-indigo-400 uppercase tracking-widest">{t.manageProducts}</h5>
              <button type="button" onClick={addCategory} className="flex items-center gap-2 text-xs font-bold text-white bg-indigo-600 px-4 py-2 rounded-xl transition-all hover:bg-indigo-500 shadow-lg">
                <PlusIcon className="w-4 h-4"/> {t.addCategory}
              </button>
           </div>
           <div className="grid grid-cols-1 gap-6 text-white">
              {tempCategories.map((cat, catIdx) => {
                const productsInMaster = inventory.filter((p: MasterProduct) => p.categoryType === cat.name);
                return (
                  <div key={cat.id} className="p-6 bg-zinc-950 rounded-[2rem] border border-zinc-800 animate-in fade-in slide-in-from-right-2">
                     <div className="flex justify-between items-center mb-6">
                        <select className="bg-transparent font-black text-lg text-white border-b border-zinc-800 focus:outline-none focus:border-indigo-500 transition-colors uppercase py-1" value={cat.name} onChange={e => {
                               const next = [...tempCategories];
                               next[catIdx].name = e.target.value;
                               next[catIdx].products = [];
                               setTempCategories(next);
                             }}>
                              {masterCategoryTypes.map(type => (
                                <option key={type} value={type} className="bg-zinc-950 text-white">{t[type as keyof typeof t] || type}</option>
                              ))}
                        </select>
                        <button type="button" onClick={() => removeCategory(cat.id)} className="text-zinc-600 hover:text-red-500 transition-colors"><XMarkIcon className="w-6 h-6"/></button>
                     </div>
                     <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-3">
                           {cat.products.map((prod) => (
                             <div key={prod.id} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-zinc-900/40 p-5 rounded-2xl border border-zinc-800/50 group animate-in zoom-in-95">
                                <div className="space-y-1">
                                   <label className="text-[9px] font-bold text-zinc-500 uppercase">{t.productName}</label>
                                   <p className="text-sm font-bold text-white py-2">{prod.name}</p>
                                </div>
                                <div className="space-y-1">
                                   <label className="text-[9px] font-bold text-zinc-500 uppercase">{t.price} ({t.currency})</label>
                                   <input required type="number" className={inputClass} value={prod.price || ''} onChange={e => updateProduct(cat.id, prod.id, 'price', Number(e.target.value))} />
                                </div>
                                <div className="space-y-1">
                                   <label className="text-[9px] font-bold text-zinc-500 uppercase">{t.commission} (%)</label>
                                   <input required type="number" className={inputClass} value={prod.commissionPercent} onChange={e => updateProduct(cat.id, prod.id, 'commissionPercent', Number(e.target.value))} />
                                </div>
                                <div className="flex justify-end">
                                   <button type="button" onClick={() => removeProduct(cat.id, prod.id)} className="p-3 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"><XMarkIcon className="w-5 h-5"/></button>
                                </div>
                             </div>
                           ))}
                        </div>
                        <div className="pt-2">
                           <label className="text-[10px] font-bold text-zinc-500 uppercase mb-2 block px-1">{t.selectProduct}</label>
                           <div className="flex flex-wrap gap-2">
                              {productsInMaster.map(p => {
                                const isAdded = cat.products.some(cp => cp.name === p.name);
                                return (
                                  <button key={p.id} type="button" disabled={isAdded} onClick={() => addProduct(cat.id, p.id)} className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all ${isAdded ? 'bg-zinc-900 border-zinc-800 text-zinc-700 cursor-not-allowed' : 'bg-zinc-800/50 border-zinc-700 text-zinc-300 hover:border-indigo-500/50 hover:text-white'}`}>
                                    {p.name}
                                  </button>
                                );
                              })}
                           </div>
                        </div>
                     </div>
                  </div>
                );
              })}
           </div>
        </div>

        <div className="flex gap-4 pt-8 border-t border-zinc-800">
          <button type="button" onClick={onCancel} className="flex-1 py-4 bg-zinc-800 text-white rounded-[1.5rem] font-bold hover:bg-zinc-700 transition-all">{t.cancel}</button>
          <button type="submit" className="flex-[2] py-4 bg-indigo-600 text-white rounded-[1.5rem] font-bold shadow-2xl shadow-indigo-600/30 hover:bg-indigo-500 transition-all">{t.saveProvider}</button>
        </div>
      </form>
    </div>
  );
};

interface EditProviderModalProps {
  t: any;
  lang: 'en' | 'ar';
  user: User;
  provider: Provider;
  onSave: (provider: Provider) => void;
  onClose: () => void;
  inventory: MasterProduct[];
}

const EditProviderModal = ({ t, lang, provider, onSave, onClose, inventory }: EditProviderModalProps) => {
  const [formData, setFormData] = useState<Provider>({ ...provider });
  const [docArchive, setDocArchive] = useState<ProviderDocument[]>(provider.documents || []);
  const inputClass = `w-full bg-zinc-950 border border-zinc-800 rounded-xl py-2.5 px-4 outline-none text-sm text-white focus:ring-1 focus:ring-indigo-500 transition-all`;

  const masterCategoryTypes = useMemo<string[]>(() => {
    return Array.from(new Set(inventory.map((item: MasterProduct) => item.categoryType)));
  }, [inventory]);

  const addCategory = () => {
    const available = masterCategoryTypes.find(type => !formData.categories.some(c => c.name === type)) || (masterCategoryTypes[0] as string);
    if (!available) return;
    setFormData({ ...formData, categories: [...formData.categories, { id: 'c_' + Date.now(), name: available, products: [] }] });
  };

  const removeCategory = (id: string) => setFormData({ ...formData, categories: formData.categories.filter(c => c.id !== id) });

  const addProduct = (catId: string, masterProductId: string) => {
    const masterProd = inventory.find((p: MasterProduct) => p.id === masterProductId);
    if (!masterProd) return;
    setFormData({
      ...formData,
      categories: formData.categories.map(c => {
        if (c.id === catId) {
          if (c.products.some(p => p.name === masterProd.name)) return c;
          return { ...c, products: [...c.products, { id: 'p_' + Date.now(), name: masterProd.name, price: 0, commissionPercent: 10 }] };
        }
        return c;
      })
    });
  };

  const updateProduct = (catId: string, prodId: string, field: string, value: any) => {
    setFormData({
      ...formData,
      categories: formData.categories.map(c => {
        if (c.id === catId) {
          return {
            ...c,
            products: c.products.map(p => p.id === prodId ? { ...p, [field]: value } : p)
          };
        }
        return c;
      })
    });
  };

  const removeProduct = (catId: string, prodId: string) => {
    setFormData({
      ...formData,
      categories: formData.categories.map(c => {
        if (c.id === catId) {
          return { ...c, products: c.products.filter(p => p.id !== prodId) };
        }
        return c;
      })
    });
  };

  const addEmptyDoc = () => {
    const newDoc: ProviderDocument = {
      id: 'doc_' + Date.now(),
      name: lang === 'ar' ? 'وثيقة جديدة' : 'New Document',
      type: 'Contract',
      uploadDate: new Date().toISOString().split('T')[0],
      description: '',
      pages: []
    };
    setDocArchive([...docArchive, newDoc]);
  };

  const handlePageUpload = (docId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onload = (loadEvt) => {
          const base64 = loadEvt.target?.result as string;
          setDocArchive(prev => prev.map(d => d.id === docId ? { ...d, pages: [...d.pages, base64] } : d));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const saveAll = () => {
    onSave({ ...formData, documents: docArchive });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="w-full max-w-6xl bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-8 shadow-2xl space-y-6 text-white overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
           <h3 className="text-2xl font-bold flex items-center gap-3"><HospitalIcon className="w-7 h-7 text-indigo-500" />{t.editProvider}: {provider.name}</h3>
           <button onClick={onClose} className="p-2 hover:bg-zinc-800 rounded-xl transition-colors"><XMarkIcon className="w-6 h-6"/></button>
        </div>
        
        <div className="flex-1 overflow-y-auto pr-2 space-y-10 py-4">
           {/* Basic Entity Data */}
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-1">
                 <label className="text-[10px] font-bold text-zinc-500 uppercase">{t.providerName}</label>
                 <input type="text" className={inputClass} value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="space-y-1">
                 <label className="text-[10px] font-bold text-zinc-500 uppercase">{t.location}</label>
                 <input type="text" className={inputClass} value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} />
              </div>
              <div className="space-y-1">
                 <label className="text-[10px] font-bold text-zinc-500 uppercase">{t.facilityPhone}</label>
                 <input type="text" className={inputClass} value={formData.facilityPhone} onChange={e => setFormData({ ...formData, facilityPhone: e.target.value })} />
              </div>
              <div className="space-y-1">
                 <label className="text-[10px] font-bold text-zinc-500 uppercase">{t.licenseNumber}</label>
                 <input type="text" className={inputClass} value={formData.licenseNumber} onChange={e => setFormData({ ...formData, licenseNumber: e.target.value })} />
              </div>
           </div>

           {/* Authorized Management Contact */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-zinc-950/50 p-6 rounded-2xl border border-zinc-800">
              <div className="space-y-1">
                 <label className="text-[10px] font-bold text-zinc-500 uppercase">{t.authorizedManager}</label>
                 <input type="text" className={inputClass} value={formData.contactPerson} onChange={e => setFormData({ ...formData, contactPerson: e.target.value })} />
              </div>
              <div className="space-y-1">
                 <label className="text-[10px] font-bold text-zinc-500 uppercase">{t.authorizedPhone}</label>
                 <input type="text" className={inputClass} value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
              </div>
           </div>

           {/* Credentials Management */}
           <div className="space-y-4 bg-indigo-500/5 p-6 rounded-2xl border border-indigo-500/10">
              <h4 className="text-sm font-black text-indigo-400 uppercase tracking-widest">{t.accountAccess}</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase">{t.username}</label>
                    <input type="text" disabled className={inputClass + " opacity-50 cursor-not-allowed"} value={formData.username} />
                 </div>
                 <div className="space-y-1">
                    <label className="text-[10px] font-bold text-zinc-500 uppercase">{t.password}</label>
                    <input type="password" className={inputClass} value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} placeholder="Enter new password" />
                 </div>
                 <div className="flex items-end">
                    <button type="button" onClick={() => alert('Password updated in local state')} className="w-full py-2.5 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded-xl text-xs font-bold hover:bg-indigo-600/40 transition-all">
                      {t.updatePassword}
                    </button>
                 </div>
              </div>
           </div>

           {/* Sub-users / Branch Users View */}
           <div className="space-y-4">
              <h4 className="text-sm font-black text-white uppercase tracking-widest">{t.subUsers}</h4>
              <div className="grid grid-cols-1 gap-3">
                 {formData.subUsers?.length === 0 ? <p className="text-xs text-zinc-500 italic">No sub-users defined.</p> : formData.subUsers?.map(su => (
                   <div key={su.id} className="p-4 bg-zinc-950 border border-zinc-800 rounded-xl flex justify-between items-center">
                      <div>
                         <p className="text-sm font-bold">{su.name} <span className="text-[10px] opacity-40 ml-2">(@{su.username})</span></p>
                         <p className="text-[10px] text-zinc-500 uppercase">{su.role}</p>
                      </div>
                      <div className={`px-2 py-0.5 rounded text-[10px] font-bold ${su.isActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                         {su.isActive ? 'Active' : 'Inactive'}
                      </div>
                   </div>
                 ))}
                 <button type="button" onClick={() => alert('Feature coming soon: Add sub-user')} className="w-fit px-4 py-2 border border-zinc-800 rounded-xl text-xs font-bold text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all">
                   + {t.addSubUser}
                 </button>
              </div>
           </div>

           {/* Restored Products Section */}
           <div className="space-y-4">
              <div className="flex justify-between items-center">
                 <h4 className="text-sm font-black text-indigo-400 uppercase tracking-[2px]">{t.manageProducts}</h4>
                 <button type="button" onClick={addCategory} className="flex items-center gap-2 text-xs font-bold text-white bg-indigo-600 px-4 py-2 rounded-xl">
                   <PlusIcon className="w-4 h-4"/> {t.addCategory}
                 </button>
              </div>
              {formData.categories.map((cat, catIdx) => {
                const productsInMaster = inventory.filter((p: MasterProduct) => p.categoryType === cat.name);
                return (
                  <div key={cat.id} className="p-6 bg-zinc-950 rounded-[1.5rem] border border-zinc-800 animate-in fade-in duration-300 mb-4">
                    <div className="flex justify-between items-center mb-6">
                        <select className="bg-transparent font-black text-lg text-white border-b border-zinc-800 focus:outline-none focus:border-indigo-500 transition-colors uppercase py-1" value={cat.name} onChange={e => {
                               const nextCats = [...formData.categories];
                               nextCats[catIdx].name = e.target.value;
                               nextCats[catIdx].products = [];
                               setFormData({...formData, categories: nextCats});
                             }}>
                              {masterCategoryTypes.map(type => (
                                <option key={type} value={type} className="bg-zinc-950 text-white">{t[type as keyof typeof t] || type}</option>
                              ))}
                        </select>
                        <button type="button" onClick={() => removeCategory(cat.id)} className="text-zinc-600 hover:text-red-500 transition-colors"><XMarkIcon className="w-6 h-6"/></button>
                    </div>
                     <div className="space-y-4">
                        <div className="grid grid-cols-1 gap-3">
                           {cat.products.map((prod) => (
                             <div key={prod.id} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end bg-zinc-900/40 p-5 rounded-2xl border border-zinc-800/50 group animate-in zoom-in-95">
                                <div className="space-y-1">
                                   <label className="text-[9px] font-bold text-zinc-500 uppercase">{t.productName}</label>
                                   <p className="text-sm font-bold text-white py-2">{prod.name}</p>
                                </div>
                                <div className="space-y-1">
                                   <label className="text-[9px] font-bold text-zinc-500 uppercase">{t.price} ({t.currency})</label>
                                   <input required type="number" className={inputClass} value={prod.price || ''} onChange={e => updateProduct(cat.id, prod.id, 'price', Number(e.target.value))} />
                                </div>
                                <div className="space-y-1">
                                   <label className="text-[9px] font-bold text-zinc-500 uppercase">{t.commission} (%)</label>
                                   <input required type="number" className={inputClass} value={prod.commissionPercent} onChange={e => updateProduct(cat.id, prod.id, 'commissionPercent', Number(e.target.value))} />
                                </div>
                                <div className="flex justify-end">
                                   <button type="button" onClick={() => removeProduct(cat.id, prod.id)} className="p-3 text-zinc-600 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"><XMarkIcon className="w-5 h-5"/></button>
                                </div>
                             </div>
                           ))}
                        </div>
                        <div className="pt-2">
                           <label className="text-[10px] font-bold text-zinc-500 uppercase mb-2 block px-1">{t.selectProduct}</label>
                           <div className="flex flex-wrap gap-2">
                              {productsInMaster.map(p => {
                                const isAdded = cat.products.some(cp => cp.name === p.name);
                                return (
                                  <button key={p.id} type="button" disabled={isAdded} onClick={() => addProduct(cat.id, p.id)} className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all ${isAdded ? 'bg-zinc-900 border-zinc-800 text-zinc-700 cursor-not-allowed' : 'bg-zinc-800/50 border-zinc-700 text-zinc-300 hover:border-indigo-500/50 hover:text-white'}`}>
                                    {p.name}
                                  </button>
                                );
                              })}
                           </div>
                        </div>
                     </div>
                  </div>
                );
              })}
           </div>

           {/* Restored Documents Section in Edit Form */}
           <div className="space-y-4 pt-6 border-t border-zinc-800">
              <div className="flex justify-between items-center">
                <h4 className="text-sm font-black text-emerald-400 uppercase tracking-[2px]">{t.archiveDocs}</h4>
                <button onClick={addEmptyDoc} className="flex items-center gap-2 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-6 py-2.5 rounded-2xl hover:bg-emerald-500/20 transition-all">
                  <PlusIcon className="w-4 h-4"/> {t.addDocument}
                </button>
              </div>

              <div className="grid grid-cols-1 gap-6">
                 {docArchive.map((doc, idx) => (
                   <div key={doc.id} className="p-6 bg-zinc-950 rounded-[2rem] border border-zinc-800 relative group animate-in slide-in-from-right-4 duration-300">
                      <button onClick={() => setDocArchive(docArchive.filter(d => d.id !== doc.id))} className="absolute top-6 right-6 text-zinc-700 hover:text-red-500 transition-colors"><XMarkIcon className="w-5 h-5"/></button>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="space-y-4">
                            <div className="space-y-1">
                               <label className="text-[10px] font-bold text-zinc-600 uppercase">{t.docName}</label>
                               <input className={inputClass} value={doc.name} onChange={e => {
                                 const next = [...docArchive];
                                 next[idx].name = e.target.value;
                                 setDocArchive(next);
                               }} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                               <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-zinc-600 uppercase">{t.docType}</label>
                                  <select className={inputClass} value={doc.type} onChange={e => {
                                     const next = [...docArchive];
                                     next[idx].type = e.target.value;
                                     setDocArchive(next);
                                  }}>
                                     <option value="Contract">{t.contract}</option>
                                     <option value="License">{t.medicalLicense}</option>
                                     <option value="Tax">{t.taxCertificate}</option>
                                     <option value="Other">{t.other}</option>
                                  </select>
                               </div>
                               <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-zinc-600 uppercase">{t.docDescription}</label>
                                  <input className={inputClass} value={doc.description} onChange={e => {
                                     const next = [...docArchive];
                                     next[idx].description = e.target.value;
                                     setDocArchive(next);
                                  }} />
                               </div>
                            </div>
                         </div>
                         <div className="space-y-4">
                            <div className="flex justify-between items-center">
                               <label className="text-[10px] font-bold text-zinc-600 uppercase">{t.pagesCount}: {doc.pages.length}</label>
                               <div className="relative">
                                  <input type="file" multiple accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handlePageUpload(doc.id, e)} />
                                  <button className="flex items-center gap-2 bg-zinc-800 px-4 py-2 rounded-xl text-[10px] font-bold text-zinc-300 hover:bg-zinc-700"><CameraIcon className="w-4 h-4"/> {t.addPage}</button>
                               </div>
                            </div>
                            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
                               {doc.pages.length === 0 && <div className="w-20 h-28 rounded-lg border border-zinc-800 border-dashed flex items-center justify-center opacity-20"><PlusIcon className="w-4 h-4"/></div>}
                               {doc.pages.map((p, pIdx) => (
                                 <div key={pIdx} className="relative shrink-0 w-20 h-28 group/page">
                                    <img src={p} className="w-full h-full object-cover rounded-lg border border-zinc-800" />
                                    <button onClick={() => {
                                        const next = [...docArchive];
                                        next[idx].pages = next[idx].pages.filter((_, pi) => pi !== pIdx);
                                        setDocArchive(next);
                                      }} className="absolute -top-1 -right-1 bg-red-600 text-white p-0.5 rounded-full opacity-0 group-hover/page:opacity-100 transition-opacity"><XMarkIcon className="w-3 h-3"/></button>
                                 </div>
                               ))}
                            </div>
                         </div>
                      </div>
                   </div>
                 ))}
              </div>
           </div>
        </div>

        <div className="flex gap-4 pt-6 border-t border-zinc-800">
          <button onClick={onClose} className="flex-1 py-4 bg-zinc-800 hover:bg-zinc-700 text-white rounded-2xl font-bold transition-all">{t.cancel}</button>
          <button onClick={saveAll} className="flex-[2] py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold shadow-xl transition-all">{t.saveChanges}</button>
        </div>
      </div>
    </div>
  );
};

const ClaimsTab = ({ t, claims, lang }: any) => (
  <div className="space-y-6">
    <div className="flex justify-between items-center text-white">
      <h3 className="text-xl font-bold tracking-tight">{t.allClaims}</h3>
    </div>
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-xl text-white">
      <ClaimsList claims={claims} lang={lang} t={t} />
    </div>
  </div>
);

const PoliciesTab = ({ t, lang, user, packages, inventory, isAdding, setIsAdding, onAdd, onToggle }: any) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6 text-white">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
             <ShieldIcon className="w-6 h-6 text-indigo-500" />
          </div>
          <div>
            <h3 className="text-xl font-black tracking-tight">{t.managePolicies}</h3>
            <p className="text-xs text-zinc-500">{packages.length} {lang === 'ar' ? 'باقات معتمدة' : 'approved packages'}</p>
          </div>
        </div>
        {!isAdding && (
          <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 rounded-2xl text-sm font-bold transition-all shadow-lg text-white">
            <PlusIcon className="w-4 h-4" /> {t.addPackage}
          </button>
        )}
      </div>

      {isAdding && (
        <AddPackageForm t={t} lang={lang} user={user} inventory={inventory} onCancel={() => setIsAdding(false)} onSave={onAdd} />
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {packages.map((pkg: InsurancePackage) => (
          <div key={pkg.id} className="bg-zinc-900 border border-zinc-800 p-6 rounded-[2rem] hover:border-zinc-700 transition-all group relative overflow-hidden text-white">
             <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-600/5 blur-2xl rounded-full"></div>
             <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20"><ShieldCheckIcon className="w-5 h-5" /></div>
                  <div>
                    <h4 className="font-bold text-white group-hover:text-indigo-400 transition-colors">{pkg.name}</h4>
                    <p className="text-[10px] text-zinc-500 font-mono">ID: {pkg.id.toUpperCase()}</p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-[10px] font-bold border ${pkg.status === 'Active' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                  {pkg.status}
                </div>
             </div>
             <div className="grid grid-cols-2 gap-4 mb-6 relative z-10 text-white">
                <div className="p-3 bg-zinc-950 rounded-2xl border border-zinc-800">
                   <p className="text-[9px] text-zinc-600 font-bold uppercase mb-1">{t.coverageLimit}</p>
                   <p className="text-sm font-black text-white">{pkg.coverageLimit.toLocaleString()} <span className="text-[10px] text-zinc-500 font-normal">{t.currency}</span></p>
                </div>
                <div className="p-3 bg-zinc-950 rounded-2xl border border-zinc-800">
                   <p className="text-[9px] text-zinc-600 font-bold uppercase mb-1">{t.visitLimit}</p>
                   <p className="text-sm font-black text-white">{pkg.visitLimit}</p>
                </div>
             </div>
             <div className="flex justify-between items-center pt-4 border-t border-zinc-800 relative z-10">
                <div className="flex -space-x-2">
                   {Object.entries(pkg.categories).filter(([_, cfg]) => cfg.active).map(([key, config]) => (
                     <div key={key} className="w-8 h-8 rounded-full bg-zinc-800 border-2 border-zinc-900 flex flex-col items-center justify-center text-indigo-400 text-[10px] font-black group/icon relative" title={`${key}: ${config.productIds.length} items`}>
                       {key.charAt(0).toUpperCase()}
                       {config.productIds.length > 0 && <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-indigo-500 text-white text-[7px] flex items-center justify-center rounded-full border border-zinc-900 font-bold">{config.productIds.length}</span>}
                     </div>
                   ))}
                </div>
                <button onClick={() => onToggle(pkg.id)} className={`text-[10px] font-bold px-4 py-2 rounded-xl transition-all ${pkg.status === 'Active' ? 'text-red-400 hover:bg-red-500/10' : 'text-emerald-400 hover:bg-emerald-500/10'}`}>
                  {pkg.status === 'Active' ? t.deactivate : t.activate}
                </button>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const AddPackageForm = ({ t, lang, user, inventory, onCancel, onSave }: any) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState(0);
  const [deductible, setDeductible] = useState(10);
  const [visitLimit, setVisitLimit] = useState(12);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Full');
  const [distributionType, setDistributionType] = useState<CeilingDistribution>('LumpSum');
  const [categories, setCategories] = useState<Record<string, CategoryConfig>>({
    hospital: { active: true, limit: 30000, visitLimit: 5, productIds: [] },
    lab: { active: true, limit: 5000, visitLimit: 10, productIds: [] },
    imaging: { active: true, limit: 10000, visitLimit: 4, productIds: [] },
    pharmacy: { active: true, limit: 5000, visitLimit: 24, productIds: [] },
    clinic: { active: true, limit: 5000, visitLimit: 12, productIds: [] }
  });

  const totalLimit = Object.values(categories).reduce((sum, cat) => sum + (cat.active ? cat.limit : 0), 0);

  const toggleProduct = (catKey: string, prodId: string) => {
    setCategories(prev => {
      const cat = prev[catKey];
      const newProductIds = cat.productIds.includes(prodId) ? cat.productIds.filter(id => id !== prodId) : [...cat.productIds, prodId];
      return { ...prev, [catKey]: { ...cat, productIds: newProductIds } };
    });
  };

  const selectAllInCategory = (catKey: string) => {
    const productsInCat = inventory.filter((p: MasterProduct) => p.categoryType === catKey).map((p: MasterProduct) => p.id);
    setCategories(prev => ({ ...prev, [catKey]: { ...prev[catKey], productIds: productsInCat } }));
  };

  const unselectAllInCategory = (catKey: string) => {
    setCategories(prev => ({ ...prev, [catKey]: { ...prev[catKey], productIds: [] } }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const timestamp = new Date().toLocaleString();
    const newPkg: InsurancePackage = {
      id: 'pkg_' + Math.random().toString(36).substr(2, 5),
      name, status: 'Active', price, coverageLimit: totalLimit, visitLimit, deductible, paymentMethod, distributionType,
      createdBy: user.id, creatorName: user.name, createdAt: timestamp,
      auditLog: [{ action: 'Created', user: user.name, userId: user.id, timestamp }],
      categories: categories as InsurancePackage['categories']
    };
    onSave(newPkg);
  };

  const inputClass = `w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 outline-none text-sm text-white focus:ring-1 focus:ring-indigo-500 transition-all`;

  return (
    <div className="bg-zinc-900 border border-indigo-500/30 p-8 rounded-[2rem] shadow-2xl mb-8 animate-in slide-in-from-top-4 duration-300 text-white">
      <div className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-6">
        <h4 className="text-xl font-bold flex items-center gap-3">
          <ShieldIcon className="w-6 h-6 text-indigo-500" /> {t.addPackage}
        </h4>
        <button onClick={onCancel} className="p-2 hover:bg-zinc-800 rounded-xl transition-colors"><XMarkIcon className="w-5 h-5 text-zinc-500" /></button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider px-1">{t.packageName}</label>
            <input required type="text" className={inputClass} value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider px-1">{t.price}</label>
            <input required type="number" className={inputClass} value={price} onChange={e => setPrice(Number(e.target.value))} />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider px-1">{t.deductible}</label>
            <input required type="number" className={inputClass} value={deductible} onChange={e => setDeductible(Number(e.target.value))} />
          </div>
        </div>
        <div className="space-y-6">
           <h5 className="text-sm font-bold text-zinc-400 uppercase tracking-widest border-b border-zinc-800 pb-2">{t.coveredServices}</h5>
           <div className="grid grid-cols-1 gap-6">
              {Object.entries(categories).map(([key, config]) => {
                const availableItems = inventory.filter((p: MasterProduct) => p.categoryType === key);
                return (
                  <div key={key} className={`p-6 rounded-[2rem] border transition-all ${config.active ? 'bg-zinc-950 border-zinc-800' : 'bg-zinc-900/30 border-zinc-900 opacity-50'}`}>
                     <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-3">
                           <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black ${config.active ? 'bg-indigo-500 text-white' : 'bg-zinc-800 text-zinc-600'}`}>{key.charAt(0).toUpperCase()}</div>
                           <span className="text-sm font-bold text-white uppercase">{t[key as keyof typeof t] || key}</span>
                        </div>
                        <input type="checkbox" checked={config.active} onChange={e => setCategories({...categories, [key]: {...config, active: e.target.checked}})} className="w-5 h-5 rounded border-zinc-700 bg-zinc-900 text-indigo-600" />
                     </div>
                     {config.active && (
                       <div className="space-y-6 animate-in fade-in duration-300">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-white">
                             <div className="space-y-1">
                                <label className="text-[9px] text-zinc-600 font-bold uppercase">{t.limit}</label>
                                <input type="number" className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-3 text-xs" value={config.limit} onChange={e => setCategories({...categories, [key]: {...config, limit: Number(e.target.value)}})} />
                             </div>
                             <div className="space-y-1">
                                <label className="text-[9px] text-zinc-600 font-bold uppercase">{t.visitLimit}</label>
                                <input type="number" className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-3 text-xs" value={config.visitLimit} onChange={e => setCategories({...categories, [key]: {...config, visitLimit: Number(e.target.value)}})} />
                             </div>
                          </div>
                          <div className="space-y-3">
                             <div className="flex justify-between items-center px-1">
                                <label className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">{t.includedProducts}</label>
                                <div className="flex gap-2">
                                   <button type="button" onClick={() => selectAllInCategory(key)} className="text-[9px] font-bold text-zinc-500 hover:text-white transition-colors">{t.selectAll}</button>
                                   <button type="button" onClick={() => unselectAllInCategory(key)} className="text-[9px] font-bold text-zinc-500 hover:text-white transition-colors">{t.unselectAll}</button>
                                </div>
                             </div>
                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2">
                                {availableItems.map((p: MasterProduct) => {
                                  const isAdded = config.productIds.includes(p.id);
                                  return (
                                    <label key={p.id} className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${isAdded ? 'bg-indigo-500/10 border-indigo-500/40 text-white' : 'bg-zinc-900 border-zinc-800 text-zinc-500'}`}>
                                       <div className="flex items-center gap-2">
                                          <input type="checkbox" checked={isAdded} onChange={() => toggleProduct(key, p.id)} className="w-3.5 h-3.5 rounded border-zinc-700 text-indigo-500" />
                                          <span className="text-[11px] font-medium">{p.name}</span>
                                       </div>
                                    </label>
                                  );
                                })}
                             </div>
                          </div>
                       </div>
                     )}
                  </div>
                );
              })}
           </div>
        </div>
        <div className="flex gap-4 pt-8 border-t border-zinc-800">
          <button type="button" onClick={onCancel} className="flex-1 py-4 bg-zinc-800 text-white rounded-[1.5rem] font-bold text-sm transition-all">{t.cancel}</button>
          <button type="submit" className="flex-[2] py-4 bg-indigo-600 text-white rounded-[1.5rem] font-bold text-sm shadow-2xl shadow-indigo-600/30 transition-all">{t.savePackage}</button>
        </div>
      </form>
    </div>
  );
};

const TabButton = ({ active, onClick, label, icon }: any) => (
  <button onClick={onClick} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${active ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900'}`}>
    {icon} {label}
  </button>
);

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

const OverviewTab = ({ t, claims, aiInsight, lang, packagesCount, providersCount, totalCommissions }: any) => (
  <div className="space-y-8">
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-white">
      <StatCard icon={<ShieldCheckIcon className="text-emerald-500" />} label={t.activePolicies} value={packagesCount.toString()} trend="+4.2%" />
      <StatCard icon={<ActivityIcon className="text-indigo-500" />} label={t.pendingClaims} value={claims.length.toString()} trend="Real-time" />
      <StatCard icon={<HistoryIcon className="text-amber-500" />} label={t.companyCommissions} value={`${totalCommissions.toLocaleString()} ${t.currency}`} trend="+15.5%" />
      <StatCard icon={<HospitalIcon className="text-purple-500" />} label={t.providerNetwork} value={providersCount.toString()} trend="Active" />
    </div>
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 text-white">
      <div className="xl:col-span-2">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 shadow-xl">
          <h3 className="font-bold mb-6 flex items-center gap-2 tracking-tight"><ActivityIcon className="w-5 h-5 text-indigo-500" /> {t.globalQueue}</h3>
          <ClaimsList claims={claims} limit={5} lang={lang} t={t} />
        </div>
      </div>
      <div className="space-y-4">
        <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-6 relative overflow-hidden group">
          <div className="flex items-center gap-2 mb-4">
             <div className="p-2 bg-indigo-500/10 rounded-lg"><SparklesIcon className="w-4 h-4 text-indigo-500" /></div>
             <h3 className="font-bold text-sm text-indigo-400 uppercase tracking-widest">{t.aiAuditor}</h3>
          </div>
          <div className="min-h-[150px] bg-zinc-950/50 rounded-2xl p-4 border border-zinc-800/50 text-white">
            <p className="text-xs text-zinc-300 leading-relaxed font-serif italic">"{aiInsight}"</p>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const ClaimsList = ({ claims, limit, lang, t }: any) => (
  <div className="divide-y divide-zinc-800">
    {claims.length === 0 ? (
      <div className="p-12 text-center text-zinc-500 italic text-sm text-white">No items found.</div>
    ) : (
      claims.slice(0, limit || claims.length).map((claim: any) => (
        <div key={claim.id} className="p-4 flex items-center justify-between hover:bg-zinc-800/50 transition-all rounded-xl text-white">
          <div className="flex gap-4 items-center">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500"><CreditCardIcon className="w-5 h-5" /></div>
            <div>
              <p className="text-sm font-bold text-white">ID: {claim.id.toUpperCase()}</p>
              <p className="text-[10px] text-zinc-500 font-mono">{claim.serviceType} • {claim.date}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-white">{claim.amount.toLocaleString()} {t.currency}</p>
            <p className="text-[9px] text-amber-500 font-bold">{t.commission}: {claim.commissionAmount.toLocaleString()} {t.currency}</p>
          </div>
        </div>
      ))
    )}
  </div>
);

const NetworkTab = ({ t, lang, providers, isAdding, setIsAdding, onAdd, onEdit, onViewStatement, onViewDocuments, inventory }: any) => {
  const [expandedIds, setExpandedIds] = useState<string[]>([]);
  const toggleExpand = (id: string) => setExpandedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  const sortedProviders = useMemo(() => [...providers].sort((a, b) => a.name.localeCompare(b.name, lang === 'ar' ? 'ar' : 'en')), [providers, lang]);

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-6 text-white">
        <h3 className="text-xl font-black tracking-tight">{t.networkProviders}</h3>
        <div className="flex gap-2">
           {!isAdding && (
            <button onClick={() => setIsAdding(true)} className="bg-indigo-600 hover:bg-indigo-500 px-5 py-2.5 rounded-2xl text-sm font-bold shadow-lg text-white"><PlusIcon className="w-4 h-4" /> {t.addProvider}</button>
           )}
           <button onClick={() => window.print()} className="bg-zinc-800 hover:bg-zinc-700 px-5 py-2.5 rounded-2xl text-sm font-bold border border-zinc-700 text-zinc-300 transition-all"><PrinterIcon className="w-4 h-4" /> {t.printReport}</button>
        </div>
      </div>
      {isAdding && <AddProviderForm t={t} lang={lang} onCancel={() => setIsAdding(false)} onSave={onAdd} inventory={inventory} />}
      <div className="space-y-2">
        {sortedProviders.map((provider: Provider) => {
          const isExpanded = expandedIds.includes(provider.id);
          return (
            <div key={provider.id} className={`bg-zinc-900 border transition-all duration-300 overflow-hidden group ${isExpanded ? 'rounded-[2rem] border-indigo-500/30' : 'rounded-2xl border-zinc-800 hover:border-zinc-700'}`}>
              <div className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-1">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors ${provider.isUserActive ? 'bg-zinc-950 border-zinc-800 text-indigo-400' : 'bg-zinc-800 border-zinc-700 text-zinc-500'}`}><HospitalIcon className="w-5 h-5" /></div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-sm text-white truncate group-hover:text-indigo-400 transition-colors">{provider.name}</h4>
                    <p className="text-[10px] text-zinc-500 truncate">{provider.city} • {provider.licenseNumber}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                   <div className="flex items-center gap-1 px-1 bg-zinc-950/80 rounded-xl border border-zinc-800/50 py-1">
                      <button onClick={() => onViewDocuments(provider)} className="p-2 hover:bg-zinc-800 text-zinc-500 hover:text-emerald-400 rounded-lg transition-all" title={t.viewDocs}><FilmIcon className="w-4 h-4"/></button>
                      <button onClick={() => onViewStatement(provider)} className="p-2 hover:bg-zinc-800 text-zinc-500 hover:text-indigo-400 rounded-lg transition-all" title={t.viewStatement}><HistoryIcon className="w-4 h-4"/></button>
                      <button onClick={() => onEdit(provider)} className="p-2 hover:bg-zinc-800 text-zinc-500 hover:text-white rounded-lg transition-all" title={t.edit}><SettingsIcon className="w-4 h-4"/></button>
                   </div>
                   <button onClick={() => toggleExpand(provider.id)} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-bold transition-all border ${isExpanded ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-400 hover:text-white'}`}>{isExpanded ? t.hideDetails : t.showDetails}</button>
                </div>
              </div>
              {isExpanded && (
                <div className="px-6 pb-6 animate-in slide-in-from-top-4 duration-300 text-white">
                   <div className="pt-4 border-t border-zinc-800 py-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
                         <div>
                            <p className="font-black text-indigo-400 mb-2 uppercase text-[10px]">{t.accountAccess}</p>
                            <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 text-xs flex flex-col gap-2">
                               <div className="flex justify-between">
                                  <span className="text-zinc-500">{t.username}:</span>
                                  <span className="font-mono text-zinc-200">{provider.username}</span>
                               </div>
                               <div className="flex justify-between">
                                  <span className="text-zinc-500">{t.facilityPhone}:</span>
                                  <span className="font-mono text-zinc-200">{provider.facilityPhone}</span>
                               </div>
                            </div>
                         </div>
                         <div>
                            <p className="font-black text-indigo-400 mb-2 uppercase text-[10px]">{t.authorizedManager}</p>
                            <div className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 text-xs flex flex-col gap-2">
                               <div className="flex justify-between">
                                  <span className="text-zinc-500">{t.contactPerson}:</span>
                                  <span className="font-bold text-zinc-200">{provider.contactPerson}</span>
                               </div>
                               <div className="flex justify-between">
                                  <span className="text-zinc-500">{t.phone}:</span>
                                  <span className="font-mono text-zinc-200">{provider.phone}</span>
                               </div>
                            </div>
                         </div>
                      </div>

                      {provider.categories.map(cat => (
                        <div key={cat.id} className="mb-4">
                           <p className="font-black text-indigo-400 mb-2 uppercase text-[10px]">{t[cat.name as keyof typeof t] || cat.name}</p>
                           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                             {cat.products.map(p => (
                               <div key={p.id} className="p-4 bg-zinc-950 rounded-2xl border border-zinc-800 flex flex-col gap-1">
                                 <p className="font-bold text-white text-sm">{p.name}</p>
                                 <div className="flex justify-between items-center mt-2 pt-2 border-t border-zinc-900">
                                   <span className="text-[10px] text-zinc-500">{t.price}:</span>
                                   <span className="text-xs font-black text-indigo-400">{p.price.toLocaleString()} {t.currency}</span>
                                 </div>
                                 <div className="flex justify-between items-center">
                                   <span className="text-[10px] text-zinc-500">{t.commission}:</span>
                                   <span className="text-xs font-bold text-amber-500">{p.commissionPercent}%</span>
                                 </div>
                               </div>
                             ))}
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const StatementModal = ({ t, lang, provider, claims, onClose }: any) => (
  <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
    <div className="w-full max-w-2xl bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-8 shadow-2xl text-white">
      <div className="flex justify-between mb-8"><h3 className="text-xl font-bold">{t.providerStatement}: {provider.name}</h3><button onClick={onClose}><XMarkIcon className="w-6 h-6"/></button></div>
      <p className="text-3xl font-black text-emerald-500">{provider.balance.toLocaleString()} {t.currency}</p>
      <div className="mt-8 overflow-hidden rounded-2xl border border-zinc-800">
         <table className="w-full text-xs" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
            <thead className="bg-zinc-950 text-zinc-500 uppercase">
               <tr><th className="px-4 py-2">ID</th><th className="px-4 py-2">{t.price}</th><th className="px-4 py-2">Status</th></tr>
            </thead>
            <tbody>
               {claims.map((c: any) => <tr key={c.id} className="border-t border-zinc-800"><td className="px-4 py-2">{c.id.slice(-6)}</td><td className="px-4 py-2">{c.amount.toLocaleString()}</td><td className="px-4 py-2">{c.status}</td></tr>)}
            </tbody>
         </table>
      </div>
      <button onClick={onClose} className="mt-8 w-full py-3 bg-zinc-800 hover:bg-zinc-700 rounded-xl font-bold transition-all">Done</button>
    </div>
  </div>
);

const DocumentViewerModal = ({ t, provider, onClose }: any) => {
  const documents = provider.documents || [];
  const [selectedDoc, setSelectedDoc] = useState<ProviderDocument | null>(documents[0] || null);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md text-white">
      <div className="w-full max-w-6xl bg-zinc-900 border border-zinc-800 rounded-[2.5rem] p-8 shadow-2xl flex flex-col h-[85vh]">
        <div className="flex justify-between items-center mb-8 border-b border-zinc-800 pb-4">
           <h3 className="text-xl font-bold flex items-center gap-2">
             <FilmIcon className="w-6 h-6 text-emerald-500"/>
             {t.archiveDocs}: {provider.name}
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
                      {selectedDoc.pages.map((page: string, idx: number) => (
                        <div key={idx} className="relative">
                           <div className="absolute top-2 left-2 bg-black/60 px-2 py-1 rounded text-[10px] font-mono text-white z-10">{idx + 1} / {selectedDoc.pages.length}</div>
                           <img src={page} className="w-full rounded-lg border border-zinc-800 shadow-lg" alt={`${selectedDoc.name} page ${idx + 1}`} />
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

const UsersTab = ({ t, lang, staff, onAddStaff }: any) => {
  const [isAddingStaff, setIsAddingStaff] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', username: '', password: '', 
     perms: { canPostJournal: true, canManageCOA: true, canIssueVouchers: true, canViewReports: true, canManageCurrencies: true }
  });

  const handleSave = (e: React.FormEvent) => {
     e.preventDefault();
     onAddStaff({
        id: 'acc_' + Date.now(),
        name: formData.name,
        phone: formData.phone,
        username: formData.username,
        password: formData.password,
        role: UserRole.ACCOUNTANT,
        permissions: formData.perms
     });
     setIsAddingStaff(false);
  };

  const inputClass = `w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 outline-none text-sm text-white focus:ring-1 focus:ring-indigo-500 transition-all`;

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center text-white">
          <h3 className="text-xl font-bold tracking-tight">{t.staffAccounts}</h3>
          <button onClick={() => setIsAddingStaff(true)} className="flex items-center gap-2 bg-indigo-600 px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg">
             <PlusIcon className="w-4 h-4"/> {t.addStaff}
          </button>
       </div>

       {isAddingStaff && (
         <form onSubmit={handleSave} className="bg-zinc-900 border border-indigo-500/30 p-8 rounded-[2rem] shadow-2xl space-y-6 text-white animate-in zoom-in-95">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div className="space-y-1"><label className="text-[10px] font-bold text-zinc-500">{t.staffName}</label><input required className={inputClass} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} /></div>
               <div className="space-y-1"><label className="text-[10px] font-bold text-zinc-500">{t.staffPhone}</label><input required className={inputClass} value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} /></div>
               <div className="space-y-1"><label className="text-[10px] font-bold text-zinc-500">{t.username}</label><input required className={inputClass} value={formData.username} onChange={e => setFormData({...formData, username: e.target.value})} /></div>
               <div className="space-y-1"><label className="text-[10px] font-bold text-zinc-500">{t.password}</label><input required type="password" className={inputClass} value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} /></div>
            </div>
            
            <div className="pt-4 border-t border-zinc-800">
               <h5 className="text-xs font-bold text-indigo-400 uppercase tracking-widest mb-4">{t.permissions}</h5>
               <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {Object.keys(formData.perms).map(k => (
                    <label key={k} className="flex items-center gap-2 p-3 bg-zinc-950 rounded-xl border border-zinc-800 text-xs">
                       <input type="checkbox" checked={(formData.perms as any)[k]} onChange={e => setFormData({...formData, perms: {...formData.perms, [k]: e.target.checked}})} className="w-4 h-4 rounded text-indigo-500" />
                       {k.replace(/([A-Z])/g, ' $1').trim()}
                    </label>
                  ))}
               </div>
            </div>

            <div className="flex gap-4 pt-6">
               <button type="button" onClick={() => setIsAddingStaff(false)} className="flex-1 py-3 bg-zinc-800 rounded-xl font-bold">{t.cancel}</button>
               <button type="submit" className="flex-[2] py-3 bg-indigo-600 rounded-xl font-bold">Save & Send Credentials</button>
            </div>
         </form>
       )}

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {staff.map((u: User) => (
            <div key={u.id} className="p-6 bg-zinc-900 border border-zinc-800 rounded-3xl text-white group relative overflow-hidden">
               <div className="flex justify-between items-start mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
                     <UserIcon className="w-6 h-6"/>
                  </div>
                  <button className="p-2 text-zinc-600 hover:text-white transition-colors"><SettingsIcon className="w-4 h-4"/></button>
               </div>
               <p className="font-bold">{u.name}</p>
               <p className="text-xs text-zinc-500 font-mono">@{u.username}</p>
               <div className="mt-4 flex gap-1 flex-wrap">
                  {Object.entries(u.permissions || {}).filter(([_,v]) => v).map(([k]) => (
                    <span key={k} className="text-[8px] bg-zinc-950 text-zinc-500 px-2 py-0.5 rounded border border-zinc-800 uppercase font-bold">{k.replace('can', '')}</span>
                  ))}
               </div>
            </div>
          ))}
       </div>
    </div>
  );
};

const AuditTab = ({ t, packages, providers, lang }: { t: any, packages: InsurancePackage[], providers: Provider[], lang: string }) => {
  const allLogs = useMemo(() => {
    const pkgLogs = packages.flatMap(pkg => (pkg.auditLog || []).map(log => ({ ...log, target: pkg.name, type: 'Policy' })));
    const provLogs = providers.flatMap(prov => (prov.auditLog || []).map(log => ({ ...log, target: prov.name, type: 'Provider' })));
    return [...pkgLogs, ...provLogs].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  }, [packages, providers]);

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-xl text-white">
       <div className="p-6 border-b border-zinc-800 bg-zinc-950/50 flex justify-between items-center text-white">
         <h3 className="font-bold flex items-center gap-2 tracking-tight text-white"><ShieldIcon className="w-5 h-5 text-indigo-500" /> {t.auditLogs}</h3>
         <button className="text-[10px] bg-zinc-800 px-3 py-1.5 rounded-lg font-bold text-zinc-400 hover:text-white transition-colors uppercase tracking-widest">{t.exportRecords}</button>
       </div>
       <div className="p-4 space-y-4 text-white">
         {allLogs.length === 0 ? <div className="p-12 text-center text-zinc-500 italic text-xs">No audit logs available.</div> :
           allLogs.map((entry, idx) => (
             <div key={idx} className="flex flex-wrap items-center gap-4 p-4 bg-zinc-950/50 rounded-2xl border border-zinc-800 text-xs animate-in slide-in-from-right-4 duration-300">
                <div className="flex flex-col min-w-[100px]"><span className="text-zinc-600 font-mono text-[9px] uppercase tracking-tighter">{entry.timestamp.split(',')[0]}</span></div>
                <div className="flex items-center gap-2 flex-1"><span className="text-white font-bold">{entry.user}</span><span className="text-zinc-500 px-1">»</span><span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-indigo-500/10 text-indigo-400">{entry.action}</span></div>
                <div className="flex items-center gap-2"><span className="text-zinc-600 uppercase text-[9px] tracking-widest">{entry.type}:</span><span className="text-zinc-300 font-bold">{entry.target}</span></div>
             </div>
           ))
         }
       </div>
    </div>
  );
};

interface AdminDashboardProps {
  user: User;
  claims: Claim[];
  transactions: Transaction[];
  lang: 'en' | 'ar';
  inventory: MasterProduct[];
}

export default AdminDashboard;