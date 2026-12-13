import React from "react";
import { useApp } from "../../context/AppContext";
import { Link, useLocation } from "react-router-dom";
import { CircleQuestionMark, ClockIcon, FolderIcon, LayoutGrid, Settings, TrashIcon, UserIcon } from "lucide-react";
import { ProgressBar } from "../ui/ProgressBar";
import { formatBytes } from "../../utils/drive";

const Sidebar = ({ isMobileOpen, setIsMobileOpen }) => {
    const { user } = useApp();
    const location = useLocation();

    const storage_used = Number(user?.storage_used ?? 0);
    const storage_limit = Number(user?.storage_limit ?? 1073741824); // 1GB

    const used_percentage =
        storage_limit > 0
            ? Math.min(100, Math.round((storage_used / storage_limit) * 100))
            : 0;

    const navItems = [
        { label: "Overview", path: "/dashboard", icon: LayoutGrid },
        { label: "My Files", path: "/myfiles", icon: FolderIcon },
        { label: "Shared Files", path: "/shared", icon: UserIcon },
        { label: "Recent", path: "/recent", icon: ClockIcon },
        { label: "Trash", path: "/trash", icon: TrashIcon },
    ];
    const utilityItems = [
        { label: "Settings", path: "/settings", icon: Settings },
        { label: "Help & support", path: "/help", icon: CircleQuestionMark },
    ];

    return (
        <>
            {/* Mobile Overlay backdrop */}

            {isMobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-xs md:hidden"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            <aside
                className={`fixed top-0 left-0 bottom-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-300 md:translate-x-0 ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}`}
            >
                {/* Brand Logo Header */}
                <div className="flex items-center gap-3 px-6 py-5 ">
                    <img src="/logo.svg" alt="logo" className="size-8 rounded-lg" />
                    <div>
                        <h1 className="text-md font-medium uppercase text-slate-800">
                            OpenBox
                        </h1>
                        <p className="text-xs text-slate-500 tracking-wider font-medium uppercase">
                            Cloud Storage
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3 mx-6 my-6">
                    <div className="bg-brand-500/20 p-1 rounded-md">
                        <LayoutGrid className="text-brand-500 size-6" />
                    </div>
                    <div className="flex flex-col justify-center">
                        <h1 className="text-sm font-semibold">{user?.workspace_name || "Personal"}</h1>
                        <h3 className="text-xs text-slate-400">Workspace</h3>
                    </div>
                </div>

                <h1 className="text-[12px] mx-5 tracking-wider text-slate-400 m-1 ">WORKSPACE</h1>
                {/* Navigation Links */}
                <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive =
                            location.pathname === item.path ||
                            location.pathname.startsWith(`${item.path}/`);
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setIsMobileOpen(false)}
                                className={`flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium transition-all ${isActive ? "bg-brand-100  text-brand-700 rounded-md" : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"}`}
                            >
                                <Icon
                                    className={`size-4.5 ${isActive ? "text-brand-700" : "text-slate-500"}`}
                                />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Storage Usage Widget */}
                <div className="p-4 border-t border-slate-200 bg-slate-50">
                    <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                        <span>Storage</span>
                        <span>{used_percentage}%</span>
                    </div>
                    <ProgressBar progress={used_percentage} />
                    <p className="mb-3 mt-2 text-xs text-slate-500">
                        {formatBytes(storage_used)} of {formatBytes(storage_limit)} used
                    </p>
                    {utilityItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setIsMobileOpen(false)}
                                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition ${isActive ? "bg-brand-100 font-medium text-brand-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}
                            >
                                <Icon className={`size-4.5 ${isActive ? "text-brand-700" : "text-slate-500"}`} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </div>
            </aside>
        </>
    );
};

export default Sidebar;
