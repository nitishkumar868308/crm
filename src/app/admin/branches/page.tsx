
"use client";

import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    Plus,
    Search,
    Download,
    Building2,
    MapPin,
    Phone,
    Mail,
    UserRound,
    Clock,
    CalendarDays,
    Eye,
    Pencil,
    Trash2,
    X,
    Filter,
    CheckCircle2,
    CircleDot,
    RefreshCw,
    ChevronDown,
    Users,
    MapPinned,
} from "lucide-react";
import toast from "react-hot-toast";

type BranchType = "MAIN" | "BRANCH" | "COLLECTION_POINT";
type BranchStatus = "ACTIVE" | "INACTIVE";

interface Branch {
    id: string;
    code: string;
    name: string;
    type: BranchType;
    phone: string;
    email: string;
    manager: string;
    address: string;
    city: string;
    region: string;
    openingTime: string;
    closingTime: string;
    workingDays: string[];
    status: BranchStatus;
    staffNames: string;
    notes: string;
    createdAt: string;
}

type BranchForm = Omit<Branch, "id" | "createdAt">;

const STORAGE_KEY = "unilab-demo-branches";

const DAYS = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
];

const initialBranches: Branch[] = [
    {
        id: "BR-2026-001",
        code: "UNI-KSI-001",
        name: "Kumasi Main Branch",
        type: "MAIN",
        phone: "+233 24 000 1001",
        email: "kumasi@unilab.demo",
        manager: "Michael Owusu",
        address: "Sample Street, Adum",
        city: "Kumasi",
        region: "Ashanti Region",
        openingTime: "07:30",
        closingTime: "18:00",
        workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        status: "ACTIVE",
        staffNames: "Ama Mensah, Daniel Boateng, Sarah Addo",
        notes: "Demo main branch record.",
        createdAt: new Date().toISOString(),
    },
    {
        id: "BR-2026-002",
        code: "UNI-BAN-002",
        name: "Bantama Collection Centre",
        type: "COLLECTION_POINT",
        phone: "+233 24 000 1002",
        email: "bantama@unilab.demo",
        manager: "Grace Asante",
        address: "Sample Road, Bantama",
        city: "Kumasi",
        region: "Ashanti Region",
        openingTime: "08:00",
        closingTime: "16:00",
        workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        status: "ACTIVE",
        staffNames: "Peter Kofi, Linda Osei",
        notes: "Demo collection centre record.",
        createdAt: new Date().toISOString(),
    },
    {
        id: "BR-2026-003",
        code: "UNI-ADU-003",
        name: "Adum Diagnostic Branch",
        type: "BRANCH",
        phone: "+233 24 000 1003",
        email: "adum@unilab.demo",
        manager: "Joseph Appiah",
        address: "Sample Avenue, Adum",
        city: "Kumasi",
        region: "Ashanti Region",
        openingTime: "08:00",
        closingTime: "17:00",
        workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        status: "INACTIVE",
        staffNames: "Esther Owusu",
        notes: "Demo inactive branch record.",
        createdAt: new Date().toISOString(),
    },
];

const emptyForm: BranchForm = {
    code: "",
    name: "",
    type: "BRANCH",
    phone: "",
    email: "",
    manager: "",
    address: "",
    city: "",
    region: "",
    openingTime: "08:00",
    closingTime: "17:00",
    workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    status: "ACTIVE",
    staffNames: "",
    notes: "",
};

const statusStyles: Record<BranchStatus, string> = {
    ACTIVE: "bg-emerald-500/10 text-emerald-400",
    INACTIVE: "bg-rose-500/10 text-rose-400",
};

const inputClass =
    "w-full rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/10";

const cardClass = "rounded-2xl border border-slate-800 bg-slate-900";

