import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { FingerprintIcon, UserIcon, HospitalIcon, ShieldCheckIcon, CameraIcon } from './icons';
import { verifyIdentity } from '../services/geminiService';

interface AuthScreenProps {
  onLogin: (user: User) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [role, setRole] = useState<UserRole>(UserRole.CLIENT);
  const [loading, setLoading] = useState(false);

  const mockLogin = () => {
    setLoading(true);
    setTimeout(() => {
      onLogin({
        id: 'u_' + Math.random().toString(36).substr(2, 9),
        name: role === UserRole.CLIENT ? 'Ahmad Al-Farsi' : 'Central Medical Center',
        role: role,
        phone: '0500000000',
        username: 'mock_user',
        balance: 50000,
        packageId: 'pkg_1',
        createdAt: new Date().toISOString(),
        isActive: true
      });
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-black to-black">
      <div className="w-full max-w-md bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 p-8 rounded-3xl shadow-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex p-4 bg-indigo-500/10 rounded-2xl mb-4 border border-indigo-500/20">
            <ShieldCheckIcon className="w-10 h-10 text-indigo-500" />
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">Smart Insurance</h2>
          <p className="text-zinc-500 text-sm mt-2">Next-Generation Digital Health Ecosystem</p>
        </div>

        <div className="flex p-1 bg-zinc-950 rounded-xl mb-8 border border-zinc-800">
          <button 
            onClick={() => setIsRegistering(false)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${!isRegistering ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}>
            Login
          </button>
          <button 
            onClick={() => setIsRegistering(true)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${isRegistering ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}>
            Register
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Portal Access</label>
            <div className="grid grid-cols-2 gap-2">
              <button 
                onClick={() => setRole(UserRole.CLIENT)}
                className={`p-3 rounded-xl border flex items-center gap-2 transition-all ${role === UserRole.CLIENT ? 'border-indigo-500 bg-indigo-500/5 text-indigo-400' : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'}`}>
                <UserIcon className="w-5 h-5" />
                <span className="text-sm">Client</span>
              </button>
              <button 
                onClick={() => setRole(UserRole.PROVIDER)}
                className={`p-3 rounded-xl border flex items-center gap-2 transition-all ${role === UserRole.PROVIDER ? 'border-indigo-500 bg-indigo-500/5 text-indigo-400' : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'}`}>
                <HospitalIcon className="w-5 h-5" />
                <span className="text-sm">Provider</span>
              </button>
            </div>
          </div>

          <div className="relative">
            <UserIcon className="absolute left-4 top-4 w-5 h-5 text-zinc-600" />
            <input 
              type="text" 
              placeholder="Username or Phone" 
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3.5 pl-12 pr-4 focus:ring-2 focus:ring-indigo-500 outline-none text-zinc-200 transition-all"
            />
          </div>

          {isRegistering && (
            <div className="p-4 border border-dashed border-zinc-700 rounded-xl bg-zinc-900/50 text-center group cursor-pointer hover:bg-zinc-800 transition-colors">
              <CameraIcon className="w-8 h-8 text-zinc-500 mx-auto mb-2 group-hover:text-indigo-400" />
              <p className="text-xs text-zinc-500 group-hover:text-zinc-300">Scan ID for AI Verification</p>
            </div>
          )}

          <div className="relative">
            <FingerprintIcon className="absolute left-4 top-4 w-5 h-5 text-zinc-600" />
            <input 
              type="password" 
              placeholder="Security Key" 
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3.5 pl-12 pr-4 focus:ring-2 focus:ring-indigo-500 outline-none text-zinc-200 transition-all"
            />
          </div>

          <button 
            disabled={loading}
            onClick={mockLogin}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 text-white py-3.5 rounded-xl font-bold shadow-xl shadow-indigo-500/20 transition-all flex items-center justify-center gap-2">
            {loading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>Access Digital Portal <ShieldCheckIcon className="w-5 h-5" /></>
            )}
          </button>

          <p className="text-center text-xs text-zinc-600">
            Powered by Gemini-3 Intelligence • ISO 27001 Compliant
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;