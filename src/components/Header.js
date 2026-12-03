/**
 * Cyber Header Component (v2.5)
 * Inspired by TryHackMe & HackTheBox Security Operations Console
 * Glassmorphism, Pulse Sensor Indicator, Accessible Navigation, Theme Switcher.
 */

import { createElement } from '../utils/dom.js';
import { router } from '../app/router.js';
import { api } from '../api/client.js';
import { sessionState } from '../main.js';
import { icons } from '../utils/icons.js';
import { createBrandLogo } from './BrandLogo.js';

export function createHeader() {
  const header = createElement('header', { className: 'app-header' });

  function render() {
    header.innerHTML = '';
    const currentPath = window.location.pathname;
    const isAuth = sessionState.authenticated;
    const user = sessionState.user || {};
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';

    // 1. Brand Logo
    const brand = createBrandLogo({
      variant: 'primary',
      size: 'sm',
      className: 'header-brand',
      onClick: () => router.navigate(isAuth ? '/dashboard' : '/')
    });

    // 2. Desktop Navigation Links (Only shown when student is logged in)
    let desktopNav = null;
    if (isAuth && ['siswa', 'audit'].includes(user.role)) {
      const navLinks = [
        { path: '/dashboard', label: 'Dashboard' },
        { path: '/modul/modul-1', label: 'Modul Belajar', matchPrefix: '/modul/' },
        { path: '/ctf', label: 'CTF Lab', matchPrefix: '/ctf' }
      ];

      desktopNav = createElement('nav', {
        className: 'header-nav',
        attributes: { 'aria-label': 'Navigasi Lab Utama' },
        children: navLinks.map(link => {
          const isActive = currentPath === link.path || (link.matchPrefix && currentPath.startsWith(link.matchPrefix));
          return createElement('button', {
            className: `header-nav-link ${isActive ? 'active' : ''}`,
            text: link.label,
            events: {
              click: () => router.navigate(link.path)
            }
          });
        })
      });
    }

    // 3. Header Actions (Theme Switcher, Logout)
    const actions = createElement('div', { className: 'header-actions' });

    // Theme Toggle Button
    const themeBtn = createElement('button', {
      className: 'theme-toggle-btn',
      attributes: {
        'aria-label': currentTheme === 'dark' ? 'Ubah ke Mode Terang' : 'Ubah ke Mode Gelap',
        'title': currentTheme === 'dark' ? 'Mode Terang' : 'Mode Gelap'
      },
      innerHTML: currentTheme === 'dark' ? (icons.sun || '☀️') : (icons.moon || '🌙'),
      events: {
        click: () => {
          const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
          document.documentElement.setAttribute('data-theme', nextTheme);
          localStorage.setItem('ids_lab_theme', nextTheme);
          render();
        }
      }
    });
    actions.appendChild(themeBtn);

    // If logged in, show Logout button without student name / pulsing dot
    if (isAuth && ['siswa', 'audit'].includes(user.role)) {
      const logoutBtn = createElement('button', {
        className: 'btn btn-secondary btn-sm',
        text: 'Keluar',
        events: {
          click: async () => {
            await api.logout();
            sessionState.user = null;
            sessionState.authenticated = false;
            router.navigate('/');
          }
        }
      });
      actions.appendChild(logoutBtn);
    } else if (isAuth && user.role === 'admin') {
      const adminPill = createElement('span', { className: 'badge badge-primary', text: 'ADMINISTRATOR' });
      actions.appendChild(adminPill);

      const logoutBtn = createElement('button', {
        className: 'btn btn-secondary btn-sm',
        text: 'Keluar',
        events: {
          click: async () => {
            await api.logout();
            sessionState.user = null;
            sessionState.authenticated = false;
            router.navigate('/admin/login');
          }
        }
      });
      actions.appendChild(logoutBtn);
    }

    // Assemble header
    const leftGroup = createElement('div', {
      style: { display: 'flex', alignItems: 'center', gap: '1.25rem' },
      children: [brand]
    });

    header.appendChild(leftGroup);
    if (desktopNav) header.appendChild(desktopNav);
    header.appendChild(actions);
  }

  // Hook into router to re-render header on navigation
  const prevRouteChange = router.onRouteChange;
  router.onRouteChange = (path, params) => {
    if (prevRouteChange) prevRouteChange(path, params);
    render();
  };

  render();
  return header;
}
