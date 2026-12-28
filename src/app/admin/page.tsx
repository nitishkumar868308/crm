
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
    Activity,
    LayoutDashboard,
    Users,
    Receipt,
    FlaskConical,
    ScanLine,
    UserRound,
    Settings,
    Bell,
    Search,
    CalendarDays,
    TrendingUp,
    TrendingDown,
    ArrowUpRight,
    MoreHorizontal,
    Clock3,
    CheckCircle2,
    AlertCircle,
    LogOut,
    Menu,
    X,
    ChevronDown,
    FileText,
    Building2,
} from "lucide-react";
import toast from "react-hot-toast";
import { getDemoSession, logoutDemo } from "@/lib/demo-auth";
import Link from "next/link";

const navigation = [
    { label: "Overview", icon: LayoutDashboard, active: true, href: "#overview" },
    { label: "Patients", icon: Users, href: "/admin/patients" },
    { label: "Billing", icon: Receipt, href: "#billing" },
    { label: "Laboratory", icon: FlaskConical, href: "#laboratory" },
    { label: "Imaging", icon: ScanLine, href: "#imaging" },
    { label: "CRM & Referrals", icon: UserRound, href: "#crm" },
];

const statistics = [
    {
        title: "Total Patients",
        value: "2,486",
        change: "+12.8%",
        positive: true,
        description: "Compared to last month",
        icon: Users,
        iconColor: "text-cyan-400",
        iconBg: "bg-cyan-400/10",
    },
    {
        title: "Today's Revenue",
        value: "GH₵ 8,450",
        change: "+8.2%",
        positive: true,
        description: "Compared to yesterday",
        icon: Receipt,
        iconColor: "text-emerald-400",
        iconBg: "bg-emerald-400/10",
    },
    {
        title: "Pending Tests",
        value: "38",
        change: "-5.4%",
        positive: true,
        description: "Compared to yesterday",
        icon: FlaskConical,
        iconColor: "text-amber-400",
        iconBg: "bg-amber-400/10",
    },
    {
        title: "Pending Payments",
        value: "GH₵ 3,240",
        change: "+3.1%",
        positive: false,
        description: "Compared to last month",
        icon: Clock3,
        iconColor: "text-rose-400",
        iconBg: "bg-rose-400/10",
    },
];

const patients = [
    {
        id: "UNI-2026-001",
        name: "Ama Mensah",
        test: "Full Blood Count",
        date: "28 Dec 2026",
        status: "Completed",
        amount: "GH₵ 250",
    },
    {
        id: "UNI-2026-002",
        name: "Kwame Asante",
        test: "Liver Function Test",
        date: "28 Dec 2026",
        status: "Processing",
        amount: "GH₵ 420",
    },
    {
        id: "UNI-2026-003",
        name: "Abena Owusu",
        test: "Thyroid Profile",
        date: "28 Dec 2026",
        status: "Pending",
        amount: "GH₵ 350",
    },
    {
        id: "UNI-2026-004",
        name: "Kofi Boateng",
        test: "Lipid Profile",
        date: "27 Dec 2026",
        status: "Completed",
        amount: "GH₵ 300",
    },
    {
        id: "UNI-2026-005",
        name: "Akosua Addo",
        test: "Blood Sugar",
        date: "27 Dec 2026",
        status: "Processing",
        amount: "GH₵ 180",
    },
];

const activities = [
    {
        title: "New patient registered",
        description: "Ama Mensah · UNI-2026-001",
        time: "10 minutes ago",
        icon: Users,
        color: "text-cyan-400",
        bg: "bg-cyan-400/10",
    },
    {
        title: "Test results updated",
        description: "Full Blood Count · UNI-2026-001",
        time: "25 minutes ago",
        icon: FlaskConical,
        color: "text-emerald-400",
        bg: "bg-emerald-400/10",
    },
    {
        title: "Payment received",
        description: "GH₵ 420 · Kwame Asante",
        time: "40 minutes ago",
        icon: Receipt,
        color: "text-amber-400",
        bg: "bg-amber-400/10",
    },
    {
        title: "New referral received",
        description: "Kumasi Medical Centre",
        time: "1 hour ago",
        icon: Building2,
        color: "text-violet-400",
        bg: "bg-violet-400/10",
    },
];

function StatusBadge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        Completed: "bg-emerald-400/10 text-emerald-400",
        Processing: "bg-cyan-400/10 text-cyan-400",
        Pending: "bg-amber-400/10 text-amber-400",
    };

    return (
        <span
            className={`inline-flex items-center rounded-full px-3 py-1.5 text-[10px] font-semibold ${styles[status] || "bg-white/10 text-white"}`}
        >
            {status}
        </span>
    );
}

