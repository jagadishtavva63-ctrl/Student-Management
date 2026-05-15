import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';

const Marks = () => {
  const [students, setStudents] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    student_id: '',
    semester: '',
    subject: '',
    marks_obtained: '',
    total_marks: '',
    grade: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [studentsRes, marksRes] = await Promise.all([
        api.get('/students'),
        api.get('/marks')
      ]);
      setStudents(studentsRes.data.students || []);
      setRecords(marksRes.data || []);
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
      await api.post('/marks', {
        ...formData,
        marks_obtained: parseFloat(formData.marks_obtained),
        total_marks: parseFloat(formData.total_marks),
        semester: parseInt(formData.semester)
      });
      toast.success('Marks added successfully!');
      setFormData({ ...formData, subject: '', marks_obtained: '', total_marks: '', grade: '' });
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add marks');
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
        <h2 className="text-xl font-bold text-gray-800 mb-4">Add Student Marks</h2>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Semester</label>
            <input type="number" name="semester" required value={formData.semester} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
            <input type="text" name="subject" required value={formData.subject} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Marks Obtained</label>
            <input type="number" step="0.1" name="marks_obtained" required value={formData.marks_obtained} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Total Marks</label>
            <input type="number" step="0.1" name="total_marks" required value={formData.total_marks} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Grade</label>
            <input type="text" name="grade" value={formData.grade} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-brand-500 focus:border-brand-500" />
          </div>
          <div className="md:col-span-3 flex justify-end">
            <button type="submit" disabled={isSubmitting} className="px-6 py-2 text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition-colors disabled:opacity-50">
              {isSubmitting ? 'Saving...' : 'Save Marks'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Marks Records</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-500">
            <thead className="bg-gray-50 text-xs uppercase text-gray-700">
              <tr>
                <th className="px-6 py-4 rounded-tl-lg">Student</th>
                <th className="px-6 py-4">Sem</th>
                <th className="px-6 py-4">Subject</th>
                <th className="px-6 py-4">Marks</th>
                <th className="px-6 py-4 rounded-tr-lg">Grade</th>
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
                    <td className="px-6 py-4">{record.semester}</td>
                    <td className="px-6 py-4">{record.subject}</td>
                    <td className="px-6 py-4">{record.marks_obtained} / {record.total_marks}</td>
                    <td className="px-6 py-4 font-bold text-gray-800">{record.grade}</td>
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

export default Marks;
