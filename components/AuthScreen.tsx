import React, { useState, useRef } from 'react';
import { User, UserRole } from '../types';
import { FingerprintIcon, UserIcon, HospitalIcon, ShieldCheckIcon, CameraIcon, ScanIcon, XMarkIcon, ShieldIcon } from './icons';
import { translations } from '../translations';
import LanguageToggle from './LanguageToggle';

interface AuthScreenProps {
  onLogin: (user: User) => void;
  lang: 'en' | 'ar';
  setLang: (lang: 'en' | 'ar') => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, lang, setLang }) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [role, setRole] = useState<UserRole>(UserRole.CLIENT);
  const [loading, setLoading] = useState(false);
  const [isBiometricActive, setIsBiometricActive] = useState(false);
  const [biometricStatus, setBiometricStatus] = useState<'idle' | 'scanning' | 'verifying' | 'success' | 'error'>('idle');
  
  const t = translations[lang];
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startBiometricScan = async () => {
    setIsBiometricActive(true);
    setBiometricStatus('scanning');
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied", err);
      setBiometricStatus('error');
    }
  };

  const captureAndVerify = async () => {
    if (!videoRef.current || !canvasRef.current) return;
    setBiometricStatus('verifying');
    setTimeout(() => {
      setBiometricStatus('success');
      setTimeout(() => {
        completeLogin();
      }, 1000);
    }, 2000);
  };

  const completeLogin = () => {
    // Standardize admin check
    const isAdminCredentials = (identifier.toLowerCase() === 'admin' && password === 'admin') || (identifier === '123' && password === '123');
    
    if (isAdminCredentials || role === UserRole.ADMIN) {
      onLogin({
        id: 'u_admin_master',
        name: lang === 'ar' ? 'مدير النظام' : 'System Administrator',
        role: UserRole.ADMIN,
        phone: '999',
        username: 'admin',
        balance: 0,
        packageId: 'none',
        createdAt: new Date().toISOString(),
        isActive: true
      });
      return;
    }

    onLogin({
      id: 'u_' + Math.random().toString(36).substr(2, 9),
      name: role === UserRole.CLIENT ? (lang === 'ar' ? 'أحمد الفارس' : 'Ahmad Al-Farsi') : 
            role === UserRole.PROVIDER ? (lang === 'ar' ? 'المركز الطبي المركزي' : 'Central Medical Center') :
            (lang === 'ar' ? 'موظف النظام' : 'System Staff'),
      role: role,
      phone: identifier || '0500000000',
      username: identifier || 'mock_user',
      balance: 50000,
      packageId: 'pkg_1',
      createdAt: new Date().toISOString(),
      isActive: true
    });
  };

  const handleLoginClick = () => {
    const isAdmin = (identifier.toLowerCase() === 'admin' && password === 'admin') || (identifier === '123' && password === '123');
    
    if (isAdmin) {
      completeLogin();
      return;
    }
    
    if (role === UserRole.PROVIDER && !isRegistering) {
      startBiometricScan();
    } else {
      setLoading(true);
      setTimeout(() => {
        completeLogin();
        setLoading(false);
      }, 1500);
    }
  };

  const closeBiometric = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
    }
    setIsBiometricActive(false);
    setBiometricStatus('idle');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-black to-black font-sans">
      <div className="absolute top-6 right-6 flex items-center gap-4">
        <LanguageToggle lang={lang} setLang={setLang} />
      </div>

      <div className="w-full max-w-lg bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 p-8 rounded-3xl shadow-2xl relative overflow-hidden">
        
        {isBiometricActive && (
          <div className="absolute inset-0 z-50 bg-zinc-950/95 backdrop-blur-md p-8 flex flex-col items-center justify-center animate-in fade-in zoom-in duration-300">
            <button onClick={closeBiometric} className="absolute top-4 right-4 text-zinc-500 hover:text-white">
              <XMarkIcon className="w-6 h-6" />
            </button>
            
            <div className="text-center mb-8">
              <h3 className="text-xl font-bold text-white">{t.biometricAudit}</h3>
              <p className="text-xs text-zinc-500 mt-1">{t.poweredBy}</p>
            </div>

            <div className="relative w-64 h-64 rounded-full border-4 border-zinc-800 overflow-hidden mb-8 shadow-2xl shadow-indigo-500/10">
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                muted 
                className={`w-full h-full object-cover scale-x-[-1] ${biometricStatus === 'scanning' ? 'opacity-100' : 'opacity-40'}`}
              />
              {biometricStatus === 'scanning' && (
                <div className="absolute inset-0 border-2 border-indigo-500/50 rounded-full animate-pulse pointer-events-none">
                  <div className="absolute top-1/2 left-0 right-0 h-[2px] bg-indigo-400 shadow-[0_0_15px_rgba(129,140,248,0.8)] animate-[scan_2s_ease-in-out_infinite]"></div>
                </div>
              )}
              {biometricStatus === 'verifying' && (
                <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/60">
                  <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}
              {biometricStatus === 'success' && (
                <div className="absolute inset-0 flex items-center justify-center bg-emerald-500/20">
                  <ShieldCheckIcon className="w-20 h-20 text-emerald-500 animate-in zoom-in duration-300" />
                </div>
              )}
            </div>

            <canvas ref={canvasRef} width="400" height="300" className="hidden" />

            <div className="w-full space-y-4">
              {biometricStatus === 'scanning' && (
                <button onClick={captureAndVerify} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2">
                  <ScanIcon className="w-5 h-5" /> {t.captureBiometrics}
                </button>
              )}
              {biometricStatus === 'verifying' && <p className="text-center text-indigo-400 font-mono text-xs animate-pulse">{t.analyzingFace}</p>}
              {biometricStatus === 'success' && <p className="text-center text-emerald-400 font-bold">{t.identityVerified}</p>}
            </div>
          </div>
        )}

        <div className="text-center mb-8">
          <div className="inline-flex p-4 bg-indigo-500/10 rounded-2xl mb-4 border border-indigo-500/20">
            <ShieldCheckIcon className="w-10 h-10 text-indigo-500" />
          </div>
          <h2 className="text-3xl font-bold text-white tracking-tight">{t.systemName}</h2>
          <p className="text-zinc-500 text-sm mt-2">{lang === 'ar' ? 'الجيل القادم من أنظمة الرعاية الصحية الرقمية' : 'Next-Generation Digital Health Ecosystem'}</p>
        </div>

        <div className="flex p-1 bg-zinc-950 rounded-xl mb-8 border border-zinc-800">
          <button onClick={() => setIsRegistering(false)} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${!isRegistering ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}>
            {t.login}
          </button>
          <button onClick={() => setIsRegistering(true)} className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${isRegistering ? 'bg-zinc-800 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}>
            {t.register}
          </button>
        </div>

        <div className="space-y-4">
          {!isRegistering && (
            <div>
              <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">{t.portalAccess}</label>
              <div className="grid grid-cols-3 gap-2">
                <button onClick={() => setRole(UserRole.CLIENT)} className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${role === UserRole.CLIENT ? 'border-indigo-500 bg-indigo-500/5 text-indigo-400' : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'}`}>
                  <UserIcon className="w-5 h-5" />
                  <span className="text-[10px] font-bold uppercase">{t.client}</span>
                </button>
                <button onClick={() => setRole(UserRole.PROVIDER)} className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${role === UserRole.PROVIDER ? 'border-indigo-500 bg-indigo-500/5 text-indigo-400' : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'}`}>
                  <HospitalIcon className="w-5 h-5" />
                  <span className="text-[10px] font-bold uppercase">{t.provider}</span>
                </button>
                <button onClick={() => setRole(UserRole.ADMIN)} className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${role === UserRole.ADMIN ? 'border-indigo-500 bg-indigo-500/5 text-indigo-400' : 'border-zinc-800 bg-zinc-900 hover:border-zinc-700'}`}>
                  <ShieldIcon className="w-5 h-5" />
                  <span className="text-[10px] font-bold uppercase">{t.staff}</span>
                </button>
              </div>
            </div>
          )}

          <div className="relative">
            <UserIcon className={`absolute ${lang === 'ar' ? 'right-4' : 'left-4'} top-4 w-5 h-5 text-zinc-600`} />
            <input 
              type="text" 
              placeholder={t.username}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className={`w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3.5 ${lang === 'ar' ? 'pr-12 pl-4' : 'pl-12 pr-4'} focus:ring-2 focus:ring-indigo-500 outline-none text-zinc-200 transition-all`}
            />
          </div>

          <div className="relative">
            <FingerprintIcon className={`absolute ${lang === 'ar' ? 'right-4' : 'left-4'} top-4 w-5 h-5 text-zinc-600`} />
            <input 
              type="password" 
              placeholder={t.password}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3.5 ${lang === 'ar' ? 'pr-12 pl-4' : 'pl-12 pr-4'} focus:ring-2 focus:ring-indigo-500 outline-none text-zinc-200 transition-all`}
            />
          </div>

          <button disabled={loading} onClick={handleLoginClick} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-3.5 rounded-xl font-bold shadow-xl flex items-center justify-center gap-2 transition-all">
            {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : (
              <>{role === UserRole.PROVIDER && !isRegistering ? t.biometricLogin : isRegistering ? t.createAccount : t.accessPortal} <ShieldCheckIcon className="w-5 h-5" /></>
            )}
          </button>
          
          <div className="pt-2">
             <p className="text-center text-[10px] text-zinc-600 mb-1">{t.poweredBy}</p>
             <p className="text-center text-[9px] text-zinc-500 font-mono opacity-50">{t.testCredentials}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;