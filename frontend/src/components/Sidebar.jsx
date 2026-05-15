import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, UserCheck, FileText, CreditCard, X } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = ({ sidebarOpen, setSidebarOpen }) => {
  const { user } = useContext(AuthContext);

  const adminLinks = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Students', path: '/admin/students', icon: Users },
    { name: 'Attendance', path: '/admin/attendance', icon: UserCheck },
    { name: 'Marks', path: '/admin/marks', icon: FileText },
    { name: 'Fees', path: '/admin/fees', icon: CreditCard },
  ];

  const studentLinks = [
    { name: 'Dashboard', path: '/student', icon: LayoutDashboard },
    { name: 'My Profile', path: '/student/profile', icon: Users },
    { name: 'My Attendance', path: '/student/attendance', icon: UserCheck },
    { name: 'My Marks', path: '/student/marks', icon: FileText },
    { name: 'My Fees', path: '/student/fees', icon: CreditCard },
  ];

  const links = user?.role === 'admin' ? adminLinks : studentLinks;

  return (
    <>
      {/* Mobile overlay */}
      <div 
        className={`fixed inset-0 z-40 bg-gray-900/80 transition-opacity lg:hidden ${
          sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside
        className={`absolute left-0 top-0 z-50 flex h-screen w-72 flex-col overflow-y-hidden bg-brand-900 duration-300 ease-linear lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-6 py-5.5 lg:py-6.5">
          <div className="flex items-center gap-3 mt-4 mb-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500 text-white">
              <span className="text-xl font-bold">SMS</span>
            </div>
            <h1 className="text-xl font-bold text-white tracking-wide">EduManage</h1>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="block lg:hidden text-gray-300 hover:text-white"
          >
            <X size={24} />
          </button>
        </div>

        <div className="no-scrollbar flex flex-col overflow-y-auto duration-300 ease-linear mt-4">
          <nav className="mt-5 px-4 lg:mt-9 lg:px-6">
            <div>
              <h3 className="mb-4 ml-4 text-sm font-semibold text-brand-100 uppercase tracking-widest">
                Menu
              </h3>
              <ul className="mb-6 flex flex-col gap-1.5">
                {links.map((link) => {
                  const Icon = link.icon;
                  return (
                    <li key={link.name}>
                      <NavLink
                        to={link.path}
                        end={link.path === '/admin' || link.path === '/student'}
                        className={({ isActive }) =>
                          `group relative flex items-center gap-3 rounded-lg px-4 py-3 font-medium duration-300 ease-in-out ${
                            isActive
                              ? 'bg-brand-600 text-white shadow-lg'
                              : 'text-gray-300 hover:bg-brand-800 hover:text-white'
                          }`
                        }
                      >
                        <Icon size={20} />
                        {link.name}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          </nav>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
