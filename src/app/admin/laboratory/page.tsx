
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Plus, Search, Eye, Pencil, Trash2, X, FlaskConical,
    ClipboardList, CheckCircle2, Clock3, ScanLine, Download,
    Filter, TestTube2, FileText, ShieldCheck, AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";

type Test = {
    id: string;
    name: string;
    category: string;
    price: number;
    sampleType: string;
    turnaround: string;
    description: string;
    active: boolean;
};

type LabOrder = {
    id: string;
    patientId: string;
    patientName: string;
    age: string;
    gender: string;
    testId: string;
    testName: string;
    sampleType: string;
    collectionDate: string;
    status: "REGISTERED" | "COLLECTED" | "PROCESSING" | "COMPLETED";
    result: string;
    referenceRange: string;
    remarks: string;
    verified: boolean;
};

type ModalType = "test" | "order" | null;
type RecordType = { type: "test"; data: Test } | { type: "order"; data: LabOrder };

const STORAGE_KEY = "unilab-demo-laboratory";

const today = new Date().toISOString().slice(0, 10);

const initialTests: Test[] = [
    { id: "TST-001", name: "Full Blood Count (FBC)", category: "Haematology", price: 250, sampleType: "Blood", turnaround: "4 Hours", description: "Complete blood count analysis.", active: true },
    { id: "TST-002", name: "Liver Function Test", category: "Biochemistry", price: 420, sampleType: "Blood", turnaround: "6 Hours", description: "Assessment of liver function.", active: true },
    { id: "TST-003", name: "Malaria Parasite Test", category: "Microbiology", price: 100, sampleType: "Blood", turnaround: "2 Hours", description: "Malaria parasite screening.", active: true },
    { id: "TST-004", name: "Urine Routine Examination", category: "Clinical Pathology", price: 120, sampleType: "Urine", turnaround: "3 Hours", description: "Routine urine analysis.", active: true },
    { id: "TST-005", name: "Fasting Blood Sugar", category: "Biochemistry", price: 80, sampleType: "Blood", turnaround: "2 Hours", description: "Fasting glucose measurement.", active: true },
];

const initialOrders: LabOrder[] = [
    { id: "LAB-2026-001", patientId: "UNI-2026-001", patientName: "Kwame Mensah", age: "34", gender: "Male", testId: "TST-001", testName: "Full Blood Count (FBC)", sampleType: "Blood", collectionDate: today, status: "COMPLETED", result: "Haemoglobin: 13.8 g/dL; WBC: 6.2 × 10⁹/L; Platelets: 250 × 10⁹/L", referenceRange: "Hb: 13–17 g/dL; WBC: 4–11 × 10⁹/L", remarks: "Within expected limits.", verified: true },
    { id: "LAB-2026-002", patientId: "UNI-2026-002", patientName: "Ama Owusu", age: "28", gender: "Female", testId: "TST-002", testName: "Liver Function Test", sampleType: "Blood", collectionDate: today, status: "PROCESSING", result: "", referenceRange: "", remarks: "", verified: false },
    { id: "LAB-2026-003", patientId: "UNI-2026-003", patientName: "Kofi Asare", age: "45", gender: "Male", testId: "TST-003", testName: "Malaria Parasite Test", sampleType: "Blood", collectionDate: today, status: "COLLECTED", result: "", referenceRange: "", remarks: "", verified: false },
    { id: "LAB-2026-004", patientId: "UNI-2026-004", patientName: "Abena Boateng", age: "31", gender: "Female", testId: "TST-004", testName: "Urine Routine Examination", sampleType: "Urine", collectionDate: today, status: "REGISTERED", result: "", referenceRange: "", remarks: "", verified: false },
];

const emptyTest: Omit<Test, "id"> = {
    name: "", category: "Haematology", price: 0, sampleType: "Blood",
    turnaround: "4 Hours", description: "", active: true,
};

const emptyOrder: Omit<LabOrder, "id"> = {
    patientId: "", patientName: "", age: "", gender: "Male",
    testId: "", testName: "", sampleType: "Blood",
    collectionDate: today, status: "REGISTERED", result: "",
    referenceRange: "", remarks: "", verified: false,
};

const inputClass =
    "h-11 w-full rounded-xl border border-white/10 bg-[#081522] px-3 text-xs text-white outline-none placeholder:text-slate-600 focus:border-teal-400/50";

