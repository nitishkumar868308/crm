
export const DEMO_CREDENTIALS = {
    email: "admin@unilab.demo",
    password: "Unilab@123",
};

export const SESSION_KEY = "unilab-demo-session";

export interface DemoSession {
    email: string;
    name: string;
    role: "SUPER_ADMIN";
    loginAt: string;
}

export function loginDemo(email: string, password: string) {
    if (
        email.trim().toLowerCase() !== DEMO_CREDENTIALS.email ||
        password !== DEMO_CREDENTIALS.password
    ) {
        return {
            success: false,
            message: "Invalid email or password.",
        };
    }

    const session: DemoSession = {
        email: DEMO_CREDENTIALS.email,
        name: "Unilab Administrator",
        role: "SUPER_ADMIN",
        loginAt: new Date().toISOString(),
    };

    localStorage.setItem(SESSION_KEY, JSON.stringify(session));

    return {
        success: true,
        message: "Welcome to Unilab CRM.",
    };
}

export function getDemoSession(): DemoSession | null {
    try {
        const value = localStorage.getItem(SESSION_KEY);
        if (!value) return null;

        const session = JSON.parse(value) as DemoSession;

        if (
            session.email !== DEMO_CREDENTIALS.email ||
            session.role !== "SUPER_ADMIN"
        ) {
            return null;
        }

        return session;
    } catch {
        return null;
    }
}

export function logoutDemo() {
    localStorage.removeItem(SESSION_KEY);
}
