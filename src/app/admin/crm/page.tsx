
"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
    ArrowLeft, Plus, Search, Download, Users, UserRound,
    Building2, Hospital, CalendarDays, Eye, Pencil, Trash2,
    X, Filter, TrendingUp, CheckCircle2, CircleDot, Clock,
    Handshake, RefreshCw, ChevronDown,
} from "lucide-react";
import toast from "react-hot-toast";

type ReferralType = "DOCTOR" | "CLINIC" | "HOSPITAL" | "OTHER";
type ReferralStatus = "NEW" | "CONTACTED" | "CONVERTED" | "COMPLETED" | "LOST";

interface Referral {
    id: string;
    referrerType: ReferralType;
    referrerName: string;
    organization: string;
    contactPerson: string;
    phone: string;
    email: string;
    location: string;
    patientName: string;
    patientId: string;
    service: string;
    referralDate: string;
    status: ReferralStatus;
    assignedStaff: string;
    followUpDate: string;
    commission: string;
    notes: string;
    createdAt: string;
}

const STORAGE_KEY = "unilab-demo-referrals";

const initialReferrals: Referral[] = [
    {
        id: "REF-2026-001",
        referrerType: "DOCTOR",
        referrerName: "Dr. Ama Mensah",
        organization: "Kumasi Family Clinic",
        contactPerson: "Dr. Ama Mensah",
        phone: "+233 24 000 1001",
        email: "ama.mensah@example.com",
        location: "Adum, Kumasi",
        patientName: "Kwame Asare",
        patientId: "UNI-2026-001",
        service: "Full Blood Count",
        referralDate: "2026-12-22",
        status: "COMPLETED",
        assignedStaff: "Sarah Owusu",
        followUpDate: "",
        commission: "",
        notes: "Patient referred for routine blood investigation.",
        createdAt: new Date().toISOString(),
    },
    {
        id: "REF-2026-002",
        referrerType: "CLINIC",
        referrerName: "Kumasi Family Clinic",
        organization: "Kumasi Family Clinic",
        contactPerson: "Daniel Boateng",
        phone: "+233 24 000 1002",
        email: "contact@example.com",
        location: "Bantama, Kumasi",
        patientName: "Akosua Owusu",
        patientId: "UNI-2026-002",
        service: "Liver Function Test",
        referralDate: "2026-12-24",
        status: "CONVERTED",
        assignedStaff: "Michael Osei",
        followUpDate: "2026-12-30",
        commission: "",
        notes: "Patient has booked the investigation.",
        createdAt: new Date().toISOString(),
    },
    {
        id: "REF-2026-003",
        referrerType: "HOSPITAL",
        referrerName: "Ashanti Medical Centre",
        organization: "Ashanti Medical Centre",
        contactPerson: "Dr. Joseph Appiah",
        phone: "+233 24 000 1003",
        email: "info@example.com",
        location: "Kumasi",
        patientName: "Yaw Frimpong",
        patientId: "",
        service: "Ultrasound Scan",
        referralDate: "2026-12-26",
        status: "NEW",
        assignedStaff: "Sarah Owusu",
        followUpDate: "2026-12-29",
        commission: "",
        notes: "Contact patient to confirm appointment.",
        createdAt: new Date().toISOString(),
    },
    {
        id: "REF-2026-004",
        referrerType: "DOCTOR",
        referrerName: "Dr. Kofi Mensah",
        organization: "Independent Practitioner",
        contactPerson: "Dr. Kofi Mensah",
        phone: "+233 24 000 1004",
        email: "",
        location: "Asokwa, Kumasi",
        patientName: "Abena Yeboah",
        patientId: "",
        service: "Thyroid Function Test",
        referralDate: "2026-12-27",
        status: "CONTACTED",
        assignedStaff: "Michael Osei",
        followUpDate: "2026-12-31",
        commission: "",
        notes: "Patient contacted. Awaiting confirmation.",
        createdAt: new Date().toISOString(),
    },
];

const emptyForm: Omit<Referral, "id" | "createdAt"> = {
    referrerType: "DOCTOR",
    referrerName: "",
    organization: "",
    contactPerson: "",
    phone: "",
    email: "",
    location: "",
    patientName: "",
    patientId: "",
    service: "",
    referralDate: new Date().toISOString().slice(0, 10),
    status: "NEW",
    assignedStaff: "",
    followUpDate: "",
    commission: "",
    notes: "",
};

