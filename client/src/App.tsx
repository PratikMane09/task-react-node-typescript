import { useState } from 'react';
import { LoginForm } from './components/LoginForm';
import { StudentForm } from './components/StudentForm';
import { StudentList } from './components/StudentList';
import { GraduationCap, LogOut, PlusCircle, X, LogIn, UserPlus } from 'lucide-react';
import { decrypt } from './utils/crypto';
import './index.css';

type AuthTab = 'login' | 'register';

function App() {
  const [authTab, setAuthTab] = useState<AuthTab>('login');
  const [loggedInStudent, setLoggedInStudent] = useState<any | null>(null);
  const [showStudentForm, setShowStudentForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState<any | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleLoginSuccess = (studentData: any) => {
    setLoggedInStudent({
      ...studentData,
      fullName: decrypt(studentData.fullName),
      email: decrypt(studentData.email),
    });
  };

  const handleRegisterSuccess = () => {
    setAuthTab('login');
  };

  const handleLogout = () => {
    setLoggedInStudent(null);
    setShowStudentForm(false);
    setEditingStudent(null);
    setAuthTab('login');
  };

  const handleEditStudent = (student: any) => {
    setEditingStudent(student);
    setShowStudentForm(true);
  };

  const handleFormSuccess = () => {
    setShowStudentForm(false);
    setEditingStudent(null);
    setRefreshTrigger(prev => prev + 1);
  };

  const handleFormCancel = () => {
    setShowStudentForm(false);
    setEditingStudent(null);
  };

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  if (!loggedInStudent) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-6 font-sans text-slate-800">
        
        <div className="mb-6 text-center">
          <div className="inline-flex p-3 bg-slate-950 text-white rounded-2xl mb-3 shadow-sm">
            <GraduationCap size={28} />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">StudentVault</h1>
          <p className="text-slate-500 text-xs font-bold mt-0.5 tracking-wider uppercase">Secure Student Vault</p>
        </div>

        <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-xl p-8 relative">
          
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/50 gap-1 mb-6">
            <button
              onClick={() => setAuthTab('login')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-semibold text-sm transition-all cursor-pointer ${
                authTab === 'login'
                  ? 'bg-white text-slate-950 shadow-sm border border-slate-200/30'
                  : 'text-slate-500 hover:text-slate-950'
              }`}
              type="button"
            >
              <LogIn size={15} />
              <span>Sign In</span>
            </button>
            <button
              onClick={() => setAuthTab('register')}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-semibold text-sm transition-all cursor-pointer ${
                authTab === 'register'
                  ? 'bg-white text-slate-950 shadow-sm border border-slate-200/30'
                  : 'text-slate-500 hover:text-slate-950'
              }`}
              type="button"
            >
              <UserPlus size={15} />
              <span>Register</span>
            </button>
          </div>

          {authTab === 'login' ? (
            <LoginForm onLoginSuccess={handleLoginSuccess} />
          ) : (
            <StudentForm
              onSuccess={handleRegisterSuccess}
              onCancel={() => setAuthTab('login')}
              hideCancel={true}
            />
          )}

          <div className="border-t border-slate-100 mt-6 pt-5 text-center">
            {authTab === 'login' ? (
              <p className="text-slate-500 text-xs">
                Don't have an administrative account?{' '}
                <button
                  onClick={() => setAuthTab('register')}
                  className="text-slate-950 font-bold underline cursor-pointer hover:text-black"
                  style={{ background: 'none', border: 'none', padding: 0 }}
                  type="button"
                >
                  Register here
                </button>
              </p>
            ) : (
              <p className="text-slate-500 text-xs">
                Already have an account?{' '}
                <button
                  onClick={() => setAuthTab('login')}
                  className="text-slate-950 font-bold underline cursor-pointer hover:text-black"
                  style={{ background: 'none', border: 'none', padding: 0 }}
                  type="button"
                >
                  Sign in here
                </button>
              </p>
            )}
          </div>

        </div>

        <p className="text-slate-400 text-xs mt-8">
          © {new Date().getFullYear()} StudentVault Inc. All rights reserved.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-950 text-white rounded-xl flex items-center justify-center">
              <GraduationCap size={18} />
            </div>
            <div>
              <span className="text-slate-950 font-extrabold text-sm block tracking-tight leading-none">StudentVault</span>
              <p className="text-slate-500 text-[10px] font-bold tracking-wider uppercase mt-0.5">Dashboard</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <p className="text-slate-950 font-bold text-sm">{loggedInStudent.fullName}</p>
              <p className="text-slate-500 text-xs">{loggedInStudent.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 py-2 px-3 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-950 text-xs font-semibold rounded-xl transition-all cursor-pointer"
              type="button"
            >
              <LogOut size={13} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-200 pb-5 gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight">Student Ledger Vault</h2>
            <p className="text-slate-500 text-sm mt-0.5">Secure records management. Protected with dual-layer AES-256 security.</p>
          </div>
          <div className="flex-shrink-0">
            {!showStudentForm ? (
              <button
                onClick={() => { setEditingStudent(null); setShowStudentForm(true); }}
                className="flex items-center gap-2 py-2.5 px-4 bg-slate-950 hover:bg-slate-900 active:bg-black text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow transition-all duration-150 cursor-pointer"
                type="button"
              >
                <PlusCircle size={16} />
                <span>Add Record</span>
              </button>
            ) : (
              <button
                onClick={handleFormCancel}
                className="flex items-center gap-2 py-2.5 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-950 text-sm font-semibold rounded-xl transition-all cursor-pointer"
                type="button"
              >
                <X size={16} />
                <span>Close Form</span>
              </button>
            )}
          </div>
        </div>

        {showStudentForm && (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 animate-fade-in">
            <StudentForm
              student={editingStudent}
              onSuccess={handleFormSuccess}
              onCancel={handleFormCancel}
            />
          </div>
        )}

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 animate-fade-in">
          <StudentList
            onEditStudent={handleEditStudent}
            refreshTrigger={refreshTrigger}
            onRefresh={handleRefresh}
          />
        </div>

      </main>
    </div>
  );
}

export default App;