const money = (value: number) =>
    new Intl.NumberFormat("en-GH", {
        style: "currency", currency: "GHS", maximumFractionDigits: 2,
    }).format(value);

function Field({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <label className="block space-y-2">
            <span className="text-[11px] font-medium text-slate-400">{label}</span>
            {children}
        </label>
    );
}

function StatusBadge({ status }: { status: LabOrder["status"] }) {
    const styles = {
        REGISTERED: "bg-slate-400/10 text-slate-300 border-slate-400/20",
        COLLECTED: "bg-sky-400/10 text-sky-300 border-sky-400/20",
        PROCESSING: "bg-amber-400/10 text-amber-300 border-amber-400/20",
        COMPLETED: "bg-emerald-400/10 text-emerald-300 border-emerald-400/20",
    };

    return (
        <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold ${styles[status]}`}>
            {status}
        </span>
    );
}

export default function LaboratoryPage() {
    const [tests, setTests] = useState<Test[]>([]);
    const [orders, setOrders] = useState<LabOrder[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [tab, setTab] = useState<"orders" | "tests">("orders");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");

    const [modal, setModal] = useState<ModalType>(null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [testForm, setTestForm] = useState(emptyTest);
    const [orderForm, setOrderForm] = useState(emptyOrder);

    const [viewRecord, setViewRecord] = useState<RecordType | null>(null);
    const [deleteRecord, setDeleteRecord] = useState<RecordType | null>(null);

    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                setTests(parsed.tests ?? initialTests);
                setOrders(parsed.orders ?? initialOrders);
            } else {
                setTests(initialTests);
                setOrders(initialOrders);
            }
        } catch {
            setTests(initialTests);
            setOrders(initialOrders);
        }
        setLoaded(true);
    }, []);

    useEffect(() => {
        if (loaded) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ tests, orders }));
        }
    }, [tests, orders, loaded]);

    const filteredOrders = useMemo(() => {
        const term = search.toLowerCase().trim();
        return orders.filter((order) => {
            const matches =
                order.id.toLowerCase().includes(term) ||
                order.patientName.toLowerCase().includes(term) ||
                order.patientId.toLowerCase().includes(term) ||
                order.testName.toLowerCase().includes(term);
            return matches && (statusFilter === "ALL" || order.status === statusFilter);
        });
    }, [orders, search, statusFilter]);

    const filteredTests = useMemo(() => {
        const term = search.toLowerCase().trim();
        return tests.filter((test) =>
            [test.id, test.name, test.category, test.sampleType]
                .some((value) => value.toLowerCase().includes(term))
        );
    }, [tests, search]);

    const stats = {
        total: orders.length,
        pending: orders.filter((o) => o.status !== "COMPLETED").length,
        completed: orders.filter((o) => o.status === "COMPLETED").length,
        catalogue: tests.length,
    };

    const openAddTest = () => {
        setEditingId(null);
        setTestForm(emptyTest);
        setModal("test");
    };

    const openAddOrder = () => {
        setEditingId(null);
        setOrderForm(emptyOrder);
        setModal("order");
    };

    const openEdit = (record: RecordType) => {
        setEditingId(record.data.id);
        if (record.type === "test") {
            setTestForm(record.data);
            setModal("test");
        } else {
            setOrderForm(record.data);
            setModal("order");
        }
        setViewRecord(null);
    };

    const saveTest = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!testForm.name.trim() || testForm.price <= 0) {
            toast.error("Enter a test name and a valid price.");
            return;
        }

        if (editingId) {
            setTests((current) =>
                current.map((item) => item.id === editingId ? { ...testForm, id: editingId } : item)
            );
            toast.success("Test updated successfully.");
        } else {
            const next = tests.reduce((max, item) => {
                const n = Number(item.id.split("-").pop());
                return Number.isFinite(n) ? Math.max(max, n) : max;
            }, 0) + 1;
            setTests((current) => [{ ...testForm, id: `TST-${String(next).padStart(3, "0")}` }, ...current]);
            toast.success("Test added to catalogue.");
        }
        setModal(null);
    };

    const saveOrder = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!orderForm.patientName.trim() || !orderForm.testName.trim()) {
            toast.error("Patient name and test are required.");
            return;
        }

        if (editingId) {
            setOrders((current) =>
                current.map((item) => item.id === editingId ? { ...orderForm, id: editingId } : item)
            );
            toast.success("Lab order updated.");
        } else {
            const year = new Date().getFullYear();
            const next = orders.reduce((max, item) => {
                const n = Number(item.id.split("-").pop());
                return Number.isFinite(n) ? Math.max(max, n) : max;
            }, 0) + 1;
            setOrders((current) => [
                { ...orderForm, id: `LAB-${year}-${String(next).padStart(3, "0")}` },
                ...current,
            ]);
            toast.success("Sample registered successfully.");
        }
        setModal(null);
    };

    const confirmDelete = () => {
        if (!deleteRecord) return;

        if (deleteRecord.type === "test") {
            setTests((current) => current.filter((item) => item.id !== deleteRecord.data.id));
        } else {
            setOrders((current) => current.filter((item) => item.id !== deleteRecord.data.id));
        }

        if (viewRecord?.data.id === deleteRecord.data.id) setViewRecord(null);
        toast.success("Record deleted successfully.");
        setDeleteRecord(null);
    };

    const updateStatus = (order: LabOrder, status: LabOrder["status"]) => {
        setOrders((current) =>
            current.map((item) =>
                item.id === order.id
                    ? { ...item, status, verified: status === "COMPLETED" ? item.verified : false }
                    : item
            )
        );
        setViewRecord((current) =>
            current?.type === "order" && current.data.id === order.id
                ? { type: "order", data: { ...order, status, verified: status === "COMPLETED" ? order.verified : false } }
                : current
        );
        toast.success(`Sample status changed to ${status.toLowerCase()}.`);
    };

    const verifyResult = (order: LabOrder) => {
        if (!order.result.trim()) {
            toast.error("Enter the test result before verification.");
            return;
        }
        setOrders((current) =>
            current.map((item) => item.id === order.id
                ? { ...item, status: "COMPLETED", verified: true }
                : item
            )
        );
        setViewRecord({ type: "order", data: { ...order, status: "COMPLETED", verified: true } });
        toast.success("Result marked as verified.");
    };

    const exportOrders = () => {
        const headers = ["Lab ID", "Patient ID", "Patient", "Test", "Sample", "Date", "Status", "Result", "Verified"];
        const rows = filteredOrders.map((o) => [
            o.id, o.patientId, o.patientName, o.testName, o.sampleType,
            o.collectionDate, o.status, o.result, o.verified ? "Yes" : "No",
        ]);
        const csv = [headers, ...rows]
            .map((row) => row.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
            .join("\n");
        const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = "unilab-laboratory-orders.csv";
        link.click();
        URL.revokeObjectURL(url);
        toast.success("Laboratory report exported.");
    };

    if (!loaded) {
        return <div className="py-20 text-center text-sm text-slate-400">Loading laboratory...</div>;
    }

    return (
        <div className="space-y-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm text-slate-400">Manage diagnostic tests, samples and laboratory results.</p>
                    <p className="mt-1 text-xs text-slate-600">Laboratory / {tab === "orders" ? "Sample Orders" : "Test Catalogue"}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {tab === "orders" && (
                        <button onClick={exportOrders} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-white/[0.08]">
                            <Download size={15} /> Export
                        </button>
                    )}
                    <button
                        onClick={tab === "orders" ? openAddOrder : openAddTest}
                        className="inline-flex items-center gap-2 rounded-xl bg-teal-400 px-4 py-2.5 text-xs font-bold text-[#06202a] hover:bg-teal-300"
                    >
                        <Plus size={16} /> {tab === "orders" ? "Register Sample" : "Add Test"}
                    </button>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    { label: "Total Lab Orders", value: stats.total, icon: ClipboardList, color: "text-teal-300", bg: "bg-teal-400/10" },
                    { label: "Pending Work", value: stats.pending, icon: Clock3, color: "text-amber-300", bg: "bg-amber-400/10" },
                    { label: "Completed Results", value: stats.completed, icon: CheckCircle2, color: "text-emerald-300", bg: "bg-emerald-400/10" },
                    { label: "Available Tests", value: stats.catalogue, icon: TestTube2, color: "text-violet-300", bg: "bg-violet-400/10" },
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
                    <div className="flex flex-wrap gap-2">
                        <button onClick={() => { setTab("orders"); setSearch(""); }} className={`rounded-xl px-4 py-2.5 text-xs font-semibold ${tab === "orders" ? "bg-teal-400 text-[#06202a]" : "bg-white/[0.04] text-slate-400 hover:text-white"}`}>
                            Sample Orders
                        </button>
                        <button onClick={() => { setTab("tests"); setSearch(""); }} className={`rounded-xl px-4 py-2.5 text-xs font-semibold ${tab === "tests" ? "bg-teal-400 text-[#06202a]" : "bg-white/[0.04] text-slate-400 hover:text-white"}`}>
                            Test Catalogue
                        </button>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="relative">
                            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={tab === "orders" ? "Search patient, lab ID, test..." : "Search tests or category..."} className={`${inputClass} pl-9 sm:w-64`} />
                        </div>
                        {tab === "orders" && (
                            <div className="relative">
                                <Filter size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${inputClass} appearance-none pl-9 pr-7 sm:w-40`}>
                                    <option value="ALL">All Status</option>
                                    <option value="REGISTERED">Registered</option>
                                    <option value="COLLECTED">Collected</option>
                                    <option value="PROCESSING">Processing</option>
                                    <option value="COMPLETED">Completed</option>
                                </select>
                            </div>
                        )}
                    </div>
                </div>

                {tab === "orders" ? (
                    <>
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full min-w-[900px] text-left">
                                <thead className="bg-white/[0.025]">
                                    <tr className="text-[10px] uppercase tracking-wider text-slate-500">
                                        <th className="px-5 py-4">Lab / Barcode ID</th>
                                        <th className="px-5 py-4">Patient</th>
                                        <th className="px-5 py-4">Test</th>
                                        <th className="px-5 py-4">Sample</th>
                                        <th className="px-5 py-4">Date</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.05]">
                                    {filteredOrders.map((order) => (
                                        <tr key={order.id} className="hover:bg-white/[0.025]">
                                            <td className="px-5 py-4">
                                                <p className="text-xs font-semibold text-teal-300">{order.id}</p>
                                                <p className="mt-1 text-[10px] text-slate-500">Barcode reference</p>
                                            </td>
                                            <td className="px-5 py-4">
                                                <p className="text-xs font-medium text-white">{order.patientName}</p>
                                                <p className="mt-1 text-[10px] text-slate-500">{order.patientId || "No patient ID"}</p>
                                            </td>
                                            <td className="px-5 py-4 text-xs text-slate-300">{order.testName}</td>
                                            <td className="px-5 py-4 text-xs text-slate-400">{order.sampleType}</td>
                                            <td className="px-5 py-4 text-xs text-slate-400">{order.collectionDate}</td>
                                            <td className="px-5 py-4"><StatusBadge status={order.status} /></td>
                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-1">
                                                    <button onClick={() => setViewRecord({ type: "order", data: order })} title="View" className="rounded-lg p-2 text-slate-400 hover:bg-teal-400/10 hover:text-teal-300"><Eye size={16} /></button>
                                                    <button onClick={() => openEdit({ type: "order", data: order })} title="Edit" className="rounded-lg p-2 text-slate-400 hover:bg-amber-400/10 hover:text-amber-300"><Pencil size={15} /></button>
                                                    <button onClick={() => setDeleteRecord({ type: "order", data: order })} title="Delete" className="rounded-lg p-2 text-slate-400 hover:bg-rose-400/10 hover:text-rose-300"><Trash2 size={15} /></button>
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
                                    <div className="flex flex-wrap items-start justify-between gap-2">
                                        <div>
                                            <p className="text-xs font-semibold text-teal-300">{order.id}</p>
                                            <p className="mt-1 text-sm font-semibold text-white">{order.patientName}</p>
                                            <p className="mt-1 text-[11px] text-slate-500">{order.testName}</p>
                                        </div>
                                        <StatusBadge status={order.status} />
                                    </div>
                                    <p className="mt-3 text-[11px] text-slate-500">{order.sampleType} · {order.collectionDate}</p>
                                    <div className="mt-3 flex justify-end gap-2 border-t border-white/[0.06] pt-3">
                                        <button onClick={() => setViewRecord({ type: "order", data: order })} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300"><Eye size={13} className="inline" /> View</button>
                                        <button onClick={() => openEdit({ type: "order", data: order })} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-amber-300"><Pencil size={13} className="inline" /> Edit</button>
                                        <button onClick={() => setDeleteRecord({ type: "order", data: order })} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-rose-300"><Trash2 size={13} className="inline" /> Delete</button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {filteredOrders.length === 0 && <EmptyState label="No lab orders found." />}
                    </>
                ) : (
                    <>
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full min-w-[800px] text-left">
                                <thead className="bg-white/[0.025]">
                                    <tr className="text-[10px] uppercase tracking-wider text-slate-500">
                                        <th className="px-5 py-4">Test ID</th>
                                        <th className="px-5 py-4">Test Name</th>
                                        <th className="px-5 py-4">Category</th>
                                        <th className="px-5 py-4">Sample</th>
                                        <th className="px-5 py-4">Price</th>
                                        <th className="px-5 py-4">Status</th>
                                        <th className="px-5 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.05]">
                                    {filteredTests.map((test) => (
                                        <tr key={test.id} className="hover:bg-white/[0.025]">
                                            <td className="px-5 py-4 text-xs font-semibold text-teal-300">{test.id}</td>
                                            <td className="px-5 py-4 text-xs font-medium text-white">{test.name}</td>
                                            <td className="px-5 py-4 text-xs text-slate-400">{test.category}</td>
                                            <td className="px-5 py-4 text-xs text-slate-400">{test.sampleType}</td>
                                            <td className="px-5 py-4 text-xs font-semibold text-white">{money(test.price)}</td>
                                            <td className="px-5 py-4">
                                                <span className={`rounded-full border px-2.5 py-1 text-[10px] ${test.active ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300" : "border-slate-400/20 bg-slate-400/10 text-slate-400"}`}>{test.active ? "ACTIVE" : "INACTIVE"}</span>
                                            </td>
                                            <td className="px-5 py-4">
                                                <div className="flex justify-end gap-1">
                                                    <button onClick={() => setViewRecord({ type: "test", data: test })} className="rounded-lg p-2 text-slate-400 hover:text-teal-300"><Eye size={16} /></button>
                                                    <button onClick={() => openEdit({ type: "test", data: test })} className="rounded-lg p-2 text-slate-400 hover:text-amber-300"><Pencil size={15} /></button>
                                                    <button onClick={() => setDeleteRecord({ type: "test", data: test })} className="rounded-lg p-2 text-slate-400 hover:text-rose-300"><Trash2 size={15} /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="grid gap-3 p-4 sm:grid-cols-2 md:hidden">
                            {filteredTests.map((test) => (
                                <div key={test.id} className="rounded-xl border border-white/[0.07] bg-[#081522] p-4">
                                    <p className="text-[10px] text-teal-300">{test.id}</p>
                                    <p className="mt-1 text-sm font-semibold text-white">{test.name}</p>
                                    <p className="mt-1 text-[11px] text-slate-500">{test.category} · {test.sampleType}</p>
                                    <p className="mt-3 text-base font-bold text-white">{money(test.price)}</p>
                                    <div className="mt-3 flex justify-end gap-2 border-t border-white/[0.06] pt-3">
                                        <button onClick={() => setViewRecord({ type: "test", data: test })} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300">View</button>
                                        <button onClick={() => openEdit({ type: "test", data: test })} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-amber-300">Edit</button>
                                        <button onClick={() => setDeleteRecord({ type: "test", data: test })} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-rose-300">Delete</button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {filteredTests.length === 0 && <EmptyState label="No tests found." />}
                    </>
                )}

                <div className="border-t border-white/[0.07] px-5 py-4 text-[11px] text-slate-500">
                    {tab === "orders" ? `${filteredOrders.length} of ${orders.length} lab orders` : `${filteredTests.length} of ${tests.length} tests`}
                </div>
            </div>

            {modal && (
                <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6">
                    <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#0d2030] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                            <div>
                                <h3 className="text-base font-semibold text-white">
                                    {modal === "test" ? (editingId ? "Edit Test" : "Add New Test") : (editingId ? "Edit Lab Order" : "Register New Sample")}
                                </h3>
                                <p className="mt-1 text-[11px] text-slate-500">Complete the information below.</p>
                            </div>
                            <button onClick={() => setModal(null)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={19} /></button>
                        </div>

                        {modal === "test" ? (
                            <form onSubmit={saveTest} className="max-h-[75vh] space-y-4 overflow-y-auto p-5 sm:p-6">
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Test Name *">
                                        <input required value={testForm.name} onChange={(e) => setTestForm({ ...testForm, name: e.target.value })} className={inputClass} placeholder="e.g. Full Blood Count" />
                                    </Field>
                                    <Field label="Category">
                                        <select value={testForm.category} onChange={(e) => setTestForm({ ...testForm, category: e.target.value })} className={inputClass}>
                                            <option>Haematology</option><option>Biochemistry</option><option>Microbiology</option><option>Clinical Pathology</option><option>Immunology</option><option>Serology</option><option>Other</option>
                                        </select>
                                    </Field>
                                    <Field label="Price (GHS) *">
                                        <input required type="number" min="0.01" step="0.01" value={testForm.price} onChange={(e) => setTestForm({ ...testForm, price: Number(e.target.value) })} className={inputClass} />
                                    </Field>
                                    <Field label="Sample Type">
                                        <select value={testForm.sampleType} onChange={(e) => setTestForm({ ...testForm, sampleType: e.target.value })} className={inputClass}>
                                            <option>Blood</option><option>Urine</option><option>Stool</option><option>Swab</option><option>Sputum</option><option>Other</option>
                                        </select>
                                    </Field>
                                    <Field label="Turnaround Time">
                                        <input value={testForm.turnaround} onChange={(e) => setTestForm({ ...testForm, turnaround: e.target.value })} className={inputClass} placeholder="e.g. 4 Hours" />
                                    </Field>
                                    <Field label="Availability">
                                        <select value={testForm.active ? "ACTIVE" : "INACTIVE"} onChange={(e) => setTestForm({ ...testForm, active: e.target.value === "ACTIVE" })} className={inputClass}>
                                            <option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option>
                                        </select>
                                    </Field>
                                </div>
                                <Field label="Description">
                                    <textarea rows={3} value={testForm.description} onChange={(e) => setTestForm({ ...testForm, description: e.target.value })} className={`${inputClass} h-auto py-3`} placeholder="Test details..." />
                                </Field>
                                <FormActions onCancel={() => setModal(null)} submitLabel={editingId ? "Save Changes" : "Add Test"} />
                            </form>
                        ) : (
                            <form onSubmit={saveOrder} className="max-h-[75vh] space-y-5 overflow-y-auto p-5 sm:p-6">
                                <div>
                                    <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-teal-300">Patient Details</p>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Field label="Patient Name *">
                                            <input required value={orderForm.patientName} onChange={(e) => setOrderForm({ ...orderForm, patientName: e.target.value })} className={inputClass} placeholder="Patient full name" />
                                        </Field>
                                        <Field label="Patient ID">
                                            <input value={orderForm.patientId} onChange={(e) => setOrderForm({ ...orderForm, patientId: e.target.value })} className={inputClass} placeholder="UNI-2026-001" />
                                        </Field>
                                        <Field label="Age">
                                            <input value={orderForm.age} onChange={(e) => setOrderForm({ ...orderForm, age: e.target.value })} className={inputClass} placeholder="Age" />
                                        </Field>
                                        <Field label="Gender">
                                            <select value={orderForm.gender} onChange={(e) => setOrderForm({ ...orderForm, gender: e.target.value })} className={inputClass}>
                                                <option>Male</option><option>Female</option><option>Other</option>
                                            </select>
                                        </Field>
                                    </div>
                                </div>

                                <div className="border-t border-white/[0.07] pt-5">
                                    <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-teal-300">Test & Sample</p>
                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <Field label="Select Test">
                                            <select
                                                value={orderForm.testId}
                                                onChange={(e) => {
                                                    const selected = tests.find((t) => t.id === e.target.value);
                                                    setOrderForm({
                                                        ...orderForm,
                                                        testId: selected?.id ?? "",
                                                        testName: selected?.name ?? "",
                                                        sampleType: selected?.sampleType ?? orderForm.sampleType,
                                                    });
                                                }}
                                                className={inputClass}
                                            >
                                                <option value="">Choose a test</option>
                                                {tests.filter((t) => t.active).map((t) => <option key={t.id} value={t.id}>{t.name} — {money(t.price)}</option>)}
                                            </select>
                                        </Field>
                                        <Field label="Test Name *">
                                            <input required value={orderForm.testName} onChange={(e) => setOrderForm({ ...orderForm, testName: e.target.value })} className={inputClass} placeholder="Test name" />
                                        </Field>
                                        <Field label="Sample Type">
                                            <select value={orderForm.sampleType} onChange={(e) => setOrderForm({ ...orderForm, sampleType: e.target.value })} className={inputClass}>
                                                <option>Blood</option><option>Urine</option><option>Stool</option><option>Swab</option><option>Sputum</option><option>Other</option>
                                            </select>
                                        </Field>
                                        <Field label="Collection Date">
                                            <input type="date" value={orderForm.collectionDate} onChange={(e) => setOrderForm({ ...orderForm, collectionDate: e.target.value })} className={inputClass} />
                                        </Field>
                                        <Field label="Sample Status">
                                            <select value={orderForm.status} onChange={(e) => setOrderForm({ ...orderForm, status: e.target.value as LabOrder["status"] })} className={inputClass}>
                                                <option value="REGISTERED">Registered</option><option value="COLLECTED">Collected</option><option value="PROCESSING">Processing</option><option value="COMPLETED">Completed</option>
                                            </select>
                                        </Field>
                                    </div>
                                </div>

                                <div className="border-t border-white/[0.07] pt-5">
                                    <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-teal-300">Result Entry</p>
                                    <div className="space-y-4">
                                        <Field label="Test Result">
                                            <textarea rows={3} value={orderForm.result} onChange={(e) => setOrderForm({ ...orderForm, result: e.target.value })} className={`${inputClass} h-auto py-3`} placeholder="Enter test findings and values..." />
                                        </Field>
                                        <Field label="Reference Range">
                                            <input value={orderForm.referenceRange} onChange={(e) => setOrderForm({ ...orderForm, referenceRange: e.target.value })} className={inputClass} placeholder="Enter applicable reference range" />
                                        </Field>
                                        <Field label="Remarks">
                                            <textarea rows={2} value={orderForm.remarks} onChange={(e) => setOrderForm({ ...orderForm, remarks: e.target.value })} className={`${inputClass} h-auto py-3`} placeholder="Additional observations..." />
                                        </Field>
                                    </div>
                                </div>
                                <FormActions onCancel={() => setModal(null)} submitLabel={editingId ? "Save Changes" : "Register Sample"} />
                            </form>
                        )}
                    </div>
                </div>
            )}

            {viewRecord && (
                <div className="fixed inset-0 z-[85] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6">
                    <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#0d2030] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-300">{viewRecord.type === "test" ? "Test Details" : "Laboratory Record"}</p>
                                <h3 className="mt-1 text-base font-bold text-white">{viewRecord.data.id}</h3>
                            </div>
                            <button onClick={() => setViewRecord(null)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={19} /></button>
                        </div>

                        <div className="space-y-4 p-5 sm:p-6">
                            {viewRecord.type === "test" ? (
                                <>
                                    <div>
                                        <p className="text-sm font-semibold text-white">{viewRecord.data.name}</p>
                                        <p className="mt-1 text-xs text-slate-500">{viewRecord.data.category}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <Detail label="Price" value={money(viewRecord.data.price)} />
                                        <Detail label="Sample Type" value={viewRecord.data.sampleType} />
                                        <Detail label="Turnaround" value={viewRecord.data.turnaround} />
                                        <Detail label="Availability" value={viewRecord.data.active ? "Active" : "Inactive"} />
                                    </div>
                                    <Detail label="Description" value={viewRecord.data.description || "No description provided."} />
                                </>
                            ) : (
                                <>
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <p className="text-sm font-semibold text-white">{viewRecord.data.patientName}</p>
                                            <p className="mt-1 text-xs text-slate-500">{viewRecord.data.patientId || "No patient ID"} · {viewRecord.data.age || "Age not entered"} · {viewRecord.data.gender}</p>
                                        </div>
                                        <StatusBadge status={viewRecord.data.status} />
                                    </div>

                                    <div className="rounded-xl border border-teal-400/15 bg-teal-400/[0.05] p-4">
                                        <div className="flex items-center gap-2 text-teal-300"><ScanLine size={17} /><p className="text-xs font-semibold">Sample Barcode Reference</p></div>
                                        <p className="mt-2 text-lg font-bold tracking-wider text-white">{viewRecord.data.id}</p>
                                        <p className="mt-1 text-[10px] text-slate-500">Demo reference ID — physical barcode printing is not connected.</p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <Detail label="Test" value={viewRecord.data.testName} />
                                        <Detail label="Sample Type" value={viewRecord.data.sampleType} />
                                        <Detail label="Collection Date" value={viewRecord.data.collectionDate} />
                                        <Detail label="Verification" value={viewRecord.data.verified ? "Verified" : "Not verified"} />
                                    </div>

                                    <Detail label="Result" value={viewRecord.data.result || "Result not entered yet."} />
                                    <Detail label="Reference Range" value={viewRecord.data.referenceRange || "Not provided."} />
                                    <Detail label="Remarks" value={viewRecord.data.remarks || "No remarks."} />

                                    {viewRecord.data.verified && (
                                        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.06] p-3 text-xs text-emerald-300">
                                            <ShieldCheck size={17} /> Result marked as verified in this demo.
                                        </div>
                                    )}

                                    <div className="border-t border-white/[0.07] pt-4">
                                        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Update Sample Status</p>
                                        <div className="flex flex-wrap gap-2">
                                            {(["REGISTERED", "COLLECTED", "PROCESSING", "COMPLETED"] as const).map((status) => (
                                                <button key={status} onClick={() => updateStatus(viewRecord.data as LabOrder, status)} className={`rounded-lg border px-3 py-2 text-[10px] font-semibold ${viewRecord.data.status === status ? "border-teal-400/30 bg-teal-400/10 text-teal-300" : "border-white/10 text-slate-400 hover:bg-white/5"}`}>
                                                    {status}
                                                </button>
                                            ))}
                                        </div>
                                        {viewRecord.data.result.trim() && !viewRecord.data.verified && (
                                            <button onClick={() => verifyResult(viewRecord.data as LabOrder)} className="mt-3 w-full rounded-xl bg-emerald-500 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-400">
                                                <ShieldCheck size={15} className="mr-2 inline" /> Verify Result
                                            </button>
                                        )}
                                    </div>
                                </>
                            )}

                            <div className="flex flex-wrap justify-end gap-2 border-t border-white/[0.07] pt-4">
                                <button onClick={() => setDeleteRecord(viewRecord)} className="rounded-xl border border-rose-400/20 px-4 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-400/10"><Trash2 size={14} className="mr-1 inline" /> Delete</button>
                                <button onClick={() => openEdit(viewRecord)} className="rounded-xl bg-teal-400 px-4 py-2.5 text-xs font-bold text-[#06202a] hover:bg-teal-300"><Pencil size={14} className="mr-1 inline" /> Edit</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {deleteRecord && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#0d2030] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
                            <h3 className="text-sm font-semibold text-white">Delete Record</h3>
                            <button onClick={() => setDeleteRecord(null)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={18} /></button>
                        </div>
                        <div className="p-6 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-400/10 text-rose-400"><Trash2 size={25} /></div>
                            <h4 className="mt-4 text-base font-semibold text-white">Are you sure?</h4>
                            <p className="mt-2 text-xs leading-6 text-slate-400">
                                You are about to delete <span className="font-semibold text-rose-300">{deleteRecord.data.id}</span>. This action cannot be undone.
                            </p>
                            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
                                <button onClick={() => setDeleteRecord(null)} className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-xs font-semibold text-slate-300 hover:bg-white/5">Cancel</button>
                                <button onClick={confirmDelete} className="flex-1 rounded-xl bg-rose-500 px-4 py-3 text-xs font-bold text-white hover:bg-rose-400"><Trash2 size={14} className="mr-2 inline" /> Yes, Delete</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function Detail({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
            <p className="text-[10px] text-slate-500">{label}</p>
            <p className="mt-1.5 break-words text-xs font-medium text-slate-200">{value}</p>
        </div>
    );
}

function EmptyState({ label }: { label: string }) {
    return (
        <div className="px-5 py-16 text-center">
            <FlaskConical size={30} className="mx-auto text-slate-600" />
            <p className="mt-3 text-sm font-medium text-slate-300">{label}</p>
            <p className="mt-1 text-xs text-slate-500">Try another search or add a new record.</p>
        </div>
    );
}

function FormActions({
    onCancel,
    submitLabel,
}: {
    onCancel: () => void;
    submitLabel: string;
}) {
    return (
        <div className="flex flex-col-reverse gap-2 border-t border-white/[0.07] pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={onCancel} className="rounded-xl border border-white/10 px-5 py-3 text-xs font-semibold text-slate-300 hover:bg-white/5">Cancel</button>
            <button type="submit" className="rounded-xl bg-teal-400 px-5 py-3 text-xs font-bold text-[#06202a] hover:bg-teal-300">{submitLabel}</button>
        </div>
    );
}
