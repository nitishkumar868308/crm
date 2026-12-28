
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Plus,
    Search,
    Eye,
    Pencil,
    Trash2,
    X,
    Receipt,
    Wallet,
    Clock3,
    CheckCircle2,
    Download,
    CalendarDays,
    UserRound,
    CreditCard,
    Filter,
    IndianRupee,
    FileText,
} from "lucide-react";
import toast from "react-hot-toast";

type PaymentStatus = "PAID" | "PARTIAL" | "UNPAID";

type Invoice = {
    id: string;
    patientId: string;
    patientName: string;
    phone: string;
    testName: string;
    invoiceDate: string;
    dueDate: string;
    amount: number;
    discount: number;
    paid: number;
    paymentMethod: string;
    notes: string;
};

const STORAGE_KEY = "unilab-demo-billing";

const initialInvoices: Invoice[] = [
    {
        id: "INV-2026-001",
        patientId: "UNI-2026-001",
        patientName: "Kwame Mensah",
        phone: "024 123 4567",
        testName: "Full Blood Count",
        invoiceDate: "2026-12-26",
        dueDate: "2026-12-29",
        amount: 250,
        discount: 0,
        paid: 250,
        paymentMethod: "Mobile Money",
        notes: "",
    },
    {
        id: "INV-2026-002",
        patientId: "UNI-2026-002",
        patientName: "Ama Owusu",
        phone: "020 456 7890",
        testName: "Liver Function Test",
        invoiceDate: "2026-12-26",
        dueDate: "2026-12-30",
        amount: 420,
        discount: 20,
        paid: 200,
        paymentMethod: "Cash",
        notes: "Balance to be paid later.",
    },
    {
        id: "INV-2026-003",
        patientId: "UNI-2026-003",
        patientName: "Kofi Asare",
        phone: "055 222 3344",
        testName: "X-Ray Chest",
        invoiceDate: "2026-12-25",
        dueDate: "2026-12-28",
        amount: 180,
        discount: 0,
        paid: 0,
        paymentMethod: "Not paid",
        notes: "",
    },
    {
        id: "INV-2026-004",
        patientId: "UNI-2026-004",
        patientName: "Abena Boateng",
        phone: "027 555 1122",
        testName: "Ultrasound Abdomen",
        invoiceDate: "2026-12-24",
        dueDate: "2026-12-27",
        amount: 350,
        discount: 0,
        paid: 350,
        paymentMethod: "Card",
        notes: "",
    },
];

const emptyForm: Omit<Invoice, "id"> = {
    patientId: "",
    patientName: "",
    phone: "",
    testName: "",
    invoiceDate: new Date().toISOString().slice(0, 10),
    dueDate: "",
    amount: 0,
    discount: 0,
    paid: 0,
    paymentMethod: "Cash",
    notes: "",
};

const currency = (value: number) =>
    new Intl.NumberFormat("en-GH", {
        style: "currency",
        currency: "GHS",
        maximumFractionDigits: 2,
    }).format(value);

const getTotal = (invoice: Invoice) =>
    Math.max(0, invoice.amount - invoice.discount);

const getBalance = (invoice: Invoice) =>
    Math.max(0, getTotal(invoice) - invoice.paid);

const getStatus = (invoice: Invoice): PaymentStatus => {
    const balance = getBalance(invoice);
    if (balance === 0) return "PAID";
    if (invoice.paid > 0) return "PARTIAL";
    return "UNPAID";
};

