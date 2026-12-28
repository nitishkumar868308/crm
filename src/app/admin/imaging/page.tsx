
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Plus, Search, Eye, Pencil, Trash2, X, ScanLine,
    CalendarDays, Clock3, CheckCircle2, FileText,
    Download, Filter, UserRound, Image, ClipboardList,
    ShieldCheck, UploadCloud,
} from "lucide-react";
import toast from "react-hot-toast";

type ImagingStatus = "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

type ImagingOrder = {
    id: string;
    patientId: string;
    patientName: string;
    age: string;
    gender: string;
    phone: string;
    modality: string;
    examination: string;
    bodyPart: string;
    appointmentDate: string;
    appointmentTime: string;
    radiologist: string;
    technician: string;
    status: ImagingStatus;
    findings: string;
    impression: string;
    reportDate: string;
    notes: string;
    verified: boolean;
    attachmentName: string;
};

const STORAGE_KEY = "unilab-demo-imaging";
const today = new Date().toISOString().slice(0, 10);

const initialOrders: ImagingOrder[] = [
    {
        id: "IMG-2026-001", patientId: "UNI-2026-001",
        patientName: "Kwame Mensah", age: "34", gender: "Male",
        phone: "024 123 4567", modality: "X-Ray",
        examination: "Chest X-Ray PA View", bodyPart: "Chest",
        appointmentDate: today, appointmentTime: "09:30",
        radiologist: "Dr. K. Boateng", technician: "Samuel Osei",
        status: "COMPLETED",
        findings: "Lung fields appear clear. No focal opacity identified.",
        impression: "No acute cardiopulmonary abnormality identified.",
        reportDate: today, notes: "Routine examination.",
        verified: true, attachmentName: "",
    },
    {
        id: "IMG-2026-002", patientId: "UNI-2026-002",
        patientName: "Ama Owusu", age: "28", gender: "Female",
        phone: "020 456 7890", modality: "Ultrasound",
        examination: "Abdominal Ultrasound", bodyPart: "Abdomen",
        appointmentDate: today, appointmentTime: "11:00",
        radiologist: "Dr. A. Mensah", technician: "Grace Addo",
        status: "IN_PROGRESS", findings: "", impression: "",
        reportDate: "", notes: "", verified: false, attachmentName: "",
    },
    {
        id: "IMG-2026-003", patientId: "UNI-2026-003",
        patientName: "Kofi Asare", age: "45", gender: "Male",
        phone: "055 222 3344", modality: "CT Scan",
        examination: "CT Brain Without Contrast", bodyPart: "Head",
        appointmentDate: today, appointmentTime: "13:00",
        radiologist: "Dr. K. Boateng", technician: "Samuel Osei",
        status: "SCHEDULED", findings: "", impression: "",
        reportDate: "", notes: "Patient to follow preparation instructions.",
        verified: false, attachmentName: "",
    },
    {
        id: "IMG-2026-004", patientId: "UNI-2026-004",
        patientName: "Abena Boateng", age: "31", gender: "Female",
        phone: "027 555 1122", modality: "MRI",
        examination: "MRI Lumbar Spine", bodyPart: "Spine",
        appointmentDate: today, appointmentTime: "15:30",
        radiologist: "Dr. A. Mensah", technician: "Grace Addo",
        status: "SCHEDULED", findings: "", impression: "",
        reportDate: "", notes: "", verified: false, attachmentName: "",
    },
];

const emptyForm: Omit<ImagingOrder, "id"> = {
    patientId: "", patientName: "", age: "", gender: "Male",
    phone: "", modality: "X-Ray", examination: "", bodyPart: "",
    appointmentDate: today, appointmentTime: "09:00",
    radiologist: "", technician: "", status: "SCHEDULED",
    findings: "", impression: "", reportDate: "", notes: "",
    verified: false, attachmentName: "",
};

const inputClass =
    "h-11 w-full rounded-xl border border-white/10 bg-[#081522] px-3 text-xs text-white outline-none placeholder:text-slate-600 focus:border-teal-400/50";

