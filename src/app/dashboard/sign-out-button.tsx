"use client";

import { signOut } from "@/app/auth/actions";

export function SignOutButton() {
    return (
        <form action={signOut}>
            <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2 rounded-lg border border-stroke-dark text-body-dark text-sm font-medium hover:bg-danger/10 hover:text-danger hover:border-danger/30 transition-all duration-300"
            >
                <svg
                    className="w-4 h-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9"
                    />
                </svg>
                <span className="hidden sm:inline">Cerrar Sesión</span>
            </button>
        </form>
    );
}
