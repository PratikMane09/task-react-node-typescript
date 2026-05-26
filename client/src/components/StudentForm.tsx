import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, Mail, Phone, Calendar, BookOpen, MapPin, ShieldAlert, X, Save } from 'lucide-react';
import { encrypt } from '../utils/crypto';

interface StudentFormProps {
  student?: any;
  onSuccess: () => void;
  onCancel: () => void;
  hideCancel?: boolean;
}

export const StudentForm: React.FC<StudentFormProps> = ({ student, onSuccess, onCancel, hideCancel = false }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('Male');
  const [address, setAddress] = useState('Pune, Maharashtra, India');
  const [courseEnrolled, setCourseEnrolled] = useState('');
  const [password, setPassword] = useState('');

  const [errors, setErrors] = useState<any>({});
  const [apiError, setApiError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const isEditMode = !!student;

  useEffect(() => {
    if (student) {
      setFullName(student.fullName || '');
      setEmail(student.email || '');
      setPhoneNumber(student.phoneNumber || '');
      setDateOfBirth(student.dateOfBirth || '');
      setGender(student.gender || 'Male');
      setAddress(student.address || '');
      setCourseEnrolled(student.courseEnrolled || '');
      setPassword('');
    } else {
      setFullName('');
      setEmail('');
      setPhoneNumber('');
      setDateOfBirth('');
      setGender('Male');
      setAddress('Pune, Maharashtra, India');
      setCourseEnrolled('');
      setPassword('');
    }
  }, [student]);

  const validate = () => {
    const newErrors: any = {};
    
    if (!fullName.trim()) {
      newErrors.fullName = 'Full Name is required';
    }

    const sanitizedEmail = email.trim().toLowerCase();
    if (!sanitizedEmail) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(sanitizedEmail)) {
      newErrors.email = 'Enter a valid email address';
    }

    const sanitizedPhone = phoneNumber.trim();
    if (!sanitizedPhone) {
      newErrors.phoneNumber = 'Phone Number is required';
    } else if (!/^\+?[0-9\s-]{10,15}$/.test(sanitizedPhone)) {
      newErrors.phoneNumber = 'Enter a valid phone number (10 to 15 digits, e.g. +91 98765 43210)';
    }

    if (!dateOfBirth) {
      newErrors.dateOfBirth = 'Date of Birth is required';
    }
    
    if (!address.trim()) {
      newErrors.address = 'Address is required';
    }
    
    if (!courseEnrolled.trim()) {
      newErrors.courseEnrolled = 'Course Enrolled is required';
    }

    if (!isEditMode && !password) {
      newErrors.password = 'Password is required';
    } else if (password && password.length < 6) {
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
      const payload: any = {
        fullName: encrypt(fullName.trim()),
        email: encrypt(email.trim().toLowerCase()),
        phoneNumber: encrypt(phoneNumber.trim()),
        dateOfBirth: encrypt(dateOfBirth),
        gender: encrypt(gender),
        address: encrypt(address.trim()),
        courseEnrolled: encrypt(courseEnrolled.trim()),
      };

      if (password) {
        payload.password = encrypt(password);
      }

      if (isEditMode) {
        await axios.put(`${import.meta.env.VITE_API_URL}/student/${student._id}`, payload);
      } else {
        await axios.post(`${import.meta.env.VITE_API_URL}/register`, payload);
      }

      onSuccess();
    } catch (error: any) {
      console.error('Submit student error:', error);
      if (error.response && error.response.data && error.response.data.error) {
        setApiError(error.response.data.error);
      } else {
        setApiError('Server request failed. Please check backend connection.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full text-slate-800">
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
        <h3 className="text-xl font-bold text-slate-900">
          {isEditMode ? 'Edit Student Details' : 'Register New Student'}
        </h3>
        {!hideCancel && (
          <button
            onClick={onCancel}
            className="p-2 hover:bg-slate-100 border border-slate-200 rounded-xl text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
            type="button"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {apiError && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm animate-shake">
            <ShieldAlert size={18} className="shrink-0" />
            <span className="font-medium">{apiError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Full Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <User size={16} />
              </span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-950 transition-all duration-200 ${
                  errors.fullName ? 'border-red-300 focus:ring-red-500/10 focus:border-red-500' : 'border-slate-200'
                }`}
                placeholder="Rahul Sharma"
              />
            </div>
            {errors.fullName && <p className="text-red-600 text-xs mt-1.5 font-medium pl-1">{errors.fullName}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Mail size={16} />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-950 transition-all duration-200 ${
                  errors.email ? 'border-red-300 focus:ring-red-500/10 focus:border-red-500' : 'border-slate-200'
                }`}
                placeholder="rahul.sharma@example.com"
              />
            </div>
            {errors.email && <p className="text-red-600 text-xs mt-1.5 font-medium pl-1">{errors.email}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Phone Number</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Phone size={16} />
              </span>
              <input
                type="text"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-950 transition-all duration-200 ${
                  errors.phoneNumber ? 'border-red-300 focus:ring-red-500/10 focus:border-red-500' : 'border-slate-200'
                }`}
                placeholder="+91 98765 43210"
              />
            </div>
            <span className="block text-[10px] text-slate-500 font-medium mt-1 pl-1">
              Indian format: +91 XXXXX XXXXX or XXXXXXXXXX (10-15 digits total)
            </span>
            {errors.phoneNumber && <p className="text-red-600 text-xs mt-1.5 font-medium pl-1">{errors.phoneNumber}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Date of Birth</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Calendar size={16} />
              </span>
              <input
                type="date"
                value={dateOfBirth}
                onChange={(e) => setDateOfBirth(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-950 transition-all duration-200 ${
                  errors.dateOfBirth ? 'border-red-300 focus:ring-red-500/10 focus:border-red-500' : 'border-slate-200'
                }`}
              />
            </div>
            {errors.dateOfBirth && <p className="text-red-600 text-xs mt-1.5 font-medium pl-1">{errors.dateOfBirth}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-950 transition-all duration-200 cursor-pointer"
            >
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Course Enrolled</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <BookOpen size={16} />
              </span>
              <input
                type="text"
                value={courseEnrolled}
                onChange={(e) => setCourseEnrolled(e.target.value)}
                className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-950 transition-all duration-200 ${
                  errors.courseEnrolled ? 'border-red-300 focus:ring-red-500/10 focus:border-red-500' : 'border-slate-200'
                }`}
                placeholder="B.Tech Computer Science"
              />
            </div>
            {errors.courseEnrolled && <p className="text-red-600 text-xs mt-1.5 font-medium pl-1">{errors.courseEnrolled}</p>}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">Address</label>
          <div className="relative">
            <span className="absolute top-3.5 left-3.5 text-slate-400">
              <MapPin size={16} />
            </span>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={2}
              className={`w-full pl-10 pr-4 py-2.5 bg-slate-50 border rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-950 transition-all duration-200 ${
                errors.address ? 'border-red-300 focus:ring-red-500/10 focus:border-red-500' : 'border-slate-200'
              }`}
              placeholder="452, Park Avenue, Sector 4, Gurgaon, Haryana, India"
            />
          </div>
          {errors.address && <p className="text-red-600 text-xs mt-1.5 font-medium pl-1">{errors.address}</p>}
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Password {isEditMode && <span className="text-slate-500 font-normal normal-case">(Leave blank to keep current)</span>}
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-950 transition-all duration-200 ${
              errors.password ? 'border-red-300 focus:ring-red-500/10 focus:border-red-500' : 'border-slate-200'
            }`}
            placeholder={isEditMode ? "••••••••" : "Create administrative password"}
          />
          {errors.password && <p className="text-red-600 text-xs mt-1.5 font-medium pl-1">{errors.password}</p>}
        </div>

        <div className="flex justify-end gap-3 pt-5 border-t border-slate-100 mt-6">
          {!hideCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-5 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-700 hover:text-slate-900 font-semibold rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-2.5 bg-slate-950 hover:bg-slate-900 active:bg-black text-white font-semibold rounded-xl shadow-sm hover:shadow transition-all duration-150 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"></div>
            ) : (
              <>
                <Save size={16} />
                <span>{isEditMode ? 'Update Details' : 'Register Student'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
