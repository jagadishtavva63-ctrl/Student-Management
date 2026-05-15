import React, { useState, useEffect, useContext } from 'react';
import { Download, Activity, FileText, CreditCard } from 'lucide-react';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [stats, setStats] = useState({
    my_pending_fees: 0,
    my_attendance_percentage: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await api.get('/dashboard/stats');
        setStats(res.data);
      } catch (error) {
        console.error('Error fetching stats', error);
      }
    };
    fetchStats();
  }, []);

  const downloadIdCard = async () => {
    try {
      const res = await api.get(`/utils/id-card/${user.student_id}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'ID_Card.pdf');
      document.body.appendChild(link);
      link.click();
      toast.success('ID Card downloaded successfully');
    } catch (error) {
      toast.error('Failed to download ID card');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-brand-600 rounded-2xl p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-8 -mt-8 w-64 h-64 rounded-full bg-white opacity-10"></div>
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Welcome back, Student!</h1>
          <p className="text-brand-100">Here's your academic overview for this semester.</p>
          
          <button 
            onClick={downloadIdCard}
            className="mt-6 flex items-center gap-2 bg-white text-brand-600 px-4 py-2 rounded-lg font-medium hover:bg-brand-50 transition-colors"
          >
            <Download size={18} />
            Download ID Card
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow">
          <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center mb-4">
            <Activity size={32} />
          </div>
          <h3 className="text-gray-500 text-sm font-medium mb-1">Attendance</h3>
          <p className="text-3xl font-bold text-gray-900">{stats.my_attendance_percentage}%</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow">
          <div className="w-16 h-16 rounded-full bg-red-50 text-red-500 flex items-center justify-center mb-4">
            <CreditCard size={32} />
          </div>
          <h3 className="text-gray-500 text-sm font-medium mb-1">Pending Fees</h3>
          <p className="text-3xl font-bold text-gray-900">${stats.my_pending_fees}</p>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex flex-col items-center justify-center text-center hover:shadow-md transition-shadow">
          <div className="w-16 h-16 rounded-full bg-green-50 text-green-500 flex items-center justify-center mb-4">
            <FileText size={32} />
          </div>
          <h3 className="text-gray-500 text-sm font-medium mb-1">Latest Grade</h3>
          <p className="text-3xl font-bold text-gray-900">A</p>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