const formatDate = (value: string) => {
    if (!value) return "—";
    return new Date(`${value}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit", month: "short", year: "numeric",
    });
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <label className="block space-y-2">
            <span className="text-[11px] font-medium text-slate-400">{label}</span>
            {children}
        </label>
    );
}

function Detail({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
            <p className="text-[10px] text-slate-500">{label}</p>
            <p className="mt-1.5 break-words text-xs font-medium text-slate-200">{value || "—"}</p>
        </div>
    );
}

function StatusBadge({ status }: { status: ImagingStatus }) {
    const styles = {
        SCHEDULED: "bg-sky-400/10 text-sky-300 border-sky-400/20",
        IN_PROGRESS: "bg-amber-400/10 text-amber-300 border-amber-400/20",
        COMPLETED: "bg-emerald-400/10 text-emerald-300 border-emerald-400/20",
        CANCELLED: "bg-rose-400/10 text-rose-300 border-rose-400/20",
    };

    return (
        <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${styles[status]}`}>
            {status.replace("_", " ")}
        </span>
    );
}

export default function ImagingPage() {
    const [orders, setOrders] = useState<ImagingOrder[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [modalityFilter, setModalityFilter] = useState("ALL");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [viewOrder, setViewOrder] = useState<ImagingOrder | null>(null);
    const [deleteOrder, setDeleteOrder] = useState<ImagingOrder | null>(null);

    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            setOrders(saved ? JSON.parse(saved) as ImagingOrder[] : initialOrders);
        } catch {
            setOrders(initialOrders);
        }
        setLoaded(true);
    }, []);

    useEffect(() => {
        if (loaded) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
        }
    }, [orders, loaded]);

    const filteredOrders = useMemo(() => {
        const term = search.toLowerCase().trim();

        return orders.filter((order) => {
            const matchesSearch = [
                order.id, order.patientName, order.patientId,
                order.examination, order.modality, order.radiologist,
            ].some((value) => value.toLowerCase().includes(term));

            return matchesSearch &&
                (statusFilter === "ALL" || order.status === statusFilter) &&
                (modalityFilter === "ALL" || order.modality === modalityFilter);
        });
    }, [orders, search, statusFilter, modalityFilter]);

    const stats = {
        total: orders.length,
        scheduled: orders.filter((o) => o.status === "SCHEDULED").length,
        progress: orders.filter((o) => o.status === "IN_PROGRESS").length,
        completed: orders.filter((o) => o.status === "COMPLETED").length,
    };

    const openAdd = () => {
        setEditingId(null);
        setForm(emptyForm);
        setModalOpen(true);
    };

    const openEdit = (order: ImagingOrder) => {
        setEditingId(order.id);
        const { id, ...rest } = order;
        setForm(rest);
        setModalOpen(true);
        setViewOrder(null);
    };

    const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!form.patientName.trim() || !form.examination.trim()) {
            toast.error("Patient name and examination are required.");
            return;
        }

        if (!form.appointmentDate || !form.appointmentTime) {
            toast.error("Appointment date and time are required.");
            return;
        }

        if (editingId) {
            setOrders((current) =>
                current.map((item) => item.id === editingId
                    ? { ...form, id: editingId }
                    : item
                )
            );
            toast.success("Imaging order updated.");
        } else {
            const year = new Date().getFullYear();
            const next = orders.reduce((max, item) => {
                const n = Number(item.id.split("-").pop());
                return Number.isFinite(n) ? Math.max(max, n) : max;
            }, 0) + 1;

            setOrders((current) => [
                { ...form, id: `IMG-${year}-${String(next).padStart(3, "0")}` },
                ...current,
            ]);
            toast.success("Imaging order created.");
        }

        setModalOpen(false);
        setEditingId(null);
    };

    const handleDelete = () => {
        if (!deleteOrder) return;

        setOrders((current) =>
            current.filter((item) => item.id !== deleteOrder.id)
        );

        if (viewOrder?.id === deleteOrder.id) setViewOrder(null);

        toast.success("Imaging order deleted.");
        setDeleteOrder(null);
    };

    const updateStatus = (order: ImagingOrder, status: ImagingStatus) => {
        const updated = {
            ...order,
            status,
            verified: status === "COMPLETED" ? order.verified : false,
        };

        setOrders((current) =>
            current.map((item) => item.id === order.id ? updated : item)
        );
        setViewOrder(updated);
        toast.success("Imaging status updated.");
    };

    const verifyReport = (order: ImagingOrder) => {
        if (!order.findings.trim() || !order.impression.trim()) {
            toast.error("Enter findings and impression before verification.");
            return;
        }

        const updated = {
            ...order,
            status: "COMPLETED" as const,
            verified: true,
            reportDate: today,
        };

        setOrders((current) =>
            current.map((item) => item.id === order.id ? updated : item)
        );
        setViewOrder(updated);
        toast.success("Imaging report verified.");
    };

    const handleAttachment = (file?: File) => {
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
            toast.error("File must be smaller than 5 MB.");
            return;
        }
        setForm((current) => ({ ...current, attachmentName: file.name }));
        toast.success("Attachment name added to demo record.");
    };

    const exportCSV = () => {
        const headers = [
            "Imaging ID", "Patient ID", "Patient", "Modality",
            "Examination", "Body Part", "Appointment Date",
            "Appointment Time", "Radiologist", "Status", "Findings",
            "Impression", "Verified",
        ];

        const rows = filteredOrders.map((o) => [
            o.id, o.patientId, o.patientName, o.modality,
            o.examination, o.bodyPart, o.appointmentDate,
            o.appointmentTime, o.radiologist, o.status,
            o.findings, o.impression, o.verified ? "Yes" : "No",
        ]);

        const csv = [headers, ...rows]
            .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
            .join("\n");

        const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = "unilab-imaging-orders.csv";
        link.click();
        URL.revokeObjectURL(url);
        toast.success("Imaging report exported.");
    };

    if (!loaded) {
        return <div className="py-20 text-center text-sm text-slate-400">Loading imaging records...</div>;
    }

    return (
        <div className="space-y-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm text-slate-400">Manage imaging appointments, examinations and radiology reports.</p>
                    <p className="mt-1 text-xs text-slate-600">Imaging / Orders</p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button onClick={exportCSV} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.08]">
                        <Download size={15} /> Export CSV
                    </button>
                    <button onClick={openAdd} className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2.5 text-xs font-bold text-[#06202a] hover:bg-teal-300">
                        <Plus size={16} /> New Imaging Order
                    </button>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    { label: "Total Examinations", value: stats.total, icon: ScanLine, color: "text-teal-300", bg: "bg-teal-400/10" },
                    { label: "Scheduled", value: stats.scheduled, icon: CalendarDays, color: "text-sky-300", bg: "bg-sky-400/10" },
                    { label: "In Progress", value: stats.progress, icon: Clock3, color: "text-amber-300", bg: "bg-amber-400/10" },
                    { label: "Completed", value: stats.completed, icon: CheckCircle2, color: "text-emerald-300", bg: "bg-emerald-400/10" },
                ].map((card) => {
                    const Icon = card.icon;
                    return (
                        <div key={card.label} className="rounded-2xl border border-white/[0.07] bg-[#0d2030] p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-xs text-slate-400">{card.label}</p>
                                <div className={`rounded-xl p-3 ${card.bg} ${card.color}`}><Icon size={20} /></div>
                            </div>
                            <p className="mt-3 text-2xl font-bold text-white">{card.value}</p>
                        </div>
                    );
                })}
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0d2030]">
                <div className="flex flex-col gap-4 border-b border-white/[0.07] p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-white">Imaging Orders</h2>
                        <p className="mt-1 text-xs text-slate-500">Appointments, examinations and reports</p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="relative">
                            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search patient, order, examination..." className={`${inputClass} pl-9 sm:w-64`} />
                        </div>
                        <div className="relative">
                            <Filter size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${inputClass} appearance-none pl-9 pr-7 sm:w-40`}>
                                <option value="ALL">All Status</option>
                                <option value="SCHEDULED">Scheduled</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="COMPLETED">Completed</option>
                                <option value="CANCELLED">Cancelled</option>
                            </select>
                        </div>
                        <select value={modalityFilter} onChange={(e) => setModalityFilter(e.target.value)} className={`${inputClass} sm:w-36`}>
                            <option value="ALL">All Types</option>
                            <option value="X-Ray">X-Ray</option>
                            <option value="Ultrasound">Ultrasound</option>
                            <option value="CT Scan">CT Scan</option>
                            <option value="MRI">MRI</option>
                            <option value="Mammography">Mammography</option>
                            <option value="ECG">ECG</option>
                        </select>
                    </div>
                </div>

                <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[1050px] text-left">
                        <thead className="bg-white/[0.025]">
                            <tr className="text-[10px] uppercase tracking-wider text-slate-500">
                                <th className="px-5 py-4">Order ID</th>
                                <th className="px-5 py-4">Patient</th>
                                <th className="px-5 py-4">Examination</th>
                                <th className="px-5 py-4">Modality</th>
                                <th className="px-5 py-4">Appointment</th>
                                <th className="px-5 py-4">Radiologist</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.05]">
                            {filteredOrders.map((order) => (
                                <tr key={order.id} className="hover:bg-white/[0.025]">
                                    <td className="px-5 py-4 text-xs font-semibold text-teal-300">{order.id}</td>
                                    <td className="px-5 py-4">
                                        <p className="text-xs font-medium text-white">{order.patientName}</p>
                                        <p className="mt-1 text-[10px] text-slate-500">{order.patientId || "No patient ID"}</p>
                                    </td>
                                    <td className="px-5 py-4 text-xs text-slate-300">{order.examination}</td>
                                    <td className="px-5 py-4 text-xs text-slate-400">{order.modality}</td>
                                    <td className="px-5 py-4">
                                        <p className="text-xs text-slate-300">{formatDate(order.appointmentDate)}</p>
                                        <p className="mt-1 text-[10px] text-slate-500">{order.appointmentTime}</p>
                                    </td>
                                    <td className="px-5 py-4 text-xs text-slate-400">{order.radiologist || "Not assigned"}</td>
                                    <td className="px-5 py-4"><StatusBadge status={order.status} /></td>
                                    <td className="px-5 py-4">
                                        <div className="flex justify-end gap-1">
                                            <button onClick={() => setViewOrder(order)} title="View" className="rounded-lg p-2 text-slate-400 hover:bg-teal-400/10 hover:text-teal-300"><Eye size={16} /></button>
                                            <button onClick={() => openEdit(order)} title="Edit" className="rounded-lg p-2 text-slate-400 hover:bg-amber-400/10 hover:text-amber-300"><Pencil size={15} /></button>
                                            <button onClick={() => setDeleteOrder(order)} title="Delete" className="rounded-lg p-2 text-slate-400 hover:bg-rose-400/10 hover:text-rose-300"><Trash2 size={15} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="space-y-3 p-4 md:hidden">
                    {filteredOrders.map((order) => (
                        <div key={order.id} className="rounded-xl border border-white/[0.07] bg-[#081522] p-4">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold text-teal-300">{order.id}</p>
                                    <p className="mt-1 text-sm font-semibold text-white">{order.patientName}</p>
                                    <p className="mt-1 text-[11px] text-slate-500">{order.examination}</p>
                                </div>
                                <StatusBadge status={order.status} />
                            </div>
                            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/[0.06] pt-3">
                                <Detail label="Modality" value={order.modality} />
                                <Detail label="Appointment" value={`${formatDate(order.appointmentDate)} · ${order.appointmentTime}`} />
                            </div>
                            <div className="mt-3 flex justify-end gap-2 border-t border-white/[0.06] pt-3">
                                <button onClick={() => setViewOrder(order)} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300"><Eye size={13} className="inline" /> View</button>
                                <button onClick={() => openEdit(order)} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-amber-300"><Pencil size={13} className="inline" /> Edit</button>
                                <button onClick={() => setDeleteOrder(order)} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-rose-300"><Trash2 size={13} className="inline" /> Delete</button>
                            </div>
                        </div>
                    ))}
                </div>

                {filteredOrders.length === 0 && (
                    <div className="px-5 py-16 text-center">
                        <ScanLine size={30} className="mx-auto text-slate-600" />
                        <p className="mt-3 text-sm font-medium text-slate-300">No imaging orders found</p>
                        <p className="mt-1 text-xs text-slate-500">Try another search or create a new order.</p>
                    </div>
                )}

                <div className="border-t border-white/[0.07] px-5 py-4 text-[11px] text-slate-500">
                    Showing {filteredOrders.length} of {orders.length} imaging orders
                </div>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6">
                    <div className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-white/10 bg-[#0d2030] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                            <div>
                                <h3 className="text-base font-semibold text-white">{editingId ? "Edit Imaging Order" : "Create Imaging Order"}</h3>
                                <p className="mt-1 text-[11px] text-slate-500">Patient, examination and reporting information</p>
                            </div>
                            <button onClick={() => setModalOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={19} /></button>
                        </div>

                        <form onSubmit={handleSave} className="max-h-[75vh] space-y-5 overflow-y-auto p-5 sm:p-6">
                            <div>
                                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-teal-300">Patient Information</p>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Patient Name *">
                                        <input required value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} className={inputClass} placeholder="Patient full name" />
                                    </Field>
                                    <Field label="Patient ID">
                                        <input value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} className={inputClass} placeholder="UNI-2026-001" />
                                    </Field>
                                    <Field label="Phone Number">
                                        <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputClass} placeholder="Patient contact number" />
                                    </Field>
                                    <Field label="Age">
                                        <input value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} className={inputClass} placeholder="Age" />
                                    </Field>
                                    <Field label="Gender">
                                        <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className={inputClass}>
                                            <option>Male</option><option>Female</option><option>Other</option>
                                        </select>
                                    </Field>
                                </div>
                            </div>

                            <div className="border-t border-white/[0.07] pt-5">
                                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-teal-300">Examination Details</p>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Modality">
                                        <select value={form.modality} onChange={(e) => setForm({ ...form, modality: e.target.value })} className={inputClass}>
                                            <option>X-Ray</option><option>Ultrasound</option><option>CT Scan</option><option>MRI</option><option>Mammography</option><option>ECG</option><option>Other</option>
                                        </select>
                                    </Field>
                                    <Field label="Body Part">
                                        <input value={form.bodyPart} onChange={(e) => setForm({ ...form, bodyPart: e.target.value })} className={inputClass} placeholder="e.g. Chest, Abdomen, Head" />
                                    </Field>
                                    <div className="sm:col-span-2">
                                        <Field label="Examination Name *">
                                            <input required value={form.examination} onChange={(e) => setForm({ ...form, examination: e.target.value })} className={inputClass} placeholder="e.g. Chest X-Ray PA View" />
                                        </Field>
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-white/[0.07] pt-5">
                                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-teal-300">Appointment & Assignment</p>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Appointment Date *">
                                        <input required type="date" value={form.appointmentDate} onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })} className={inputClass} />
                                    </Field>
                                    <Field label="Appointment Time *">
                                        <input required type="time" value={form.appointmentTime} onChange={(e) => setForm({ ...form, appointmentTime: e.target.value })} className={inputClass} />
                                    </Field>
                                    <Field label="Radiologist">
                                        <input value={form.radiologist} onChange={(e) => setForm({ ...form, radiologist: e.target.value })} className={inputClass} placeholder="Radiologist name" />
                                    </Field>
                                    <Field label="Imaging Technician">
                                        <input value={form.technician} onChange={(e) => setForm({ ...form, technician: e.target.value })} className={inputClass} placeholder="Technician name" />
                                    </Field>
                                    <Field label="Order Status">
                                        <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ImagingStatus })} className={inputClass}>
                                            <option value="SCHEDULED">Scheduled</option><option value="IN_PROGRESS">In Progress</option><option value="COMPLETED">Completed</option><option value="CANCELLED">Cancelled</option>
                                        </select>
                                    </Field>
                                </div>
                            </div>

                            <div className="border-t border-white/[0.07] pt-5">
                                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-teal-300">Radiology Report</p>
                                <div className="space-y-4">
                                    <Field label="Findings">
                                        <textarea rows={3} value={form.findings} onChange={(e) => setForm({ ...form, findings: e.target.value })} className={`${inputClass} h-auto py-3`} placeholder="Enter radiology findings..." />
                                    </Field>
                                    <Field label="Impression">
                                        <textarea rows={3} value={form.impression} onChange={(e) => setForm({ ...form, impression: e.target.value })} className={`${inputClass} h-auto py-3`} placeholder="Enter radiologist's impression..." />
                                    </Field>
                                    <Field label="Report Date">
                                        <input type="date" value={form.reportDate} onChange={(e) => setForm({ ...form, reportDate: e.target.value })} className={inputClass} />
                                    </Field>
                                    <Field label="Notes">
                                        <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={`${inputClass} h-auto py-3`} placeholder="Additional notes..." />
                                    </Field>
                                    <Field label="Imaging Attachment (Demo)">
                                        <div className="rounded-xl border border-dashed border-white/15 bg-[#081522] p-4">
                                            <label className="flex cursor-pointer items-center gap-3">
                                                <UploadCloud size={22} className="text-teal-300" />
                                                <span className="min-w-0 flex-1">
                                                    <span className="block text-xs font-medium text-slate-300">Choose image or report file</span>
                                                    <span className="mt-1 block text-[10px] text-slate-500">Maximum 5 MB. Demo stores the filename only.</span>
                                                </span>
                                                <input type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => handleAttachment(e.target.files?.[0])} />
                                            </label>
                                            {form.attachmentName && <p className="mt-3 truncate text-xs text-teal-300"><FileText size={13} className="mr-1 inline" />{form.attachmentName}</p>}
                                        </div>
                                    </Field>
                                </div>
                            </div>

                            <div className="flex flex-col-reverse gap-2 border-t border-white/[0.07] pt-4 sm:flex-row sm:justify-end">
                                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-white/10 px-5 py-3 text-xs font-semibold text-slate-300 hover:bg-white/5">Cancel</button>
                                <button type="submit" className="rounded-xl bg-teal-400 px-5 py-3 text-xs font-bold text-[#06202a] hover:bg-teal-300">{editingId ? "Save Changes" : "Create Imaging Order"}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {viewOrder && (
                <div className="fixed inset-0 z-[85] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6">
                    <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#0d2030] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-300">Imaging Record</p>
                                <h3 className="mt-1 text-base font-bold text-white">{viewOrder.id}</h3>
                            </div>
                            <button onClick={() => setViewOrder(null)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={19} /></button>
                        </div>

                        <div className="space-y-4 p-5 sm:p-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-white">{viewOrder.patientName}</p>
                                    <p className="mt-1 text-xs text-slate-500">{viewOrder.patientId || "No patient ID"} · {viewOrder.age || "Age not entered"} · {viewOrder.gender}</p>
                                </div>
                                <StatusBadge status={viewOrder.status} />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <Detail label="Modality" value={viewOrder.modality} />
                                <Detail label="Body Part" value={viewOrder.bodyPart} />
                                <Detail label="Examination" value={viewOrder.examination} />
                                <Detail label="Appointment" value={`${formatDate(viewOrder.appointmentDate)} · ${viewOrder.appointmentTime}`} />
                                <Detail label="Radiologist" value={viewOrder.radiologist} />
                                <Detail label="Technician" value={viewOrder.technician} />
                            </div>

                            <div className="space-y-3 rounded-xl border border-white/[0.07] bg-[#081522] p-4">
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-300">Radiology Report</p>
                                <div>
                                    <p className="text-[10px] text-slate-500">Findings</p>
                                    <p className="mt-1 whitespace-pre-wrap text-xs leading-6 text-slate-300">{viewOrder.findings || "Report not entered."}</p>
                                </div>
                                <div className="border-t border-white/[0.06] pt-3">
                                    <p className="text-[10px] text-slate-500">Impression</p>
                                    <p className="mt-1 whitespace-pre-wrap text-xs leading-6 text-slate-300">{viewOrder.impression || "Not provided."}</p>
                                </div>
                                <Detail label="Report Date" value={formatDate(viewOrder.reportDate)} />
                            </div>

                            <Detail label="Attachment Filename" value={viewOrder.attachmentName || "No attachment"} />
                            <Detail label="Notes" value={viewOrder.notes || "No notes"} />

                            {viewOrder.verified && (
                                <div className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-3 text-xs text-emerald-300">
                                    <ShieldCheck size={17} /> Report marked as verified in this demo.
                                </div>
                            )}

                            <div className="border-t border-white/[0.07] pt-4">
                                <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Update Order Status</p>
                                <div className="flex flex-wrap gap-2">
                                    {(["SCHEDULED", "IN_PROGRESS", "COMPLETED", "CANCELLED"] as const).map((status) => (
                                        <button key={status} onClick={() => updateStatus(viewOrder, status)} className={`rounded-lg border px-3 py-2 text-[10px] font-semibold ${viewOrder.status === status ? "border-teal-400/30 bg-teal-400/10 text-teal-300" : "border-white/10 text-slate-400 hover:bg-white/5"}`}>
                                            {status.replace("_", " ")}
                                        </button>
                                    ))}
                                </div>
                                {viewOrder.findings.trim() && viewOrder.impression.trim() && !viewOrder.verified && (
                                    <button onClick={() => verifyReport(viewOrder)} className="mt-3 w-full rounded-xl bg-emerald-500 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-400">
                                        <ShieldCheck size={15} className="mr-2 inline" /> Verify Radiology Report
                                    </button>
                                )}
                            </div>

                            <div className="flex flex-wrap justify-end gap-2 border-t border-white/[0.07] pt-4">
                                <button onClick={() => setDeleteOrder(viewOrder)} className="rounded-xl border border-rose-400/20 px-4 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-400/10"><Trash2 size={14} className="mr-1 inline" /> Delete</button>
                                <button onClick={() => openEdit(viewOrder)} className="rounded-xl bg-teal-400 px-4 py-2.5 text-xs font-bold text-[#06202a] hover:bg-teal-300"><Pencil size={14} className="mr-1 inline" /> Edit Order</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {deleteOrder && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#0d2030] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
                            <h3 className="text-sm font-semibold text-white">Delete Imaging Order</h3>
                            <button onClick={() => setDeleteOrder(null)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={18} /></button>
                        </div>
                        <div className="p-6 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-400/10 text-rose-400"><Trash2 size={25} /></div>
                            <h4 className="mt-4 text-base font-semibold text-white">Are you sure you want to delete?</h4>
                            <p className="mt-2 text-xs leading-6 text-slate-400">
                                You are about to delete <span className="font-semibold text-rose-300">{deleteOrder.id}</span> for <span className="font-semibold text-white">{deleteOrder.patientName}</span>. This action cannot be undone.
                            </p>
                            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
                                <button onClick={() => setDeleteOrder(null)} className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-xs font-semibold text-slate-300 hover:bg-white/5">Cancel</button>
                                <button onClick={handleDelete} className="flex-1 rounded-xl bg-rose-500 px-4 py-3 text-xs font-bold text-white hover:bg-rose-400"><Trash2 size={14} className="mr-2 inline" /> Yes, Delete</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
