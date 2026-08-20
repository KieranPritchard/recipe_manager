import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
    Home,   
    ChevronLeft, 
    ChevronRight,
    LogOut, 
    User,
    List
} from 'lucide-react';


interface NavItem {
    label: string;
    path: string;
    icon: React.ElementType;
}

const navItems: NavItem[] = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Shopping List', path: '/analytics', icon: List },
    { label: 'User', path: "", icon: User },
];

export const Sidebar: React.FC = () => {
    const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

    const toggleSidebar = () => {
        setIsCollapsed((prev) => !prev);
    };

    return (
        <aside
            className={`relative h-screen bg-emerald-950 text-emerald-100 transition-all duration-300 ease-in-out flex flex-col justify-between p-4 ${
                isCollapsed ? 'w-20' : 'w-64'
            }`}
        >
            {/* Top Section: Header & Toggle Button */}
            <div>
                <div className="flex items-center justify-between mb-8 px-2">
                    {!isCollapsed && (
                        <span className="text-xl font-bold tracking-wide text-emerald-50">
                            MyApp
                        </span>
                    )}
                    <button
                        onClick={toggleSidebar}
                        aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
                        className="p-1.5 rounded-lg bg-emerald-900/60 hover:bg-emerald-900 text-emerald-300 hover:text-emerald-100 transition-colors ml-auto"
                    >
                        {isCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
                    </button>
                </div>

                {/* Navigation Links */}
                <nav className="space-y-1.5">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                className={({ isActive }) =>
                                    `flex items-center gap-4 px-3 py-2.5 rounded-lg font-medium transition-colors ${
                                        isActive
                                            ? 'bg-emerald-600 text-white shadow-sm'
                                            : 'text-emerald-300/80 hover:bg-emerald-900/50 hover:text-emerald-100'
                                    }`
                                }
                            >
                                <Icon size={22} className="shrink-0" />
                                {!isCollapsed && (
                                    <span className="truncate transition-opacity duration-200">
                                        {item.label}
                                    </span>
                                )}
                            </NavLink>
                        );
                    })}
                </nav>
            </div>

            {/* Bottom Section: Profile or Logout */}
            <div className="border-t border-emerald-900/80 pt-4">
                <button
                    onClick={() => console.log('Logout clicked')}
                    className="w-full flex items-center gap-4 px-3 py-2.5 rounded-lg text-emerald-300/80 hover:bg-red-500/10 hover:text-red-400 transition-colors"
                >
                    <LogOut size={22} className="shrink-0" />
                    {!isCollapsed && <span className="font-medium truncate">Logout</span>}
                </button>
            </div>
        </aside>
    );
};