const formatDate = (date: string) => {
    if (!date) return "—";
    return new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

function StatusBadge({ status }: { status: PaymentStatus }) {
    const styles = {
        PAID: "bg-emerald-400/10 text-emerald-300 border-emerald-400/20",
        PARTIAL: "bg-amber-400/10 text-amber-300 border-amber-400/20",
        UNPAID: "bg-rose-400/10 text-rose-300 border-rose-400/20",
    };

    return (
        <span className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-semibold tracking-wide ${styles[status]}`}>
            {status}
        </span>
    );
}

export default function BillingPage() {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [modalOpen, setModalOpen] = useState(false);
    const [viewInvoice, setViewInvoice] = useState<Invoice | null>(null);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [deleteInvoice, setDeleteInvoice] = useState<Invoice | null>(null);

    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                setInvoices(JSON.parse(saved) as Invoice[]);
            } else {
                setInvoices(initialInvoices);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(initialInvoices));
            }
        } catch {
            setInvoices(initialInvoices);
        }
        setLoaded(true);
    }, []);

    useEffect(() => {
        if (loaded) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(invoices));
        }
    }, [invoices, loaded]);

    const stats = useMemo(() => {
        const total = invoices.reduce((sum, item) => sum + getTotal(item), 0);
        const collected = invoices.reduce((sum, item) => sum + item.paid, 0);
        const outstanding = invoices.reduce((sum, item) => sum + getBalance(item), 0);

        return {
            total,
            collected,
            outstanding,
            count: invoices.length,
            paidCount: invoices.filter((item) => getStatus(item) === "PAID").length,
        };
    }, [invoices]);

    const filteredInvoices = useMemo(() => {
        const term = search.toLowerCase().trim();

        return invoices.filter((invoice) => {
            const matchesSearch =
                invoice.id.toLowerCase().includes(term) ||
                invoice.patientName.toLowerCase().includes(term) ||
                invoice.patientId.toLowerCase().includes(term) ||
                invoice.phone.toLowerCase().includes(term) ||
                invoice.testName.toLowerCase().includes(term);

            const matchesStatus =
                statusFilter === "ALL" || getStatus(invoice) === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [invoices, search, statusFilter]);

    const openAddModal = () => {
        setEditingId(null);
        setForm(emptyForm);
        setModalOpen(true);
    };

    const openEditModal = (invoice: Invoice) => {
        setEditingId(invoice.id);
        const { id, ...rest } = invoice;
        setForm(rest);
        setModalOpen(true);
        setViewInvoice(null);
    };

    const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!form.patientName.trim() || !form.testName.trim()) {
            toast.error("Patient name and test name are required.");
            return;
        }

        if (form.amount <= 0) {
            toast.error("Enter a valid invoice amount.");
            return;
        }

        if (form.discount < 0 || form.discount > form.amount) {
            toast.error("Discount cannot exceed the invoice amount.");
            return;
        }

        if (form.paid < 0 || form.paid > getTotal({ ...form, id: editingId ?? "" })) {
            toast.error("Paid amount cannot exceed the final invoice amount.");
            return;
        }

        if (editingId) {
            setInvoices((current) =>
                current.map((item) =>
                    item.id === editingId ? { ...form, id: editingId } : item
                )
            );
            toast.success("Invoice updated successfully.");
        } else {
            const year = new Date().getFullYear();
            const nextNumber =
                invoices.reduce((max, item) => {
                    const number = Number(item.id.split("-").pop());
                    return Number.isFinite(number) ? Math.max(max, number) : max;
                }, 0) + 1;

            const newInvoice: Invoice = {
                ...form,
                id: `INV-${year}-${String(nextNumber).padStart(3, "0")}`,
            };

            setInvoices((current) => [newInvoice, ...current]);
            toast.success("New invoice created successfully.");
        }

        setModalOpen(false);
        setEditingId(null);
        setForm(emptyForm);
    };

    const handleDelete = () => {
        if (!deleteInvoice) return;

        setInvoices((current) =>
            current.filter((item) => item.id !== deleteInvoice.id)
        );

        if (viewInvoice?.id === deleteInvoice.id) {
            setViewInvoice(null);
        }

        toast.success("Invoice deleted successfully.");
        setDeleteInvoice(null);
    };

    const exportCSV = () => {
        const headers = [
            "Invoice ID",
            "Patient ID",
            "Patient Name",
            "Phone",
            "Test",
            "Invoice Date",
            "Due Date",
            "Amount",
            "Discount",
            "Total",
            "Paid",
            "Balance",
            "Status",
            "Payment Method",
        ];

        const rows = filteredInvoices.map((item) => [
            item.id,
            item.patientId,
            item.patientName,
            item.phone,
            item.testName,
            item.invoiceDate,
            item.dueDate,
            item.amount,
            item.discount,
            getTotal(item),
            item.paid,
            getBalance(item),
            getStatus(item),
            item.paymentMethod,
        ]);

        const csv = [headers, ...rows]
            .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))
            .join("\n");

        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "unilab-billing-records.csv";
        link.click();
        URL.revokeObjectURL(url);
        toast.success("Billing report exported.");
    };

    const statCards = [
        {
            title: "Total Invoiced",
            value: currency(stats.total),
            subtitle: `${stats.count} invoices generated`,
            icon: Receipt,
            color: "text-teal-300",
            bg: "bg-teal-400/10",
        },
        {
            title: "Amount Collected",
            value: currency(stats.collected),
            subtitle: `${stats.paidCount} fully paid invoices`,
            icon: Wallet,
            color: "text-emerald-300",
            bg: "bg-emerald-400/10",
        },
        {
            title: "Outstanding Balance",
            value: currency(stats.outstanding),
            subtitle: "Pending collection",
            icon: Clock3,
            color: "text-amber-300",
            bg: "bg-amber-400/10",
        },
        {
            title: "Total Invoices",
            value: String(stats.count),
            subtitle: "All billing records",
            icon: FileText,
            color: "text-violet-300",
            bg: "bg-violet-400/10",
        },
    ];

    if (!loaded) {
        return <div className="py-20 text-center text-sm text-slate-400">Loading billing records...</div>;
    }

    return (
        <div className="space-y-7">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="text-sm text-slate-400">Manage invoices and patient payments</p>
                    <p className="mt-1 text-xs text-slate-600">Billing / Payments</p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={exportCSV}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-slate-300 transition hover:bg-white/[0.08]"
                    >
                        <Download size={16} /> Export CSV
                    </button>
                    <button
                        onClick={openAddModal}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-400 px-4 py-2.5 text-xs font-bold text-[#06202a] transition hover:bg-teal-300"
                    >
                        <Plus size={17} /> Create Invoice
                    </button>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((item) => {
                    const Icon = item.icon;
                    return (
                        <div key={item.title} className="rounded-2xl border border-white/[0.07] bg-[#0d2030] p-5">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-xs text-slate-400">{item.title}</p>
                                    <p className="mt-3 text-xl font-bold tracking-tight text-white sm:text-2xl">{item.value}</p>
                                </div>
                                <div className={`rounded-xl p-3 ${item.bg} ${item.color}`}>
                                    <Icon size={20} />
                                </div>
                            </div>
                            <p className="mt-3 text-[11px] text-slate-500">{item.subtitle}</p>
                        </div>
                    );
                })}
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0d2030]">
                <div className="flex flex-col gap-4 border-b border-white/[0.07] p-5 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h2 className="text-base font-semibold text-white">Invoices & Payments</h2>
                        <p className="mt-1 text-xs text-slate-500">View and manage all patient invoices</p>
                    </div>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <div className="relative">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search invoice, patient, test..."
                                className="h-10 w-full rounded-xl border border-white/10 bg-[#081522] pl-9 pr-3 text-xs text-white outline-none placeholder:text-slate-600 focus:border-teal-400/50 sm:w-64"
                            />
                        </div>

                        <div className="relative">
                            <Filter size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="h-10 w-full appearance-none rounded-xl border border-white/10 bg-[#081522] pl-9 pr-8 text-xs text-slate-300 outline-none focus:border-teal-400/50 sm:w-36"
                            >
                                <option value="ALL">All Status</option>
                                <option value="PAID">Paid</option>
                                <option value="PARTIAL">Partial</option>
                                <option value="UNPAID">Unpaid</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[950px] text-left">
                        <thead className="bg-white/[0.025]">
                            <tr className="text-[10px] uppercase tracking-wider text-slate-500">
                                <th className="px-5 py-4 font-semibold">Invoice</th>
                                <th className="px-5 py-4 font-semibold">Patient</th>
                                <th className="px-5 py-4 font-semibold">Test / Service</th>
                                <th className="px-5 py-4 font-semibold">Invoice Total</th>
                                <th className="px-5 py-4 font-semibold">Paid</th>
                                <th className="px-5 py-4 font-semibold">Balance</th>
                                <th className="px-5 py-4 font-semibold">Status</th>
                                <th className="px-5 py-4 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.05]">
                            {filteredInvoices.map((invoice) => (
                                <tr key={invoice.id} className="transition hover:bg-white/[0.025]">
                                    <td className="px-5 py-4">
                                        <p className="text-xs font-semibold text-teal-300">{invoice.id}</p>
                                        <p className="mt-1 text-[10px] text-slate-500">{formatDate(invoice.invoiceDate)}</p>
                                    </td>
                                    <td className="px-5 py-4">
                                        <p className="text-xs font-medium text-white">{invoice.patientName}</p>
                                        <p className="mt-1 text-[10px] text-slate-500">{invoice.patientId}</p>
                                    </td>
                                    <td className="px-5 py-4 text-xs text-slate-300">{invoice.testName}</td>
                                    <td className="px-5 py-4 text-xs font-semibold text-white">{currency(getTotal(invoice))}</td>
                                    <td className="px-5 py-4 text-xs text-emerald-300">{currency(invoice.paid)}</td>
                                    <td className="px-5 py-4 text-xs text-amber-300">{currency(getBalance(invoice))}</td>
                                    <td className="px-5 py-4"><StatusBadge status={getStatus(invoice)} /></td>
                                    <td className="px-5 py-4">
                                        <div className="flex justify-end gap-1">
                                            <button onClick={() => setViewInvoice(invoice)} title="View" className="rounded-lg p-2 text-slate-400 hover:bg-teal-400/10 hover:text-teal-300"><Eye size={16} /></button>
                                            <button onClick={() => openEditModal(invoice)} title="Edit" className="rounded-lg p-2 text-slate-400 hover:bg-amber-400/10 hover:text-amber-300"><Pencil size={15} /></button>
                                            <button onClick={() => setDeleteInvoice(invoice)} title="Delete" className="rounded-lg p-2 text-slate-400 hover:bg-rose-400/10 hover:text-rose-300"><Trash2 size={15} /></button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="space-y-3 p-4 md:hidden">
                    {filteredInvoices.map((invoice) => (
                        <div key={invoice.id} className="rounded-xl border border-white/[0.07] bg-[#081522] p-4">
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <p className="text-xs font-semibold text-teal-300">{invoice.id}</p>
                                    <p className="mt-1 text-sm font-semibold text-white">{invoice.patientName}</p>
                                    <p className="mt-1 text-[11px] text-slate-500">{invoice.testName}</p>
                                </div>
                                <StatusBadge status={getStatus(invoice)} />
                            </div>
                            <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/[0.06] pt-3">
                                <div>
                                    <p className="text-[10px] text-slate-500">Invoice total</p>
                                    <p className="mt-1 text-xs font-semibold text-white">{currency(getTotal(invoice))}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] text-slate-500">Outstanding</p>
                                    <p className="mt-1 text-xs font-semibold text-amber-300">{currency(getBalance(invoice))}</p>
                                </div>
                            </div>
                            <div className="mt-3 flex justify-end gap-2 border-t border-white/[0.06] pt-3">
                                <button onClick={() => setViewInvoice(invoice)} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-slate-300"><Eye size={14} className="inline" /> View</button>
                                <button onClick={() => openEditModal(invoice)} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-amber-300"><Pencil size={14} className="inline" /> Edit</button>
                                <button onClick={() => setDeleteInvoice(invoice)} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-rose-300"><Trash2 size={14} className="inline" /> Delete</button>
                            </div>
                        </div>
                    ))}
                </div>

                {filteredInvoices.length === 0 && (
                    <div className="px-5 py-16 text-center">
                        <Receipt size={30} className="mx-auto text-slate-600" />
                        <p className="mt-3 text-sm font-medium text-slate-300">No invoices found</p>
                        <p className="mt-1 text-xs text-slate-500">Try another search or create a new invoice.</p>
                    </div>
                )}

                <div className="border-t border-white/[0.07] px-5 py-4 text-[11px] text-slate-500">
                    Showing {filteredInvoices.length} of {invoices.length} invoices
                </div>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6">
                    <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#0d2030] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4 sm:px-6">
                            <div>
                                <h3 className="text-base font-semibold text-white">{editingId ? "Edit Invoice" : "Create New Invoice"}</h3>
                                <p className="mt-1 text-[11px] text-slate-500">Enter patient and billing information</p>
                            </div>
                            <button onClick={() => setModalOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={19} /></button>
                        </div>

                        <form onSubmit={handleSave} className="max-h-[75vh] space-y-5 overflow-y-auto p-5 sm:p-6">
                            <div>
                                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-teal-300">Patient Information</p>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Patient Name *">
                                        <input required value={form.patientName} onChange={(e) => setForm({ ...form, patientName: e.target.value })} placeholder="Enter patient name" className={inputClass} />
                                    </Field>
                                    <Field label="Patient ID">
                                        <input value={form.patientId} onChange={(e) => setForm({ ...form, patientId: e.target.value })} placeholder="e.g. UNI-2026-001" className={inputClass} />
                                    </Field>
                                    <Field label="Phone Number">
                                        <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Patient contact number" className={inputClass} />
                                    </Field>
                                    <Field label="Test / Service *">
                                        <input required value={form.testName} onChange={(e) => setForm({ ...form, testName: e.target.value })} placeholder="e.g. Full Blood Count" className={inputClass} />
                                    </Field>
                                </div>
                            </div>

                            <div className="border-t border-white/[0.07] pt-5">
                                <p className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-teal-300">Invoice Details</p>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <Field label="Invoice Date">
                                        <input type="date" value={form.invoiceDate} onChange={(e) => setForm({ ...form, invoiceDate: e.target.value })} className={inputClass} />
                                    </Field>
                                    <Field label="Due Date">
                                        <input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className={inputClass} />
                                    </Field>
                                    <Field label="Invoice Amount (GHS) *">
                                        <input required type="number" min="0" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} className={inputClass} />
                                    </Field>
                                    <Field label="Discount (GHS)">
                                        <input type="number" min="0" step="0.01" value={form.discount} onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })} className={inputClass} />
                                    </Field>
                                    <Field label="Amount Paid (GHS)">
                                        <input type="number" min="0" step="0.01" value={form.paid} onChange={(e) => setForm({ ...form, paid: Number(e.target.value) })} className={inputClass} />
                                    </Field>
                                    <Field label="Payment Method">
                                        <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} className={inputClass}>
                                            <option>Cash</option>
                                            <option>Mobile Money</option>
                                            <option>Card</option>
                                            <option>Bank Transfer</option>
                                            <option>Insurance</option>
                                            <option>Not paid</option>
                                        </select>
                                    </Field>
                                </div>

                                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-white/[0.07] bg-[#081522] p-3">
                                    <div>
                                        <p className="text-[10px] text-slate-500">Subtotal</p>
                                        <p className="mt-1 text-xs font-semibold text-white">{currency(form.amount)}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-slate-500">Discount</p>
                                        <p className="mt-1 text-xs font-semibold text-amber-300">{currency(form.discount)}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-slate-500">Balance</p>
                                        <p className="mt-1 text-xs font-semibold text-teal-300">{currency(Math.max(0, form.amount - form.discount - form.paid))}</p>
                                    </div>
                                </div>
                            </div>

                            <Field label="Notes">
                                <textarea rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Additional billing notes..." className={`${inputClass} resize-none`} />
                            </Field>

                            <div className="flex flex-col-reverse gap-2 border-t border-white/[0.07] pt-4 sm:flex-row sm:justify-end">
                                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-white/10 px-5 py-3 text-xs font-semibold text-slate-300 hover:bg-white/5">Cancel</button>
                                <button type="submit" className="rounded-xl bg-teal-400 px-5 py-3 text-xs font-bold text-[#06202a] hover:bg-teal-300">{editingId ? "Save Changes" : "Create Invoice"}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {viewInvoice && (
                <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/75 p-3 backdrop-blur-sm sm:p-6">
                    <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#0d2030] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 py-4">
                            <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-300">Invoice Details</p>
                                <h3 className="mt-1 text-base font-bold text-white">{viewInvoice.id}</h3>
                            </div>
                            <button onClick={() => setViewInvoice(null)} className="rounded-lg p-2 text-slate-400 hover:bg-white/5"><X size={19} /></button>
                        </div>

                        <div className="space-y-5 p-5 sm:p-6">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold text-white">{viewInvoice.patientName}</p>
                                    <p className="mt-1 text-xs text-slate-500">{viewInvoice.patientId || "No patient ID"} · {viewInvoice.phone || "No phone"}</p>
                                </div>
                                <StatusBadge status={getStatus(viewInvoice)} />
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <Detail label="Test / Service" value={viewInvoice.testName} />
                                <Detail label="Payment Method" value={viewInvoice.paymentMethod} />
                                <Detail label="Invoice Date" value={formatDate(viewInvoice.invoiceDate)} />
                                <Detail label="Due Date" value={formatDate(viewInvoice.dueDate)} />
                            </div>

                            <div className="space-y-3 rounded-xl border border-white/[0.07] bg-[#081522] p-4">
                                <AmountRow label="Subtotal" value={currency(viewInvoice.amount)} />
                                <AmountRow label="Discount" value={`− ${currency(viewInvoice.discount)}`} />
                                <div className="border-t border-white/[0.08] pt-3">
                                    <AmountRow label="Invoice Total" value={currency(getTotal(viewInvoice))} strong />
                                </div>
                                <AmountRow label="Amount Paid" value={currency(viewInvoice.paid)} />
                                <AmountRow label="Outstanding Balance" value={currency(getBalance(viewInvoice))} highlight />
                            </div>

                            {viewInvoice.notes && (
                                <div>
                                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Notes</p>
                                    <p className="mt-2 rounded-xl bg-white/[0.03] p-3 text-xs text-slate-300">{viewInvoice.notes}</p>
                                </div>
                            )}

                            <div className="flex flex-wrap justify-end gap-2 border-t border-white/[0.07] pt-4">
                                <button onClick={() => setDeleteInvoice(viewInvoice)} className="rounded-xl border border-rose-400/20 px-4 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-400/10"><Trash2 size={14} className="mr-1 inline" /> Delete</button>
                                <button onClick={() => openEditModal(viewInvoice)} className="rounded-xl bg-teal-400 px-4 py-2.5 text-xs font-bold text-[#06202a] hover:bg-teal-300"><Pencil size={14} className="mr-1 inline" /> Edit Invoice</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {deleteInvoice && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#0d2030] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
                            <h3 className="text-sm font-semibold text-white">
                                Delete Invoice
                            </h3>
                            <button
                                type="button"
                                onClick={() => setDeleteInvoice(null)}
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
                                aria-label="Close confirmation"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="p-6">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-400/10 text-rose-400">
                                <Trash2 size={25} />
                            </div>

                            <div className="mt-4 text-center">
                                <h4 className="text-base font-semibold text-white">
                                    Are you sure you want to delete?
                                </h4>

                                <p className="mt-2 text-xs leading-6 text-slate-400">
                                    You are about to delete invoice{" "}
                                    <span className="font-semibold text-rose-300">
                                        {deleteInvoice.id}
                                    </span>{" "}
                                    for{" "}
                                    <span className="font-semibold text-white">
                                        {deleteInvoice.patientName}
                                    </span>
                                    . This action cannot be undone.
                                </p>
                            </div>

                            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={() => setDeleteInvoice(null)}
                                    className="flex-1 rounded-xl border border-white/10 px-4 py-3 text-xs font-semibold text-slate-300 transition hover:bg-white/5"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="button"
                                    onClick={handleDelete}
                                    className="flex-1 rounded-xl bg-rose-500 px-4 py-3 text-xs font-bold text-white transition hover:bg-rose-400"
                                >
                                    <Trash2 size={14} className="mr-2 inline" />
                                    Yes, Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

const inputClass =
    "h-11 w-full rounded-xl border border-white/10 bg-[#081522] px-3 text-xs text-white outline-none placeholder:text-slate-600 focus:border-teal-400/50";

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
            <p className="mt-1.5 break-words text-xs font-medium text-slate-200">{value}</p>
        </div>
    );
}

function AmountRow({
    label,
    value,
    strong = false,
    highlight = false,
}: {
    label: string;
    value: string;
    strong?: boolean;
    highlight?: boolean;
}) {
    return (
        <div className="flex items-center justify-between gap-3">
            <p className={`text-xs ${strong ? "font-semibold text-white" : "text-slate-400"}`}>{label}</p>
            <p className={`text-xs font-semibold ${highlight ? "text-amber-300" : strong ? "text-teal-300" : "text-slate-200"}`}>{value}</p>
        </div>
    );
}
