
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
    Activity, ShieldCheck, Users, Settings, UserCog, Search, Plus,
    Eye, Pencil, Trash2, X, Save, LockKeyhole, KeyRound, Clock,
    CheckCircle2, XCircle, AlertTriangle, Download, RefreshCw,
    Building2, Mail, Phone, CalendarDays, Filter, ChevronDown,
    ClipboardList, SlidersHorizontal, UserRound, Monitor,
} from "lucide-react";
import toast from "react-hot-toast";

type Tab = "overview" | "staff" | "roles" | "security" | "activity" | "preferences";
type StaffStatus = "ACTIVE" | "INACTIVE";
type Permission = "Patients" | "Billing" | "Laboratory" | "Imaging" | "CRM" | "Branches" | "Reports" | "Administration";

interface Staff {
    id: string;
    name: string;
    email: string;
    phone: string;
    role: string;
    department: string;
    status: StaffStatus;
    createdAt: string;
}

interface Role {
    id: string;
    name: string;
    description: string;
    permissions: Permission[];
    createdAt: string;
}

interface ActivityLog {
    id: string;
    user: string;
    action: string;
    module: string;
    details: string;
    date: string;
    status: "SUCCESS" | "WARNING" | "FAILED";
}

const STAFF_KEY = "unilab-demo-admin-staff";
const ROLES_KEY = "unilab-demo-admin-roles";
const LOGS_KEY = "unilab-demo-admin-activity";
const PREFS_KEY = "unilab-demo-admin-preferences";

const permissions: Permission[] = [
    "Patients", "Billing", "Laboratory", "Imaging",
    "CRM", "Branches", "Reports", "Administration",
];

const seedStaff: Staff[] = [
    {
        id: "STF-001", name: "Unilab Administrator",
        email: "admin@unilab.demo", phone: "+233 24 000 0001",
        role: "Super Admin", department: "Administration",
        status: "ACTIVE", createdAt: "2026-01-05",
    },
    {
        id: "STF-002", name: "Ama Mensah",
        email: "ama.mensah@unilab.demo", phone: "+233 24 000 0002",
        role: "Receptionist", department: "Front Desk",
        status: "ACTIVE", createdAt: "2026-02-10",
    },
    {
        id: "STF-003", name: "Kofi Asante",
        email: "kofi.asante@unilab.demo", phone: "+233 24 000 0003",
        role: "Lab Technician", department: "Laboratory",
        status: "ACTIVE", createdAt: "2026-02-15",
    },
    {
        id: "STF-004", name: "Akua Owusu",
        email: "akua.owusu@unilab.demo", phone: "+233 24 000 0004",
        role: "Accountant", department: "Finance",
        status: "INACTIVE", createdAt: "2026-03-01",
    },
];

const seedRoles: Role[] = [
    {
        id: "ROL-001", name: "Super Admin",
        description: "Full access to all system modules and settings.",
        permissions, createdAt: "2026-01-05",
    },
    {
        id: "ROL-002", name: "Receptionist",
        description: "Patient registration and front desk operations.",
        permissions: ["Patients", "Billing", "CRM"], createdAt: "2026-01-05",
    },
    {
        id: "ROL-003", name: "Lab Technician",
        description: "Laboratory operations and result management.",
        permissions: ["Patients", "Laboratory"], createdAt: "2026-01-05",
    },
    {
        id: "ROL-004", name: "Accountant",
        description: "Billing and financial operations.",
        permissions: ["Patients", "Billing", "Reports"], createdAt: "2026-01-05",
    },
];

const seedLogs: ActivityLog[] = [
    {
        id: "LOG-001", user: "Unilab Administrator",
        action: "Logged in", module: "Authentication",
        details: "Administrator signed in to the demo system.",
        date: "2026-12-28T09:30:00.000Z", status: "SUCCESS",
    },
    {
        id: "LOG-002", user: "Ama Mensah",
        action: "Patient registered", module: "Patients",
        details: "A new patient record was created.",
        date: "2026-12-28T08:45:00.000Z", status: "SUCCESS",
    },
    {
        id: "LOG-003", user: "Kofi Asante",
        action: "Result updated", module: "Laboratory",
        details: "A laboratory result was updated.",
        date: "2026-12-27T15:20:00.000Z", status: "SUCCESS",
    },
    {
        id: "LOG-004", user: "Akua Owusu",
        action: "Access denied", module: "Administration",
        details: "An unauthorised settings action was blocked in the demo.",
        date: "2026-12-27T12:10:00.000Z", status: "WARNING",
    },
];

const defaultPreferences = {
    clinicName: "Unilab Medical Diagnostic Services",
    email: "info@unilab.demo",
    phone: "+233 32 000 0000",
    currency: "GHS",
    timezone: "Africa/Accra",
    dateFormat: "DD/MM/YYYY",
    emailNotifications: true,
    activityNotifications: true,
    maintenanceMode: false,
};

const inputClass =
    "w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20";

const labelClass = "mb-2 block text-sm font-medium text-slate-300";

function makeId(prefix: string, items: { id: string }[]) {
    const max = items.reduce((highest, item) => {
        const number = Number(item.id.split("-")[1]);
        return Number.isFinite(number) ? Math.max(highest, number) : highest;
    }, 0);
    return `${prefix}-${String(max + 1).padStart(3, "0")}`;
}

function formatDate(value: string) {
    if (!value) return "—";
    return new Date(value).toLocaleDateString("en-GB", {
        day: "2-digit", month: "short", year: "numeric",
    });
}

function formatDateTime(value: string) {
    if (!value) return "—";
    return new Date(value).toLocaleString("en-GB", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit",
    });
}

