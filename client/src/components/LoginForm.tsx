import React, { useState } from 'react';
import axios from 'axios';
import { Mail, Lock, LogIn, AlertCircle } from 'lucide-react';
import { encrypt } from '../utils/crypto';

interface LoginFormProps {
  onLoginSuccess: (studentData: any) => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const newErrors: { email?: string; password?: string } = {};
    const sanitizedEmail = email.trim().toLowerCase();
    
    if (!sanitizedEmail) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(sanitizedEmail)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');

    if (!validate()) return;

    setIsLoading(true);
    try {
      const sanitizedEmail = email.trim().toLowerCase();
      
      const encryptedEmail = encrypt(sanitizedEmail);
      const encryptedPassword = encrypt(password);

      const response = await axios.post(`${import.meta.env.VITE_API_URL}/login`, {
        email: encryptedEmail,
        password: encryptedPassword,
      });

      onLoginSuccess(response.data.student);
    } catch (error: any) {
      console.error('Login error:', error);
      if (error.response && error.response.data && error.response.data.error) {
        setApiError(error.response.data.error);
      } else {
        setApiError('Unable to connect to server. Ensure backend is running.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full">
      <div className="text-center mb-8">
        <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Welcome Back</h3>
        <p className="text-slate-500 mt-1.5 text-sm">Sign in to manage the secure student vault</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {apiError && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm animate-shake">
            <AlertCircle size={18} className="shrink-0" />
            <span className="font-medium">{apiError}</span>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Email Address</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
              <Mail size={18} />
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-950 transition-all duration-200 ${
                errors.email ? 'border-red-300 focus:ring-red-500/10 focus:border-red-500' : 'border-slate-200'
              }`}
              placeholder="admin@studentvault.com"
            />
          </div>
          {errors.email && <p className="text-red-600 text-xs mt-1.5 font-medium pl-1">{errors.email}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Password</label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
              <Lock size={18} />
            </span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 bg-slate-50 border rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-950 transition-all duration-200 ${
                errors.password ? 'border-red-300 focus:ring-red-500/10 focus:border-red-500' : 'border-slate-200'
              }`}
              placeholder="••••••••"
            />
          </div>
          {errors.password && <p className="text-red-600 text-xs mt-1.5 font-medium pl-1">{errors.password}</p>}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-slate-950 hover:bg-slate-900 active:bg-black text-white font-semibold rounded-xl shadow-sm hover:shadow transition-all duration-150 disabled:opacity-50 disabled:pointer-events-none mt-2 cursor-pointer"
        >
          {isLoading ? (
            <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
          ) : (
            <>
              <span>Sign In</span>
              <LogIn size={18} />
            </>
          )}
        </button>
      </form>
    </div>
  );
};