const statusStyles: Record<ReferralStatus, string> = {
    NEW: "bg-slate-700 text-slate-200",
    CONTACTED: "bg-amber-500/10 text-amber-400",
    CONVERTED: "bg-violet-500/10 text-violet-400",
    COMPLETED: "bg-emerald-500/10 text-emerald-400",
    LOST: "bg-rose-500/10 text-rose-400",
};

const statusLabels: Record<ReferralStatus, string> = {
    NEW: "New",
    CONTACTED: "Contacted",
    CONVERTED: "Converted",
    COMPLETED: "Completed",
    LOST: "Lost",
};

const inputClass =
    "w-full rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10";

const cardClass =
    "rounded-2xl border border-slate-800 bg-slate-900";

function formatDate(value: string) {
    if (!value) return "—";
    return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function generateId(items: Referral[]) {
    const year = new Date().getFullYear();
    const sequence = items.length + 1;
    return `REF-${year}-${String(sequence).padStart(3, "0")}`;
}

function Field({
    label,
    children,
}: {
    label: string;
    children: ReactNode;
}) {
    return (
        <label className="block min-w-0">
            <span className="mb-2 block text-sm font-medium text-slate-300">
                {label}
            </span>
            {children}
        </label>
    );
}

function StatusBadge({ status }: { status: ReferralStatus }) {
    return (
        <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}>
            {statusLabels[status]}
        </span>
    );
}

