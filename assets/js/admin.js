/* =========================================================
   ADMIN JS — Auth Guard & Sidebar Toggle
   ========================================================= */

// 1. Cek Autentikasi Admin
function checkAuth() {
    const isAdmin = localStorage.getItem('nb_admin_session');
    if (isAdmin !== 'true') {
        // Tendang ke halaman login admin
        window.location.href = 'login-admin.html'; 
    }
}
// Panggil guard segera saat script dimuat
checkAuth();

// 2. Logout Admin
function logoutAdmin() {
    localStorage.removeItem('nb_admin_session');
    window.location.href = 'login-admin.html';
}

// 3. Toggle Sidebar (Untuk Mobile)
function toggleSidebar() {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) sidebar.classList.toggle('active');
}