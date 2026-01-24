import React from 'react';
import ThemeToggle from "../components/ThemeToggle";

export default function AuthLayout({ children }) {
    return (
        <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900 transition-colors duration-500">

            {/* DECORATIVE SHAPES */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-white/10 rounded-full blur-3xl" />
            <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-900/20 rounded-full blur-3xl" />
            <div className="absolute top-[20%] right-[10%] w-32 h-32 bg-indigo-400/20 rounded-full blur-2xl" />

            <div className="absolute top-6 right-6 z-50">
                <ThemeToggle />
            </div>

            {/* CONTENT OVERLAY */}
            <div className="relative z-10 w-full flex justify-center p-4">
                {children}
            </div>
        </div>
    );
}