export default function CRMReferralsPage() {
    const [referrals, setReferrals] = useState<Referral[]>([]);
    const [ready, setReady] = useState(false);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [modal, setModal] = useState<"add" | "edit" | "view" | "delete" | null>(null);
    const [selected, setSelected] = useState<Referral | null>(null);
    const [form, setForm] = useState(emptyForm);

    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                setReferrals(JSON.parse(saved));
            } else {
                setReferrals(initialReferrals);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(initialReferrals));
            }
        } catch {
            setReferrals(initialReferrals);
        }
        setReady(true);
    }, []);

    useEffect(() => {
        if (ready) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(referrals));
        }
    }, [referrals, ready]);

    const filtered = useMemo(() => {
        const term = search.toLowerCase().trim();

        return referrals.filter((item) => {
            const values = [
                item.id,
                item.referrerName,
                item.organization,
                item.contactPerson,
                item.patientName,
                item.patientId,
                item.phone,
                item.service,
            ];

            const matchesSearch =
                !term || values.some((value) => value.toLowerCase().includes(term));

            const matchesStatus =
                statusFilter === "ALL" || item.status === statusFilter;

            const matchesType =
                typeFilter === "ALL" || item.referrerType === typeFilter;

            return matchesSearch && matchesStatus && matchesType;
        });
    }, [referrals, search, statusFilter, typeFilter]);

    const stats = useMemo(() => {
        const total = referrals.length;
        const converted = referrals.filter(
            (item) => item.status === "CONVERTED" || item.status === "COMPLETED"
        ).length;

        return {
            total,
            newCount: referrals.filter((item) => item.status === "NEW").length,
            active: referrals.filter(
                (item) => item.status === "CONTACTED" || item.status === "CONVERTED"
            ).length,
            completed: referrals.filter((item) => item.status === "COMPLETED").length,
            conversion: total ? Math.round((converted / total) * 100) : 0,
            partners: new Set(
                referrals.map((item) => item.referrerName.toLowerCase())
            ).size,
        };
    }, [referrals]);

    function openAdd() {
        setSelected(null);
        setForm({
            ...emptyForm,
            referralDate: new Date().toISOString().slice(0, 10),
        });
        setModal("add");
    }

    function openEdit(item: Referral) {
        setSelected(item);
        const { id, createdAt, ...values } = item;
        setForm(values);
        setModal("edit");
    }

    function openView(item: Referral) {
        setSelected(item);
        setModal("view");
    }

    function saveReferral(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (
            !form.referrerName.trim() ||
            !form.patientName.trim() ||
            !form.service.trim()
        ) {
            toast.error("Please fill in all required fields.");
            return;
        }

        if (
            form.phone.trim() &&
            !/^[+0-9\s()-]{7,20}$/.test(form.phone.trim())
        ) {
            toast.error("Please enter a valid contact number.");
            return;
        }

        if (modal === "edit" && selected) {
            setReferrals((current) =>
                current.map((item) =>
                    item.id === selected.id ? { ...item, ...form } : item
                )
            );
            toast.success("Referral updated successfully.");
        } else {
            const newReferral: Referral = {
                ...form,
                id: generateId(referrals),
                createdAt: new Date().toISOString(),
            };
            setReferrals((current) => [newReferral, ...current]);
            toast.success("New referral added successfully.");
        }

        setModal(null);
    }

    function deleteReferral() {
        if (!selected) return;

        setReferrals((current) =>
            current.filter((item) => item.id !== selected.id)
        );

        setModal(null);
        setSelected(null);
        toast.success("Referral deleted successfully.");
    }

    function updateStatus(item: Referral, status: ReferralStatus) {
        setReferrals((current) =>
            current.map((referral) =>
                referral.id === item.id ? { ...referral, status } : referral
            )
        );
        setSelected({ ...item, status });
        toast.success("Referral status updated.");
    }

    function exportCSV() {
        if (!filtered.length) {
            toast.error("No referral records to export.");
            return;
        }

        const columns: (keyof Referral)[] = [
            "id", "referrerType", "referrerName", "organization",
            "contactPerson", "phone", "email", "location",
            "patientName", "patientId", "service", "referralDate",
            "status", "assignedStaff", "followUpDate", "commission", "notes",
        ];

        const escapeCSV = (value: string) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`;

        const csv = [
            columns.join(","),
            ...filtered.map((item) =>
                columns.map((column) => escapeCSV(item[column])).join(",")
            ),
        ].join("\n");

        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "unilab-referrals.csv";
        link.click();
        URL.revokeObjectURL(url);

        toast.success("CSV exported successfully.");
    }

    const statsCards = [
        {
            label: "Total Referrals",
            value: stats.total,
            icon: Users,
            iconColor: "text-teal-400",
            iconBg: "bg-teal-500/10",
            note: "All recorded referrals",
        },
        {
            label: "New Referrals",
            value: stats.newCount,
            icon: CircleDot,
            iconColor: "text-sky-400",
            iconBg: "bg-sky-500/10",
            note: "Awaiting first contact",
        },
        {
            label: "Active Follow-ups",
            value: stats.active,
            icon: Clock,
            iconColor: "text-amber-400",
            iconBg: "bg-amber-500/10",
            note: "Contacted or converted",
        },
        {
            label: "Completed",
            value: stats.completed,
            icon: CheckCircle2,
            iconColor: "text-emerald-400",
            iconBg: "bg-emerald-500/10",
            note: `${stats.conversion}% converted/completed`,
        },
    ];

    if (!ready) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-950">
                <RefreshCw className="animate-spin text-teal-500" size={28} />
            </div>
        );
    }

    return (
        <div className="min-h-screen  text-white">
            <main className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-8">

                {/* PAGE HEADER */}
                <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-3 flex items-center gap-2 text-sm text-slate-400">
                            <Link
                                href="/admin"
                                className="inline-flex items-center gap-1 transition hover:text-teal-400"
                            >
                                <ArrowLeft size={15} /> Dashboard
                            </Link>
                            <span>/</span>
                            <span className="text-teal-400">CRM & Referrals</span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                            CRM & Referrals
                        </h1>
                        <p className="mt-1 text-sm text-slate-400">
                            Manage referral partners, patient referrals and follow-ups.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={exportCSV}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 text-sm font-semibold transition hover:bg-slate-800"
                        >
                            <Download size={17} /> Export CSV
                        </button>

                        <button
                            onClick={openAdd}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-600/20 transition hover:bg-teal-700"
                        >
                            <Plus size={18} /> Add Referral
                        </button>
                    </div>
                </div>

                {/* STATISTICS */}
                <section className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {statsCards.map((card) => {
                        const Icon = card.icon;

                        return (
                            <div key={card.label} className={`${cardClass} p-5`}>
                                <div className="flex items-start justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-slate-400">
                                            {card.label}
                                        </p>
                                        <p className="mt-2 text-3xl font-bold tabular-nums">
                                            {card.value}
                                        </p>
                                    </div>

                                    <div className={`rounded-xl p-3 ${card.iconBg} ${card.iconColor}`}>
                                        <Icon size={21} />
                                    </div>
                                </div>
                                <p className="mt-3 text-xs text-slate-500">{card.note}</p>
                            </div>
                        );
                    })}
                </section>

                {/* CONVERSION + PARTNERS */}
                <section className="mb-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
                    <div className={`${cardClass} p-5 lg:col-span-2`}>
                        <div className="flex items-center justify-between gap-3">
                            <div>
                                <h2 className="font-semibold">Referral conversion</h2>
                                <p className="mt-1 text-xs text-slate-400">
                                    Converted and completed referrals against all referrals
                                </p>
                            </div>
                            <div className="rounded-xl bg-teal-500/10 p-3 text-teal-400">
                                <TrendingUp size={21} />
                            </div>
                        </div>

                        <div className="mt-5 flex items-center gap-4">
                            <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-800">
                                <div
                                    className="h-full rounded-full bg-teal-500 transition-all"
                                    style={{ width: `${stats.conversion}%` }}
                                />
                            </div>
                            <span className="min-w-12 text-right text-lg font-bold tabular-nums">
                                {stats.conversion}%
                            </span>
                        </div>
                    </div>

                    <div className={`${cardClass} p-5`}>
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
                                <Handshake size={21} />
                            </div>
                            <div>
                                <h2 className="font-semibold">Referral partners</h2>
                                <p className="text-xs text-slate-400">
                                    Unique referring sources
                                </p>
                            </div>
                        </div>
                        <p className="mt-3 text-3xl font-bold">{stats.partners}</p>
                    </div>
                </section>

                {/* REFERRAL TABLE */}
                <section className={`${cardClass} overflow-hidden`}>
                    <div className="border-b border-slate-800 p-4 sm:p-5">
                        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                            <div>
                                <h2 className="font-semibold">Referral records</h2>
                                <p className="mt-1 text-xs text-slate-400">
                                    Showing {filtered.length} of {referrals.length} records
                                </p>
                            </div>

                            <div className="flex flex-col gap-2 sm:flex-row">
                                <div className="relative min-w-0 sm:min-w-64">
                                    <Search
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                                        size={17}
                                    />
                                    <input
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search referrals..."
                                        className={`${inputClass} pl-10`}
                                    />
                                </div>

                                <div className="relative">
                                    <Filter
                                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
                                        size={15}
                                    />
                                    <select
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className={`${inputClass} appearance-none pl-9 pr-9`}
                                    >
                                        <option value="ALL">All statuses</option>
                                        <option value="NEW">New</option>
                                        <option value="CONTACTED">Contacted</option>
                                        <option value="CONVERTED">Converted</option>
                                        <option value="COMPLETED">Completed</option>
                                        <option value="LOST">Lost</option>
                                    </select>
                                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
                                </div>

                                <div className="relative">
                                    <select
                                        value={typeFilter}
                                        onChange={(e) => setTypeFilter(e.target.value)}
                                        className={`${inputClass} appearance-none pr-9`}
                                    >
                                        <option value="ALL">All sources</option>
                                        <option value="DOCTOR">Doctor</option>
                                        <option value="CLINIC">Clinic</option>
                                        <option value="HOSPITAL">Hospital</option>
                                        <option value="OTHER">Other</option>
                                    </select>
                                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500" size={15} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {filtered.length === 0 ? (
                        <div className="px-5 py-16 text-center">
                            <Users className="mx-auto mb-4 text-slate-600" size={35} />
                            <h3 className="font-semibold">No referrals found</h3>
                            <p className="mt-1 text-sm text-slate-400">
                                Try changing your search or add a new referral.
                            </p>
                            <button
                                onClick={openAdd}
                                className="mt-4 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white"
                            >
                                Add Referral
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="hidden overflow-x-auto lg:block">
                                <table className="w-full min-w-[1050px] text-left">
                                    <thead className="bg-slate-800/70 text-xs uppercase tracking-wider text-slate-400">
                                        <tr>
                                            <th className="px-5 py-4 font-semibold">Referral / Source</th>
                                            <th className="px-5 py-4 font-semibold">Patient</th>
                                            <th className="px-5 py-4 font-semibold">Service</th>
                                            <th className="px-5 py-4 font-semibold">Referral date</th>
                                            <th className="px-5 py-4 font-semibold">Follow-up</th>
                                            <th className="px-5 py-4 font-semibold">Status</th>
                                            <th className="px-5 py-4 text-right font-semibold">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-800">
                                        {filtered.map((item) => (
                                            <tr
                                                key={item.id}
                                                className="transition hover:bg-slate-800/30"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400">
                                                            {item.referrerType === "DOCTOR" ? (
                                                                <UserRound size={18} />
                                                            ) : item.referrerType === "HOSPITAL" ? (
                                                                <Hospital size={18} />
                                                            ) : item.referrerType === "CLINIC" ? (
                                                                <Building2 size={18} />
                                                            ) : (
                                                                <Handshake size={18} />
                                                            )}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="max-w-48 truncate text-sm font-semibold">
                                                                {item.referrerName}
                                                            </p>
                                                            <p className="mt-0.5 max-w-48 truncate text-xs text-slate-400">
                                                                {item.organization || item.referrerType}
                                                            </p>
                                                            <p className="mt-0.5 text-[11px] text-slate-500">
                                                                {item.id}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <p className="text-sm font-medium">{item.patientName}</p>
                                                    <p className="mt-1 text-xs text-slate-400">
                                                        {item.patientId || "No patient ID"}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 text-sm">{item.service}</td>
                                                <td className="px-5 py-4 text-sm text-slate-400">
                                                    {formatDate(item.referralDate)}
                                                </td>
                                                <td className="px-5 py-4 text-sm text-slate-400">
                                                    {formatDate(item.followUpDate)}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <StatusBadge status={item.status} />
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-1">
                                                        <button
                                                            onClick={() => openView(item)}
                                                            title="View"
                                                            className="rounded-lg p-2 text-slate-400 transition hover:bg-teal-500/10 hover:text-teal-400"
                                                        >
                                                            <Eye size={17} />
                                                        </button>
                                                        <button
                                                            onClick={() => openEdit(item)}
                                                            title="Edit"
                                                            className="rounded-lg p-2 text-slate-400 transition hover:bg-amber-500/10 hover:text-amber-400"
                                                        >
                                                            <Pencil size={16} />
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setSelected(item);
                                                                setModal("delete");
                                                            }}
                                                            title="Delete"
                                                            className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-400"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* MOBILE CARDS */}
                            <div className="divide-y divide-slate-800 lg:hidden">
                                {filtered.map((item) => (
                                    <div key={item.id} className="p-4 sm:p-5">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400">
                                                    {item.referrerType === "DOCTOR" ? (
                                                        <UserRound size={18} />
                                                    ) : (
                                                        <Building2 size={18} />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold">
                                                        {item.referrerName}
                                                    </p>
                                                    <p className="truncate text-xs text-slate-400">
                                                        {item.organization}
                                                    </p>
                                                </div>
                                            </div>
                                            <StatusBadge status={item.status} />
                                        </div>

                                        <div className="mt-4 grid grid-cols-2 gap-3">
                                            <div>
                                                <p className="text-[11px] text-slate-500">Patient</p>
                                                <p className="mt-1 truncate text-sm font-medium">{item.patientName}</p>
                                            </div>
                                            <div>
                                                <p className="text-[11px] text-slate-500">Service</p>
                                                <p className="mt-1 truncate text-sm font-medium">{item.service}</p>
                                            </div>
                                            <div>
                                                <p className="text-[11px] text-slate-500">Referral date</p>
                                                <p className="mt-1 text-sm">{formatDate(item.referralDate)}</p>
                                            </div>
                                            <div>
                                                <p className="text-[11px] text-slate-500">Follow-up</p>
                                                <p className="mt-1 text-sm">{formatDate(item.followUpDate)}</p>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3">
                                            <span className="text-xs text-slate-500">{item.id}</span>
                                            <div className="flex gap-1">
                                                <button onClick={() => openView(item)} className="rounded-lg p-2 text-slate-400 hover:bg-teal-500/10 hover:text-teal-400"><Eye size={17} /></button>
                                                <button onClick={() => openEdit(item)} className="rounded-lg p-2 text-slate-400 hover:bg-amber-500/10 hover:text-amber-400"><Pencil size={16} /></button>
                                                <button onClick={() => { setSelected(item); setModal("delete"); }} className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"><Trash2 size={16} /></button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </section>

                <p className="mt-4 text-center text-xs text-slate-500">
                    Unilab CRM Demo · Referral information is stored locally in this browser.
                </p>
            </main>

            {/* ADD / EDIT MODAL */}
            {(modal === "add" || modal === "edit") && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-5">
                    <div className="my-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4 sm:px-6">
                            <div>
                                <h2 className="text-lg font-bold">
                                    {modal === "edit" ? "Edit Referral" : "Add New Referral"}
                                </h2>
                                <p className="mt-1 text-xs text-slate-400">
                                    Enter the referral source and patient details.
                                </p>
                            </div>
                            <button
                                onClick={() => setModal(null)}
                                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={saveReferral} className="max-h-[75vh] overflow-y-auto">
                            <div className="space-y-6 p-5 sm:p-6">
                                <section>
                                    <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-teal-400">
                                        <Handshake size={17} /> Referral source information
                                    </h3>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        <Field label="Source type *">
                                            <select
                                                className={inputClass}
                                                value={form.referrerType}
                                                onChange={(e) => setForm({ ...form, referrerType: e.target.value as ReferralType })}
                                            >
                                                <option value="DOCTOR">Doctor</option>
                                                <option value="CLINIC">Clinic</option>
                                                <option value="HOSPITAL">Hospital</option>
                                                <option value="OTHER">Other</option>
                                            </select>
                                        </Field>

                                        <Field label="Referrer name *">
                                            <input required className={inputClass} value={form.referrerName} onChange={(e) => setForm({ ...form, referrerName: e.target.value })} placeholder="Name of doctor / clinic" />
                                        </Field>

                                        <Field label="Organization">
                                            <input className={inputClass} value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} placeholder="Clinic or hospital name" />
                                        </Field>

                                        <Field label="Contact person">
                                            <input className={inputClass} value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} placeholder="Contact person's name" />
                                        </Field>

                                        <Field label="Phone number">
                                            <input className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+233 ..." />
                                        </Field>

                                        <Field label="Email address">
                                            <input type="email" className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="name@example.com" />
                                        </Field>

                                        <Field label="Location">
                                            <input className={inputClass} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Area / city" />
                                        </Field>
                                    </div>
                                </section>

                                <div className="border-t border-slate-800" />

                                <section>
                                    <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-teal-400">
                                        <UserRound size={17} /> Patient and investigation details
                                    </h3>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        <Field label="Patient name *">
                                            <input required className={inputClass} value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} placeholder="Patient full name" />
                                        </Field>

                                        <Field label="Patient ID (optional)">
                                            <input className={inputClass} value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} placeholder="UNI-2026-001" />
                                        </Field>

                                        <Field label="Requested test / service *">
                                            <input required className={inputClass} value={form.service} onChange={(e) => setForm({ ...form, service: e.target.value })} placeholder="e.g. Full Blood Count" />
                                        </Field>

                                        <Field label="Referral date">
                                            <input type="date" className={inputClass} value={form.referralDate} onChange={(e) => setForm({ ...form, referralDate: e.target.value })} />
                                        </Field>

                                        <Field label="Referral status">
                                            <select className={inputClass} value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ReferralStatus })}>
                                                <option value="NEW">New</option>
                                                <option value="CONTACTED">Contacted</option>
                                                <option value="CONVERTED">Converted</option>
                                                <option value="COMPLETED">Completed</option>
                                                <option value="LOST">Lost</option>
                                            </select>
                                        </Field>

                                        <Field label="Assigned staff">
                                            <input className={inputClass} value={form.assignedStaff} onChange={(e) => setForm({ ...form, assignedStaff: e.target.value })} placeholder="Staff member name" />
                                        </Field>

                                        <Field label="Next follow-up date">
                                            <input type="date" className={inputClass} value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} />
                                        </Field>

                                        <Field label="Referral fee / commission (GHS)">
                                            <input type="number" min="0" step="0.01" className={inputClass} value={form.commission} onChange={(e) => setForm({ ...form, commission: e.target.value })} placeholder="Optional amount" />
                                        </Field>
                                    </div>
                                </section>

                                <section>
                                    <Field label="Notes and follow-up details">
                                        <textarea
                                            rows={3}
                                            className={inputClass}
                                            value={form.notes}
                                            onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                            placeholder="Add notes about this referral or follow-up..."
                                        />
                                    </Field>
                                </section>
                            </div>

                            <div className="flex flex-col-reverse gap-2 border-t border-slate-800 bg-slate-950/50 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                                <button
                                    type="button"
                                    onClick={() => setModal(null)}
                                    className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="rounded-xl bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-700"
                                >
                                    {modal === "edit" ? "Save Changes" : "Create Referral"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* VIEW MODAL */}
            {modal === "view" && selected && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm">
                    <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-800 p-5">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
                                    {selected.id}
                                </p>
                                <h2 className="mt-1 text-lg font-bold">Referral Details</h2>
                            </div>
                            <button onClick={() => setModal(null)} className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="max-h-[70vh] space-y-6 overflow-y-auto p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="text-lg font-bold">{selected.referrerName}</p>
                                    <p className="text-sm text-slate-400">
                                        {selected.organization || selected.referrerType}
                                    </p>
                                </div>
                                <StatusBadge status={selected.status} />
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {[
                                    ["Source type", selected.referrerType],
                                    ["Contact person", selected.contactPerson || "—"],
                                    ["Phone", selected.phone || "—"],
                                    ["Email", selected.email || "—"],
                                    ["Location", selected.location || "—"],
                                    ["Referral date", formatDate(selected.referralDate)],
                                    ["Patient", selected.patientName],
                                    ["Patient ID", selected.patientId || "—"],
                                    ["Requested service", selected.service],
                                    ["Assigned staff", selected.assignedStaff || "—"],
                                    ["Next follow-up", formatDate(selected.followUpDate)],
                                    ["Referral fee / commission", selected.commission ? `GHS ${selected.commission}` : "Not specified"],
                                ].map(([label, value]) => (
                                    <div key={label} className="rounded-xl border border-slate-800 bg-slate-800/60 p-3">
                                        <p className="text-xs text-slate-400">{label}</p>
                                        <p className="mt-1 break-words text-sm font-semibold text-white">{value}</p>
                                    </div>
                                ))}
                            </div>

                            <div>
                                <p className="mb-2 text-sm font-semibold">Notes</p>
                                <div className="rounded-xl border border-slate-800 bg-slate-800/60 p-4 text-sm leading-6 text-slate-300">
                                    {selected.notes || "No notes added."}
                                </div>
                            </div>

                            <div>
                                <p className="mb-2 text-sm font-semibold">Update referral status</p>
                                <select
                                    className={inputClass}
                                    value={selected.status}
                                    onChange={(e) => updateStatus(selected, e.target.value as ReferralStatus)}
                                >
                                    <option value="NEW">New</option>
                                    <option value="CONTACTED">Contacted</option>
                                    <option value="CONVERTED">Converted</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="LOST">Lost</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex justify-end gap-2 border-t border-slate-800 p-4">
                            <button
                                onClick={() => openEdit(selected)}
                                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                            >
                                <Pencil size={15} /> Edit Referral
                            </button>
                            <button
                                onClick={() => setModal(null)}
                                className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* DELETE CONFIRMATION MODAL */}
            {modal === "delete" && selected && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400">
                            <Trash2 size={25} />
                        </div>

                        <h2 className="mt-4 text-center text-lg font-bold">
                            Delete this referral?
                        </h2>

                        <p className="mt-2 text-center text-sm leading-6 text-slate-400">
                            Are you sure you want to delete the referral for{" "}
                            <strong className="text-white">{selected.patientName}</strong>?
                            This action cannot be undone.
                        </p>

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setModal(null)}
                                className="flex-1 rounded-xl border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-slate-800"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={deleteReferral}
                                className="flex-1 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700"
                            >
                                Delete Referral
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
