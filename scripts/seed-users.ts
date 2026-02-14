import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !serviceRoleKey) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: {
        autoRefreshToken: false,
        persistSession: false,
    },
});

const INITIAL_USERS = [
    {
        email: "carlosreyes@vitaminas.gt",
        password: "Vitaminas2024!",
        role: "admin",
    },
    {
        email: "alezcastillo@vitaminas.gt",
        password: "Vitaminas2024!",
        role: "manager",
    },
    {
        email: "vanessacarrera@vitaminas.gt",
        password: "Vitaminas2024!",
        role: "empaque",
    },
];

async function seedUsers() {
    console.log("🌱 Seeding initial users...\n");

    for (const user of INITIAL_USERS) {
        console.log(`Creating user: ${user.email} (${user.role})`);

        const { data, error } = await supabase.auth.admin.createUser({
            email: user.email,
            password: user.password,
            email_confirm: true, // Auto-confirm email
            user_metadata: {
                role: user.role,
            },
        });

        if (error) {
            if (error.message.includes("already been registered")) {
                console.log(`  ⚠️  User already exists, updating role...`);
                // Find user and update profile
                const { data: existingUsers } = await supabase.auth.admin.listUsers();
                const existing = existingUsers?.users?.find((u) => u.email === user.email);
                if (existing) {
                    await supabase
                        .from("profiles")
                        .update({ role: user.role })
                        .eq("id", existing.id);
                    console.log(`  ✅ Role updated to ${user.role}`);
                }
            } else {
                console.error(`  ❌ Error: ${error.message}`);
            }
        } else {
            console.log(`  ✅ Created successfully (ID: ${data.user.id})`);
        }
    }

    console.log("\n✨ Seeding complete!");
    console.log("\n📋 Default password for all users: Vitaminas2024!");
    console.log("⚠️  Users should change their passwords on first login.");
}

seedUsers().catch(console.error);
