"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Activity,
    BarChart3,
    Building2,
    CalendarDays,
    Download,
    FileSpreadsheet,
    FlaskConical,
    Printer,
    RefreshCw,
    ScanLine,
    TrendingUp,
    Users,
    Wallet,
    UserRound,
    IndianRupee,
    ChevronDown,
} from "lucide-react";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import toast from "react-hot-toast";

type RecordItem = Record<string, any>;

type ReportData = {
    patients: RecordItem[];
    referrals: RecordItem[];
    imaging: RecordItem[];
    branches: RecordItem[];
    billing: RecordItem[];
    laboratory: RecordItem[];
};

type RangeType = "today" | "7" | "30" | "90" | "custom";

const STORAGE_KEYS = {
    patients: ["unilab-demo-patients"],
    referrals: ["unilab-demo-referrals"],
    imaging: ["unilab-demo-imaging"],
    branches: ["unilab-demo-branches"],
    billing: [
        "unilab-demo-billing",
        "unilab-demo-invoices",
        "unilab-demo-payments",
    ],
    laboratory: [
        "unilab-demo-laboratory",
        "unilab-demo-lab",
        "unilab-demo-lab-tests",
        "unilab-demo-investigations",
    ],
};

const COLORS = ["#2dd4bf", "#60a5fa", "#fbbf24", "#c084fc", "#fb7185"];

const money = (value: number) =>
    new Intl.NumberFormat("en-GH", {
        style: "currency",
        currency: "GHS",
        maximumFractionDigits: 0,
    }).format(Number.isFinite(value) ? value : 0);

const getDate = (record: RecordItem) => {
    const value =
        record.createdAt ||
        record.created_at ||
        record.registrationDate ||
        record.registeredAt ||
        record.date ||
        record.referralDate ||
        record.appointmentDate ||
        record.paymentDate ||
        record.invoiceDate;

    if (!value) return null;

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
};

const getAmount = (record: RecordItem) => {
    const value =
        record.amount ??
        record.totalAmount ??
        record.total ??
        record.paidAmount ??
        record.paymentAmount ??
        record.balance ??
        record.commission ??
        record.commissionAmount ??
        0;

    const amount = Number(String(value).replace(/[^0-9.-]/g, ""));
    return Number.isFinite(amount) ? amount : 0;
};

const getStatus = (record: RecordItem) =>
    String(record.status || record.paymentStatus || record.testStatus || "")
        .trim()
        .toLowerCase();

const readLocalRecords = (keys: string[]): RecordItem[] => {
    if (typeof window === "undefined") return [];

    for (const key of keys) {
        try {
            const stored = localStorage.getItem(key);
            if (!stored) continue;

            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) return parsed;
            if (Array.isArray(parsed?.data)) return parsed.data;
            if (Array.isArray(parsed?.records)) return parsed.records;
            if (Array.isArray(parsed?.items)) return parsed.items;
        } catch {
            // Ignore invalid or incompatible demo storage values.
        }
    }

    return [];
};

const getStartDate = (range: RangeType, customFrom: string) => {
    const now = new Date();
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);

    if (range === "today") return start;

    if (range === "7") start.setDate(start.getDate() - 6);
    if (range === "30") start.setDate(start.getDate() - 29);
    if (range === "90") start.setDate(start.getDate() - 89);

    if (range === "custom" && customFrom) {
        const custom = new Date(`${customFrom}T00:00:00`);
        if (!Number.isNaN(custom.getTime())) return custom;
    }

    return start;
};

const isWithinRange = (
    record: RecordItem,
    start: Date,
    end: Date,
) => {
    const date = getDate(record);
    if (!date) return false;

    return date >= start && date <= end;
};

const createSampleMonthlyData = () => {
    const now = new Date();

    return Array.from({ length: 6 }, (_, index) => {
        const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);

        return {
            month: date.toLocaleDateString("en", { month: "short" }),
            patients: [24, 31, 28, 42, 37, 48][index],
            revenue: [4200, 5100, 4700, 6800, 6200, 7900][index],
            tests: [55, 67, 61, 82, 76, 96][index],
        };
    });
};

const createSampleBilling = () => {
    const now = new Date();

    return Array.from({ length: 12 }, (_, index) => {
        const date = new Date(now);
        date.setDate(date.getDate() - index * 2);

        return {
            id: `SAMPLE-${index + 1}`,
            amount: [250, 180, 420, 300, 150, 520][index % 6],
            status: index % 4 === 0 ? "pending" : "paid",
            createdAt: date.toISOString(),
            source: "sample",
        };
    });
};

const createSampleLab = () => {
    const now = new Date();

    return Array.from({ length: 15 }, (_, index) => {
        const date = new Date(now);
        date.setDate(date.getDate() - index);

        return {
            id: `LAB-SAMPLE-${index + 1}`,
            status:
                index % 5 === 0
                    ? "pending"
                    : index % 4 === 0
                        ? "processing"
                        : "completed",
            createdAt: date.toISOString(),
            source: "sample",
        };
    });
};

