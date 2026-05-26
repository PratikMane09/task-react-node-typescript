import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Edit2, Trash2, Search, Users, RefreshCw, AlertTriangle } from 'lucide-react';
import { decrypt } from '../utils/crypto';

interface StudentListProps {
  onEditStudent: (student: any) => void;
  refreshTrigger: number;
  onRefresh: () => void;
}

export const StudentList: React.FC<StudentListProps> = ({ onEditStudent, refreshTrigger, onRefresh }) => {
  const [students, setStudents] = useState<any[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchStudents = async () => {
    setIsLoading(true);
    setError('');
    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/students`);
      
      const decryptedData = response.data.map((student: any) => ({
        _id: student._id,
        fullName: decrypt(student.fullName),
        email: decrypt(student.email),
        phoneNumber: decrypt(student.phoneNumber),
        dateOfBirth: decrypt(student.dateOfBirth),
        gender: decrypt(student.gender),
        address: decrypt(student.address),
        courseEnrolled: decrypt(student.courseEnrolled),
      }));

      setStudents(decryptedData);
      setFilteredStudents(decryptedData);
    } catch (err: any) {
      console.error('Error fetching students:', err);
      setError('Failed to load students list. Check backend connectivity.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [refreshTrigger]);

  useEffect(() => {
    if (!searchQuery) {
      setFilteredStudents(students);
    } else {
      const query = searchQuery.toLowerCase();
      const filtered = students.filter(
        (s) =>
          s.fullName.toLowerCase().includes(query) ||
          s.email.toLowerCase().includes(query) ||
          s.courseEnrolled.toLowerCase().includes(query)
      );
      setFilteredStudents(filtered);
    }
  }, [searchQuery, students]);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this student registration?')) return;

    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/student/${id}`);
      onRefresh();
    } catch (err) {
      console.error('Error deleting student:', err);
      alert('Failed to delete student.');
    }
  };

  return (
    <div className="w-full">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-slate-100 rounded-xl text-slate-800">
            <Users size={20} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Enrolled Students</h3>
            <p className="text-slate-500 text-xs mt-0.5">Secure ledger record logs</p>
          </div>
          <span className="ml-2 px-2.5 py-0.5 bg-slate-900 text-white rounded-full text-xs font-semibold">
            {students.length}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
              <Search size={16} />
            </span>
            <input
              type="text"
              placeholder="Search name, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-950/10 focus:border-slate-950 transition-all w-60"
            />
          </div>

          <button
            onClick={fetchStudents}
            disabled={isLoading}
            className="p-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 rounded-xl transition-all disabled:opacity-50 cursor-pointer"
            title="Refresh List"
            type="button"
          >
            <RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm mb-4">
          <AlertTriangle size={18} className="shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <div className="w-9 h-9 border-3 border-slate-200 border-t-slate-900 rounded-full animate-spin"></div>
          <p className="text-slate-500 text-sm font-medium">Decrypting secure ledger logs...</p>
        </div>
      ) : filteredStudents.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
          <Users size={48} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-900 font-bold text-base">No student records found</p>
          <p className="text-slate-500 text-xs mt-1">Try expanding your search or registering a new student.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full divide-y divide-slate-200 text-left">
            <thead className="bg-slate-50 text-slate-700 text-xs font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4 font-semibold">Full Name</th>
                <th className="py-3.5 px-4 font-semibold">Email</th>
                <th className="py-3.5 px-4 font-semibold">Phone</th>
                <th className="py-3.5 px-4 font-semibold">D.O.B</th>
                <th className="py-3.5 px-4 font-semibold">Gender</th>
                <th className="py-3.5 px-4 font-semibold">Course Enrolled</th>
                <th className="py-3.5 px-4 font-semibold">Address</th>
                <th className="py-3.5 px-4 font-semibold text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-800">
              {filteredStudents.map((s) => (
                <tr key={s._id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-4 px-4 font-bold text-slate-950 whitespace-nowrap">{s.fullName}</td>
                  <td className="py-4 px-4 whitespace-nowrap text-slate-600">{s.email}</td>
                  <td className="py-4 px-4 whitespace-nowrap text-slate-600">{s.phoneNumber}</td>
                  <td className="py-4 px-4 whitespace-nowrap text-slate-600">
                    {s.dateOfBirth ? new Date(s.dateOfBirth).toLocaleDateString('en-IN') : '-'}
                  </td>
                  <td className="py-4 px-4 text-slate-600">{s.gender}</td>
                  <td className="py-4 px-4 whitespace-nowrap text-slate-600">{s.courseEnrolled}</td>
                  <td className="py-4 px-4 max-w-xs truncate text-slate-500" title={s.address}>{s.address}</td>
                  <td className="py-4 px-4 text-center whitespace-nowrap">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => onEditStudent(s)}
                        className="p-2 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-950 rounded-xl transition-all cursor-pointer"
                        title="Edit Details"
                        type="button"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => handleDelete(s._id)}
                        className="p-2 border border-red-200 bg-white hover:bg-red-50 text-red-600 hover:text-red-700 rounded-xl transition-all cursor-pointer"
                        title="Delete Student"
                        type="button"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
