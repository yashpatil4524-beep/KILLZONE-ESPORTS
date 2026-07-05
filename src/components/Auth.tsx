import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAppStore } from '../store';
import { ShieldAlert, Crosshair, LogIn, UserPlus, Mail, CheckCircle2 } from 'lucide-react';
import { useSoundEffects } from '../hooks/useSoundEffects';

export default function Auth() {
  const { login, register, registeredUsers, maintenanceMode, adminCredentials } = useAppStore();
  const { playSound } = useSoundEffects();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [ign, setIgn] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'user' | 'admin'>('user');
  const [resetStep, setResetStep] = useState<'none' | 'request' | 'answer' | 'reset'>('none');
  const [securityQuestion, setSecurityQuestion] = useState('What is your name?');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [recoveryAnswer, setRecoveryAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [showPopup, setShowPopup] = useState(false);
  const [showLogoutSuccess, setShowLogoutSuccess] = useState(false);

  useEffect(() => {
    const loggedOut = localStorage.getItem('kz_logged_out_success');
    if (loggedOut === 'true') {
      localStorage.removeItem('kz_logged_out_success');
      setShowLogoutSuccess(true);
      // Play success chime after a small delay to make sure UI is loaded
      setTimeout(() => {
        try {
          playSound('success');
        } catch (e) {
          console.warn(e);
        }
      }, 300);
    }
  }, [playSound]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    
    if (role === 'admin') {
      if (isLogin) {
        if (username === adminCredentials?.username && password === adminCredentials?.password) {
          playSound('success');
          setShowPopup(true);
          setTimeout(() => login(username, role, password), 2500);
        } else {
          playSound('error');
          setLoginError('Invalid Admin Credentials');
        }
      } else {
        playSound('error');
        setLoginError('Admins cannot register.');
      }
    } else {
      if (maintenanceMode) {
        playSound('error');
        setLoginError('Server is currently down for maintenance.');
        return;
      }
      
      if (isLogin) {
        const loginResult = login(username, role, password);
        if (loginResult.success) {
          playSound('success');
          setShowPopup(true);
        } else {
          playSound('error');
          setLoginError(loginResult.error || 'Login failed.');
        }
      } else {
        if (!/^\d{8,12}$/.test(username)) {
          playSound('error');
          setLoginError('Free Fire UID must be between 8 and 12 digits.');
          return;
        }

        if (username.trim() && password.trim() && securityAnswer.trim()) {
          register(username, password, email, securityQuestion, securityAnswer, ign);
          playSound('success');
          setShowPopup(true);
          setTimeout(() => login(username, role, password), 2500);
        } else if (!isLogin && !securityAnswer.trim()) {
          playSound('error');
          setLoginError('Security answer is required.');
        }
      }
    }
  };

  const { resetPassword } = useAppStore();

  const handleRecoveryRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      const user = registeredUsers.find(u => u.email === email || u.username === email);
      if (user && user.securityQuestion) {
        playSound('success');
        setSecurityQuestion(user.securityQuestion);
        setResetStep('answer');
        setLoginError('');
      } else {
        playSound('error');
        setLoginError('Account not found or no security question set.');
      }
    }
  };

  const handleVerifyAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    const user = registeredUsers.find(u => u.email === email || u.username === email);
    if (user && user.securityAnswer === recoveryAnswer.trim()) {
      playSound('success');
      setResetStep('reset');
      setLoginError('');
    } else {
      playSound('error');
      setLoginError('Incorrect security answer.');
    }
  };

  const handleResetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.trim()) {
      const success = resetPassword(email, newPassword);
      if (success) {
        playSound('success');
        setResetStep('none');
        setLoginError('Password reset successful. Please login.');
      } else {
        playSound('error');
        setLoginError('Could not reset password. Account not found.');
        setResetStep('none');
      }
    }
  };

  const playHover = () => playSound('hover');
  const playClick = () => playSound('click');

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm z-0"></div>
      
      <AnimatePresence>
        {showPopup && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -50 }}
            className="absolute z-50 bg-black/90 border border-kz-primary shadow-[0_0_30px_rgba(212,175,55,0.3)] p-8 rounded-2xl max-w-sm text-center flex flex-col items-center"
          >
            <CheckCircle2 className="w-16 h-16 text-kz-primary mb-4" />
            <h2 className="text-2xl font-black uppercase text-white mb-2">Welcome to the Killzone eSports website.</h2>
            <p className="text-sm text-zinc-400 font-mono">Gear up for glory, champion! Your battlefield awaits. Dominate the zone and leave your mark.</p>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="glass-panel p-8 md:p-12 rounded-2xl w-full max-w-md relative z-10 neon-border"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-24 h-24 mb-4 rounded-full overflow-hidden border-2 border-kz-primary shadow-[0_0_20px_rgba(212,175,55,0.4)] flex items-center justify-center bg-kz-dark">
            <img src="/logo.png" alt="Kill Zone Esports Logo" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.src = 'https://placehold.co/150x150/070B14/D4AF37.png?text=KZE'; }} />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tighter text-white">
            Kill Zone <span className="text-kz-primary">Esports</span>
          </h1>
          <p className="text-kz-primary/80 text-sm mt-2 font-mono tracking-widest uppercase text-center">
            Free Fire MAX Division
          </p>
        </div>

        <div className="flex items-center space-x-4 mb-6">
          <label className="flex items-center space-x-2 cursor-pointer" onMouseEnter={playHover}>
            <input 
              type="radio" 
              checked={role === 'user'} 
              onChange={() => { playClick(); setRole('user'); }}
              className="form-radio text-kz-primary bg-zinc-900 border-zinc-700 focus:ring-kz-primary focus:ring-offset-black" 
            />
            <span className="text-sm text-zinc-300 font-mono">Player</span>
          </label>
          <label className="flex items-center space-x-2 cursor-pointer" onMouseEnter={playHover}>
            <input 
              type="radio" 
              checked={role === 'admin'} 
              onChange={() => { playClick(); setRole('admin'); }}
              className="form-radio text-kz-primary bg-zinc-900 border-zinc-700 focus:ring-kz-primary focus:ring-offset-black" 
            />
            <span className="text-sm text-zinc-300 font-mono flex items-center"><ShieldAlert className="w-3 h-3 mr-1" /> Admin</span>
          </label>
        </div>

        {resetStep !== 'none' ? (
          <div className="space-y-6">
            <h2 className="text-xl font-black uppercase tracking-tighter text-white mb-4 text-center">
              Account Recovery
            </h2>
            
            {loginError && (
              <div className="bg-red-500/10 border border-red-500 text-red-500 text-xs font-mono p-3 rounded-lg text-center uppercase tracking-wider">
                {loginError}
              </div>
            )}

            {resetStep === 'request' && (
              <form onSubmit={handleRecoveryRequest} className="space-y-6">
                <div>
                  <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">Account Gmail</label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all"
                    placeholder="Enter your registered Gmail address"
                    required
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onMouseEnter={playHover}
                  type="submit"
                  className="w-full bg-kz-primary hover:bg-[#E5C158] text-black font-black py-3 rounded-lg uppercase tracking-tighter transition-colors flex items-center justify-center space-x-2"
                >
                  <Mail className="w-5 h-5" />
                  <span>Verify Account</span>
                </motion.button>
              </form>
            )}

            {resetStep === 'answer' && (
              <form onSubmit={handleVerifyAnswer} className="space-y-6">
                <div className="bg-zinc-900/80 border border-zinc-700 p-4 rounded-lg mb-4 text-center">
                  <p className="text-sm text-zinc-300 font-mono mb-2">Security Question:</p>
                  <p className="text-md text-kz-primary font-bold">{securityQuestion}</p>
                </div>
                <div>
                  <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">Your Answer</label>
                  <input 
                    type="text" 
                    value={recoveryAnswer}
                    onChange={(e) => setRecoveryAnswer(e.target.value)}
                    className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all font-mono text-center text-md"
                    placeholder="Enter your answer"
                    required
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onMouseEnter={playHover}
                  type="submit"
                  className="w-full bg-kz-primary hover:bg-[#E5C158] text-black font-black py-3 rounded-lg uppercase tracking-tighter transition-colors flex items-center justify-center space-x-2"
                >
                  <ShieldAlert className="w-5 h-5" />
                  <span>Verify Answer</span>
                </motion.button>
              </form>
            )}

            {resetStep === 'reset' && (
              <form onSubmit={handleResetPassword} className="space-y-6">
                <div>
                  <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">New Password</label>
                  <input 
                    type="password" 
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all"
                    placeholder="Enter new password"
                    required
                  />
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onMouseEnter={playHover}
                  type="submit"
                  className="w-full bg-kz-primary hover:bg-[#E5C158] text-black font-black py-3 rounded-lg uppercase tracking-tighter transition-colors flex items-center justify-center space-x-2"
                >
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Update Password</span>
                </motion.button>
              </form>
            )}
            
            <div className="mt-6 text-center">
              <button 
                type="button"
                onMouseEnter={playHover}
                onClick={() => { playClick(); setResetStep('none'); setLoginError(''); }}
                className="text-xs text-zinc-400 hover:text-kz-primary transition-colors font-mono uppercase tracking-wider"
              >
                Back to Login
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              {loginError && (
                <div className="bg-red-500/10 border border-red-500 text-red-500 text-xs font-mono p-3 rounded-lg text-center uppercase tracking-wider">
                  {loginError}
                </div>
              )}
              <div>
                <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">
                  {role === 'user' ? 'Free Fire UID' : 'Admin ID'}
                </label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all"
                  placeholder={role === 'user' ? "Enter your FF UID" : "Enter Admin ID"}
                  required
                />
              </div>

              {role === 'user' && !isLogin && (
                <>
                  <div>
                    <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">In-Game Name (IGN)</label>
                    <input 
                      type="text" 
                      value={ign}
                      onChange={(e) => setIgn(e.target.value)}
                      className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all"
                      placeholder="Enter In-Game Name"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">Gmail Address</label>
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all"
                      placeholder="Enter your Gmail"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider mb-2">Security Question</label>
                    <select
                      value={securityQuestion}
                      onChange={(e) => setSecurityQuestion(e.target.value)}
                      className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all mb-2"
                    >
                      <option value="What is your name?">What is your name?</option>
                      <option value="What is your living state?">What is your living state?</option>
                      <option value="What is your mother's name?">What is your mother's name?</option>
                    </select>
                    <input 
                      type="text" 
                      value={securityAnswer}
                      onChange={(e) => setSecurityAnswer(e.target.value)}
                      className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all"
                      placeholder="Answer to recover account"
                      required
                    />
                  </div>
                </>
              )}
              
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-mono text-kz-primary uppercase tracking-wider">Passcode</label>
                  {isLogin && (
                    <button 
                      type="button"
                      onMouseEnter={playHover}
                      onClick={() => { playClick(); setResetStep('request'); setLoginError(''); }}
                      className="text-[10px] text-zinc-500 hover:text-kz-primary font-mono uppercase transition-colors"
                    >
                      Forgot Passcode?
                    </button>
                  )}
                </div>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/50 border border-kz-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-kz-primary focus:ring-1 focus:ring-kz-primary transition-all"
                  placeholder="Enter Password"
                  required
                />
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onMouseEnter={playHover}
              type="submit"
              className="w-full bg-kz-primary hover:bg-[#E5C158] text-black font-black py-3 rounded-lg uppercase tracking-tighter transition-colors flex items-center justify-center space-x-2"
            >
              {isLogin ? <LogIn className="w-5 h-5" /> : <UserPlus className="w-5 h-5" />}
              <span>{isLogin ? 'Initiate Login' : 'Register Operative'}</span>
            </motion.button>

            <div className="mt-6 text-center">
              <button 
                type="button"
                onMouseEnter={playHover}
                onClick={() => { playClick(); setIsLogin(!isLogin); }}
                className="text-xs text-zinc-400 hover:text-kz-primary transition-colors font-mono uppercase tracking-wider"
              >
                {isLogin ? "New to Kill Zone? Register" : "Existing Operative? Login"}
              </button>
            </div>
          </form>
        )}
      </motion.div>

      {/* Logout success notification modal */}
      <AnimatePresence>
        {showLogoutSuccess && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
              onClick={() => setShowLogoutSuccess(false)}
            />
            
            {/* Modal Box */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -30 }}
              className="relative z-50 bg-zinc-950 border border-kz-primary/30 p-8 rounded-2xl max-w-md w-full text-center shadow-[0_0_50px_rgba(212,175,55,0.2)] border-t-4 border-t-kz-primary"
            >
              <div className="w-16 h-16 bg-kz-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-kz-primary/30">
                <CheckCircle2 className="w-8 h-8 text-kz-primary" />
              </div>
              
              <h2 className="text-xl font-black uppercase text-kz-primary mb-2 tracking-tight">Security Disconnect</h2>
              <p className="text-sm text-zinc-300 leading-relaxed font-mono uppercase mb-6">
                You logged out successfully. Thanks for trusting on Killzone Sports.
              </p>
              
              <button
                onClick={() => {
                  playClick();
                  setShowLogoutSuccess(false);
                }}
                className="w-full bg-kz-primary hover:bg-[#E5C158] text-black font-black py-3 rounded-lg uppercase text-xs tracking-widest transition-colors shadow-[0_0_15px_rgba(212,175,55,0.3)]"
              >
                Acknowledge Protocol
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