export default function ReportsPage() {
    const [data, setData] = useState<ReportData>({
        patients: [],
        referrals: [],
        imaging: [],
        branches: [],
        billing: [],
        laboratory: [],
    });

    const [range, setRange] = useState<RangeType>("30");
    const [customFrom, setCustomFrom] = useState("");
    const [customTo, setCustomTo] = useState("");
    const [activeTab, setActiveTab] = useState("overview");
    const [isLoaded, setIsLoaded] = useState(false);

    const loadData = () => {
        const patients = readLocalRecords(STORAGE_KEYS.patients);
        const referrals = readLocalRecords(STORAGE_KEYS.referrals);
        const imaging = readLocalRecords(STORAGE_KEYS.imaging);
        const branches = readLocalRecords(STORAGE_KEYS.branches);
        const billing = readLocalRecords(STORAGE_KEYS.billing);
        const laboratory = readLocalRecords(STORAGE_KEYS.laboratory);

        setData({
            patients,
            referrals,
            imaging,
            branches,
            billing: billing.length ? billing : createSampleBilling(),
            laboratory: laboratory.length ? laboratory : createSampleLab(),
        });

        setIsLoaded(true);
    };

    useEffect(() => {
        loadData();
    }, []);

    const dateRange = useMemo(() => {
        const start = getStartDate(range, customFrom);
        const end = new Date();

        if (range === "custom" && customTo) {
            const customEnd = new Date(`${customTo}T23:59:59`);
            if (!Number.isNaN(customEnd.getTime())) {
                end.setTime(customEnd.getTime());
            }
        } else {
            end.setHours(23, 59, 59, 999);
        }

        return { start, end };
    }, [range, customFrom, customTo]);

    const filtered = useMemo(() => {
        const filter = (records: RecordItem[]) =>
            records.filter((record) =>
                isWithinRange(record, dateRange.start, dateRange.end),
            );

        return {
            patients: filter(data.patients),
            referrals: filter(data.referrals),
            imaging: filter(data.imaging),
            billing: filter(data.billing),
            laboratory: filter(data.laboratory),
        };
    }, [data, dateRange]);

    const totalRevenue = filtered.billing.reduce(
        (sum, record) => sum + getAmount(record),
        0,
    );

    const paidRevenue = filtered.billing
        .filter((record) => {
            const status = getStatus(record);
            return (
                status.includes("paid") ||
                status.includes("complete") ||
                status.includes("success")
            );
        })
        .reduce((sum, record) => sum + getAmount(record), 0);

    const pendingPayments = filtered.billing
        .filter((record) => {
            const status = getStatus(record);
            return (
                status.includes("pending") ||
                status.includes("unpaid") ||
                status.includes("due")
            );
        })
        .reduce((sum, record) => sum + getAmount(record), 0);

    const completedLab = filtered.laboratory.filter((record) => {
        const status = getStatus(record);
        return (
            status.includes("complete") ||
            status.includes("verified") ||
            status.includes("released")
        );
    }).length;

    const pendingLab = filtered.laboratory.filter((record) => {
        const status = getStatus(record);
        return (
            status.includes("pending") ||
            status.includes("processing") ||
            status.includes("progress")
        );
    }).length;

    const referralConverted = filtered.referrals.filter((record) => {
        const status = getStatus(record);
        return (
            status.includes("converted") ||
            status.includes("completed") ||
            status.includes("accepted")
        );
    }).length;

    const conversionRate = filtered.referrals.length
        ? Math.round(
            (referralConverted / filtered.referrals.length) * 100,
        )
        : 0;

    const monthlyData = useMemo(() => {
        const months: Record<
            string,
            { month: string; patients: number; revenue: number; tests: number }
        > = {};

        for (let index = 5; index >= 0; index--) {
            const date = new Date();
            date.setDate(1);
            date.setMonth(date.getMonth() - index);

            const key = `${date.getFullYear()}-${date.getMonth()}`;
            months[key] = {
                month: date.toLocaleDateString("en", { month: "short" }),
                patients: 0,
                revenue: 0,
                tests: 0,
            };
        }

        const addToMonth = (
            record: RecordItem,
            field: "patients" | "revenue" | "tests",
            amount = 1,
        ) => {
            const date = getDate(record);
            if (!date) return;

            const key = `${date.getFullYear()}-${date.getMonth()}`;
            if (months[key]) months[key][field] += amount;
        };

        data.patients.forEach((record) => addToMonth(record, "patients"));
        data.billing.forEach((record) =>
            addToMonth(record, "revenue", getAmount(record)),
        );
        data.laboratory.forEach((record) => addToMonth(record, "tests"));

        const hasActualMonthlyData =
            data.patients.length > 0 ||
            (data.billing.length > 0 &&
                !data.billing.every((record) => record.source === "sample")) ||
            (data.laboratory.length > 0 &&
                !data.laboratory.every((record) => record.source === "sample"));

        return hasActualMonthlyData
            ? Object.values(months)
            : createSampleMonthlyData();
    }, [data]);

    const statusData = [
        {
            name: "Completed",
            value: completedLab,
        },
        {
            name: "Pending",
            value: pendingLab,
        },
        {
            name: "Other",
            value: Math.max(
                0,
                filtered.laboratory.length - completedLab - pendingLab,
            ),
        },
    ].filter((item) => item.value > 0);

    const hasSampleBilling = data.billing.some(
        (record) => record.source === "sample",
    );
    const hasSampleLab = data.laboratory.some(
        (record) => record.source === "sample",
    );

    const exportCSV = (
        filename: string,
        rows: RecordItem[],
        columns: { key: string; label: string }[],
    ) => {
        if (!rows.length) {
            toast.error("No records available for this report.");
            return;
        }

        const escapeCSV = (value: unknown) => {
            const textValue = String(value ?? "");
            return `"${textValue.replace(/"/g, '""')}"`;
        };

        const csv = [
            columns.map((column) => escapeCSV(column.label)).join(","),
            ...rows.map((row) =>
                columns.map((column) => escapeCSV(row[column.key])).join(","),
            ),
        ].join("\n");

        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;",
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);

        toast.success("Report exported successfully.");
    };

    const exportSummary = () => {
        const rows = [
            {
                report: "Patients",
                total: filtered.patients.length,
                notes: "Local demo patient records",
            },
            {
                report: "Billing records",
                total: filtered.billing.length,
                notes: hasSampleBilling
                    ? "Sample demo records"
                    : "Local demo billing records",
            },
            {
                report: "Revenue",
                total: totalRevenue,
                notes: "GHS",
            },
            {
                report: "Laboratory records",
                total: filtered.laboratory.length,
                notes: hasSampleLab
                    ? "Sample demo records"
                    : "Local demo laboratory records",
            },
            {
                report: "Imaging records",
                total: filtered.imaging.length,
                notes: "Local demo imaging records",
            },
            {
                report: "Referrals",
                total: filtered.referrals.length,
                notes: "Local demo referral records",
            },
        ];

        exportCSV("unilab-report-summary.csv", rows, [
            { key: "report", label: "Report" },
            { key: "total", label: "Total" },
            { key: "notes", label: "Data source" },
        ]);
    };

    const tabs = [
        { id: "overview", label: "Overview", icon: BarChart3 },
        { id: "patients", label: "Patients", icon: Users },
        { id: "billing", label: "Billing", icon: Wallet },
        { id: "laboratory", label: "Laboratory", icon: FlaskConical },
        { id: "imaging", label: "Imaging", icon: ScanLine },
        { id: "referrals", label: "Referrals", icon: UserRound },
        { id: "branches", label: "Branches", icon: Building2 },
    ];

    const StatCard = ({
        title,
        value,
        subtitle,
        icon: Icon,
        iconColor,
    }: {
        title: string;
        value: string | number;
        subtitle: string;
        icon: any;
        iconColor: string;
    }) => (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition hover:border-slate-700">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm text-slate-400">{title}</p>
                    <h3 className="mt-3 text-2xl font-bold text-white">{value}</h3>
                    <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
                </div>
                <div className={`rounded-xl bg-slate-800 p-3 ${iconColor}`}>
                    <Icon size={21} />
                </div>
            </div>
        </div>
    );

    const SectionHeading = ({
        title,
        description,
        action,
    }: {
        title: string;
        description: string;
        action?: React.ReactNode;
    }) => (
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
                <h2 className="text-lg font-semibold text-white">{title}</h2>
                <p className="mt-1 text-sm text-slate-400">{description}</p>
            </div>
            {action}
        </div>
    );

    const EmptyState = ({ message }: { message: string }) => (
        <div className="rounded-xl border border-dashed border-slate-700 px-5 py-12 text-center">
            <FileSpreadsheet className="mx-auto mb-3 text-slate-600" size={30} />
            <p className="text-sm text-slate-400">{message}</p>
        </div>
    );

    const formatRecordDate = (record: RecordItem) => {
        const date = getDate(record);
        return date ? date.toLocaleDateString() : "—";
    };

    const renderSimpleTable = (
        records: RecordItem[],
        columns: { label: string; render: (record: RecordItem) => React.ReactNode }[],
        emptyMessage: string,
    ) => (
        <div className="overflow-hidden rounded-xl border border-slate-800">
            {records.length === 0 ? (
                <EmptyState message={emptyMessage} />
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-sm">
                        <thead className="bg-slate-800/70 text-xs uppercase text-slate-400">
                            <tr>
                                {columns.map((column, index) => (
                                    <th key={index} className="px-5 py-4 font-medium">
                                        {column.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800">
                            {records.map((record, index) => (
                                <tr
                                    key={record.id || record.patientId || index}
                                    className="transition hover:bg-slate-800/40"
                                >
                                    {columns.map((column, columnIndex) => (
                                        <td
                                            key={columnIndex}
                                            className="px-5 py-4 text-slate-300"
                                        >
                                            {column.render(record)}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );

    if (!isLoaded) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-slate-950">
                <div className="text-center">
                    <RefreshCw className="mx-auto mb-3 animate-spin text-teal-400" />
                    <p className="text-sm text-slate-400">Loading reports...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen  p-4 text-slate-100 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-[1600px] space-y-6">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-teal-400">
                            <BarChart3 size={17} />
                            <span>Management Reports</span>
                        </div>
                        <h1 className="text-2xl font-bold text-white sm:text-3xl">
                            Reports & Analytics
                        </h1>
                        <p className="mt-2 text-sm text-slate-400">
                            Monitor diagnostic centre performance and operational activity.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2 print:hidden">
                        <button
                            onClick={loadData}
                            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800"
                        >
                            <RefreshCw size={16} />
                            Refresh
                        </button>
                        <button
                            onClick={exportSummary}
                            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800"
                        >
                            <Download size={16} />
                            Export CSV
                        </button>
                        <button
                            onClick={() => window.print()}
                            className="flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"
                        >
                            <Printer size={16} />
                            Print Report
                        </button>
                    </div>
                </div>

                {/* Date filter */}
                <div className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
                        <CalendarDays size={18} className="text-teal-400" />
                        Reporting period
                    </div>

                    <div className="flex flex-wrap items-center gap-2 print:hidden">
                        {[
                            { value: "today", label: "Today" },
                            { value: "7", label: "Last 7 days" },
                            { value: "30", label: "Last 30 days" },
                            { value: "90", label: "Last 90 days" },
                            { value: "custom", label: "Custom range" },
                        ].map((item) => (
                            <button
                                key={item.value}
                                onClick={() => setRange(item.value as RangeType)}
                                className={`rounded-lg px-3 py-2 text-xs font-medium transition ${range === item.value
                                        ? "bg-teal-500 text-slate-950"
                                        : "border border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700"
                                    }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>

                    {range === "custom" && (
                        <div className="flex flex-wrap items-center gap-2 print:hidden">
                            <input
                                type="date"
                                value={customFrom}
                                onChange={(event) => setCustomFrom(event.target.value)}
                                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-white outline-none focus:border-teal-500"
                            />
                            <span className="text-xs text-slate-500">to</span>
                            <input
                                type="date"
                                value={customTo}
                                min={customFrom || undefined}
                                onChange={(event) => setCustomTo(event.target.value)}
                                className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-white outline-none focus:border-teal-500"
                            />
                        </div>
                    )}
                </div>

                {/* Data source notice */}
                {(hasSampleBilling || hasSampleLab) && (
                    <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                        <Activity size={18} className="mt-0.5 shrink-0 text-amber-400" />
                        <div>
                            <p className="text-sm font-medium text-amber-300">
                                Demo data notice
                            </p>
                            <p className="mt-1 text-xs leading-5 text-slate-400">
                                {hasSampleBilling &&
                                    "Billing figures are illustrative sample records because a recognised local billing record list was not found. "}
                                {hasSampleLab &&
                                    "Laboratory figures are illustrative sample records because a recognised local laboratory record list was not found. "}
                                These values are for demonstration only and should not be treated as actual business revenue or operational results.
                            </p>
                        </div>
                    </div>
                )}

                {/* Navigation tabs */}
                <div className="flex gap-2 overflow-x-auto border-b border-slate-800 pb-3 print:hidden">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;

                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${activeTab === tab.id
                                        ? "bg-teal-500 text-slate-950"
                                        : "bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-white"
                                    }`}
                            >
                                <Icon size={16} />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Overview */}
                {activeTab === "overview" && (
                    <>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <StatCard
                                title="Total Patients"
                                value={filtered.patients.length}
                                subtitle="Registered in selected period"
                                icon={Users}
                                iconColor="text-teal-400"
                            />
                            <StatCard
                                title="Total Revenue"
                                value={money(totalRevenue)}
                                subtitle={
                                    hasSampleBilling
                                        ? "Illustrative sample billing"
                                        : "Based on local billing records"
                                }
                                icon={Wallet}
                                iconColor="text-emerald-400"
                            />
                            <StatCard
                                title="Laboratory Tests"
                                value={filtered.laboratory.length}
                                subtitle="Records in selected period"
                                icon={FlaskConical}
                                iconColor="text-blue-400"
                            />
                            <StatCard
                                title="Imaging Records"
                                value={filtered.imaging.length}
                                subtitle="Imaging activity in selected period"
                                icon={ScanLine}
                                iconColor="text-purple-400"
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 xl:col-span-2">
                                <SectionHeading
                                    title="Performance Overview"
                                    description="Monthly patient, revenue and laboratory activity."
                                />

                                <div className="h-[320px] w-full">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={monthlyData}>
                                            <defs>
                                                <linearGradient
                                                    id="patientGradient"
                                                    x1="0"
                                                    y1="0"
                                                    x2="0"
                                                    y2="1"
                                                >
                                                    <stop
                                                        offset="0%"
                                                        stopColor="#2dd4bf"
                                                        stopOpacity={0.3}
                                                    />
                                                    <stop
                                                        offset="100%"
                                                        stopColor="#2dd4bf"
                                                        stopOpacity={0}
                                                    />
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid
                                                stroke="#334155"
                                                strokeDasharray="3 3"
                                                vertical={false}
                                            />
                                            <XAxis
                                                dataKey="month"
                                                stroke="#94a3b8"
                                                tickLine={false}
                                                axisLine={false}
                                            />
                                            <YAxis
                                                stroke="#94a3b8"
                                                tickLine={false}
                                                axisLine={false}
                                            />
                                            <Tooltip
                                                contentStyle={{
                                                    background: "#0f172a",
                                                    border: "1px solid #334155",
                                                    borderRadius: 12,
                                                    color: "#fff",
                                                }}
                                            />
                                            <Legend />
                                            <Area
                                                type="monotone"
                                                dataKey="patients"
                                                name="Patients"
                                                stroke="#2dd4bf"
                                                fill="url(#patientGradient)"
                                                strokeWidth={2}
                                            />
                                            <Area
                                                type="monotone"
                                                dataKey="tests"
                                                name="Lab tests"
                                                stroke="#60a5fa"
                                                fill="transparent"
                                                strokeWidth={2}
                                            />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                                <p className="mt-2 text-xs text-slate-500">
                                    Monthly chart uses available local records; where records
                                    are unavailable, illustrative sample figures are shown.
                                </p>
                            </div>

                            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                                <SectionHeading
                                    title="Laboratory Status"
                                    description="Test processing breakdown."
                                />

                                {statusData.length ? (
                                    <>
                                        <div className="h-[230px]">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart>
                                                    <Pie
                                                        data={statusData}
                                                        dataKey="value"
                                                        nameKey="name"
                                                        cx="50%"
                                                        cy="50%"
                                                        innerRadius={58}
                                                        outerRadius={88}
                                                        paddingAngle={4}
                                                    >
                                                        {statusData.map((entry, index) => (
                                                            <Cell
                                                                key={entry.name}
                                                                fill={COLORS[index % COLORS.length]}
                                                            />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip
                                                        contentStyle={{
                                                            background: "#0f172a",
                                                            border: "1px solid #334155",
                                                            borderRadius: 12,
                                                        }}
                                                    />
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                        <div className="space-y-3">
                                            {statusData.map((item, index) => (
                                                <div
                                                    key={item.name}
                                                    className="flex items-center justify-between text-sm"
                                                >
                                                    <div className="flex items-center gap-2 text-slate-400">
                                                        <span
                                                            className="h-2.5 w-2.5 rounded-full"
                                                            style={{
                                                                backgroundColor:
                                                                    COLORS[index % COLORS.length],
                                                            }}
                                                        />
                                                        {item.name}
                                                    </div>
                                                    <span className="font-semibold text-white">
                                                        {item.value}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                ) : (
                                    <EmptyState message="No laboratory status records available." />
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                                <SectionHeading
                                    title="Billing Summary"
                                    description="Payment overview for selected period."
                                />
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between rounded-xl bg-slate-800/70 p-4">
                                        <div>
                                            <p className="text-sm text-slate-400">Total billed</p>
                                            <p className="mt-1 text-xl font-bold text-white">
                                                {money(totalRevenue)}
                                            </p>
                                        </div>
                                        <Wallet className="text-teal-400" size={24} />
                                    </div>
                                    <div className="flex items-center justify-between rounded-xl bg-slate-800/70 p-4">
                                        <div>
                                            <p className="text-sm text-slate-400">Paid amount</p>
                                            <p className="mt-1 text-xl font-bold text-emerald-400">
                                                {money(paidRevenue)}
                                            </p>
                                        </div>
                                        <TrendingUp className="text-emerald-400" size={24} />
                                    </div>
                                    <div className="flex items-center justify-between rounded-xl bg-slate-800/70 p-4">
                                        <div>
                                            <p className="text-sm text-slate-400">
                                                Pending amount
                                            </p>
                                            <p className="mt-1 text-xl font-bold text-amber-400">
                                                {money(pendingPayments)}
                                            </p>
                                        </div>
                                        <IndianRupee className="text-amber-400" size={24} />
                                    </div>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                                <SectionHeading
                                    title="Referral Performance"
                                    description="Referral activity and conversion."
                                />
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="rounded-xl bg-slate-800/70 p-4">
                                        <p className="text-xs text-slate-400">Total referrals</p>
                                        <p className="mt-2 text-2xl font-bold text-white">
                                            {filtered.referrals.length}
                                        </p>
                                    </div>
                                    <div className="rounded-xl bg-slate-800/70 p-4">
                                        <p className="text-xs text-slate-400">Converted</p>
                                        <p className="mt-2 text-2xl font-bold text-teal-400">
                                            {referralConverted}
                                        </p>
                                    </div>
                                    <div className="col-span-2 rounded-xl bg-slate-800/70 p-4">
                                        <div className="mb-2 flex items-center justify-between">
                                            <p className="text-sm text-slate-400">
                                                Referral conversion rate
                                            </p>
                                            <p className="font-semibold text-white">
                                                {conversionRate}%
                                            </p>
                                        </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-slate-700">
                                            <div
                                                className="h-full rounded-full bg-teal-400"
                                                style={{ width: `${conversionRate}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                {/* Patients */}
                {activeTab === "patients" && (
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                        <SectionHeading
                            title="Patient Registration Report"
                            description={`${filtered.patients.length} patient records in the selected period.`}
                            action={
                                <button
                                    onClick={() =>
                                        exportCSV(
                                            "unilab-patient-report.csv",
                                            filtered.patients,
                                            [
                                                { key: "patientId", label: "Patient ID" },
                                                { key: "name", label: "Patient Name" },
                                                { key: "phone", label: "Phone" },
                                                { key: "email", label: "Email" },
                                                { key: "gender", label: "Gender" },
                                                { key: "createdAt", label: "Registration Date" },
                                            ],
                                        )
                                    }
                                    className="flex items-center gap-2 rounded-lg bg-teal-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-400"
                                >
                                    <Download size={15} /> Export
                                </button>
                            }
                        />
                        {renderSimpleTable(
                            filtered.patients,
                            [
                                {
                                    label: "Patient ID",
                                    render: (record) => (
                                        <span className="font-medium text-teal-400">
                                            {record.patientId || record.id || "—"}
                                        </span>
                                    ),
                                },
                                {
                                    label: "Patient Name",
                                    render: (record) =>
                                        record.name ||
                                        record.fullName ||
                                        record.patientName ||
                                        "—",
                                },
                                {
                                    label: "Phone",
                                    render: (record) => record.phone || record.phoneNumber || "—",
                                },
                                {
                                    label: "Gender",
                                    render: (record) => record.gender || "—",
                                },
                                {
                                    label: "Registration Date",
                                    render: (record) => formatRecordDate(record),
                                },
                            ],
                            "No patient registrations found in this date range.",
                        )}
                    </div>
                )}

                {/* Billing */}
                {activeTab === "billing" && (
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <StatCard
                                title="Total Billed"
                                value={money(totalRevenue)}
                                subtitle="Total billing amount"
                                icon={Wallet}
                                iconColor="text-teal-400"
                            />
                            <StatCard
                                title="Paid"
                                value={money(paidRevenue)}
                                subtitle="Recorded paid amount"
                                icon={TrendingUp}
                                iconColor="text-emerald-400"
                            />
                            <StatCard
                                title="Outstanding"
                                value={money(pendingPayments)}
                                subtitle="Pending or unpaid amount"
                                icon={Activity}
                                iconColor="text-amber-400"
                            />
                        </div>

                        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                            <SectionHeading
                                title="Billing Records"
                                description="Billing entries available in the selected period."
                                action={
                                    <button
                                        onClick={() =>
                                            exportCSV(
                                                "unilab-billing-report.csv",
                                                filtered.billing,
                                                [
                                                    { key: "id", label: "Invoice / Record ID" },
                                                    { key: "amount", label: "Amount" },
                                                    { key: "status", label: "Status" },
                                                    { key: "createdAt", label: "Date" },
                                                ],
                                            )
                                        }
                                        className="flex items-center gap-2 rounded-lg bg-teal-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-400"
                                    >
                                        <Download size={15} /> Export
                                    </button>
                                }
                            />
                            {renderSimpleTable(
                                filtered.billing,
                                [
                                    {
                                        label: "Record ID",
                                        render: (record) => (
                                            <span className="font-medium text-teal-400">
                                                {record.invoiceNumber ||
                                                    record.invoiceId ||
                                                    record.id ||
                                                    "—"}
                                            </span>
                                        ),
                                    },
                                    {
                                        label: "Amount",
                                        render: (record) => (
                                            <span className="font-semibold text-white">
                                                {money(getAmount(record))}
                                            </span>
                                        ),
                                    },
                                    {
                                        label: "Status",
                                        render: (record) => {
                                            const status = getStatus(record) || "unknown";
                                            return (
                                                <span className="rounded-full bg-slate-800 px-2.5 py-1 text-xs capitalize text-slate-300">
                                                    {status}
                                                </span>
                                            );
                                        },
                                    },
                                    {
                                        label: "Date",
                                        render: (record) => formatRecordDate(record),
                                    },
                                ],
                                "No billing records found in this date range.",
                            )}
                        </div>
                    </div>
                )}

                {/* Laboratory */}
                {activeTab === "laboratory" && (
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <StatCard
                                title="Total Tests"
                                value={filtered.laboratory.length}
                                subtitle="Laboratory records"
                                icon={FlaskConical}
                                iconColor="text-blue-400"
                            />
                            <StatCard
                                title="Completed"
                                value={completedLab}
                                subtitle="Completed or verified"
                                icon={Activity}
                                iconColor="text-emerald-400"
                            />
                            <StatCard
                                title="Pending"
                                value={pendingLab}
                                subtitle="Pending or processing"
                                icon={CalendarDays}
                                iconColor="text-amber-400"
                            />
                        </div>

                        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                            <SectionHeading
                                title="Laboratory Report"
                                description="Test activity and processing status."
                                action={
                                    <button
                                        onClick={() =>
                                            exportCSV(
                                                "unilab-laboratory-report.csv",
                                                filtered.laboratory,
                                                [
                                                    { key: "id", label: "Record ID" },
                                                    { key: "testName", label: "Test Name" },
                                                    { key: "patientName", label: "Patient Name" },
                                                    { key: "status", label: "Status" },
                                                    { key: "createdAt", label: "Date" },
                                                ],
                                            )
                                        }
                                        className="flex items-center gap-2 rounded-lg bg-teal-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-400"
                                    >
                                        <Download size={15} /> Export
                                    </button>
                                }
                            />
                            {renderSimpleTable(
                                filtered.laboratory,
                                [
                                    {
                                        label: "Record ID",
                                        render: (record) => (
                                            <span className="font-medium text-teal-400">
                                                {record.accessionNumber ||
                                                    record.sampleId ||
                                                    record.id ||
                                                    "—"}
                                            </span>
                                        ),
                                    },
                                    {
                                        label: "Test",
                                        render: (record) =>
                                            record.testName ||
                                            record.investigationName ||
                                            record.test ||
                                            "—",
                                    },
                                    {
                                        label: "Patient",
                                        render: (record) =>
                                            record.patientName || record.name || "—",
                                    },
                                    {
                                        label: "Status",
                                        render: (record) => (
                                            <span className="capitalize text-slate-300">
                                                {getStatus(record) || "Unknown"}
                                            </span>
                                        ),
                                    },
                                    {
                                        label: "Date",
                                        render: (record) => formatRecordDate(record),
                                    },
                                ],
                                "No laboratory records found in this date range.",
                            )}
                        </div>
                    </div>
                )}

                {/* Imaging */}
                {activeTab === "imaging" && (
                    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                        <SectionHeading
                            title="Imaging Report"
                            description={`${filtered.imaging.length} imaging records in the selected period.`}
                            action={
                                <button
                                    onClick={() =>
                                        exportCSV(
                                            "unilab-imaging-report.csv",
                                            filtered.imaging,
                                            [
                                                { key: "id", label: "Record ID" },
                                                { key: "patientName", label: "Patient Name" },
                                                { key: "modality", label: "Modality" },
                                                { key: "status", label: "Status" },
                                                { key: "appointmentDate", label: "Appointment Date" },
                                            ],
                                        )
                                    }
                                    className="flex items-center gap-2 rounded-lg bg-teal-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-400"
                                >
                                    <Download size={15} /> Export
                                </button>
                            }
                        />
                        {renderSimpleTable(
                            filtered.imaging,
                            [
                                {
                                    label: "Record ID",
                                    render: (record) => (
                                        <span className="font-medium text-teal-400">
                                            {record.imagingId || record.id || "—"}
                                        </span>
                                    ),
                                },
                                {
                                    label: "Patient",
                                    render: (record) =>
                                        record.patientName || record.name || "—",
                                },
                                {
                                    label: "Modality",
                                    render: (record) =>
                                        record.modality || record.scanType || "—",
                                },
                                {
                                    label: "Status",
                                    render: (record) => (
                                        <span className="capitalize">
                                            {getStatus(record) || "Unknown"}
                                        </span>
                                    ),
                                },
                                {
                                    label: "Date",
                                    render: (record) => formatRecordDate(record),
                                },
                            ],
                            "No imaging records found in this date range.",
                        )}
                    </div>
                )}

                {/* Referrals */}
                {activeTab === "referrals" && (
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <StatCard
                                title="Total Referrals"
                                value={filtered.referrals.length}
                                subtitle="Referrals in selected period"
                                icon={UserRound}
                                iconColor="text-blue-400"
                            />
                            <StatCard
                                title="Converted"
                                value={referralConverted}
                                subtitle="Accepted or completed referrals"
                                icon={TrendingUp}
                                iconColor="text-emerald-400"
                            />
                            <StatCard
                                title="Conversion Rate"
                                value={`${conversionRate}%`}
                                subtitle="Based on available referral statuses"
                                icon={Activity}
                                iconColor="text-teal-400"
                            />
                        </div>

                        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                            <SectionHeading
                                title="Referral Report"
                                description="Referrer activity and referral status."
                                action={
                                    <button
                                        onClick={() =>
                                            exportCSV(
                                                "unilab-referral-report.csv",
                                                filtered.referrals,
                                                [
                                                    { key: "referrerName", label: "Referrer" },
                                                    { key: "patientName", label: "Patient" },
                                                    { key: "service", label: "Service" },
                                                    { key: "status", label: "Status" },
                                                    { key: "referralDate", label: "Referral Date" },
                                                    { key: "commission", label: "Commission" },
                                                ],
                                            )
                                        }
                                        className="flex items-center gap-2 rounded-lg bg-teal-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-400"
                                    >
                                        <Download size={15} /> Export
                                    </button>
                                }
                            />
                            {renderSimpleTable(
                                filtered.referrals,
                                [
                                    {
                                        label: "Referrer",
                                        render: (record) =>
                                            record.referrerName ||
                                            record.organization ||
                                            record.referrerOrganization ||
                                            "—",
                                    },
                                    {
                                        label: "Patient",
                                        render: (record) =>
                                            record.patientName || record.name || "—",
                                    },
                                    {
                                        label: "Service",
                                        render: (record) =>
                                            record.service || record.serviceName || "—",
                                    },
                                    {
                                        label: "Status",
                                        render: (record) => (
                                            <span className="capitalize">
                                                {getStatus(record) || "Unknown"}
                                            </span>
                                        ),
                                    },
                                    {
                                        label: "Referral Date",
                                        render: (record) => formatRecordDate(record),
                                    },
                                ],
                                "No referral records found in this date range.",
                            )}
                        </div>
                    </div>
                )}

                {/* Branches */}
                {activeTab === "branches" && (
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <StatCard
                                title="Total Branches"
                                value={data.branches.length}
                                subtitle="Branches configured in the demo"
                                icon={Building2}
                                iconColor="text-teal-400"
                            />
                            <StatCard
                                title="Active Branches"
                                value={
                                    data.branches.filter((branch) =>
                                        String(branch.status || "")
                                            .toLowerCase()
                                            .includes("active"),
                                    ).length
                                }
                                subtitle="Branches marked as active"
                                icon={Activity}
                                iconColor="text-emerald-400"
                            />
                        </div>

                        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                            <SectionHeading
                                title="Branch Directory Report"
                                description="Branch details and operational status."
                                action={
                                    <button
                                        onClick={() =>
                                            exportCSV(
                                                "unilab-branch-report.csv",
                                                data.branches,
                                                [
                                                    { key: "code", label: "Branch Code" },
                                                    { key: "name", label: "Branch Name" },
                                                    { key: "city", label: "City" },
                                                    { key: "region", label: "Region" },
                                                    { key: "manager", label: "Manager" },
                                                    { key: "phone", label: "Phone" },
                                                    { key: "status", label: "Status" },
                                                ],
                                            )
                                        }
                                        className="flex items-center gap-2 rounded-lg bg-teal-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-teal-400"
                                    >
                                        <Download size={15} /> Export
                                    </button>
                                }
                            />
                            {renderSimpleTable(
                                data.branches,
                                [
                                    {
                                        label: "Branch Code",
                                        render: (record) => (
                                            <span className="font-medium text-teal-400">
                                                {record.code || record.branchCode || "—"}
                                            </span>
                                        ),
                                    },
                                    {
                                        label: "Branch Name",
                                        render: (record) => record.name || "—",
                                    },
                                    {
                                        label: "Location",
                                        render: (record) =>
                                            [record.city, record.region].filter(Boolean).join(", ") ||
                                            record.address ||
                                            "—",
                                    },
                                    {
                                        label: "Manager",
                                        render: (record) => record.manager || "—",
                                    },
                                    {
                                        label: "Status",
                                        render: (record) => (
                                            <span className="capitalize">
                                                {record.status || "Unknown"}
                                            </span>
                                        ),
                                    },
                                ],
                                "No branch records are available. Add branches from the Branches module.",
                            )}
                        </div>
                    </div>
                )}

                {/* Footer */}
                <div className="flex flex-col justify-between gap-2 border-t border-slate-800 pt-5 text-xs text-slate-500 sm:flex-row">
                    <p>Unilab Medical Diagnostic Services · Reports & Analytics</p>
                    <p>
                        Generated on{" "}
                        {new Date().toLocaleString("en-GH", {
                            dateStyle: "medium",
                            timeStyle: "short",
                        })}
                    </p>
                </div>
            </div>
        </div>
    );
}