
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    Activity,
    Bell,
    Building2,
    ChevronDown,
    FileBarChart,
    FlaskConical,
    LayoutDashboard,
    LogOut,
    Menu,
    Receipt,
    ScanLine,
    Settings,
    ShieldCheck,
    Users,
    UserRound,
    X,
    BarChart3,
} from "lucide-react";
import toast from "react-hot-toast";
import { getDemoSession, logoutDemo, type DemoSession } from "@/lib/demo-auth";

const navigation = [
    {
        label: "Overview",
        href: "/admin",
        icon: LayoutDashboard,
        section: "WORKSPACE",
    },
    {
        label: "Patients",
        href: "/admin/patients",
        icon: Users,
    },
    {
        label: "Billing & Payments",
        href: "/admin/billing",
        icon: Receipt,
    },
    {
        label: "Laboratory",
        href: "/admin/laboratory",
        icon: FlaskConical,
    },
    {
        label: "Imaging",
        href: "/admin/imaging",
        icon: ScanLine,
    },
    {
        label: "CRM & Referrals",
        href: "/admin/crm",
        icon: UserRound,
        section: "MANAGEMENT",
    },
    {
        label: "Branches",
        href: "/admin/branches",
        icon: Building2,
    },
    {
        label: "Reports & Analytics",
        icon: BarChart3,
        href: "/admin/reports",
    },
    {
        label: "Administration",
        icon: Settings,
        href: "/admin/administration",
    }
];

function getPageTitle(pathname: string) {
    const page = navigation.find((item) => item.href === pathname);
    return page?.label === "Overview" ? "Dashboard Overview" : page?.label ?? "Unilab CRM";
}

export default function AdminLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const pathname = usePathname();
    const router = useRouter();

    const [session, setSession] = useState<DemoSession | null>(null);
    const [checkingSession, setCheckingSession] = useState(true);
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

    useEffect(() => {
        const currentSession = getDemoSession();

        if (!currentSession) {
            router.replace("/");
            return;
        }

        setSession(currentSession);
        setCheckingSession(false);
    }, [router]);

    useEffect(() => {
        setMobileSidebarOpen(false);
    }, [pathname]);

    const handleLogout = () => {
        logoutDemo();
        toast.success("You have been signed out.");
        router.replace("/");
    };

    if (checkingSession || !session) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#081522] text-slate-300">
                <div className="flex flex-col items-center gap-3">
                    <div className="h-9 w-9 animate-spin rounded-full border-2 border-teal-400 border-t-transparent" />
                    <p className="text-sm">Loading Unilab CRM...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#081522] text-slate-100">
            {mobileSidebarOpen && (
                <button
                    type="button"
                    aria-label="Close sidebar"
                    onClick={() => setMobileSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-black/60 lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-white/[0.07] bg-[#0b1b2a] transition-transform duration-300 lg:translate-x-0 ${mobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="flex h-[82px] items-center justify-between border-b border-white/[0.07] px-6">
                    <Link href="/admin" className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400 text-[#06202a]">
                            <Activity size={22} strokeWidth={2.5} />
                        </div>
                        <div>
                            <p className="text-lg font-bold tracking-[0.12em] text-white">
                                UNILAB
                            </p>
                            <p className="text-[10px] tracking-[0.16em] text-slate-500">
                                DIAGNOSTIC SERVICES
                            </p>
                        </div>
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMobileSidebarOpen(false)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
                        aria-label="Close menu"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="border-b border-white/[0.07] px-5 py-5">
                    <div className="rounded-xl border border-teal-400/15 bg-teal-400/[0.06] p-3">
                        <div className="flex items-center gap-3">
                            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-400/15 text-teal-300">
                                <ShieldCheck size={19} />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-teal-200">
                                    Admin Workspace
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-500">
                                    Demo environment
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-5">
                    {navigation.map((item) => {
                        const Icon = item.icon;
                        const active =
                            item.href === "/admin"
                                ? pathname === "/admin"
                                : pathname.startsWith(item.href);

                        return (
                            <div key={item.href}>
                                {item.section && (
                                    <p className="mb-3 mt-4 px-3 text-[10px] font-semibold tracking-[0.18em] text-slate-600 first:mt-0">
                                        {item.section}
                                    </p>
                                )}

                                <Link
                                    href={item.href}
                                    onClick={() => setMobileSidebarOpen(false)}
                                    className={`group flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-medium transition ${active
                                        ? "bg-teal-400 text-[#06202a] shadow-lg shadow-teal-950/20"
                                        : "text-slate-400 hover:bg-white/[0.05] hover:text-white"
                                        }`}
                                >
                                    <Icon size={18} />
                                    <span>{item.label}</span>
                                    {active && (
                                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#06202a]" />
                                    )}
                                </Link>
                            </div>
                        );
                    })}
                </nav>

                <div className="border-t border-white/[0.07] p-4">
                    <div className="flex items-center gap-3 rounded-xl bg-white/[0.035] p-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-400/15 text-sm font-bold text-amber-300">
                            {session.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold text-white">
                                {session.name}
                            </p>
                            <p className="mt-1 text-[10px] text-slate-500">Super Admin</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            title="Sign out"
                            className="rounded-lg p-2 text-slate-500 transition hover:bg-red-400/10 hover:text-red-300"
                        >
                            <LogOut size={17} />
                        </button>
                    </div>
                </div>
            </aside>

            <div className="min-h-screen lg:pl-[270px]">
                <header className="sticky top-0 z-30 flex h-[82px] items-center justify-between border-b border-white/[0.07] bg-[#0b1b2a]/95 px-4 backdrop-blur-xl sm:px-7">
                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileSidebarOpen(true)}
                            className="rounded-xl border border-white/10 p-2 text-slate-300 hover:bg-white/5 lg:hidden"
                            aria-label="Open menu"
                        >
                            <Menu size={20} />
                        </button>

                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white sm:text-base">
                                {getPageTitle(pathname)}
                            </p>
                            <p className="mt-1 hidden text-[11px] text-slate-500 sm:block">
                                Unilab Medical Diagnostic Services
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-4">
                        <div className="hidden rounded-full border border-emerald-400/15 bg-emerald-400/[0.06] px-3 py-1.5 sm:flex sm:items-center sm:gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            <span className="text-[10px] font-medium text-emerald-300">
                                Demo Mode
                            </span>
                        </div>

                        <button
                            type="button"
                            aria-label="Notifications"
                            onClick={() => toast("No new notifications in this demo.")}
                            className="relative rounded-xl border border-white/10 p-2.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
                        >
                            <Bell size={18} />
                            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-amber-400" />
                        </button>

                        <div className="hidden h-8 w-px bg-white/10 sm:block" />

                        <div className="hidden items-center gap-2 sm:flex">
                            <div className="text-right">
                                <p className="text-xs font-semibold text-white">
                                    {session.name}
                                </p>
                                <p className="mt-0.5 text-[10px] text-slate-500">
                                    Super Admin
                                </p>
                            </div>
                            <ChevronDown size={15} className="text-slate-500" />
                        </div>

                        <button
                            type="button"
                            onClick={handleLogout}
                            className="rounded-xl border border-white/10 p-2.5 text-slate-400 transition hover:border-red-400/20 hover:bg-red-400/10 hover:text-red-300 sm:hidden"
                            aria-label="Sign out"
                        >
                            <LogOut size={17} />
                        </button>
                    </div>
                </header>

                <main className="mx-auto w-full max-w-[1600px] p-4 sm:p-7 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
