
import React from 'react';
import { User, UserRole } from '../types';
import { translations } from '../translations';
import { 
  LayoutDashboardIcon, 
  CreditCardIcon, 
  HistoryIcon, 
  SettingsIcon, 
  LogOutIcon,
  ShieldIcon,
  ActivityIcon,
  UsersIcon,
  RectangleStackIcon
} from './icons';

interface SidebarProps {
  user: User;
  onLogout: () => void;
  lang: 'en' | 'ar';
}

const Sidebar: React.FC<SidebarProps> = ({ user, onLogout, lang }) => {
  const t = translations[lang];
  const menuItems = [
    { icon: LayoutDashboardIcon, label: t.dashboard, roles: [UserRole.ADMIN, UserRole.CLIENT, UserRole.PROVIDER, UserRole.ACCOUNTANT] },
    { icon: CreditCardIcon, label: t.claims, roles: [UserRole.CLIENT, UserRole.PROVIDER] },
    { icon: HistoryIcon, label: t.accounting, roles: [UserRole.ADMIN, UserRole.ACCOUNTANT] },
    { icon: UsersIcon, label: t.beneficiaries, roles: [UserRole.CLIENT, UserRole.ADMIN] },
    { icon: ShieldIcon, label: t.policySettings, roles: [UserRole.ADMIN] },
    { icon: ActivityIcon, label: t.networkStatus, roles: [UserRole.ADMIN, UserRole.PROVIDER] },
    { icon: RectangleStackIcon, label: t.inventory, roles: [UserRole.ADMIN, UserRole.ACCOUNTANT] },
  ].filter(item => item.roles.includes(user.role));

  const borderClass = lang === 'ar' ? 'border-l' : 'border-r';

  return (
    <aside className={`w-20 lg:w-64 bg-zinc-950 ${borderClass} border-zinc-800 flex flex-col transition-all duration-300 print:hidden`}>
      <div className="p-6">
        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg flex items-center justify-center text-white font-bold text-xl">
          {lang === 'ar' ? 'ت' : 'S'}
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {menuItems.map((item, idx) => (
          <button key={idx} className="w-full flex items-center gap-4 px-3 py-3 text-zinc-400 hover:text-white hover:bg-zinc-900 rounded-xl transition-all group text-left">
            <item.icon className="w-6 h-6 group-hover:text-indigo-500 transition-colors" />
            <span className="hidden lg:block text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-zinc-900 space-y-2">
        <div className="hidden lg:flex items-center gap-3 p-2 bg-zinc-900/50 rounded-xl mb-2">
           <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 text-xs font-bold">
            {user.name.charAt(0)}
           </div>
           <div className="flex-1 overflow-hidden">
             <p className="text-xs font-bold text-white truncate">{user.name}</p>
             <p className="text-[10px] text-zinc-500 capitalize">{user.role}</p>
           </div>
        </div>
        <button onClick={onLogout} className="w-full flex items-center gap-4 px-3 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all">
          <LogOutIcon className="w-6 h-6" />
          <span className="hidden lg:block text-sm font-medium">{t.exit}</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