function StatusBadge({ status }: { status: string }) {
    const active = ["ACTIVE", "SUCCESS"].includes(status);
    const warning = status === "WARNING";
    return (
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${active ? "bg-emerald-500/10 text-emerald-400"
                : warning ? "bg-amber-500/10 text-amber-400"
                    : "bg-rose-500/10 text-rose-400"
            }`}>
            <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-emerald-400" : warning ? "bg-amber-400" : "bg-rose-400"
                }`} />
            {status}
        </span>
    );
}

export default function AdministrationPage() {
    const [tab, setTab] = useState<Tab>("overview");
    const [staff, setStaff] = useState<Staff[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [logs, setLogs] = useState<ActivityLog[]>([]);
    const [preferences, setPreferences] = useState(defaultPreferences);
    const [loaded, setLoaded] = useState(false);

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [modal, setModal] = useState<"staff" | "role" | "viewStaff" | "viewRole" | "viewLog" | "deleteStaff" | "deleteRole" | "deleteLog" | null>(null);
    const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
    const [selectedRole, setSelectedRole] = useState<Role | null>(null);
    const [selectedLog, setSelectedLog] = useState<ActivityLog | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | null>(null);

    const [staffForm, setStaffForm] = useState({
        name: "", email: "", phone: "", role: "Receptionist",
        department: "Front Desk", status: "ACTIVE" as StaffStatus,
    });
    const [roleForm, setRoleForm] = useState({
        name: "", description: "", permissions: [] as Permission[],
    });

    const [passwordForm, setPasswordForm] = useState({
        current: "", next: "", confirm: "",
    });
    const [showPasswords, setShowPasswords] = useState(false);

    useEffect(() => {
        try {
            const storedStaff = localStorage.getItem(STAFF_KEY);
            const storedRoles = localStorage.getItem(ROLES_KEY);
            const storedLogs = localStorage.getItem(LOGS_KEY);
            const storedPrefs = localStorage.getItem(PREFS_KEY);

            setStaff(storedStaff ? JSON.parse(storedStaff) : seedStaff);
            setRoles(storedRoles ? JSON.parse(storedRoles) : seedRoles);
            setLogs(storedLogs ? JSON.parse(storedLogs) : seedLogs);
            setPreferences(storedPrefs ? { ...defaultPreferences, ...JSON.parse(storedPrefs) } : defaultPreferences);
        } catch {
            setStaff(seedStaff);
            setRoles(seedRoles);
            setLogs(seedLogs);
            setPreferences(defaultPreferences);
            toast.error("Some demo settings could not be loaded. Default data was restored.");
        }
        setLoaded(true);
    }, []);

    useEffect(() => {
        if (!loaded) return;
        localStorage.setItem(STAFF_KEY, JSON.stringify(staff));
        localStorage.setItem(ROLES_KEY, JSON.stringify(roles));
        localStorage.setItem(LOGS_KEY, JSON.stringify(logs));
        localStorage.setItem(PREFS_KEY, JSON.stringify(preferences));
    }, [staff, roles, logs, preferences, loaded]);

    const addLog = (action: string, module: string, details: string) => {
        const entry: ActivityLog = {
            id: `LOG-${Date.now()}`,
            user: "Unilab Administrator",
            action, module, details,
            date: new Date().toISOString(),
            status: "SUCCESS",
        };
        setLogs((current) => [entry, ...current]);
    };

    const activeStaff = staff.filter((item) => item.status === "ACTIVE").length;
    const inactiveStaff = staff.length - activeStaff;

    const filteredStaff = useMemo(() => staff.filter((item) => {
        const term = search.toLowerCase();
        const matchesSearch = [item.id, item.name, item.email, item.phone, item.role, item.department]
            .some((value) => value.toLowerCase().includes(term));
        return matchesSearch && (statusFilter === "ALL" || item.status === statusFilter);
    }), [staff, search, statusFilter]);

    const filteredRoles = useMemo(() => roles.filter((item) =>
        [item.id, item.name, item.description].some((value) => value.toLowerCase().includes(search.toLowerCase()))
    ), [roles, search]);

    const filteredLogs = useMemo(() => logs.filter((item) => {
        const term = search.toLowerCase();
        const matchesSearch = [item.id, item.user, item.action, item.module, item.details]
            .some((value) => value.toLowerCase().includes(term));
        return matchesSearch && (statusFilter === "ALL" || item.status === statusFilter);
    }), [logs, search, statusFilter]);

    const openNewStaff = () => {
        setSelectedStaff(null);
        setStaffForm({
            name: "", email: "", phone: "", role: roles[0]?.name || "Receptionist",
            department: "Front Desk", status: "ACTIVE",
        });
        setModal("staff");
    };

    const openEditStaff = (item: Staff) => {
        setSelectedStaff(item);
        setStaffForm({
            name: item.name, email: item.email, phone: item.phone,
            role: item.role, department: item.department, status: item.status,
        });
        setModal("staff");
    };

    const saveStaff = (event: FormEvent) => {
        event.preventDefault();
        if (!staffForm.name.trim() || !staffForm.email.trim() || !staffForm.phone.trim()) {
            toast.error("Please complete all required fields.");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(staffForm.email)) {
            toast.error("Please enter a valid email address.");
            return;
        }
        const duplicate = staff.some((item) =>
            item.email.toLowerCase() === staffForm.email.trim().toLowerCase() &&
            item.id !== selectedStaff?.id
        );
        if (duplicate) {
            toast.error("A staff account with this email already exists.");
            return;
        }

        if (selectedStaff) {
            setStaff((current) => current.map((item) =>
                item.id === selectedStaff.id ? { ...item, ...staffForm } : item
            ));
            addLog("Staff updated", "Administration", `${staffForm.name}'s staff record was updated.`);
            toast.success("Staff account updated successfully.");
        } else {
            const newStaff: Staff = {
                id: makeId("STF", staff),
                ...staffForm,
                createdAt: new Date().toISOString().slice(0, 10),
            };
            setStaff((current) => [newStaff, ...current]);
            addLog("Staff created", "Administration", `${staffForm.name} was added as staff.`);
            toast.success("Staff account created successfully.");
        }
        setModal(null);
    };

    const openNewRole = () => {
        setSelectedRole(null);
        setRoleForm({ name: "", description: "", permissions: [] });
        setModal("role");
    };

    const openEditRole = (item: Role) => {
        setSelectedRole(item);
        setRoleForm({
            name: item.name, description: item.description,
            permissions: [...item.permissions],
        });
        setModal("role");
    };

    const saveRole = (event: FormEvent) => {
        event.preventDefault();
        if (!roleForm.name.trim()) {
            toast.error("Please enter a role name.");
            return;
        }
        if (roleForm.permissions.length === 0) {
            toast.error("Select at least one permission.");
            return;
        }
        const duplicate = roles.some((item) =>
            item.name.toLowerCase() === roleForm.name.trim().toLowerCase() &&
            item.id !== selectedRole?.id
        );
        if (duplicate) {
            toast.error("This role already exists.");
            return;
        }

        if (selectedRole) {
            setRoles((current) => current.map((item) =>
                item.id === selectedRole.id ? { ...item, ...roleForm } : item
            ));
            addLog("Role updated", "Administration", `${roleForm.name} role was updated.`);
            toast.success("Role updated successfully.");
        } else {
            const newRole: Role = {
                id: makeId("ROL", roles), ...roleForm,
                createdAt: new Date().toISOString().slice(0, 10),
            };
            setRoles((current) => [newRole, ...current]);
            addLog("Role created", "Administration", `${roleForm.name} role was created.`);
            toast.success("Role created successfully.");
        }
        setModal(null);
    };

    const confirmDelete = () => {
        if (!deleteTarget) return;
        if (modal === "deleteStaff") {
            const target = staff.find((item) => item.id === deleteTarget.id);
            setStaff((current) => current.filter((item) => item.id !== deleteTarget.id));
            addLog("Staff deleted", "Administration", `${target?.name || "Staff"} account was deleted.`);
            toast.success("Staff account deleted.");
        } else if (modal === "deleteRole") {
            const target = roles.find((item) => item.id === deleteTarget.id);
            if (target?.name === "Super Admin") {
                toast.error("The Super Admin role cannot be deleted.");
                return;
            }
            if (staff.some((item) => item.role === target?.name)) {
                toast.error("This role is assigned to staff. Reassign those staff members first.");
                return;
            }
            setRoles((current) => current.filter((item) => item.id !== deleteTarget.id));
            addLog("Role deleted", "Administration", `${target?.name || "Role"} was deleted.`);
            toast.success("Role deleted.");
        } else if (modal === "deleteLog") {
            setLogs((current) => current.filter((item) => item.id !== deleteTarget.id));
            toast.success("Activity log deleted.");
        }
        setModal(null);
        setDeleteTarget(null);
    };

    const savePreferences = (event: FormEvent) => {
        event.preventDefault();
        setPreferences((current) => ({ ...current }));
        addLog("Preferences updated", "Administration", "System preferences were updated.");
        toast.success("System preferences saved.");
    };

    const updatePassword = (event: FormEvent) => {
        event.preventDefault();
        if (!passwordForm.current || !passwordForm.next || !passwordForm.confirm) {
            toast.error("Please complete all password fields.");
            return;
        }
        if (passwordForm.current !== "Unilab@123") {
            toast.error("Current demo password is incorrect.");
            return;
        }
        if (passwordForm.next.length < 8) {
            toast.error("New password must contain at least 8 characters.");
            return;
        }
        if (passwordForm.next !== passwordForm.confirm) {
            toast.error("New password and confirmation do not match.");
            return;
        }
        toast.success("Demo password validated. No real account password was changed.");
        addLog("Password change simulated", "Security", "A demo password change was validated.");
        setPasswordForm({ current: "", next: "", confirm: "" });
    };

    const exportLogs = () => {
        const headers = ["ID", "User", "Action", "Module", "Details", "Date", "Status"];
        const rows = filteredLogs.map((item) =>
            [item.id, item.user, item.action, item.module, item.details, item.date, item.status]
        );
        const csv = [headers, ...rows].map((row) =>
            row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(",")
        ).join("\n");
        const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = "unilab-activity-logs.csv";
        anchor.click();
        URL.revokeObjectURL(url);
        toast.success("Activity logs exported.");
    };

    const resetDemo = () => {
        setStaff(seedStaff);
        setRoles(seedRoles);
        setLogs(seedLogs);
        setPreferences(defaultPreferences);
        setSearch("");
        setStatusFilter("ALL");
        toast.success("Administration demo data has been reset.");
    };

    const tabs: { id: Tab; label: string; icon: typeof Settings }[] = [
        { id: "overview", label: "Overview", icon: Monitor },
        { id: "staff", label: "Staff Users", icon: Users },
        { id: "roles", label: "Roles & Permissions", icon: ShieldCheck },
        { id: "security", label: "Security", icon: LockKeyhole },
        { id: "activity", label: "Activity Logs", icon: Activity },
        { id: "preferences", label: "Preferences", icon: SlidersHorizontal },
    ];

    if (!loaded) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
                <RefreshCw className="mr-2 h-5 w-5 animate-spin" /> Loading administration...
            </div>
        );
    }

    return (
        <main className="min-h-screen  p-4 text-slate-100 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-[1600px] space-y-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm text-slate-400">
                            <Settings className="h-4 w-4 text-teal-400" />
                            Administration
                            <span className="text-slate-600">/</span>
                            <span className="text-teal-400">System Management</span>
                        </div>
                        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Administration & Security</h1>
                        <p className="mt-1 text-sm text-slate-400">Manage staff access, roles, security and system preferences.</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button onClick={resetDemo} className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-rose-500/50 hover:text-rose-300">
                            <RefreshCw className="h-4 w-4" /> Reset Demo
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        { label: "Total Staff", value: staff.length, sub: "Registered accounts", icon: Users, color: "text-teal-400", bg: "bg-teal-500/10" },
                        { label: "Active Staff", value: activeStaff, sub: "Currently active", icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-500/10" },
                        { label: "Inactive Staff", value: inactiveStaff, sub: "Disabled accounts", icon: XCircle, color: "text-amber-400", bg: "bg-amber-500/10" },
                        { label: "System Roles", value: roles.length, sub: "Configured access roles", icon: ShieldCheck, color: "text-violet-400", bg: "bg-violet-500/10" },
                    ].map((item) => (
                        <div key={item.label} className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-slate-400">{item.label}</p>
                                    <p className="mt-2 text-3xl font-bold">{item.value}</p>
                                    <p className="mt-1 text-xs text-slate-500">{item.sub}</p>
                                </div>
                                <div className={`rounded-xl p-3 ${item.bg}`}>
                                    <item.icon className={`h-6 w-6 ${item.color}`} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">
                    <div className="flex gap-1 overflow-x-auto border-b border-slate-800 p-2">
                        {tabs.map((item) => (
                            <button key={item.id} onClick={() => { setTab(item.id); setSearch(""); setStatusFilter("ALL"); }}
                                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition ${tab === item.id ? "bg-teal-500/10 text-teal-400" : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                                    }`}>
                                <item.icon className="h-4 w-4" /> {item.label}
                            </button>
                        ))}
                    </div>

                    <div className="p-4 sm:p-6">
                        {tab === "overview" && (
                            <div className="space-y-6">
                                <div>
                                    <h2 className="text-lg font-semibold">System Overview</h2>
                                    <p className="mt-1 text-sm text-slate-400">A quick view of your administration environment.</p>
                                </div>
                                <div className="grid gap-4 lg:grid-cols-2">
                                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
                                        <div className="mb-4 flex items-center gap-3">
                                            <div className="rounded-xl bg-teal-500/10 p-3"><Building2 className="h-5 w-5 text-teal-400" /></div>
                                            <div><h3 className="font-semibold">Organisation Profile</h3><p className="text-xs text-slate-500">Registered demo organisation</p></div>
                                        </div>
                                        <p className="text-sm font-medium text-slate-200">{preferences.clinicName}</p>
                                        <p className="mt-2 flex items-center gap-2 text-sm text-slate-400"><Mail className="h-4 w-4" />{preferences.email}</p>
                                        <p className="mt-2 flex items-center gap-2 text-sm text-slate-400"><Phone className="h-4 w-4" />{preferences.phone}</p>
                                        <button onClick={() => setTab("preferences")} className="mt-5 text-sm font-medium text-teal-400 hover:text-teal-300">Edit organisation settings →</button>
                                    </div>
                                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
                                        <div className="mb-4 flex items-center gap-3">
                                            <div className="rounded-xl bg-violet-500/10 p-3"><ShieldCheck className="h-5 w-5 text-violet-400" /></div>
                                            <div><h3 className="font-semibold">Access Management</h3><p className="text-xs text-slate-500">Staff roles and permissions</p></div>
                                        </div>
                                        <div className="space-y-3">
                                            <div className="flex justify-between text-sm"><span className="text-slate-400">Configured roles</span><span className="font-semibold">{roles.length}</span></div>
                                            <div className="flex justify-between text-sm"><span className="text-slate-400">Active accounts</span><span className="font-semibold text-emerald-400">{activeStaff}</span></div>
                                            <div className="flex justify-between text-sm"><span className="text-slate-400">Inactive accounts</span><span className="font-semibold text-amber-400">{inactiveStaff}</span></div>
                                        </div>
                                        <button onClick={() => setTab("roles")} className="mt-5 text-sm font-medium text-teal-400 hover:text-teal-300">Manage roles and permissions →</button>
                                    </div>
                                </div>
                                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
                                    <div className="mb-4 flex items-center justify-between">
                                        <div><h3 className="font-semibold">Recent Activity</h3><p className="mt-1 text-xs text-slate-500">Latest actions recorded in this demo.</p></div>
                                        <button onClick={() => setTab("activity")} className="text-sm text-teal-400 hover:text-teal-300">View all →</button>
                                    </div>
                                    <div className="space-y-4">
                                        {logs.slice(0, 5).map((item) => (
                                            <div key={item.id} className="flex flex-col justify-between gap-2 border-b border-slate-800 pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-center">
                                                <div className="flex items-start gap-3">
                                                    <div className="mt-1 rounded-lg bg-slate-800 p-2"><Activity className="h-4 w-4 text-teal-400" /></div>
                                                    <div><p className="text-sm font-medium">{item.action}</p><p className="mt-1 text-xs text-slate-500">{item.user} · {item.module}</p></div>
                                                </div>
                                                <div className="flex items-center gap-3 pl-11 sm:pl-0"><StatusBadge status={item.status} /><span className="text-xs text-slate-500">{formatDateTime(item.date)}</span></div>
                                            </div>
                                        ))}
                                        {logs.length === 0 && <p className="text-sm text-slate-500">No activity recorded yet.</p>}
                                    </div>
                                </div>
                                {/* <div className="rounded-xl border border-teal-500/20 bg-teal-500/5 p-4">
                                    <div className="flex items-start gap-3">
                                        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-teal-400" />
                                        <div><p className="text-sm font-semibold text-teal-300">Demo environment notice</p><p className="mt-1 text-sm text-slate-400">Staff, roles, activity and preferences are stored in this browser's LocalStorage. These settings do not create real user accounts or enforce server-side permissions.</p></div>
                                    </div>
                                </div> */}
                            </div>
                        )}

                        {tab === "staff" && (
                            <div className="space-y-5">
                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                    <div><h2 className="text-lg font-semibold">Staff Users</h2><p className="mt-1 text-sm text-slate-400">Create and manage staff records.</p></div>
                                    <button onClick={openNewStaff} className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-teal-400"><Plus className="h-4 w-4" /> Add Staff</button>
                                </div>
                                <div className="flex flex-col gap-3 sm:flex-row">
                                    <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search staff by name, ID, email..." className={`${inputClass} pl-10`} /></div>
                                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${inputClass} sm:w-48`}><option value="ALL">All Status</option><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select>
                                </div>
                                <div className="overflow-x-auto rounded-xl border border-slate-800">
                                    <table className="w-full min-w-[850px] text-left text-sm">
                                        <thead className="bg-slate-800/70 text-xs uppercase tracking-wide text-slate-400"><tr><th className="px-4 py-4">Staff Member</th><th className="px-4 py-4">Role</th><th className="px-4 py-4">Department</th><th className="px-4 py-4">Status</th><th className="px-4 py-4">Joined</th><th className="px-4 py-4 text-right">Actions</th></tr></thead>
                                        <tbody className="divide-y divide-slate-800">
                                            {filteredStaff.map((item) => (
                                                <tr key={item.id} className="transition hover:bg-slate-800/30">
                                                    <td className="px-4 py-4"><p className="font-medium">{item.name}</p><p className="mt-1 text-xs text-slate-500">{item.id} · {item.email}</p></td>
                                                    <td className="px-4 py-4 text-slate-300">{item.role}</td><td className="px-4 py-4 text-slate-400">{item.department}</td><td className="px-4 py-4"><StatusBadge status={item.status} /></td><td className="px-4 py-4 text-slate-400">{formatDate(item.createdAt)}</td>
                                                    <td className="px-4 py-4"><div className="flex justify-end gap-1">
                                                        <button title="View" onClick={() => { setSelectedStaff(item); setModal("viewStaff"); }} className="rounded-lg p-2 text-slate-400 hover:bg-slate-700 hover:text-teal-400"><Eye className="h-4 w-4" /></button>
                                                        <button title="Edit" onClick={() => openEditStaff(item)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-700 hover:text-amber-400"><Pencil className="h-4 w-4" /></button>
                                                        {item.role !== "Super Admin" && <button title="Delete" onClick={() => { setDeleteTarget({ id: item.id, name: item.name }); setModal("deleteStaff"); }} className="rounded-lg p-2 text-slate-400 hover:bg-slate-700 hover:text-rose-400"><Trash2 className="h-4 w-4" /></button>}
                                                    </div></td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {filteredStaff.length === 0 && <p className="p-8 text-center text-sm text-slate-500">No staff records found.</p>}
                                </div>
                                <p className="text-xs text-slate-500">Showing {filteredStaff.length} of {staff.length} staff members.</p>
                            </div>
                        )}

                        {tab === "roles" && (
                            <div className="space-y-5">
                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                    <div><h2 className="text-lg font-semibold">Roles & Permissions</h2><p className="mt-1 text-sm text-slate-400">Define module access for different staff roles.</p></div>
                                    <button onClick={openNewRole} className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-teal-400"><Plus className="h-4 w-4" /> Add Role</button>
                                </div>
                                <div className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search roles..." className={`${inputClass} pl-10`} /></div>
                                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                    {filteredRoles.map((item) => (
                                        <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
                                            <div className="flex items-start justify-between gap-3"><div className="rounded-xl bg-violet-500/10 p-3"><ShieldCheck className="h-5 w-5 text-violet-400" /></div><span className="text-xs text-slate-500">{item.id}</span></div>
                                            <h3 className="mt-4 font-semibold">{item.name}</h3><p className="mt-1 min-h-10 text-sm text-slate-400">{item.description || "No description provided."}</p>
                                            <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500">{item.permissions.length} permissions</p>
                                            <div className="mt-3 flex flex-wrap gap-2">{item.permissions.map((permission) => <span key={permission} className="rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-300">{permission}</span>)}</div>
                                            <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4">
                                                <button onClick={() => { setSelectedRole(item); setModal("viewRole"); }} className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-teal-400"><Eye className="h-4 w-4" /> View</button>
                                                <div className="flex gap-1"><button onClick={() => openEditRole(item)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-amber-400"><Pencil className="h-4 w-4" /></button>{item.name !== "Super Admin" && <button onClick={() => { setDeleteTarget({ id: item.id, name: item.name }); setModal("deleteRole"); }} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-rose-400"><Trash2 className="h-4 w-4" /></button>}</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {filteredRoles.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No roles found.</p>}
                            </div>
                        )}

                        {tab === "security" && (
                            <div className="grid gap-6 xl:grid-cols-2">
                                <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5 sm:p-6">
                                    <div className="mb-5 flex items-center gap-3"><div className="rounded-xl bg-teal-500/10 p-3"><KeyRound className="h-5 w-5 text-teal-400" /></div><div><h2 className="font-semibold">Change Demo Password</h2><p className="text-xs text-slate-500">Validate a password change for demonstration.</p></div></div>
                                    <form onSubmit={updatePassword} className="space-y-4">
                                        <div><label className={labelClass}>Current Password</label><input type={showPasswords ? "text" : "password"} value={passwordForm.current} onChange={(e) => setPasswordForm({ ...passwordForm, current: e.target.value })} className={inputClass} placeholder="Enter current password" /></div>
                                        <div><label className={labelClass}>New Password</label><input type={showPasswords ? "text" : "password"} value={passwordForm.next} onChange={(e) => setPasswordForm({ ...passwordForm, next: e.target.value })} className={inputClass} placeholder="Minimum 8 characters" /></div>
                                        <div><label className={labelClass}>Confirm New Password</label><input type={showPasswords ? "text" : "password"} value={passwordForm.confirm} onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })} className={inputClass} placeholder="Re-enter new password" /></div>
                                        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-400"><input type="checkbox" checked={showPasswords} onChange={(e) => setShowPasswords(e.target.checked)} className="accent-teal-500" /> Show passwords</label>
                                        <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-500 px-4 py-3 text-sm font-semibold text-slate-950 hover:bg-teal-400"><LockKeyhole className="h-4 w-4" /> Validate Password Change</button>
                                    </form>
                                    <p className="mt-4 text-xs text-slate-500">Demo current password: <span className="font-medium text-slate-300">Unilab@123</span>. The password is not changed or stored.</p>
                                </div>
                                <div className="space-y-4">
                                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
                                        <div className="flex items-center gap-3"><div className="rounded-xl bg-emerald-500/10 p-3"><ShieldCheck className="h-5 w-5 text-emerald-400" /></div><div><h3 className="font-semibold">Security Checklist</h3><p className="text-xs text-slate-500">Demo environment information</p></div></div>
                                        <div className="mt-5 space-y-4">
                                            {[
                                                ["Role-based access setup", "Configured in demo", true],
                                                ["Staff account status", "Active / inactive records", true],
                                                ["Activity tracking", "Local demo logs", true],
                                                ["Server-side authentication", "Not connected", false],
                                                ["Encrypted password storage", "Not implemented", false],
                                            ].map(([name, detail, done]) => (
                                                <div key={String(name)} className="flex items-start justify-between gap-3 border-b border-slate-800 pb-3 last:border-0 last:pb-0"><div><p className="text-sm font-medium">{name}</p><p className="mt-1 text-xs text-slate-500">{detail}</p></div>{done ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" /> : <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400" />}</div>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
                                        <div className="flex gap-3"><AlertTriangle className="h-5 w-5 shrink-0 text-amber-400" /><div><h3 className="font-semibold text-amber-300">Important Security Notice</h3><p className="mt-2 text-sm leading-6 text-slate-400">This is a frontend-only demonstration. Role permissions are displayed for workflow preview and are not security enforcement. Production access control, password hashing, session protection and audit storage require a secure backend.</p></div></div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {tab === "activity" && (
                            <div className="space-y-5">
                                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                    <div><h2 className="text-lg font-semibold">Activity Logs</h2><p className="mt-1 text-sm text-slate-400">Review recorded actions in the demo environment.</p></div>
                                    <button onClick={exportLogs} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm font-medium hover:border-teal-500/50 hover:text-teal-300"><Download className="h-4 w-4" /> Export CSV</button>
                                </div>
                                <div className="flex flex-col gap-3 sm:flex-row">
                                    <div className="relative flex-1"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by user, action, module..." className={`${inputClass} pl-10`} /></div>
                                    <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={`${inputClass} sm:w-48`}><option value="ALL">All Results</option><option value="SUCCESS">Success</option><option value="WARNING">Warning</option><option value="FAILED">Failed</option></select>
                                </div>
                                <div className="overflow-x-auto rounded-xl border border-slate-800">
                                    <table className="w-full min-w-[850px] text-left text-sm">
                                        <thead className="bg-slate-800/70 text-xs uppercase tracking-wide text-slate-400"><tr><th className="px-4 py-4">Activity</th><th className="px-4 py-4">User</th><th className="px-4 py-4">Module</th><th className="px-4 py-4">Date & Time</th><th className="px-4 py-4">Status</th><th className="px-4 py-4 text-right">Actions</th></tr></thead>
                                        <tbody className="divide-y divide-slate-800">
                                            {filteredLogs.map((item) => (
                                                <tr key={item.id} className="hover:bg-slate-800/30"><td className="px-4 py-4"><p className="font-medium">{item.action}</p><p className="mt-1 text-xs text-slate-500">{item.id}</p></td><td className="px-4 py-4 text-slate-300">{item.user}</td><td className="px-4 py-4 text-slate-400">{item.module}</td><td className="px-4 py-4 text-slate-400">{formatDateTime(item.date)}</td><td className="px-4 py-4"><StatusBadge status={item.status} /></td><td className="px-4 py-4"><div className="flex justify-end gap-1"><button onClick={() => { setSelectedLog(item); setModal("viewLog"); }} className="rounded-lg p-2 text-slate-400 hover:bg-slate-700 hover:text-teal-400"><Eye className="h-4 w-4" /></button><button onClick={() => { setDeleteTarget({ id: item.id, name: item.action }); setModal("deleteLog"); }} className="rounded-lg p-2 text-slate-400 hover:bg-slate-700 hover:text-rose-400"><Trash2 className="h-4 w-4" /></button></div></td></tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {filteredLogs.length === 0 && <p className="p-8 text-center text-sm text-slate-500">No activity logs found.</p>}
                                </div>
                                <p className="text-xs text-slate-500">Showing {filteredLogs.length} of {logs.length} log entries.</p>
                            </div>
                        )}

                        {tab === "preferences" && (
                            <div className="max-w-4xl space-y-6">
                                <div><h2 className="text-lg font-semibold">System Preferences</h2><p className="mt-1 text-sm text-slate-400">Configure organisation details and general demo settings.</p></div>
                                <form onSubmit={savePreferences} className="space-y-6">
                                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
                                        <h3 className="mb-5 flex items-center gap-2 font-semibold"><Building2 className="h-5 w-5 text-teal-400" /> Organisation Information</h3>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div className="sm:col-span-2"><label className={labelClass}>Organisation Name</label><input value={preferences.clinicName} onChange={(e) => setPreferences({ ...preferences, clinicName: e.target.value })} className={inputClass} required /></div>
                                            <div><label className={labelClass}>Contact Email</label><input type="email" value={preferences.email} onChange={(e) => setPreferences({ ...preferences, email: e.target.value })} className={inputClass} required /></div>
                                            <div><label className={labelClass}>Contact Phone</label><input value={preferences.phone} onChange={(e) => setPreferences({ ...preferences, phone: e.target.value })} className={inputClass} required /></div>
                                        </div>
                                    </div>
                                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
                                        <h3 className="mb-5 flex items-center gap-2 font-semibold"><SlidersHorizontal className="h-5 w-5 text-teal-400" /> Regional Settings</h3>
                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <div><label className={labelClass}>Currency</label><select value={preferences.currency} onChange={(e) => setPreferences({ ...preferences, currency: e.target.value })} className={inputClass}><option value="GHS">GHS — Ghana Cedi</option><option value="USD">USD — US Dollar</option><option value="INR">INR — Indian Rupee</option><option value="KES">KES — Kenyan Shilling</option></select></div>
                                            <div><label className={labelClass}>Timezone</label><select value={preferences.timezone} onChange={(e) => setPreferences({ ...preferences, timezone: e.target.value })} className={inputClass}><option value="Africa/Accra">Africa/Accra</option><option value="Africa/Nairobi">Africa/Nairobi</option><option value="Asia/Kolkata">Asia/Kolkata</option><option value="UTC">UTC</option></select></div>
                                            <div><label className={labelClass}>Date Format</label><select value={preferences.dateFormat} onChange={(e) => setPreferences({ ...preferences, dateFormat: e.target.value })} className={inputClass}><option value="DD/MM/YYYY">DD/MM/YYYY</option><option value="MM/DD/YYYY">MM/DD/YYYY</option><option value="YYYY-MM-DD">YYYY-MM-DD</option></select></div>
                                        </div>
                                    </div>
                                    <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-5">
                                        <h3 className="mb-5 flex items-center gap-2 font-semibold"><Activity className="h-5 w-5 text-teal-400" /> Notification Preferences</h3>
                                        <div className="space-y-4">
                                            <label className="flex cursor-pointer items-center justify-between gap-3"><div><p className="text-sm font-medium">Email Notifications</p><p className="mt-1 text-xs text-slate-500">Demo preference for email notification workflows.</p></div><input type="checkbox" checked={preferences.emailNotifications} onChange={(e) => setPreferences({ ...preferences, emailNotifications: e.target.checked })} className="h-5 w-5 accent-teal-500" /></label>
                                            <div className="border-t border-slate-800" />
                                            <label className="flex cursor-pointer items-center justify-between gap-3"><div><p className="text-sm font-medium">Activity Notifications</p><p className="mt-1 text-xs text-slate-500">Demo preference for system activity alerts.</p></div><input type="checkbox" checked={preferences.activityNotifications} onChange={(e) => setPreferences({ ...preferences, activityNotifications: e.target.checked })} className="h-5 w-5 accent-teal-500" /></label>
                                            <div className="border-t border-slate-800" />
                                            <label className="flex cursor-pointer items-center justify-between gap-3"><div><p className="text-sm font-medium">Maintenance Mode</p><p className="mt-1 text-xs text-slate-500">A visual demo setting only; it does not restrict access.</p></div><input type="checkbox" checked={preferences.maintenanceMode} onChange={(e) => setPreferences({ ...preferences, maintenanceMode: e.target.checked })} className="h-5 w-5 accent-teal-500" /></label>
                                        </div>
                                    </div>
                                    <div className="flex justify-end"><button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-teal-400"><Save className="h-4 w-4" /> Save Preferences</button></div>
                                </form>
                            </div>
                        )}
                    </div>
                </div>
                <p className="text-center text-xs text-slate-600">Unilab Administration Demo · Data is stored locally in this browser.</p>
            </div>

            {modal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) { setModal(null); setDeleteTarget(null); } }}>
                    <div className="my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-800 bg-slate-900 px-5 py-4">
                            <h2 className="font-semibold">
                                {modal === "staff" ? (selectedStaff ? "Edit Staff Account" : "Add Staff Account")
                                    : modal === "role" ? (selectedRole ? "Edit Role" : "Create Role")
                                        : modal === "viewStaff" ? "Staff Details"
                                            : modal === "viewRole" ? "Role Details"
                                                : modal === "viewLog" ? "Activity Details"
                                                    : "Confirm Delete"}
                            </h2>
                            <button onClick={() => { setModal(null); setDeleteTarget(null); }} className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"><X className="h-5 w-5" /></button>
                        </div>

                        {modal === "staff" && (
                            <form onSubmit={saveStaff} className="space-y-4 p-5">
                                <div><label className={labelClass}>Full Name *</label><input value={staffForm.name} onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })} className={inputClass} placeholder="Enter staff full name" required /></div>
                                <div><label className={labelClass}>Email Address *</label><input type="email" value={staffForm.email} onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })} className={inputClass} placeholder="name@unilab.demo" required /></div>
                                <div><label className={labelClass}>Phone Number *</label><input value={staffForm.phone} onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })} className={inputClass} placeholder="+233 ..." required /></div>
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div><label className={labelClass}>Role</label><select value={staffForm.role} onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })} className={inputClass}>{roles.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}</select></div>
                                    <div><label className={labelClass}>Department</label><select value={staffForm.department} onChange={(e) => setStaffForm({ ...staffForm, department: e.target.value })} className={inputClass}>{["Administration", "Front Desk", "Laboratory", "Imaging", "Finance", "Human Resources", "Management"].map((item) => <option key={item}>{item}</option>)}</select></div>
                                </div>
                                <div><label className={labelClass}>Account Status</label><select value={staffForm.status} onChange={(e) => setStaffForm({ ...staffForm, status: e.target.value as StaffStatus })} className={inputClass}><option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option></select></div>
                                <div className="flex justify-end gap-3 border-t border-slate-800 pt-4"><button type="button" onClick={() => setModal(null)} className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800">Cancel</button><button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-teal-400"><Save className="h-4 w-4" /> Save Staff</button></div>
                            </form>
                        )}

                        {modal === "role" && (
                            <form onSubmit={saveRole} className="space-y-4 p-5">
                                <div><label className={labelClass}>Role Name *</label><input value={roleForm.name} onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })} className={inputClass} placeholder="e.g. Laboratory Supervisor" required /></div>
                                <div><label className={labelClass}>Description</label><textarea rows={3} value={roleForm.description} onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })} className={inputClass} placeholder="Describe the responsibilities of this role..." /></div>
                                <div><div className="mb-3 flex items-center justify-between"><label className={labelClass}>Module Permissions *</label><span className="text-xs text-slate-500">{roleForm.permissions.length} selected</span></div><div className="grid grid-cols-1 gap-2 sm:grid-cols-2">{permissions.map((permission) => <label key={permission} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-sm text-slate-300 hover:border-teal-500/40"><input type="checkbox" checked={roleForm.permissions.includes(permission)} onChange={(e) => setRoleForm((current) => ({ ...current, permissions: e.target.checked ? [...current.permissions, permission] : current.permissions.filter((item) => item !== permission) }))} className="h-4 w-4 accent-teal-500" />{permission}</label>)}</div></div>
                                <div className="flex justify-end gap-3 border-t border-slate-800 pt-4"><button type="button" onClick={() => setModal(null)} className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800">Cancel</button><button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-teal-400"><Save className="h-4 w-4" /> Save Role</button></div>
                            </form>
                        )}

                        {modal === "viewStaff" && selectedStaff && (
                            <div className="space-y-4 p-5">
                                <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-slate-950 p-4"><div className="flex h-12 w-12 items-center justify-center rounded-full bg-teal-500/10 text-lg font-bold text-teal-400">{selectedStaff.name.split(" ").map((part) => part[0]).slice(0, 2).join("")}</div><div><h3 className="font-semibold">{selectedStaff.name}</h3><p className="text-xs text-slate-500">{selectedStaff.id}</p></div><div className="ml-auto"><StatusBadge status={selectedStaff.status} /></div></div>
                                {[
                                    ["Email Address", selectedStaff.email],
                                    ["Phone Number", selectedStaff.phone],
                                    ["Role", selectedStaff.role],
                                    ["Department", selectedStaff.department],
                                    ["Date Added", formatDate(selectedStaff.createdAt)],
                                ].map(([key, value]) => <div key={key} className="flex justify-between gap-4 border-b border-slate-800 pb-3 text-sm"><span className="text-slate-500">{key}</span><span className="text-right text-slate-200">{value}</span></div>)}
                                <div className="flex justify-end"><button onClick={() => openEditStaff(selectedStaff)} className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-teal-400"><Pencil className="h-4 w-4" /> Edit Staff</button></div>
                            </div>
                        )}

                        {modal === "viewRole" && selectedRole && (
                            <div className="space-y-4 p-5">
                                <div><p className="text-xs text-slate-500">{selectedRole.id}</p><h3 className="mt-1 text-xl font-semibold">{selectedRole.name}</h3><p className="mt-2 text-sm text-slate-400">{selectedRole.description}</p></div>
                                <div><p className="mb-3 text-sm font-semibold text-slate-300">Assigned Permissions</p><div className="grid gap-2 sm:grid-cols-2">{selectedRole.permissions.map((item) => <div key={item} className="flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-950 p-3 text-sm"><CheckCircle2 className="h-4 w-4 text-teal-400" />{item}</div>)}</div></div>
                                <div className="flex justify-end"><button onClick={() => openEditRole(selectedRole)} className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-teal-400"><Pencil className="h-4 w-4" /> Edit Role</button></div>
                            </div>
                        )}

                        {modal === "viewLog" && selectedLog && (
                            <div className="space-y-4 p-5">
                                <div className="flex items-center justify-between"><span className="text-xs text-slate-500">{selectedLog.id}</span><StatusBadge status={selectedLog.status} /></div>
                                <h3 className="text-lg font-semibold">{selectedLog.action}</h3>
                                {[
                                    ["User", selectedLog.user], ["Module", selectedLog.module],
                                    ["Date & Time", formatDateTime(selectedLog.date)], ["Details", selectedLog.details],
                                ].map(([key, value]) => <div key={key} className="border-b border-slate-800 pb-3"><p className="text-xs text-slate-500">{key}</p><p className="mt-1 text-sm text-slate-200">{value}</p></div>)}
                            </div>
                        )}

                        {["deleteStaff", "deleteRole", "deleteLog"].includes(modal) && (
                            <div className="p-6">
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/10"><Trash2 className="h-7 w-7 text-rose-400" /></div>
                                <h3 className="mt-4 text-center text-lg font-semibold">Delete this record?</h3>
                                <p className="mt-2 text-center text-sm leading-6 text-slate-400">Are you sure you want to delete <span className="font-semibold text-slate-200">{deleteTarget?.name}</span>? This action cannot be undone.</p>
                                <div className="mt-6 flex justify-center gap-3"><button onClick={() => { setModal(null); setDeleteTarget(null); }} className="rounded-xl border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-300 hover:bg-slate-800">Cancel</button><button onClick={confirmDelete} className="rounded-xl bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-400">Yes, Delete</button></div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </main>
    );
}
