import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { listUsers, createUser, deleteUser, getCurrentUserProfile } from "@/app/auth/actions";
import Link from "next/link";
import { SignOutButton } from "../sign-out-button";

// Role styling
const roleLabels: Record<string, string> = {
    admin: "Administrador",
    manager: "Manager",
    ventas: "Ventas",
    empaque: "Empaque",
};

const roleColors: Record<string, string> = {
    admin: "bg-danger/10 text-danger border-danger/20",
    manager: "bg-primary/10 text-primary border-primary/20",
    ventas: "bg-meta-3/10 text-meta-3 border-meta-3/20",
    empaque: "bg-warning/10 text-warning border-warning/20",
};

export default async function UsersPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/auth/signin");
    }

    const profile = await getCurrentUserProfile();
    const currentRole = profile?.role || "ventas";

    if (!["admin", "manager"].includes(currentRole)) {
        redirect("/dashboard");
    }

    const { users, error } = await listUsers();

    return (
        <div className="min-h-screen bg-dark">
            {/* Top Navigation */}
            <header className="sticky top-0 z-50 bg-dark-2 border-b border-stroke-dark">
                <div className="flex items-center justify-between px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-primary/10 text-primary font-bold text-lg">
                            V
                        </div>
                        <h1 className="text-lg font-bold text-white">Gestión de Usuarios</h1>
                    </div>

                    <nav className="hidden md:flex items-center gap-1">
                        <Link href="/dashboard" className="px-4 py-2 rounded-lg text-sm font-medium text-body-dark hover:text-white hover:bg-dark-3 transition-all">
                            Dashboard
                        </Link>
                        <Link href="/dashboard/users" className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-dark-3">
                            Usuarios
                        </Link>
                    </nav>

                    <SignOutButton />
                </div>
            </header>

            <main className="p-6 max-w-7xl mx-auto">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    {/* Create User Form Section */}
                    <div className="lg:col-span-1">
                        <div className="glass-card rounded-xl p-6 shadow-xl border border-stroke-dark sticky top-24">
                            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM4 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 0110.374 21c-2.331 0-4.512-.645-6.374-1.766z" />
                                </svg>
                                Registrar Usuario
                            </h2>

                            <form action={createUser} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-body-dark mb-1">Email</label>
                                    <input name="email" type="email" required placeholder="email@vitaminas.gt" className="input-field px-4" />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-body-dark mb-1">Contraseña</label>
                                    <input name="password" type="password" required placeholder="••••••••" className="input-field px-4" />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-body-dark mb-1">Rol</label>
                                    <select name="role" className="input-field px-4 appearance-none bg-dark-2">
                                        {currentRole === "admin" && <option value="admin">Administrador</option>}
                                        {currentRole === "admin" && <option value="manager">Manager</option>}
                                        <option value="ventas">Ventas</option>
                                        <option value="empaque">Empaque</option>
                                    </select>
                                </div>

                                <button type="submit" className="btn-primary mt-4 py-3">
                                    Crear Usuario
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Users List Section */}
                    <div className="lg:col-span-2">
                        <div className="bg-dark-2 border border-stroke-dark rounded-xl overflow-hidden shadow-xl">
                            <div className="px-6 py-4 border-b border-stroke-dark bg-dark-3/30">
                                <h3 className="text-lg font-bold text-white">Lista de Personal</h3>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="text-xs uppercase text-body-dark font-bold border-b border-stroke-dark bg-dark-2">
                                            <th className="px-6 py-4">Usuario</th>
                                            <th className="px-6 py-4">Rol</th>
                                            <th className="px-6 py-4">Creado</th>
                                            {currentRole === "admin" && <th className="px-6 py-4 text-right">Acciones</th>}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-stroke-dark">
                                        {users.map((u) => (
                                            <tr key={u.id} className="hover:bg-dark-3/20 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-dark-3 flex items-center justify-center text-xs font-bold text-primary">
                                                            {u.email.charAt(0).toUpperCase()}
                                                        </div>
                                                        <span className="text-sm text-white font-medium">{u.email}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${roleColors[u.role]}`}>
                                                        {roleLabels[u.role]}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-xs text-body-dark">
                                                    {new Date(u.created_at).toLocaleDateString()}
                                                </td>
                                                {currentRole === "admin" && (
                                                    <td className="px-6 py-4 text-right">
                                                        {u.id !== user.id ? (
                                                            <form action={async () => { "use server"; await deleteUser(u.id); }}>
                                                                <button type="submit" className="text-danger hover:text-white hover:bg-danger/20 p-1.5 rounded-lg transition-all" title="Eliminar">
                                                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor font-bold">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                                    </svg>
                                                                </button>
                                                            </form>
                                                        ) : (
                                                            <span className="text-xs italic text-body-dark">Tú</span>
                                                        )}
                                                    </td>
                                                )}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                </div>
            </main>
        </div>
    );
}
