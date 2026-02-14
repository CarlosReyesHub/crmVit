import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { SignOutButton } from "./sign-out-button";

// Role badge colors
const roleBadgeStyles: Record<string, string> = {
    admin: "bg-danger/10 text-danger border-danger/20",
    manager: "bg-primary/10 text-primary border-primary/20",
    ventas: "bg-meta-3/10 text-meta-3 border-meta-3/20",
    empaque: "bg-warning/10 text-warning border-warning/20",
};

const roleLabels: Record<string, string> = {
    admin: "Administrador",
    manager: "Manager",
    ventas: "Ventas",
    empaque: "Empaque",
};

export default async function DashboardPage() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/auth/signin");
    }

    // Get user profile with role
    const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

    const userRole = profile?.role || "ventas";
    const canManageUsers = ["admin", "manager"].includes(userRole);

    return (
        <div className="min-h-screen bg-dark">
            {/* Top Navigation */}
            <header className="sticky top-0 z-50 bg-dark-2 border-b border-stroke-dark">
                <div className="flex items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10">
                            <svg
                                className="w-5 h-5 text-primary"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                                />
                            </svg>
                        </div>
                        <h1 className="text-lg font-bold text-white">Admin Panel</h1>
                    </div>

                    {/* Navigation Links */}
                    <nav className="hidden md:flex items-center gap-1">
                        <Link
                            href="/dashboard"
                            className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-dark-3"
                        >
                            Dashboard
                        </Link>
                        {canManageUsers && (
                            <Link
                                href="/dashboard/users"
                                className="px-4 py-2 rounded-lg text-sm font-medium text-body-dark hover:text-white hover:bg-dark-3 transition-all duration-200"
                            >
                                Usuarios
                            </Link>
                        )}
                    </nav>

                    <div className="flex items-center gap-4">
                        {/* User Info */}
                        <div className="hidden sm:flex items-center gap-3 px-4 py-2 rounded-lg bg-dark-3/50">
                            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                                <span className="text-xs font-semibold text-primary">
                                    {user.email?.charAt(0).toUpperCase()}
                                </span>
                            </div>
                            <div className="text-right">
                                <p className="text-sm font-medium text-white truncate max-w-[200px]">
                                    {user.email}
                                </p>
                                <span
                                    className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border ${roleBadgeStyles[userRole]}`}
                                >
                                    {roleLabels[userRole]}
                                </span>
                            </div>
                        </div>

                        <SignOutButton />
                    </div>
                </div>

                {/* Mobile Navigation */}
                <div className="flex md:hidden items-center gap-1 px-6 pb-3">
                    <Link
                        href="/dashboard"
                        className="flex-1 text-center px-3 py-2 rounded-lg text-xs font-medium text-white bg-dark-3"
                    >
                        Dashboard
                    </Link>
                    {canManageUsers && (
                        <Link
                            href="/dashboard/users"
                            className="flex-1 text-center px-3 py-2 rounded-lg text-xs font-medium text-body-dark hover:text-white hover:bg-dark-3 transition-all"
                        >
                            Usuarios
                        </Link>
                    )}
                </div>
            </header>

            {/* Main Content */}
            <main className="p-6">
                <div className="max-w-7xl mx-auto">
                    {/* Welcome Section */}
                    <div className="mb-8">
                        <h2 className="text-2xl font-bold text-white mb-2">
                            ¡Bienvenido al Dashboard! 👋
                        </h2>
                        <p className="text-body-dark">
                            Conectado como{" "}
                            <span className="text-white font-medium">{user.email}</span> ·
                            Rol:{" "}
                            <span
                                className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full border ${roleBadgeStyles[userRole]}`}
                            >
                                {roleLabels[userRole]}
                            </span>
                        </p>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        <div className="bg-dark-2 border border-stroke-dark rounded-xl p-6 hover:border-primary/30 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                    <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
                                    </svg>
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-1">
                                {roleLabels[userRole]}
                            </h3>
                            <p className="text-sm text-body-dark">Tu Rol</p>
                        </div>

                        <div className="bg-dark-2 border border-stroke-dark rounded-xl p-6 hover:border-meta-3/30 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-11 h-11 rounded-lg bg-meta-3/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                    <svg className="w-5 h-5 text-meta-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
                                    </svg>
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-1">Activo</h3>
                            <p className="text-sm text-body-dark">Estado</p>
                        </div>

                        <div className="bg-dark-2 border border-stroke-dark rounded-xl p-6 hover:border-meta-5/30 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-11 h-11 rounded-lg bg-meta-5/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                    <svg className="w-5 h-5 text-meta-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-1">Ahora</h3>
                            <p className="text-sm text-body-dark">Último Acceso</p>
                        </div>

                        <div className="bg-dark-2 border border-stroke-dark rounded-xl p-6 hover:border-success/30 transition-all duration-300 group">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-11 h-11 rounded-lg bg-success/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                                    <svg className="w-5 h-5 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                                    </svg>
                                </div>
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-1">
                                {canManageUsers ? "Completo" : "Limitado"}
                            </h3>
                            <p className="text-sm text-body-dark">Acceso</p>
                        </div>
                    </div>

                    {/* Permissions Info Card */}
                    <div className="bg-dark-2 border border-stroke-dark rounded-xl p-6 mb-8">
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                            </svg>
                            Tus Permisos
                        </h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="flex items-center gap-3 py-2">
                                <span className={`w-2 h-2 rounded-full ${canManageUsers ? "bg-success" : "bg-danger"}`} />
                                <span className="text-sm text-body-dark">
                                    {canManageUsers ? "Puede crear usuarios" : "No puede crear usuarios"}
                                </span>
                            </div>
                            <div className="flex items-center gap-3 py-2">
                                <span className={`w-2 h-2 rounded-full ${userRole === "admin" ? "bg-success" : "bg-danger"}`} />
                                <span className="text-sm text-body-dark">
                                    {userRole === "admin" ? "Puede eliminar usuarios" : "No puede eliminar usuarios"}
                                </span>
                            </div>
                            <div className="flex items-center gap-3 py-2">
                                <span className="w-2 h-2 rounded-full bg-success" />
                                <span className="text-sm text-body-dark">Acceso al dashboard</span>
                            </div>
                            <div className="flex items-center gap-3 py-2">
                                <span className={`w-2 h-2 rounded-full ${canManageUsers ? "bg-success" : "bg-danger"}`} />
                                <span className="text-sm text-body-dark">
                                    {canManageUsers ? "Gestión de usuarios" : "Solo lectura"}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Session Info Card */}
                    <div className="bg-dark-2 border border-stroke-dark rounded-xl p-6">
                        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                            <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                            </svg>
                            Información de Sesión
                        </h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between py-3 border-b border-stroke-dark">
                                <span className="text-sm text-body-dark">Email</span>
                                <span className="text-sm font-medium text-white">{user.email}</span>
                            </div>
                            <div className="flex items-center justify-between py-3 border-b border-stroke-dark">
                                <span className="text-sm text-body-dark">Rol</span>
                                <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full border ${roleBadgeStyles[userRole]}`}>
                                    {roleLabels[userRole]}
                                </span>
                            </div>
                            <div className="flex items-center justify-between py-3 border-b border-stroke-dark">
                                <span className="text-sm text-body-dark">User ID</span>
                                <span className="text-xs font-mono text-body-dark bg-dark-3 px-2 py-1 rounded">
                                    {user.id.slice(0, 8)}...
                                </span>
                            </div>
                            <div className="flex items-center justify-between py-3">
                                <span className="text-sm text-body-dark">Creado</span>
                                <span className="text-sm font-medium text-white">
                                    {new Date(user.created_at).toLocaleDateString("es-MX", {
                                        year: "numeric",
                                        month: "long",
                                        day: "numeric",
                                    })}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
