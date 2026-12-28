
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Formik } from "formik";
import * as Yup from "yup";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity,
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  FlaskConical,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  Microscope,
  HeartPulse,
  Dna,
  Atom,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import { getDemoSession, loginDemo } from "@/lib/demo-auth";

const validationSchema = Yup.object({
  email: Yup.string()
    .email("Enter a valid email address")
    .required("Email address is required"),
  password: Yup.string()
    .required("Password is required"),
});

const floatingItems = [
  { Icon: FlaskConical, position: "left-[7%] top-[20%]", delay: 0 },
  { Icon: Dna, position: "right-[8%] top-[17%]", delay: 1 },
  { Icon: Microscope, position: "left-[12%] bottom-[15%]", delay: 1.5 },
  { Icon: HeartPulse, position: "right-[10%] bottom-[18%]", delay: 0.7 },
  { Icon: Atom, position: "left-[48%] top-[12%]", delay: 2 },
];

export default function LoginPage() {
  const router = useRouter();

  const [mounted, setMounted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  useEffect(() => {
    setMounted(true);

    if (getDemoSession()) {
      router.replace("/admin");
    }
  }, [router]);

  if (!mounted) return null;

  return (
    <main className="relative isolate flex min-h-screen min-h-[100svh] flex-col overflow-hidden bg-[#091b2b] text-white">

      {/* Full screen laboratory image */}
      <div className="absolute inset-0 -z-30">
        <img
          src="https://images.unsplash.com/photo-1579154204601-01588f351e67?auto=format&fit=crop&w=2400&q=90"
          alt=""
          className="h-full w-full scale-105 object-cover motion-safe:animate-[pulse_15s_ease-in-out_infinite_alternate]"
        />
      </div>

      {/* Dark image overlays */}
      <div className="absolute inset-0 -z-20 bg-[#061827]/85" />
      <div className="absolute inset-0 -z-20 bg-gradient-to-r from-[#04131f]/95 via-[#061c2c]/85 to-[#061827]/65" />
      <div className="absolute inset-0 -z-20 bg-gradient-to-t from-[#04131f]/90 via-transparent to-[#04131f]/40" />

      {/* Background grid */}
      <div
        className="absolute inset-0 -z-10 opacity-[0.10]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.15) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.15) 1px, transparent 1px)",
          backgroundSize: "55px 55px",
        }}
      />

      {/* Floating ambient lights */}
      <motion.div
        className="pointer-events-none absolute -left-32 top-[20%] -z-10 h-80 w-80 rounded-full bg-[#00d8c1]/20 blur-[110px]"
        animate={{ x: [0, 55, 0], y: [0, -35, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        className="pointer-events-none absolute -right-32 bottom-[10%] -z-10 h-96 w-96 rounded-full bg-cyan-600/20 blur-[120px]"
        animate={{ x: [0, -45, 0], y: [0, 40, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Floating medical icons */}
      <div className="pointer-events-none absolute inset-0 -z-0 overflow-hidden">
        {floatingItems.map(({ Icon, position, delay }, index) => (
          <motion.div
            key={index}
            className={`absolute ${position} hidden h-16 w-16 items-center justify-center rounded-2xl border border-[#38d9cc]/20 bg-[#00b8a9]/5 text-[#38d9cc]/50 shadow-lg backdrop-blur-md sm:flex`}
            animate={{
              y: [0, -22, 0],
              rotate: [0, 8, -8, 0],
              scale: [1, 1.06, 1],
            }}
            transition={{
              duration: 6 + index,
              repeat: Infinity,
              delay,
              ease: "easeInOut",
            }}
          >
            <Icon size={29} strokeWidth={1.3} />
          </motion.div>
        ))}
      </div>

      {/* Header */}
      <motion.header
        className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between px-5 py-6 sm:px-10 lg:px-14"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#38d9cc] to-[#00a99d] text-[#061d2b] shadow-[0_0_35px_rgba(0,184,169,0.25)]">
            <Activity size={27} />
          </div>

          <div>
            <h1 className="text-2xl font-extrabold tracking-[4px]">
              UNILAB
            </h1>
            <p className="mt-1 text-[8px] tracking-[2px] text-[#a6bdc8] sm:text-[9px]">
              MEDICAL DIAGNOSTIC SERVICES
            </p>
          </div>
        </div>

        <div className="hidden items-center gap-2 rounded-full border border-[#38d9cc]/20 bg-[#00b8a9]/5 px-4 py-2 text-[10px] tracking-wider text-[#b5d3d4] sm:flex">
          <ShieldCheck size={16} className="text-[#38d9cc]" />
          SECURE DEMO ENVIRONMENT
        </div>
      </motion.header>

      {/* Main section */}
      <section className="relative z-10 mx-auto grid w-full max-w-[1320px] flex-1 grid-cols-1 items-center gap-12 px-5 py-10 sm:px-10 lg:grid-cols-[1fr_440px] lg:gap-20 lg:px-14 lg:py-14">

        {/* Introduction */}
        <motion.div
          className="mx-auto w-full max-w-[650px] text-center lg:mx-0 lg:text-left"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9 }}
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-[#38d9cc]/30 bg-[#00b8a9]/10 px-4 py-2 text-[9px] tracking-[1.5px] text-[#38d9cc] sm:text-[10px]">
            <Sparkles size={15} />
            INTELLIGENT DIAGNOSTIC MANAGEMENT
          </div>

          <h2 className="mt-8 text-5xl font-bold leading-[1.08] tracking-[-2px] sm:text-6xl lg:text-[76px]">
            Precision in
            <br />
            every{" "}
            <span className="bg-gradient-to-r from-[#38d9cc] to-[#00b8a9] bg-clip-text text-transparent">
              diagnosis.
            </span>
          </h2>

          <p className="mx-auto mt-6 max-w-[470px] text-sm leading-8 text-[#c0d0d8] sm:text-base lg:mx-0">
            A unified workspace designed to simplify
            laboratory operations, patient management
            and diagnostic workflows.
          </p>

          <div className="mt-9 inline-grid gap-5 text-left text-xs text-[#dce9ec] sm:text-sm">
            {[
              "Centralised patient management",
              "Intelligent laboratory workflows",
              "Integrated operational insights",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2 size={18} className="shrink-0 text-[#38d9cc]" />
                {item}
              </div>
            ))}
          </div>

          <div className="mt-12 hidden items-center gap-4 text-[10px] tracking-[2px] text-[#91aeb8] lg:flex">
            <div className="h-[2px] w-12 bg-[#38d9cc] shadow-[0_0_12px_#00b8a9]" />
            CARE • SCIENCE • PRECISION
          </div>
        </motion.div>

        {/* Login card */}
        <motion.div
          className="mx-auto w-full max-w-[440px] overflow-hidden rounded-[25px] border border-white/15 bg-[#091c2a]/80 p-6 shadow-[0_30px_100px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:p-9"
          initial={{ opacity: 0, y: 35, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.2 }}
        >
          <div className="flex items-center justify-between">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#00b8a9]/20 bg-[#00b8a9]/10 text-[#38d9cc]">
              <Fingerprint size={29} />
            </div>

            <div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/5 px-3 py-2 text-[9px] tracking-wider text-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#48d6a0]" />
              DEMO ACCESS
            </div>
          </div>

          <div className="mt-8">
            <h3 className="text-3xl font-bold tracking-tight text-white">
              Welcome back
            </h3>
            <p className="mt-2 text-xs leading-6 text-[#9cb4c0]">
              Sign in to access your administration workspace.
            </p>
          </div>

          <Formik
            initialValues={{ email: "", password: "" }}
            validationSchema={validationSchema}
            onSubmit={(values, { setSubmitting }) => {
              const result = loginDemo(values.email, values.password);

              if (result.success) {
                toast.success(result.message);
                router.push("/admin");
              } else {
                toast.error(result.message);
              }

              setSubmitting(false);
            }}
          >
            {({
              values,
              errors,
              touched,
              handleChange,
              handleBlur,
              handleSubmit,
              isSubmitting,
            }) => (
              <form onSubmit={handleSubmit} className="mt-8 space-y-6">

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-3 block text-[10px] font-bold tracking-[1.2px] text-[#a7c1cb]"
                  >
                    EMAIL ADDRESS
                  </label>

                  <div className={`flex h-[53px] items-center gap-3 rounded-xl border bg-white/[0.045] px-4 transition-all ${touched.email && errors.email
                      ? "border-red-400"
                      : "border-white/15 focus-within:border-[#00b8a9] focus-within:ring-4 focus-within:ring-[#00b8a9]/10"
                    }`}>
                    <Mail size={18} className="shrink-0 text-[#82aab3]" />

                    <input
                      id="email"
                      name="email"
                      type="email"
                      placeholder="admin@unilab.demo"
                      value={values.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      autoComplete="username"
                      className="h-full min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#708995]"
                    />
                  </div>

                  {touched.email && errors.email && (
                    <p className="mt-2 text-[11px] text-red-400">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-3 block text-[10px] font-bold tracking-[1.2px] text-[#a7c1cb]"
                  >
                    PASSWORD
                  </label>

                  <div className={`flex h-[53px] items-center gap-3 rounded-xl border bg-white/[0.045] px-4 transition-all ${touched.password && errors.password
                      ? "border-red-400"
                      : "border-white/15 focus-within:border-[#00b8a9] focus-within:ring-4 focus-within:ring-[#00b8a9]/10"
                    }`}>
                    <LockKeyhole size={18} className="shrink-0 text-[#82aab3]" />

                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={values.password}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      autoComplete="current-password"
                      className="h-full min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#708995]"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="shrink-0 text-[#91aab5] transition hover:text-[#38d9cc]"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>

                  {touched.password && errors.password && (
                    <p className="mt-2 text-[11px] text-red-400">
                      {errors.password}
                    </p>
                  )}
                </div>

                {/* Login button */}
                <motion.button
                  type="submit"
                  disabled={isSubmitting}
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex h-14 w-full items-center justify-between rounded-xl bg-gradient-to-r from-[#00a99d] to-[#26cfc0] px-5 font-bold text-[#06212b] shadow-[0_9px_30px_rgba(0,184,169,0.2)] transition hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
                >
                  <span className="text-sm">
                    {isSubmitting ? "Signing in..." : "Sign in to workspace"}
                  </span>
                  <ArrowRight size={20} />
                </motion.button>
              </form>
            )}
          </Formik>

          {/* Demo credentials */}
          <div className="my-7 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[8px] tracking-[1.5px] text-[#829da8]">
              DEMONSTRATION ACCESS
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <button
            type="button"
            onClick={() => setShowDemo(!showDemo)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#38d9cc]/20 bg-[#00b8a9]/5 p-3 text-xs text-[#38d9cc] transition hover:bg-[#00b8a9]/15"
          >
            <Sparkles size={16} />
            {showDemo ? "Hide demo credentials" : "View demo credentials"}
          </button>

          <AnimatePresence>
            {showDemo && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 overflow-hidden"
              >
                <div className="space-y-3 rounded-xl border border-[#38d9cc]/20 bg-[#00b8a9]/5 p-4">
                  <div className="flex flex-wrap justify-between gap-2 text-[11px]">
                    <span className="text-[#93aeb8]">Email</span>
                    <strong className="text-[#d9fffa]">
                      admin@unilab.demo
                    </strong>
                  </div>

                  <div className="flex flex-wrap justify-between gap-2 text-[11px]">
                    <span className="text-[#93aeb8]">Password</span>
                    <strong className="text-[#d9fffa]">
                      Unilab@123
                    </strong>
                  </div>

                  <p className="text-[10px] text-[#83a7ad]">
                    Use these credentials to enter the local demo.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-7 flex items-center justify-center gap-2 text-center text-[9px] text-[#78929e]">
            <ShieldCheck size={15} className="shrink-0 text-[#38d9cc]" />
            Your demo session is stored locally in this browser.
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-center justify-between gap-4 border-t border-white/10 px-5 py-5 text-center text-[9px] tracking-wider text-[#839da8] sm:px-10 md:flex-row lg:px-14"
      >
        <span>© 2026 UNILAB MEDICAL DIAGNOSTIC SERVICES</span>

        <span className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#48d6a0]" />
          SYSTEM DEMONSTRATION MODE
        </span>
      </motion.footer>
    </main>
  );
}
