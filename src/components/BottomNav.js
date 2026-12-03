/**
 * Mobile Bottom Navigation Bar
 * Appears on mobile viewports (<= 860px) when Sidebar collapses.
 * Supports both Student (Beranda, Modul 1, Modul 2, Tema, Keluar) and Admin views.
 */

import { createElement } from '../utils/dom.js';
import { router } from '../app/router.js';
import { api } from '../api/client.js';
import { sessionState } from '../main.js';
import { icons } from '../utils/icons.js';

export function createBottomNav() {
  const nav = createElement('nav', {
    className: 'bottom-nav',
    attributes: { 'aria-label': 'Navigasi Mobile' }
  });

  function render() {
    nav.innerHTML = '';
    const currentPath = window.location.pathname;
    const isAuth = sessionState.authenticated;
    const user = sessionState.user;

    if (!isAuth || !user || currentPath === '/' || currentPath === '/admin/login') {
      nav.style.display = 'none';
      return;
    }
    nav.style.display = '';

    const isAdmin = user.role === 'admin';
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';

    const items = isAdmin
      ? [
          {
            label: 'Statistik',
            icon: icons.dashboard,
            path: '/admin',
            isActive: currentPath === '/admin'
          },
          {
            label: 'Siswa',
            icon: icons.users,
            path: '/admin/siswa',
            isActive: currentPath.startsWith('/admin/siswa')
          },
          {
            label: 'Progres',
            icon: icons.chart,
            path: '/admin/progres',
            isActive: currentPath.startsWith('/admin/progres')
          },
          {
            label: currentTheme === 'dark' ? 'Terang' : 'Gelap',
            icon: currentTheme === 'dark' ? icons.sun : icons.moon,
            action: () => {
              const next = currentTheme === 'dark' ? 'light' : 'dark';
              document.documentElement.setAttribute('data-theme', next);
              localStorage.setItem('ids_lab_theme', next);
              render();
            }
          },
          {
            label: 'Keluar',
            icon: icons.logOut,
            action: async () => {
              await api.logout();
              sessionState.user = null;
              sessionState.authenticated = false;
              router.navigate('/admin/login');
            }
          }
        ]
      : [
          {
            label: 'Beranda',
            icon: icons.home,
            path: '/dashboard',
            isActive: currentPath === '/dashboard'
          },
          {
            label: 'Modul 1',
            icon: icons.bookOpen,
            path: '/modul/modul-1',
            isActive: currentPath === '/modul/modul-1'
          },
          {
            label: 'Modul 2',
            icon: icons.layers,
            path: '/modul/modul-2',
            isActive: currentPath === '/modul/modul-2'
          },
          {
            label: currentTheme === 'dark' ? 'Terang' : 'Gelap',
            icon: currentTheme === 'dark' ? icons.sun : icons.moon,
            action: () => {
              const next = currentTheme === 'dark' ? 'light' : 'dark';
              document.documentElement.setAttribute('data-theme', next);
              localStorage.setItem('ids_lab_theme', next);
              render();
            }
          },
          {
            label: 'Keluar',
            icon: icons.logOut,
            action: async () => {
              await api.logout();
              sessionState.user = null;
              sessionState.authenticated = false;
              router.navigate('/');
            }
          }
        ];

    items.forEach((item) => {
      const btn = createElement('button', {
        className: `bottom-nav-item ${item.isActive ? 'active' : ''}`,
        attributes: { type: 'button' },
        innerHTML: `
          ${item.icon}
          <span>${item.label}</span>
        `,
        events: {
          click: () => {
            if (item.action) {
              item.action();
            } else if (item.path) {
              router.navigate(item.path);
            }
          }
        }
      });
      nav.appendChild(btn);
    });
  }

  const prevRouteChange = router.onRouteChange;
  router.onRouteChange = (path, params) => {
    if (prevRouteChange) prevRouteChange(path, params);
    render();
  };

  window.addEventListener('popstate', render);
  render();
  return nav;
}