function generateId(items: Branch[]) {
    const year = new Date().getFullYear();
    const prefix = `BR-${year}-`;

    const sequence = items
        .filter((item) => item.id.startsWith(prefix))
        .map((item) => Number(item.id.slice(prefix.length)))
        .filter(Number.isFinite);

    return `${prefix}${String(Math.max(0, ...sequence) + 1).padStart(3, "0")}`;
}

function generateCode(items: Branch[]) {
    const year = new Date().getFullYear();
    const sequence = items.length + 1;
    return `UNI-${year}-${String(sequence).padStart(3, "0")}`;
}

function formatDate(value: string) {
    if (!value) return "—";

    return new Date(value).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function branchTypeLabel(type: BranchType) {
    if (type === "MAIN") return "Main Branch";
    if (type === "COLLECTION_POINT") return "Collection Point";
    return "Branch";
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

function StatusBadge({ status }: { status: BranchStatus }) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status]}`}
        >
            {status === "ACTIVE" ? "Active" : "Inactive"}
        </span>
    );
}

export default function BranchManagementPage() {
    const [branches, setBranches] = useState<Branch[]>([]);
    const [ready, setReady] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [typeFilter, setTypeFilter] = useState("ALL");

    const [modal, setModal] = useState<
        "add" | "edit" | "view" | "delete" | null
    >(null);

    const [selected, setSelected] = useState<Branch | null>(null);
    const [form, setForm] = useState<BranchForm>(emptyForm);

    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (saved) {
                const parsed = JSON.parse(saved);
                setBranches(Array.isArray(parsed) ? parsed : initialBranches);
            } else {
                setBranches(initialBranches);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(initialBranches));
            }
        } catch {
            setBranches(initialBranches);
        }

        setReady(true);
    }, []);

    useEffect(() => {
        if (ready) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(branches));
        }
    }, [branches, ready]);

    const filtered = useMemo(() => {
        const term = search.toLowerCase().trim();

        return branches.filter((item) => {
            const values = [
                item.id,
                item.code,
                item.name,
                item.manager,
                item.phone,
                item.email,
                item.city,
                item.region,
                item.address,
            ];

            const matchesSearch =
                !term || values.some((value) => value.toLowerCase().includes(term));

            const matchesStatus =
                statusFilter === "ALL" || item.status === statusFilter;

            const matchesType =
                typeFilter === "ALL" || item.type === typeFilter;

            return matchesSearch && matchesStatus && matchesType;
        });
    }, [branches, search, statusFilter, typeFilter]);

    const stats = useMemo(() => {
        return {
            total: branches.length,
            active: branches.filter((item) => item.status === "ACTIVE").length,
            inactive: branches.filter((item) => item.status === "INACTIVE").length,
            collection: branches.filter(
                (item) => item.type === "COLLECTION_POINT"
            ).length,
            main: branches.filter((item) => item.type === "MAIN").length,
        };
    }, [branches]);

    function openAdd() {
        setSelected(null);
        setForm({
            ...emptyForm,
            code: generateCode(branches),
        });
        setModal("add");
    }

    function openEdit(item: Branch) {
        setSelected(item);

        const { id, createdAt, ...values } = item;
        setForm({
            ...values,
            workingDays: [...values.workingDays],
        });

        setModal("edit");
    }

    function openView(item: Branch) {
        setSelected(item);
        setModal("view");
    }

    function updateField<K extends keyof BranchForm>(
        key: K,
        value: BranchForm[K]
    ) {
        setForm((current) => ({ ...current, [key]: value }));
    }

    function toggleDay(day: string) {
        setForm((current) => ({
            ...current,
            workingDays: current.workingDays.includes(day)
                ? current.workingDays.filter((item) => item !== day)
                : [...current.workingDays, day],
        }));
    }

    function saveBranch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (
            !form.name.trim() ||
            !form.code.trim() ||
            !form.phone.trim() ||
            !form.manager.trim() ||
            !form.address.trim() ||
            !form.city.trim()
        ) {
            toast.error("Please fill in all required fields.");
            return;
        }

        if (form.workingDays.length === 0) {
            toast.error("Please select at least one working day.");
            return;
        }

        if (form.openingTime >= form.closingTime) {
            toast.error("Closing time must be later than opening time.");
            return;
        }

        if (!/^[+0-9\s()-]{7,20}$/.test(form.phone.trim())) {
            toast.error("Please enter a valid contact number.");
            return;
        }

        const duplicateCode = branches.some(
            (item) =>
                item.code.toLowerCase() === form.code.trim().toLowerCase() &&
                item.id !== selected?.id
        );

        if (duplicateCode) {
            toast.error("This branch code is already in use.");
            return;
        }

        if (modal === "edit" && selected) {
            setBranches((current) =>
                current.map((item) =>
                    item.id === selected.id
                        ? {
                            ...item,
                            ...form,
                            name: form.name.trim(),
                            code: form.code.trim(),
                            phone: form.phone.trim(),
                            manager: form.manager.trim(),
                            address: form.address.trim(),
                            city: form.city.trim(),
                        }
                        : item
                )
            );

            toast.success("Branch updated successfully.");
        } else {
            const newBranch: Branch = {
                ...form,
                id: generateId(branches),
                code: form.code.trim(),
                name: form.name.trim(),
                phone: form.phone.trim(),
                manager: form.manager.trim(),
                address: form.address.trim(),
                city: form.city.trim(),
                createdAt: new Date().toISOString(),
            };

            setBranches((current) => [newBranch, ...current]);
            toast.success("New branch added successfully.");
        }

        setModal(null);
        setSelected(null);
    }

    function deleteBranch() {
        if (!selected) return;

        setBranches((current) =>
            current.filter((item) => item.id !== selected.id)
        );

        setModal(null);
        setSelected(null);
        toast.success("Branch deleted successfully.");
    }

    function updateStatus(item: Branch, status: BranchStatus) {
        setBranches((current) =>
            current.map((branch) =>
                branch.id === item.id ? { ...branch, status } : branch
            )
        );

        setSelected({ ...item, status });
        toast.success("Branch status updated.");
    }

    function exportCSV() {
        if (!filtered.length) {
            toast.error("No branch records to export.");
            return;
        }

        const columns: (keyof Branch)[] = [
            "id",
            "code",
            "name",
            "type",
            "phone",
            "email",
            "manager",
            "address",
            "city",
            "region",
            "openingTime",
            "closingTime",
            "workingDays",
            "status",
            "staffNames",
            "notes",
        ];

        const escapeCSV = (value: unknown) =>
            `"${String(Array.isArray(value) ? value.join(", ") : value ?? "").replace(/"/g, '""')}"`;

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
        link.download = "unilab-branches.csv";
        link.click();

        URL.revokeObjectURL(url);
        toast.success("CSV exported successfully.");
    }

    const statsCards = [
        {
            label: "Total Locations",
            value: stats.total,
            icon: Building2,
            iconColor: "text-teal-400",
            iconBg: "bg-teal-500/10",
            note: "All registered locations",
        },
        {
            label: "Active Branches",
            value: stats.active,
            icon: CheckCircle2,
            iconColor: "text-emerald-400",
            iconBg: "bg-emerald-500/10",
            note: "Currently operational",
        },
        {
            label: "Inactive Branches",
            value: stats.inactive,
            icon: CircleDot,
            iconColor: "text-rose-400",
            iconBg: "bg-rose-500/10",
            note: "Currently inactive",
        },
        {
            label: "Collection Centres",
            value: stats.collection,
            icon: MapPinned,
            iconColor: "text-violet-400",
            iconBg: "bg-violet-500/10",
            note: "Sample collection locations",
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
        <div className="min-h-screen text-white">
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
                            <span className="text-teal-400">Branches</span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                            Branch Management
                        </h1>
                        <p className="mt-1 text-sm text-slate-400">
                            Manage diagnostic branches, collection centres and operations.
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
                            <Plus size={18} /> Add Branch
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

                {/* MAIN BRANCH / STAFF SUMMARY */}
                <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className={`${cardClass} p-5`}>
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-teal-500/10 p-3 text-teal-400">
                                <Building2 size={21} />
                            </div>
                            <div>
                                <h2 className="font-semibold">Main Branches</h2>
                                <p className="text-xs text-slate-400">
                                    Registered primary locations
                                </p>
                            </div>
                        </div>
                        <p className="mt-3 text-3xl font-bold">{stats.main}</p>
                    </div>

                    <div className={`${cardClass} p-5`}>
                        <div className="flex items-center gap-3">
                            <div className="rounded-xl bg-violet-500/10 p-3 text-violet-400">
                                <Users size={21} />
                            </div>
                            <div>
                                <h2 className="font-semibold">Assigned Staff Entries</h2>
                                <p className="text-xs text-slate-400">
                                    Branches with staff names recorded
                                </p>
                            </div>
                        </div>
                        <p className="mt-3 text-3xl font-bold">
                            {branches.filter((item) => item.staffNames.trim()).length}
                        </p>
                    </div>
                </section>

                {/* BRANCH TABLE */}
                <section className={`${cardClass} overflow-hidden`}>
                    <div className="border-b border-slate-800 p-4 sm:p-5">
                        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                            <div>
                                <h2 className="font-semibold">All Branches & Locations</h2>
                                <p className="mt-1 text-xs text-slate-400">
                                    Showing {filtered.length} of {branches.length} records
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
                                        placeholder="Search branches..."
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
                                        <option value="ACTIVE">Active</option>
                                        <option value="INACTIVE">Inactive</option>
                                    </select>
                                    <ChevronDown
                                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                                        size={15}
                                    />
                                </div>

                                <div className="relative">
                                    <select
                                        value={typeFilter}
                                        onChange={(e) => setTypeFilter(e.target.value)}
                                        className={`${inputClass} appearance-none pr-9`}
                                    >
                                        <option value="ALL">All types</option>
                                        <option value="MAIN">Main Branch</option>
                                        <option value="BRANCH">Branch</option>
                                        <option value="COLLECTION_POINT">Collection Centre</option>
                                    </select>
                                    <ChevronDown
                                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
                                        size={15}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {filtered.length === 0 ? (
                        <div className="px-5 py-16 text-center">
                            <Building2 className="mx-auto mb-4 text-slate-600" size={35} />
                            <h3 className="font-semibold">No branches found</h3>
                            <p className="mt-1 text-sm text-slate-400">
                                Try changing your search or add a new branch.
                            </p>
                            <button
                                onClick={openAdd}
                                className="mt-4 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white"
                            >
                                Add Branch
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* DESKTOP TABLE */}
                            <div className="hidden overflow-x-auto lg:block">
                                <table className="w-full min-w-[1100px] text-left">
                                    <thead className="bg-slate-800/70 text-xs uppercase tracking-wider text-slate-400">
                                        <tr>
                                            <th className="px-5 py-4 font-semibold">Branch</th>
                                            <th className="px-5 py-4 font-semibold">Manager</th>
                                            <th className="px-5 py-4 font-semibold">Contact</th>
                                            <th className="px-5 py-4 font-semibold">Location</th>
                                            <th className="px-5 py-4 font-semibold">Type</th>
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
                                                            <Building2 size={18} />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="max-w-48 truncate text-sm font-semibold">
                                                                {item.name}
                                                            </p>
                                                            <p className="mt-0.5 text-xs text-slate-400">
                                                                {item.id}
                                                            </p>
                                                            <p className="mt-0.5 text-[11px] text-slate-500">
                                                                {item.code}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <UserRound size={15} className="text-slate-500" />
                                                        {item.manager}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <p className="flex items-center gap-2 text-sm">
                                                        <Phone size={14} className="text-slate-500" />
                                                        {item.phone}
                                                    </p>
                                                    <p className="mt-2 flex items-center gap-2 text-xs text-slate-400">
                                                        <Mail size={14} />
                                                        {item.email || "—"}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <p className="flex items-center gap-2 text-sm">
                                                        <MapPin size={14} className="text-slate-500" />
                                                        {item.city}
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-400">
                                                        {item.region}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 text-sm">
                                                    {branchTypeLabel(item.type)}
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
                                                    <Building2 size={18} />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold">
                                                        {item.name}
                                                    </p>
                                                    <p className="truncate text-xs text-slate-400">
                                                        {item.id} · {item.code}
                                                    </p>
                                                </div>
                                            </div>
                                            <StatusBadge status={item.status} />
                                        </div>

                                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            <div>
                                                <p className="text-[11px] text-slate-500">Manager</p>
                                                <p className="mt-1 text-sm font-medium">{item.manager}</p>
                                            </div>
                                            <div>
                                                <p className="text-[11px] text-slate-500">Phone</p>
                                                <p className="mt-1 text-sm">{item.phone}</p>
                                            </div>
                                            <div>
                                                <p className="text-[11px] text-slate-500">Location</p>
                                                <p className="mt-1 text-sm">
                                                    {item.city}, {item.region}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[11px] text-slate-500">Type</p>
                                                <p className="mt-1 text-sm">
                                                    {branchTypeLabel(item.type)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3">
                                            <span className="text-xs text-slate-500">
                                                {item.openingTime} – {item.closingTime}
                                            </span>
                                            <div className="flex gap-1">
                                                <button
                                                    onClick={() => openView(item)}
                                                    className="rounded-lg p-2 text-slate-400 hover:bg-teal-500/10 hover:text-teal-400"
                                                    title="View"
                                                >
                                                    <Eye size={17} />
                                                </button>
                                                <button
                                                    onClick={() => openEdit(item)}
                                                    className="rounded-lg p-2 text-slate-400 hover:bg-amber-500/10 hover:text-amber-400"
                                                    title="Edit"
                                                >
                                                    <Pencil size={16} />
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setSelected(item);
                                                        setModal("delete");
                                                    }}
                                                    className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </section>

                <p className="mt-4 text-center text-xs text-slate-500">
                    Unilab CRM Demo · Branch information is stored locally in this browser.
                </p>
            </main>

            {/* ADD / EDIT MODAL */}
            {(modal === "add" || modal === "edit") && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm sm:p-5">
                    <div className="my-auto w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4 sm:px-6">
                            <div>
                                <h2 className="text-lg font-bold">
                                    {modal === "edit" ? "Edit Branch" : "Add New Branch"}
                                </h2>
                                <p className="mt-1 text-xs text-slate-400">
                                    Enter branch details and operational information.
                                </p>
                            </div>
                            <button
                                onClick={() => setModal(null)}
                                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={saveBranch} className="max-h-[75vh] overflow-y-auto">
                            <div className="space-y-6 p-5 sm:p-6">
                                <section>
                                    <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-teal-400">
                                        <Building2 size={17} /> Branch information
                                    </h3>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        <Field label="Branch name *">
                                            <input
                                                required
                                                className={inputClass}
                                                value={form.name}
                                                onChange={(e) => updateField("name", e.target.value)}
                                                placeholder="Enter branch name"
                                            />
                                        </Field>

                                        <Field label="Branch code *">
                                            <input
                                                required
                                                className={inputClass}
                                                value={form.code}
                                                onChange={(e) => updateField("code", e.target.value)}
                                                placeholder="UNI-KSI-001"
                                            />
                                        </Field>

                                        <Field label="Location type">
                                            <select
                                                className={inputClass}
                                                value={form.type}
                                                onChange={(e) =>
                                                    updateField("type", e.target.value as BranchType)
                                                }
                                            >
                                                <option value="MAIN">Main Branch</option>
                                                <option value="BRANCH">Branch</option>
                                                <option value="COLLECTION_POINT">Collection Point</option>
                                            </select>
                                        </Field>

                                        <Field label="Branch status">
                                            <select
                                                className={inputClass}
                                                value={form.status}
                                                onChange={(e) =>
                                                    updateField("status", e.target.value as BranchStatus)
                                                }
                                            >
                                                <option value="ACTIVE">Active</option>
                                                <option value="INACTIVE">Inactive</option>
                                            </select>
                                        </Field>
                                    </div>
                                </section>

                                <div className="border-t border-slate-800" />

                                <section>
                                    <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-teal-400">
                                        <UserRound size={17} /> Contact and management
                                    </h3>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        <Field label="Phone number *">
                                            <input
                                                required
                                                className={inputClass}
                                                value={form.phone}
                                                onChange={(e) => updateField("phone", e.target.value)}
                                                placeholder="+233 ..."
                                            />
                                        </Field>

                                        <Field label="Email address">
                                            <input
                                                type="email"
                                                className={inputClass}
                                                value={form.email}
                                                onChange={(e) => updateField("email", e.target.value)}
                                                placeholder="branch@example.com"
                                            />
                                        </Field>

                                        <Field label="Branch manager *">
                                            <input
                                                required
                                                className={inputClass}
                                                value={form.manager}
                                                onChange={(e) => updateField("manager", e.target.value)}
                                                placeholder="Manager's full name"
                                            />
                                        </Field>

                                        <div className="sm:col-span-2 lg:col-span-3">
                                            <Field label="Assigned staff">
                                                <textarea
                                                    rows={2}
                                                    className={inputClass}
                                                    value={form.staffNames}
                                                    onChange={(e) =>
                                                        updateField("staffNames", e.target.value)
                                                    }
                                                    placeholder="Enter staff names separated by commas"
                                                />
                                            </Field>
                                        </div>
                                    </div>
                                </section>

                                <div className="border-t border-slate-800" />

                                <section>
                                    <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-teal-400">
                                        <MapPin size={17} /> Location details
                                    </h3>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="sm:col-span-2">
                                            <Field label="Full address *">
                                                <input
                                                    required
                                                    className={inputClass}
                                                    value={form.address}
                                                    onChange={(e) => updateField("address", e.target.value)}
                                                    placeholder="Street, building, area..."
                                                />
                                            </Field>
                                        </div>

                                        <Field label="City *">
                                            <input
                                                required
                                                className={inputClass}
                                                value={form.city}
                                                onChange={(e) => updateField("city", e.target.value)}
                                                placeholder="Enter city"
                                            />
                                        </Field>

                                        <Field label="Region">
                                            <input
                                                className={inputClass}
                                                value={form.region}
                                                onChange={(e) => updateField("region", e.target.value)}
                                                placeholder="Enter region"
                                            />
                                        </Field>
                                    </div>
                                </section>

                                <div className="border-t border-slate-800" />

                                <section>
                                    <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-teal-400">
                                        <Clock size={17} /> Operating hours and working days
                                    </h3>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <Field label="Opening time">
                                            <input
                                                type="time"
                                                className={inputClass}
                                                value={form.openingTime}
                                                onChange={(e) =>
                                                    updateField("openingTime", e.target.value)
                                                }
                                            />
                                        </Field>

                                        <Field label="Closing time">
                                            <input
                                                type="time"
                                                className={inputClass}
                                                value={form.closingTime}
                                                onChange={(e) =>
                                                    updateField("closingTime", e.target.value)
                                                }
                                            />
                                        </Field>
                                    </div>

                                    <div className="mt-5">
                                        <p className="mb-3 text-sm font-medium text-slate-300">
                                            Working days *
                                        </p>

                                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                                            {DAYS.map((day) => (
                                                <label
                                                    key={day}
                                                    className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-700 bg-slate-800/60 p-3 text-sm text-slate-300 transition hover:border-teal-500/50"
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={form.workingDays.includes(day)}
                                                        onChange={() => toggleDay(day)}
                                                        className="accent-teal-500"
                                                    />
                                                    {day}
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </section>

                                <section>
                                    <Field label="Additional notes">
                                        <textarea
                                            rows={3}
                                            className={inputClass}
                                            value={form.notes}
                                            onChange={(e) => updateField("notes", e.target.value)}
                                            placeholder="Add any additional branch information..."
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
                                    {modal === "edit" ? "Save Changes" : "Create Branch"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* VIEW MODAL */}
            {modal === "view" && selected && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-3 backdrop-blur-sm">
                    <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-800 p-5">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wider text-teal-400">
                                    {selected.id} · {selected.code}
                                </p>
                                <h2 className="mt-1 text-lg font-bold">Branch Details</h2>
                            </div>
                            <button
                                onClick={() => setModal(null)}
                                className="rounded-xl p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="max-h-[70vh] space-y-6 overflow-y-auto p-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="text-lg font-bold">{selected.name}</p>
                                    <p className="text-sm text-slate-400">
                                        {branchTypeLabel(selected.type)}
                                    </p>
                                </div>
                                <StatusBadge status={selected.status} />
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                {[
                                    ["Phone", selected.phone],
                                    ["Email", selected.email || "—"],
                                    ["Branch manager", selected.manager],
                                    ["Assigned staff", selected.staffNames || "Not assigned"],
                                    ["Address", selected.address],
                                    ["City", selected.city],
                                    ["Region", selected.region || "—"],
                                    ["Opening time", selected.openingTime],
                                    ["Closing time", selected.closingTime],
                                    ["Working days", selected.workingDays.join(", ")],
                                    ["Location type", branchTypeLabel(selected.type)],
                                    ["Created", formatDate(selected.createdAt.slice(0, 10))],
                                ].map(([label, value]) => (
                                    <div
                                        key={label}
                                        className="rounded-xl border border-slate-800 bg-slate-800/60 p-3"
                                    >
                                        <p className="text-xs text-slate-400">{label}</p>
                                        <p className="mt-1 break-words text-sm font-semibold text-white">
                                            {value}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <div>
                                <p className="mb-2 text-sm font-semibold">Additional notes</p>
                                <div className="rounded-xl border border-slate-800 bg-slate-800/60 p-4 text-sm leading-6 text-slate-300">
                                    {selected.notes || "No notes added."}
                                </div>
                            </div>

                            <div>
                                <p className="mb-2 text-sm font-semibold">Update branch status</p>
                                <select
                                    className={inputClass}
                                    value={selected.status}
                                    onChange={(e) =>
                                        updateStatus(selected, e.target.value as BranchStatus)
                                    }
                                >
                                    <option value="ACTIVE">Active</option>
                                    <option value="INACTIVE">Inactive</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex flex-wrap justify-between gap-2 border-t border-slate-800 p-4">
                            <button
                                onClick={() => {
                                    setModal("delete");
                                }}
                                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-rose-400 transition hover:bg-rose-500/10"
                            >
                                <Trash2 size={15} /> Delete Branch
                            </button>

                            <div className="flex gap-2">
                                <button
                                    onClick={() => setModal(null)}
                                    className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800"
                                >
                                    Close
                                </button>
                                <button
                                    onClick={() => openEdit(selected)}
                                    className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-700"
                                >
                                    <Pencil size={15} /> Edit Branch
                                </button>
                            </div>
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
                            Delete this branch?
                        </h2>

                        <p className="mt-2 text-center text-sm leading-6 text-slate-400">
                            Are you sure you want to delete{" "}
                            <strong className="text-white">{selected.name}</strong>?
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
                                onClick={deleteBranch}
                                className="flex-1 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700"
                            >
                                Delete Branch
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
