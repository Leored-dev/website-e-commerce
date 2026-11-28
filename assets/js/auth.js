/* =========================================================
   AUTH JS — Login, Register, Session, Guard (Simulasi DB)
   ========================================================= */

// 1. Inisialisasi Database User Lokal
function initUsers() {
    const defaultUsers = [
        { name: "Rangga", email: "rangga@email.com", password: "password123", role: "customer" },
        { name: "Andini", email: "andini@email.com", password: "password123", role: "customer" },
        { name: "Jack", email: "jack@email.com", password: "password123", role: "customer" }
    ];

    if (!localStorage.getItem("nb_users")) {
        localStorage.setItem("nb_users", JSON.stringify(defaultUsers));
    }
}
initUsers();

// 2. Ambil semua user dari database
function getUsers() {
    return JSON.parse(localStorage.getItem("nb_users")) || [];
}

// 3. Fungsi Login (Ketat / Case-Sensitive)
function loginUser(email, password) {
    const users = getUsers();

    // Cari user yang email dan password-nya SAMA PERSIS
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        const session = { name: user.name, email: user.email, role: user.role };
        localStorage.setItem("nb_session", JSON.stringify(session));
        return { success: true, role: user.role };
    } else {
        return { success: false, message: "Email atau password salah!" };
    }
}

// 4. Fungsi Register (Ketat / Case-Sensitive)
function registerUser(name, email, password) {
    const users = getUsers();
    
    // Cek apakah email udah dipakai (harus sama persis)
    const emailExists = users.find(u => u.email === email);
    if (emailExists) {
        return { success: false, message: "Email sudah terdaftar! Gunakan email lain." };
    }

    // Simpan user baru persis seperti yang diketik
    users.push({ name: name, email: email, password: password, role: "customer" });
    localStorage.setItem("nb_users", JSON.stringify(users));
    return { success: true };
}

// 5. Cek Session
function getSession() {
    return JSON.parse(localStorage.getItem("nb_session")) || null;
}

function logout() {
    localStorage.removeItem("nb_session");
    window.location.href = "index.html";
}

// 6. Update Navbar
function updateNavbarAuth() {
    const loginLink = document.getElementById("nav-login");
    const userMenu = document.getElementById("nav-user");
    
    if (!loginLink || !userMenu) return;

    const session = getSession();
    if (session) {
        loginLink.style.display = "none";
        userMenu.style.display = "inline-flex";
        const nameSpan = document.getElementById("nav-user-name");
        if (nameSpan) nameSpan.textContent = session.name;
    } else {
        loginLink.style.display = "inline-flex";
        userMenu.style.display = "none";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    updateNavbarAuth();
});