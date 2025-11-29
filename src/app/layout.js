import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { CompanyProvider } from "@/components/CompanyContext";
import Sidebar from "@/components/Sidebar";
import { getServerSession } from "next-auth";
import { authOptions } from "./api/auth/[...nextauth]/route";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "StockMaster",
  description: "Advanced Inventory Management System",
};

export default async function RootLayout({ children }) {
  const session = await getServerSession(authOptions);

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-50 text-slate-900`}
      >
        <AuthProvider>
          <CompanyProvider>
            {session ? (
              <div className="flex">
                <Sidebar />
                <main className="flex-1 ml-64 p-8 min-h-screen">
                  {children}
                </main>
              </div>
            ) : (
              <main className="container mx-auto p-4">
                {children}
              </main>
            )}
            <ToastContainer />
          </CompanyProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
