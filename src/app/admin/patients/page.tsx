
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Activity,
    ArrowLeft,
    Search,
    Plus,
    Users,
    UserRound,
    Phone,
    Mail,
    CalendarDays,
    MapPin,
    X,
    Eye,
    Filter,
    Download,
    ChevronDown,
    Droplet,
    Hash,
    Trash2,
} from "lucide-react";
import toast from "react-hot-toast";

type Patient = {
    id: string;
    fullName: string;
    phone: string;
    email: string;
    gender: string;
    dob: string;
    bloodGroup: string;
    address: string;
    registeredAt: string;
    status: "Active" | "Inactive";
};

const STORAGE_KEY = "unilab-demo-patients";

const initialPatients: Patient[] = [
    {
        id: "UNI-2026-001",
        fullName: "Ama Mensah",
        phone: "+233 24 123 4567",
        email: "ama.mensah@example.com",
        gender: "Female",
        dob: "1995-04-12",
        bloodGroup: "O+",
        address: "Adum, Kumasi, Ghana",
        registeredAt: "2026-12-28",
        status: "Active",
    },
    {
        id: "UNI-2026-002",
        fullName: "Kwame Asante",
        phone: "+233 20 234 5678",
        email: "kwame.asante@example.com",
        gender: "Male",
        dob: "1988-08-21",
        bloodGroup: "A+",
        address: "Bantama, Kumasi, Ghana",
        registeredAt: "2026-12-28",
        status: "Active",
    },
    {
        id: "UNI-2026-003",
        fullName: "Abena Owusu",
        phone: "+233 27 345 6789",
        email: "abena.owusu@example.com",
        gender: "Female",
        dob: "2000-02-17",
        bloodGroup: "B+",
        address: "Asokwa, Kumasi, Ghana",
        registeredAt: "2026-12-27",
        status: "Active",
    },
    {
        id: "UNI-2026-004",
        fullName: "Kofi Boateng",
        phone: "+233 55 456 7890",
        email: "kofi.boateng@example.com",
        gender: "Male",
        dob: "1979-11-05",
        bloodGroup: "AB+",
        address: "Suame, Kumasi, Ghana",
        registeredAt: "2026-12-26",
        status: "Inactive",
    },
    {
        id: "UNI-2026-005",
        fullName: "Akosua Addo",
        phone: "+233 24 567 8901",
        email: "akosua.addo@example.com",
        gender: "Female",
        dob: "1992-06-30",
        bloodGroup: "O-",
        address: "Ahodwo, Kumasi, Ghana",
        registeredAt: "2026-12-25",
        status: "Active",
    },
];

const emptyForm = {
    fullName: "",
    phone: "",
    email: "",
    gender: "",
    dob: "",
    bloodGroup: "",
    address: "",
};

