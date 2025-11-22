import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, FileText, Package, Settings, LogOut } from 'lucide-react';
import clsx from 'clsx';

const Sidebar = () => {
    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: Users, label: 'Policy Management', path: '/policies' },
        { icon: FileText, label: 'Finance & Invoicing', path: '/finance' },
        { icon: Package, label: 'Stock Management', path: '/stock' },
    ];

    return (
        <aside className="w-64 bg-primary-950 text-white flex flex-col h-screen fixed left-0 top-0 z-20 border-r border-primary-900">
            <div className="p-6 border-b border-primary-900">
                <div className="flex items-center gap-3">
                    <img src="/logo.png" alt="Thusanang Logo" className="w-12 h-12 object-contain" />
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-tight leading-tight">Thusanang</h1>
                        <p className="text-[10px] text-primary-300 uppercase tracking-wider">Funeral Services</p>
                    </div>
                </div>
                <p className="text-[10px] text-secondary-400 mt-3 italic text-center border-t border-primary-900/50 pt-2">
                    Respectful • Professional • Dignified
                </p>
            </div>

            <nav className="flex-1 py-6 px-3 space-y-1">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            clsx(
                                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group',
                                isActive
                                    ? 'bg-primary-800 text-white shadow-md shadow-primary-900/20'
                                    : 'text-primary-300 hover:bg-primary-900/50 hover:text-white'
                            )
                        }
                    >
                        <item.icon size={20} className="group-hover:scale-105 transition-transform" />
                        <span className="font-medium">{item.label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-primary-900">
                <button className="flex items-center gap-3 px-3 py-2.5 w-full text-primary-300 hover:bg-primary-900/50 hover:text-white rounded-lg transition-colors">
                    <Settings size={20} />
                    <span className="font-medium">Settings</span>
                </button>
                <button className="flex items-center gap-3 px-3 py-2.5 w-full text-brand-red hover:bg-brand-red/10 rounded-lg transition-colors mt-1">
                    <LogOut size={20} />
                    <span className="font-medium">Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
