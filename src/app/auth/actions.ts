"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin-client";

// ─── Sign In ──────────────────────────────────────────────
export async function signIn(formData: FormData) {
    const supabase = await createClient();

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    if (!email || !email.includes("@")) {
        return { error: "Por favor ingresa un email válido." };
    }

    if (!password || password.length < 6) {
        return { error: "La contraseña debe tener al menos 6 caracteres." };
    }

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
    });

    if (error) {
        return { error: error.message };
    }

    revalidatePath("/", "layout");
    redirect("/dashboard");
}

// ─── Sign Out ─────────────────────────────────────────────
export async function signOut() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    revalidatePath("/", "layout");
    redirect("/auth/signin");
}

// ─── Get Current User Profile ─────────────────────────────
export async function getCurrentUserProfile() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

    return profile;
}

// ─── List All Users ───────────────────────────────────────
export async function listUsers() {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "No autenticado", users: [] };

    // Check role
    const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (!profile) return { error: "Perfil no encontrado", users: [] };

    // All authenticated users can see the list
    const { data: users, error } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) return { error: error.message, users: [] };

    return { users: users || [], currentRole: profile.role };
}

// ─── Create User (Admin/Manager only) ─────────────────────
export async function createUser(formData: FormData) {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "No autenticado" };

    // Check role permissions
    const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (!profile || !["admin", "manager"].includes(profile.role)) {
        return { error: "No tienes permisos para crear usuarios." };
    }

    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const role = formData.get("role") as string;

    // Validation
    if (!email || !email.includes("@")) {
        return { error: "Email inválido." };
    }

    if (!password || password.length < 6) {
        return { error: "La contraseña debe tener al menos 6 caracteres." };
    }

    const validRoles = ["admin", "manager", "ventas", "empaque"];
    if (!validRoles.includes(role)) {
        return { error: "Rol inválido." };
    }

    // Manager can only create ventas/empaque
    if (profile.role === "manager" && ["admin", "manager"].includes(role)) {
        return { error: "Solo puedes crear usuarios con rol ventas o empaque." };
    }

    // Create user via admin API
    const adminClient = createAdminClient();
    const { data: newUser, error: createError } =
        await adminClient.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: { role },
        });

    if (createError) {
        return { error: createError.message };
    }

    revalidatePath("/dashboard/users");
    return { success: `Usuario ${email} creado exitosamente con rol ${role}.` };
}

// ─── Delete User (Admin only) ─────────────────────────────
export async function deleteUser(userId: string) {
    const supabase = await createClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { error: "No autenticado" };

    // Only admin can delete
    const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (!profile || profile.role !== "admin") {
        return { error: "Solo los administradores pueden eliminar usuarios." };
    }

    // Cannot delete yourself
    if (userId === user.id) {
        return { error: "No puedes eliminarte a ti mismo." };
    }

    const adminClient = createAdminClient();
    const { error: deleteError } =
        await adminClient.auth.admin.deleteUser(userId);

    if (deleteError) {
        return { error: deleteError.message };
    }

    revalidatePath("/dashboard/users");
    return { success: "Usuario eliminado exitosamente." };
}