function today() {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function formatDate(value: string) {
    if (!value) return "—";

    return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
}

function StatusBadge({ status }: { status: Patient["status"] }) {
    return (
        <span
            className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${status === "Active"
                    ? "bg-emerald-400/10 text-emerald-400"
                    : "bg-slate-400/10 text-slate-400"
                }`}
        >
            {status}
        </span>
    );
}

export default function PatientsPage() {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("All");
    const [showForm, setShowForm] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);

            if (stored) {
                setPatients(JSON.parse(stored));
            } else {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(initialPatients));
                setPatients(initialPatients);
            }
        } catch {
            toast.error("Unable to load patient records.");
            setPatients(initialPatients);
        } finally {
            setLoading(false);
        }
    }, []);

    const savePatients = (updated: Patient[]) => {
        setPatients(updated);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    };

    const nextPatientId = () => {
        const maxNumber = patients.reduce((max, patient) => {
            const number = Number(patient.id.split("-").pop());
            return Number.isFinite(number) ? Math.max(max, number) : max;
        }, 0);

        return `UNI-${new Date().getFullYear()}-${String(maxNumber + 1).padStart(3, "0")}`;
    };

    const filteredPatients = useMemo(() => {
        return patients.filter((patient) => {
            const query = search.toLowerCase();

            const matchesSearch =
                patient.fullName.toLowerCase().includes(query) ||
                patient.id.toLowerCase().includes(query) ||
                patient.phone.toLowerCase().includes(query) ||
                patient.email.toLowerCase().includes(query);

            const matchesFilter =
                filter === "All" || patient.status === filter;

            return matchesSearch && matchesFilter;
        });
    }, [patients, search, filter]);

    const activeCount = patients.filter(
        (patient) => patient.status === "Active"
    ).length;

    const handleAddPatient = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (
            !form.fullName.trim() ||
            !form.phone.trim() ||
            !form.gender ||
            !form.dob
        ) {
            toast.error("Please complete all required fields.");
            return;
        }

        if (form.dob > today()) {
            toast.error("Date of birth cannot be in the future.");
            return;
        }

        const duplicatePhone = patients.some(
            (patient) => patient.phone.trim() === form.phone.trim()
        );

        if (duplicatePhone) {
            toast.error("This phone number is already registered.");
            return;
        }

        setSaving(true);

        const newPatient: Patient = {
            id: nextPatientId(),
            ...form,
            fullName: form.fullName.trim(),
            phone: form.phone.trim(),
            email: form.email.trim(),
            address: form.address.trim(),
            registeredAt: today(),
            status: "Active",
        };

        try {
            savePatients([newPatient, ...patients]);
            setForm(emptyForm);
            setShowForm(false);
            toast.success(`Patient registered: ${newPatient.id}`);
        } catch {
            toast.error("Unable to save patient. Please try again.");
        } finally {
            setSaving(false);
        }
    };

    const handleDeletePatient = (patient: Patient) => {
        const confirmed = window.confirm(
            `Delete the demo record for ${patient.fullName}?`
        );

        if (!confirmed) return;

        const updated = patients.filter((item) => item.id !== patient.id);
        savePatients(updated);
        setSelectedPatient(null);
        toast.success("Patient record deleted.");
    };

    const handleExport = () => {
        const headers = [
            "Patient ID",
            "Full Name",
            "Phone",
            "Email",
            "Gender",
            "Date of Birth",
            "Blood Group",
            "Address",
            "Registration Date",
            "Status",
        ];

        const rows = filteredPatients.map((patient) =>
            [
                patient.id,
                patient.fullName,
                patient.phone,
                patient.email,
                patient.gender,
                patient.dob,
                patient.bloodGroup,
                patient.address,
                patient.registeredAt,
                patient.status,
            ]
                .map((value) => `"${String(value).replace(/"/g, '""')}"`)
                .join(",")
        );

        const csv = [headers.join(","), ...rows].join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");

        anchor.href = url;
        anchor.download = "unilab-patients.csv";
        anchor.click();

        URL.revokeObjectURL(url);
        toast.success("Patient list exported.");
    };

    const updateField = (field: keyof typeof emptyForm, value: string) => {
        setForm((previous) => ({ ...previous, [field]: value }));
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#081522]">
                <Activity size={35} className="animate-pulse text-[#38d9cc]" />
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-[#081522] text-slate-100">

            <div className="mx-auto max-w-[1500px] p-5 sm:p-8">
                {/* Page heading */}
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div>
                        <p className="text-[10px] font-semibold tracking-[2px] text-[#38d9cc]">
                            WORKSPACE / PATIENTS
                        </p>
                        <h2 className="mt-3 text-2xl font-bold sm:text-3xl">
                            Patient Management
                        </h2>
                        <p className="mt-2 text-xs text-slate-400">
                            Register, search and manage patient records.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <button
                            onClick={handleExport}
                            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-xs text-slate-300 transition hover:bg-white/[0.08]"
                        >
                            <Download size={16} />
                            Export CSV
                        </button>

                        <button
                            onClick={() => {
                                setForm(emptyForm);
                                setShowForm(true);
                            }}
                            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#00a99d] to-[#26cfc0] px-4 py-3 text-xs font-bold text-[#06212b] shadow-lg shadow-[#00b8a9]/10 transition hover:brightness-110"
                        >
                            <Plus size={17} />
                            Register Patient
                        </button>
                    </div>
                </div>

                {/* Summary cards */}
                <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {[
                        {
                            label: "Total Patients",
                            value: patients.length,
                            icon: Users,
                            color: "text-cyan-400",
                            bg: "bg-cyan-400/10",
                        },
                        {
                            label: "Active Patients",
                            value: activeCount,
                            icon: UserRound,
                            color: "text-emerald-400",
                            bg: "bg-emerald-400/10",
                        },
                        {
                            label: "Inactive Patients",
                            value: patients.length - activeCount,
                            icon: Activity,
                            color: "text-amber-400",
                            bg: "bg-amber-400/10",
                        },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="rounded-2xl border border-white/[0.07] bg-[#0d2030] p-5"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-xs text-slate-400">{item.label}</p>
                                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.bg} ${item.color}`}>
                                    <item.icon size={20} />
                                </div>
                            </div>
                            <p className="mt-4 text-3xl font-bold">{item.value}</p>
                            <p className="mt-1 text-[10px] text-slate-500">
                                Local demo records
                            </p>
                        </div>
                    ))}
                </section>

                {/* Patient list */}
                <section className="mt-7 overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0d2030]">
                    <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center sm:p-6">
                        <div>
                            <h3 className="text-sm font-semibold">All Patients</h3>
                            <p className="mt-1 text-[10px] text-slate-500">
                                {filteredPatients.length} patient records found
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <div className="flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-[#081522] px-3 sm:w-[260px]">
                                <Search size={16} className="shrink-0 text-slate-500" />
                                <input
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search name, ID, phone..."
                                    className="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-600"
                                />
                                {search && (
                                    <button onClick={() => setSearch("")} aria-label="Clear search">
                                        <X size={14} className="text-slate-500" />
                                    </button>
                                )}
                            </div>

                            <div className="flex h-11 items-center gap-2 rounded-xl border border-white/10 bg-[#081522] px-3">
                                <Filter size={15} className="text-slate-500" />
                                <select
                                    value={filter}
                                    onChange={(event) => setFilter(event.target.value)}
                                    className="bg-transparent text-xs text-slate-300 outline-none"
                                >
                                    <option value="All" className="bg-[#0d2030]">All Patients</option>
                                    <option value="Active" className="bg-[#0d2030]">Active</option>
                                    <option value="Inactive" className="bg-[#0d2030]">Inactive</option>
                                </select>
                                <ChevronDown size={13} className="text-slate-500" />
                            </div>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left">
                            <thead>
                                <tr className="border-b border-white/[0.07] text-[9px] tracking-wider text-slate-500">
                                    <th className="px-6 py-4">PATIENT</th>
                                    <th className="px-6 py-4">PATIENT ID</th>
                                    <th className="px-6 py-4">CONTACT</th>
                                    <th className="px-6 py-4">GENDER</th>
                                    <th className="px-6 py-4">REGISTERED</th>
                                    <th className="px-6 py-4">STATUS</th>
                                    <th className="px-6 py-4">ACTION</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredPatients.map((patient) => (
                                    <tr
                                        key={patient.id}
                                        className="border-b border-white/[0.04] transition hover:bg-white/[0.025]"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#00b8a9]/10 text-xs font-bold text-[#38d9cc]">
                                                    {patient.fullName.charAt(0)}
                                                </div>
                                                <span className="text-xs font-semibold text-slate-200">
                                                    {patient.fullName}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 text-[10px] text-slate-400">
                                            {patient.id}
                                        </td>

                                        <td className="px-6 py-4">
                                            <p className="text-[11px] text-slate-300">{patient.phone}</p>
                                            <p className="mt-1 text-[10px] text-slate-500">{patient.email || "—"}</p>
                                        </td>

                                        <td className="px-6 py-4 text-[11px] text-slate-400">
                                            {patient.gender}
                                        </td>

                                        <td className="px-6 py-4 text-[11px] text-slate-400">
                                            {formatDate(patient.registeredAt)}
                                        </td>

                                        <td className="px-6 py-4">
                                            <StatusBadge status={patient.status} />
                                        </td>

                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => setSelectedPatient(patient)}
                                                className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-[10px] text-slate-300 transition hover:border-[#38d9cc]/30 hover:text-[#38d9cc]"
                                            >
                                                <Eye size={14} />
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {filteredPatients.length === 0 && (
                            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                                <Users size={35} className="text-slate-600" />
                                <p className="mt-4 text-sm font-semibold text-slate-300">
                                    No patients found
                                </p>
                                <p className="mt-2 text-xs text-slate-500">
                                    Try another search or register a new patient.
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="border-t border-white/[0.07] px-6 py-4">
                        <p className="text-[10px] text-slate-500">
                            Showing {filteredPatients.length} of {patients.length} records
                        </p>
                    </div>
                </section>

                <p className="mt-6 text-center text-[9px] text-slate-600">
                    UNILAB MEDICAL DIAGNOSTIC SERVICES · LOCAL DEMONSTRATION DATA
                </p>
            </div>

            {/* Add patient modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
                    <div className="my-auto w-full max-w-[650px] overflow-hidden rounded-2xl border border-white/10 bg-[#0d2030] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-white/[0.07] p-5 sm:p-6">
                            <div>
                                <h3 className="text-lg font-bold">Register New Patient</h3>
                                <p className="mt-1 text-[10px] text-slate-500">
                                    Enter the patient's basic information.
                                </p>
                            </div>
                            <button
                                onClick={() => setShowForm(false)}
                                className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white"
                                aria-label="Close registration form"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleAddPatient} className="space-y-5 p-5 sm:p-6">
                            <div className="rounded-xl border border-[#38d9cc]/15 bg-[#00b8a9]/5 p-4">
                                <div className="flex items-center gap-2 text-[#38d9cc]">
                                    <Hash size={16} />
                                    <span className="text-[10px] font-semibold tracking-wider">
                                        PATIENT ID WILL BE GENERATED AUTOMATICALLY
                                    </span>
                                </div>
                                <p className="mt-2 text-xs text-slate-400">
                                    New patient number:{" "}
                                    <strong className="text-white">{nextPatientId()}</strong>
                                </p>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-[10px] font-semibold text-slate-400">
                                        FULL NAME *
                                    </label>
                                    <input
                                        required
                                        value={form.fullName}
                                        onChange={(e) => updateField("fullName", e.target.value)}
                                        placeholder="Enter patient's full name"
                                        className="h-12 w-full rounded-xl border border-white/10 bg-[#081522] px-4 text-xs text-white outline-none transition focus:border-[#38d9cc]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-[10px] font-semibold text-slate-400">
                                        PHONE NUMBER *
                                    </label>
                                    <input
                                        required
                                        type="tel"
                                        value={form.phone}
                                        onChange={(e) => updateField("phone", e.target.value)}
                                        placeholder="+233 XX XXX XXXX"
                                        className="h-12 w-full rounded-xl border border-white/10 bg-[#081522] px-4 text-xs text-white outline-none focus:border-[#38d9cc]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-[10px] font-semibold text-slate-400">
                                        EMAIL ADDRESS
                                    </label>
                                    <input
                                        type="email"
                                        value={form.email}
                                        onChange={(e) => updateField("email", e.target.value)}
                                        placeholder="patient@example.com"
                                        className="h-12 w-full rounded-xl border border-white/10 bg-[#081522] px-4 text-xs text-white outline-none focus:border-[#38d9cc]"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-[10px] font-semibold text-slate-400">
                                        GENDER *
                                    </label>
                                    <select
                                        required
                                        value={form.gender}
                                        onChange={(e) => updateField("gender", e.target.value)}
                                        className="h-12 w-full rounded-xl border border-white/10 bg-[#081522] px-4 text-xs text-white outline-none focus:border-[#38d9cc]"
                                    >
                                        <option value="">Select gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-[10px] font-semibold text-slate-400">
                                        DATE OF BIRTH *
                                    </label>
                                    <input
                                        required
                                        type="date"
                                        max={today()}
                                        value={form.dob}
                                        onChange={(e) => updateField("dob", e.target.value)}
                                        className="h-12 w-full rounded-xl border border-white/10 bg-[#081522] px-4 text-xs text-white outline-none focus:border-[#38d9cc]"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-[10px] font-semibold text-slate-400">
                                        BLOOD GROUP
                                    </label>
                                    <select
                                        value={form.bloodGroup}
                                        onChange={(e) => updateField("bloodGroup", e.target.value)}
                                        className="h-12 w-full rounded-xl border border-white/10 bg-[#081522] px-4 text-xs text-white outline-none focus:border-[#38d9cc]"
                                    >
                                        <option value="">Select blood group (optional)</option>
                                        {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                                            (group) => (
                                                <option key={group} value={group}>{group}</option>
                                            )
                                        )}
                                        <option value="Unknown">Unknown</option>
                                    </select>
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-[10px] font-semibold text-slate-400">
                                        ADDRESS
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={form.address}
                                        onChange={(e) => updateField("address", e.target.value)}
                                        placeholder="Enter residential address"
                                        className="w-full resize-none rounded-xl border border-white/10 bg-[#081522] p-4 text-xs text-white outline-none focus:border-[#38d9cc]"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-white/[0.07] pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="rounded-xl border border-white/10 px-5 py-3 text-xs text-slate-300 hover:bg-white/5"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-xl bg-gradient-to-r from-[#00a99d] to-[#26cfc0] px-6 py-3 text-xs font-bold text-[#06212b] transition hover:brightness-110 disabled:opacity-50"
                                >
                                    {saving ? "Saving..." : "Register Patient"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Patient details modal */}
            {selectedPatient && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
                    <div className="my-auto w-full max-w-[500px] overflow-hidden rounded-2xl border border-white/10 bg-[#0d2030] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-white/[0.07] p-5">
                            <div>
                                <h3 className="text-base font-bold">Patient Details</h3>
                                <p className="mt-1 text-[10px] text-slate-500">
                                    Complete registration information
                                </p>
                            </div>
                            <button
                                onClick={() => setSelectedPatient(null)}
                                aria-label="Close patient details"
                                className="rounded-lg p-2 text-slate-400 hover:bg-white/5"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="p-6">
                            <div className="flex items-center gap-4">
                                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00b8a9]/10 text-xl font-bold text-[#38d9cc]">
                                    {selectedPatient.fullName.charAt(0)}
                                </div>
                                <div>
                                    <h4 className="text-lg font-bold">{selectedPatient.fullName}</h4>
                                    <p className="mt-1 text-[10px] text-[#38d9cc]">
                                        {selectedPatient.id}
                                    </p>
                                    <div className="mt-2">
                                        <StatusBadge status={selectedPatient.status} />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-7 space-y-4">
                                {[
                                    { label: "Phone number", value: selectedPatient.phone, icon: Phone },
                                    { label: "Email address", value: selectedPatient.email || "Not provided", icon: Mail },
                                    { label: "Gender", value: selectedPatient.gender, icon: UserRound },
                                    { label: "Date of birth", value: formatDate(selectedPatient.dob), icon: CalendarDays },
                                    { label: "Blood group", value: selectedPatient.bloodGroup || "Not provided", icon: Droplet },
                                    { label: "Address", value: selectedPatient.address || "Not provided", icon: MapPin },
                                    { label: "Registration date", value: formatDate(selectedPatient.registeredAt), icon: CalendarDays },
                                ].map((item) => (
                                    <div key={item.label} className="flex items-start gap-3">
                                        <item.icon size={16} className="mt-0.5 shrink-0 text-[#38d9cc]" />
                                        <div>
                                            <p className="text-[9px] text-slate-500">{item.label}</p>
                                            <p className="mt-1 text-xs text-slate-200">{item.value}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-7 flex justify-between border-t border-white/[0.07] pt-5">
                                <button
                                    onClick={() => handleDeletePatient(selectedPatient)}
                                    className="flex items-center gap-2 rounded-xl border border-rose-400/20 px-4 py-3 text-[10px] text-rose-400 transition hover:bg-rose-400/10"
                                >
                                    <Trash2 size={14} />
                                    Delete demo record
                                </button>

                                <button
                                    onClick={() => setSelectedPatient(null)}
                                    className="rounded-xl bg-[#00b8a9] px-5 py-3 text-[10px] font-bold text-[#06212b]"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </main>
    );
}
