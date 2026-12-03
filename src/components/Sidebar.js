/**
 * Persistent Left Sidebar Navigation
 * Unified, friendly navigation for Student (Kelas X) & Admin portals.
 */

import { createElement } from '../utils/dom.js';
import { router } from '../app/router.js';
import { api } from '../api/client.js';
import { sessionState } from '../main.js';
import { icons } from '../utils/icons.js';
import { createBrandLogo } from './BrandLogo.js';

export function createSidebar() {
  const sidebar = createElement('aside', {
    className: 'app-sidebar',
    attributes: { 'aria-label': 'Navigasi Utama' }
  });

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('ids_lab_theme', next);
    render();
  }

  function render() {
    sidebar.innerHTML = '';
    const currentPath = window.location.pathname;
    const isLoginRoute = currentPath === '/' || currentPath === '/admin/login';

    if (!sessionState.authenticated || !sessionState.user || isLoginRoute) {
      sidebar.style.display = 'none';
      return;
    }

    sidebar.style.display = '';
    const user = sessionState.user;
    const isAdmin = user.role === 'admin';
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';

    // 1. Brand Header
    const brandWrap = createElement('div', { className: 'sidebar-brand' });
    const brandLogo = createBrandLogo({
      variant: 'primary',
      size: 'sm',
      showSubtitle: true,
      className: 'sidebar-brand-click',
      onClick: (e) => {
        e.preventDefault();
        router.navigate(isAdmin ? '/admin' : '/dashboard');
      }
    });
    brandWrap.appendChild(brandLogo);
    sidebar.appendChild(brandWrap);

    // 2. Active User Card
    const displayName = user.displayName || (isAdmin ? 'Administrator' : 'Siswa');
    const initials = displayName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0]?.toUpperCase() || '')
      .join('') || 'S';

    const userCard = createElement('div', {
      className: 'sidebar-user-card',
      innerHTML: `
        <div class="sidebar-user-avatar" aria-hidden="true">${initials}</div>
        <div class="sidebar-user-meta">
          <div class="sidebar-user-name">${displayName}</div>
          <div class="sidebar-user-role">${isAdmin ? 'Guru / Peneliti' : (user.kelas || 'Kelas X')}</div>
        </div>
      `
    });
    sidebar.appendChild(userCard);

    // 3. Navigation Links
    const nav = createElement('nav', { className: 'sidebar-nav' });
    const list = createElement('ul', { className: 'nav-list' });

    const navItems = isAdmin
      ? [
          {
            path: '/admin',
            exact: true,
            label: 'Ringkasan Kelas',
            sub: '4 kartu ketuntasan kelas',
            iconSvg: icons.dashboard
          },
          {
            path: '/admin/progres',
            exact: true,
            label: 'Progres Belajar Siswa',
            sub: 'Status posisi belajar siswa',
            iconSvg: icons.chart
          },
          {
            path: '/admin/log-laps',
            exact: true,
            label: 'Log Percobaan LAPS & CTF',
            sub: 'Percobaan salah tiap tahap',
            iconSvg: icons.target
          },
          {
            path: '/admin/peringkat',
            exact: true,
            label: 'Papan Peringkat Kelas',
            sub: 'Skor XP & durasi aktif',
            iconSvg: icons.award || icons.chart
          },
          {
            path: '/admin/riset',
            exact: true,
            label: 'Log Pengawasan Integritas',
            sub: 'Rekap fokus & pelanggaran',
            iconSvg: icons.shield || icons.chart
          },
          {
            path: '/admin/siswa',
            exact: true,
            label: 'Kelola Akun & Unduh Data',
            sub: 'Ekspor data & kelola akun',
            iconSvg: icons.users
          }
        ]
      : [
          {
            path: '/dashboard',
            exact: true,
            label: 'Beranda Belajar',
            sub: 'Panduan & progres saya',
            iconSvg: icons.home
          },
          {
            path: '/modul/modul-1',
            exact: true,
            label: 'Prinsip Dasar TCP/IP',
            sub: 'Standar, OSI & Handshake',
            iconNumber: '01'
          },
          {
            path: '/modul/modul-2',
            exact: true,
            label: 'Internet Protocol (IP)',
            sub: 'IP Header, Kelas & NAT',
            iconNumber: '02'
          }
        ];

    navItems.forEach((item) => {
      const isActive = item.exact
        ? currentPath === item.path
        : currentPath === item.path || currentPath.startsWith(item.path + '/');

      const li = createElement('li', { className: 'nav-item' });
      const link = createElement('button', {
        className: `nav-link ${isActive ? 'active' : ''}`,
        attributes: { type: 'button' },
        events: {
          click: () => router.navigate(item.path)
        }
      });

      if (item.iconNumber) {
        link.appendChild(createElement('span', {
          className: 'nav-number-badge',
          text: item.iconNumber
        }));
      } else if (item.iconSvg) {
        link.appendChild(createElement('span', {
          className: 'nav-icon-svg',
          html: item.iconSvg
        }));
      }

      const labelGroup = createElement('div', { className: 'nav-label-group' });
      labelGroup.appendChild(createElement('span', { className: 'nav-label', text: item.label }));
      if (item.sub) {
        labelGroup.appendChild(createElement('span', { className: 'nav-sub', text: item.sub }));
      }
      link.appendChild(labelGroup);

      li.appendChild(link);
      list.appendChild(li);
    });

    nav.appendChild(list);
    sidebar.appendChild(nav);

    // 4. Footer Actions (Theme Switcher + Logout)
    const footer = createElement('div', { className: 'sidebar-footer' });

    const themeBtn = createElement('button', {
      className: 'sidebar-action-btn',
      attributes: {
        type: 'button',
        title: currentTheme === 'dark' ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'
      },
      innerHTML: `
        <span class="nav-icon-svg">${currentTheme === 'dark' ? icons.sun : icons.moon}</span>
        <span>${currentTheme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}</span>
      `,
      events: { click: toggleTheme }
    });

    const logoutBtn = createElement('button', {
      className: 'sidebar-action-btn sidebar-logout-btn',
      attributes: { type: 'button' },
      innerHTML: `
        <span class="nav-icon-svg">${icons.logOut}</span>
        <span>Keluar Akun</span>
      `,
      events: {
        click: async () => {
          const targetLogin = isAdmin ? '/admin/login' : '/';
          await api.logout();
          sessionState.user = null;
          sessionState.authenticated = false;
          router.navigate(targetLogin);
        }
      }
    });

    footer.appendChild(themeBtn);
    footer.appendChild(logoutBtn);
    sidebar.appendChild(footer);
  }

  const prevRouteChange = router.onRouteChange;
  router.onRouteChange = (path, params) => {
    if (prevRouteChange) prevRouteChange(path, params);
    render();
  };

  window.addEventListener('popstate', render);
  render();

  return sidebar;
}

export default createSidebar;
