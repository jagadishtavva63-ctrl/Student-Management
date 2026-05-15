import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const Fees = () => {
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    student_id: '',
    amount_due: '',
    amount_paid: '0',
    due_date: '',
    status: 'Pending'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, feesRes] = await Promise.all([
        api.get('/students'),
        api.get('/fees')
      ]);
      setStudents(studentsRes.data.students || []);
      setRecords(feesRes.data || []);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await api.post('/fees', {
        ...formData,
        amount_due: parseFloat(formData.amount_due),
        amount_paid: parseFloat(formData.amount_paid)
      });
      toast.success('Fee record added successfully!');
      setFormData({ ...formData, amount_due: '', amount_paid: '0', due_date: '', status: 'Pending' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add fee record');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStudentName = (id) => {
    const student = students.find(s => s.id === id);
    return student ? `${student.first_name} ${student.last_name}` : 'Unknown';
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Add Fee Record</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Student</label>
            <select name="student_id" required value={formData.student_id} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500">
              <option value="">Select Student...</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.roll_number} - {s.first_name} {s.last_name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount Due ($)</label>
            <input type="number" step="0.01" name="amount_due" required value={formData.amount_due} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount Paid ($)</label>
            <input type="number" step="0.01" name="amount_paid" required value={formData.amount_paid} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
            <input type="date" name="due_date" required value={formData.due_date} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select name="status" required value={formData.status} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500">
              <option value="Pending">Pending</option>
              <option value="Partial">Partial</option>
              <option value="Paid">Paid</option>
            </select>
          </div>
          <div className="flex justify-end">
            <button type="submit" disabled={isSubmitting} className="w-full px-6 py-2 text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition-colors disabled:opacity-50">
              {isSubmitting ? 'Saving...' : 'Save Record'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Fee Records</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-500">
            <thead className="bg-gray-50 text-xs uppercase text-gray-700">
              <tr>
                <th className="px-6 py-4 rounded-tl-lg">Student</th>
                <th className="px-6 py-4">Amount Due</th>
                <th className="px-6 py-4">Amount Paid</th>
                <th className="px-6 py-4">Due Date</th>
                <th className="px-6 py-4 rounded-tr-lg">Status</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="5" className="px-6 py-4 text-center">Loading...</td></tr>
              ) : records.length === 0 ? (
                <tr><td colSpan="5" className="px-6 py-4 text-center">No records found.</td></tr>
              ) : (
                records.map((record) => (
                  <tr key={record.id} className="border-b bg-white">
                    <td className="px-6 py-4 font-medium text-gray-900">{getStudentName(record.student_id)}</td>
                    <td className="px-6 py-4">${record.amount_due}</td>
                    <td className="px-6 py-4">${record.amount_paid}</td>
                    <td className="px-6 py-4">{record.due_date}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        record.status === 'Paid' ? 'bg-green-100 text-green-800' : 
                        record.status === 'Pending' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {record.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Fees;
