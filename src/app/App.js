/**
 * Root Application Shell
 * Siswa Portal: Rata tengah 1-kolom (Centered Hub) tanpa sidebar + Top Navbar Minimalis.
 * Admin Panel: Sidebar kiri konsol operasional guru / peneliti.
 * Login: Layar penuh fokus autentikasi + floating theme switcher.
 */

import { createElement } from '../utils/dom.js';
import { router } from './router.js';
import { sessionState } from '../main.js';
import { createSidebar } from '../components/Sidebar.js';
import { createStudentNavbar } from '../components/StudentNavbar.js';
import { createBottomNav } from '../components/BottomNav.js';
import { icons } from '../utils/icons.js';
import { syncActiveTimeTrackerForRoute } from '../utils/activeTimeTracker.js';
import { syncSingleTabSessionLock } from '../utils/antiCheat.js';
import { createToastHost } from '../components/Toast.js';

export function createApp() {
  const root = createElement('div', { className: 'app-root' });

  // Floating theme button for unauthenticated Login pages
  const floatingThemeBtn = createElement('button', {
    className: 'floating-theme-toggle',
    attributes: {
      type: 'button',
      title: 'Ganti Tema Tampilan',
      'aria-label': 'Ganti Tema Tampilan'
    },
    events: {
      click: () => {
        const current = document.documentElement.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        localStorage.setItem('ids_lab_theme', next);
        updateFloatingThemeIcon();
      }
    }
  });

  function updateFloatingThemeIcon() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    floatingThemeBtn.innerHTML = current === 'dark'
      ? `${icons.sun || ''}<span>Mode Terang</span>`
      : `${icons.moon || ''}<span>Mode Gelap</span>`;
  }
  updateFloatingThemeIcon();
  root.appendChild(floatingThemeBtn);

  // Student Top Navbar Minimalist (TCP/IP LAB Logo + Nama Siswa - Kelas X + Theme + Keluar)
  const studentNavbar = createStudentNavbar();
  root.appendChild(studentNavbar);

  // Main Body Container: Sidebar (Admin only) + Main Content Outlet
  const appBody = createElement('div', { className: 'app-body' });
  const sidebar = createSidebar();

  const mainOutlet = createElement('main', {
    id: 'app-main',
    className: 'app-main',
    attributes: { role: 'main', tabindex: '-1' }
  });

  appBody.appendChild(sidebar);
  appBody.appendChild(mainOutlet);
  root.appendChild(appBody);

  // Mobile Bottom Navigation (Admin only if applicable)
  const bottomNav = createBottomNav();
  root.appendChild(bottomNav);

  // Root-level Persistent Toast Host (survives route transitions across Modul, Praktik, & CTF)
  root.appendChild(createToastHost());

  // Set router outlet
  router.setOutlet(mainOutlet);

  const syncShellForRoute = () => {
    const pathname = window.location.pathname;
    const savedTheme = localStorage.getItem('ids_lab_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateFloatingThemeIcon();

    const isLoginRoute = pathname === '/' || pathname === '/admin/login';
    const isStudent = sessionState.authenticated && ['siswa', 'audit'].includes(sessionState.user?.role) && !isLoginRoute;
    const isAdmin = sessionState.authenticated && sessionState.user?.role === 'admin' && !isLoginRoute;

    if (isStudent) {
      // Siswa: Rata tengah 1-kolom, Top Navbar aktif, TANPA SIDEBAR
      studentNavbar.style.display = 'flex';
      studentNavbar.refresh?.();
      sidebar.style.display = 'none';
      bottomNav.style.display = 'none';
      floatingThemeBtn.style.display = 'none';

      appBody.classList.remove('with-sidebar');
      appBody.classList.add('no-sidebar', 'student-centered-shell');
      syncActiveTimeTrackerForRoute(pathname);
      syncSingleTabSessionLock(sessionState.user);
    } else if (isAdmin) {
      // Guru / Admin: Menggunakan Sidebar konsol admin
      studentNavbar.style.display = 'none';
      sidebar.style.display = '';
      bottomNav.style.display = '';
      floatingThemeBtn.style.display = 'none';

      appBody.classList.remove('no-sidebar', 'student-centered-shell');
      appBody.classList.add('with-sidebar');
      syncActiveTimeTrackerForRoute(null);
      syncSingleTabSessionLock(null);
    } else {
      // Login Pages
      studentNavbar.style.display = 'none';
      sidebar.style.display = 'none';
      bottomNav.style.display = 'none';
      floatingThemeBtn.style.display = 'inline-flex';

      appBody.classList.add('no-sidebar');
      appBody.classList.remove('with-sidebar', 'student-centered-shell');
      syncActiveTimeTrackerForRoute(null);
      syncSingleTabSessionLock(null);
    }
  };

  const prevRouteChange = router.onRouteChange;
  router.onRouteChange = (path, params) => {
    if (prevRouteChange) prevRouteChange(path, params);
    syncShellForRoute();
  };

  window.addEventListener('popstate', syncShellForRoute);
  syncShellForRoute();

  return root;
}

export default createApp;
