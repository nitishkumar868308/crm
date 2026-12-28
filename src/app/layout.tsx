
import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "Unilab | Diagnostic Management System",
  description:
    "Unilab Medical Diagnostic Services - Admin CRM Demo",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: "#142b38",
              color: "#ffffff",
              border: "1px solid #294452",
              borderRadius: "12px",
            },
          }}
        />
      </body>
    </html>
  );
}