export default function AdminDashboard() {
    const router = useRouter();
    const [session, setSession] = useState<ReturnType<typeof getDemoSession>>(null);
    const [loading, setLoading] = useState(true);
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        const currentSession = getDemoSession();

        if (!currentSession) {
            router.replace("/");
            return;
        }

        setSession(currentSession);
        setLoading(false);
    }, [router]);

    const handleLogout = () => {
        logoutDemo();
        toast.success("You have been logged out.");
        router.replace("/");
    };

    if (loading || !session) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#081522]">
                <div className="flex flex-col items-center gap-4">
                    <Activity className="animate-pulse text-[#38d9cc]" size={38} />
                    <p className="text-xs tracking-widest text-slate-400">
                        LOADING WORKSPACE
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#081522] text-slate-100">

            {/* Mobile sidebar overlay */}
            {sidebarOpen && (
                <button
                    aria-label="Close sidebar"
                    onClick={() => setSidebarOpen(false)}
                    className="fixed inset-0 z-40 bg-black/60 lg:hidden"
                />
            )}


            {/* Main content */}
            <div className="min-h-screen lg:pl-[260px]">


                {/* Dashboard body */}
                <main id="overview" className="mx-auto max-w-[1600px] p-5 sm:p-8">

                    {/* Welcome section */}
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"
                    >
                        <div>
                            <p className="text-xs text-[#38d9cc]">
                                Sunday, 28 December 2026
                            </p>
                            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                                Good day, Administrator
                            </h1>
                            <p className="mt-2 text-xs text-slate-400">
                                Here is what's happening at your diagnostic centre today.
                            </p>
                        </div>

                        <button className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs text-slate-300 transition hover:bg-white/[0.08]">
                            <CalendarDays size={16} />
                            Today
                            <ChevronDown size={14} />
                        </button>
                    </motion.div>

                    {/* Statistics */}
                    <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {statistics.map((stat, index) => (
                            <motion.div
                                key={stat.title}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.08 }}
                                className="rounded-2xl border border-white/[0.07] bg-[#0d2030] p-5 transition hover:border-[#38d9cc]/20"
                            >
                                <div className="flex items-center justify-between">
                                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.iconBg} ${stat.iconColor}`}>
                                        <stat.icon size={21} />
                                    </div>
                                    <button aria-label={`More about ${stat.title}`} className="text-slate-600 hover:text-white">
                                        <MoreHorizontal size={20} />
                                    </button>
                                </div>

                                <p className="mt-5 text-xs text-slate-400">{stat.title}</p>
                                <h3 className="mt-2 text-2xl font-bold tracking-tight text-white">
                                    {stat.value}
                                </h3>

                                <div className="mt-4 flex flex-wrap items-center gap-2">
                                    <span className={`flex items-center gap-1 text-[10px] font-semibold ${stat.positive ? "text-emerald-400" : "text-rose-400"}`}>
                                        {stat.positive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
                                        {stat.change}
                                    </span>
                                    <span className="text-[9px] text-slate-500">
                                        {stat.description}
                                    </span>
                                </div>
                            </motion.div>
                        ))}
                    </section>

                    {/* Charts and activity */}
                    <section className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">

                        {/* Revenue chart placeholder */}
                        <div className="rounded-2xl border border-white/[0.07] bg-[#0d2030] p-5 sm:p-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <h3 className="text-sm font-semibold text-white">
                                        Revenue Overview
                                    </h3>
                                    <p className="mt-1 text-[10px] text-slate-500">
                                        Monthly revenue performance
                                    </p>
                                </div>

                                <button className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-[10px] text-slate-400">
                                    This year
                                    <ChevronDown size={13} />
                                </button>
                            </div>

                            <div className="mt-7">
                                <div className="flex items-end gap-3">
                                    <h2 className="text-3xl font-bold text-white">
                                        GH₵ 84,250
                                    </h2>
                                    <span className="mb-1 flex items-center gap-1 text-[10px] text-emerald-400">
                                        <TrendingUp size={13} />
                                        12.5%
                                    </span>
                                </div>
                                <p className="mt-1 text-[10px] text-slate-500">
                                    Total revenue · Demo figures
                                </p>
                            </div>

                            <div className="mt-8 flex h-44 items-end justify-between gap-2 border-b border-white/[0.07] pb-2">
                                {[
                                    { month: "Jan", height: "35%" },
                                    { month: "Feb", height: "48%" },
                                    { month: "Mar", height: "42%" },
                                    { month: "Apr", height: "65%" },
                                    { month: "May", height: "55%" },
                                    { month: "Jun", height: "75%" },
                                    { month: "Jul", height: "60%" },
                                    { month: "Aug", height: "88%" },
                                    { month: "Sep", height: "70%" },
                                    { month: "Oct", height: "95%" },
                                    { month: "Nov", height: "78%" },
                                    { month: "Dec", height: "100%" },
                                ].map((bar, index) => (
                                    <div key={bar.month} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                                        <motion.div
                                            initial={{ height: 0 }}
                                            animate={{ height: bar.height }}
                                            transition={{ duration: 0.8, delay: index * 0.04 }}
                                            className={`w-full max-w-7 rounded-t-md ${index === 11 ? "bg-gradient-to-t from-[#008f87] to-[#38d9cc]" : "bg-[#1d5961]/70 hover:bg-[#38d9cc]/60"}`}
                                        />
                                        <span className="text-[8px] text-slate-500">
                                            {bar.month}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Activity */}
                        <div className="rounded-2xl border border-white/[0.07] bg-[#0d2030] p-5 sm:p-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-sm font-semibold text-white">
                                        Recent Activity
                                    </h3>
                                    <p className="mt-1 text-[10px] text-slate-500">
                                        Latest workspace updates
                                    </p>
                                </div>
                                <button className="text-[10px] text-[#38d9cc]">
                                    View all
                                </button>
                            </div>

                            <div className="mt-6 space-y-5">
                                {activities.map((activity) => (
                                    <div key={activity.title} className="flex gap-3">
                                        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${activity.bg} ${activity.color}`}>
                                            <activity.icon size={17} />
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-medium text-slate-200">
                                                {activity.title}
                                            </p>
                                            <p className="mt-1 truncate text-[10px] text-slate-500">
                                                {activity.description}
                                            </p>
                                            <p className="mt-2 text-[9px] text-slate-600">
                                                {activity.time}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Patient table */}
                    <section id="patients" className="mt-6 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0d2030]">
                        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] p-5 sm:p-6">
                            <div>
                                <h3 className="text-sm font-semibold text-white">
                                    Recent Patient Registrations
                                </h3>
                                <p className="mt-1 text-[10px] text-slate-500">
                                    Latest registered patients and their test status
                                </p>
                            </div>

                            <button className="flex items-center gap-2 rounded-lg border border-[#38d9cc]/20 bg-[#00b8a9]/5 px-3 py-2 text-[10px] text-[#38d9cc] transition hover:bg-[#00b8a9]/10">
                                View patients
                                <ArrowUpRight size={14} />
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-left">
                                <thead>
                                    <tr className="border-b border-white/[0.07] text-[9px] font-semibold tracking-wider text-slate-500">
                                        <th className="px-6 py-4">PATIENT</th>
                                        <th className="px-6 py-4">PATIENT ID</th>
                                        <th className="px-6 py-4">INVESTIGATION</th>
                                        <th className="px-6 py-4">DATE</th>
                                        <th className="px-6 py-4">STATUS</th>
                                        <th className="px-6 py-4">AMOUNT</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {patients.map((patient) => (
                                        <tr
                                            key={patient.id}
                                            className="border-b border-white/[0.04] text-[11px] transition hover:bg-white/[0.025]"
                                        >
                                            <td className="px-6 py-4 font-semibold text-slate-200">
                                                {patient.name}
                                            </td>
                                            <td className="px-6 py-4 text-slate-500">
                                                {patient.id}
                                            </td>
                                            <td className="px-6 py-4 text-slate-400">
                                                {patient.test}
                                            </td>
                                            <td className="px-6 py-4 text-slate-400">
                                                {patient.date}
                                            </td>
                                            <td className="px-6 py-4">
                                                <StatusBadge status={patient.status} />
                                            </td>
                                            <td className="px-6 py-4 font-semibold text-slate-200">
                                                {patient.amount}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex items-center justify-between border-t border-white/[0.07] px-6 py-4">
                            <p className="text-[10px] text-slate-500">
                                Showing 5 sample records
                            </p>
                            <button className="text-[10px] text-[#38d9cc]">
                                View all patients
                            </button>
                        </div>
                    </section>

                    {/* Bottom status cards */}
                    <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
                        <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#0d2030] p-5">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-400">
                                <CheckCircle2 size={21} />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-white">Lab Operations</p>
                                <p className="mt-1 text-[10px] text-emerald-400">Demo status: Operational</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#0d2030] p-5">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-400/10 text-amber-400">
                                <AlertCircle size={21} />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-white">Pending Reports</p>
                                <p className="mt-1 text-[10px] text-amber-400">12 reports awaiting review</p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#0d2030] p-5">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-400">
                                <Activity size={21} />
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-white">System Status</p>
                                <p className="mt-1 text-[10px] text-cyan-400">Local demo environment</p>
                            </div>
                        </div>
                    </section>

                    <footer className="mt-10 flex flex-col justify-between gap-2 border-t border-white/[0.07] py-5 text-[9px] text-slate-600 sm:flex-row">
                        <span>© 2026 Unilab Medical Diagnostic Services</span>
                        <span>Local demonstration · Sample data only</span>
                    </footer>
                </main>
            </div>
        </div>
    );
}
