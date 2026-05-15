import React, { useContext } from 'react';
import { Menu, Bell, LogOut, User } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Navbar = ({ sidebarOpen, setSidebarOpen }) => {
  const { user, logout } = useContext(AuthContext);

  return (
    <header className="sticky top-0 z-30 flex w-full bg-white shadow-sm dark:bg-boxdark dark:drop-shadow-none">
      <div className="flex flex-grow items-center justify-between px-4 py-4 shadow-2 md:px-6 2xl:px-11">
        <div className="flex items-center gap-2 sm:gap-4 lg:hidden">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="z-50 block rounded-sm border border-gray-200 bg-white p-1.5 shadow-sm lg:hidden"
          >
            <Menu size={20} />
          </button>
        </div>

        <div className="hidden sm:block">
          {/* Add global search here later if needed */}
        </div>

        <div className="flex items-center gap-3 2xsm:gap-7 ml-auto">
          <ul className="flex items-center gap-2 2xsm:gap-4">
            <li>
              <button className="relative flex h-8.5 w-8.5 items-center justify-center rounded-full border-[0.5px] border-gray-200 bg-gray-100 hover:text-brand-500 p-2">
                <Bell size={20} />
                <span className="absolute -top-0.5 right-0 z-1 h-2 w-2 rounded-full bg-red-500"></span>
              </button>
            </li>
          </ul>

          <div className="flex items-center gap-4">
            <div className="hidden text-right lg:block">
              <span className="block text-sm font-medium text-gray-900">
                {user?.email}
              </span>
              <span className="block text-xs font-medium text-gray-500 capitalize">
                {user?.role}
              </span>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-600">
              <User size={20} />
            </div>

            <button
              onClick={logout}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-red-500"
            >
              <LogOut size={18} />
              <span className="hidden sm:block">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
