/**
 * Minimalist Top Navbar for Student Portal
 * Displays:
 * - Brand Logo (TCP/IP LAB) on left
 * - Student Name (e.g., "Ikaris - Kelas X"), Theme Toggle, & Logout on right
 */

import { createElement } from '../utils/dom.js';
import { router } from '../app/router.js';
import { api } from '../api/client.js';
import { sessionState } from '../main.js';
import { icons } from '../utils/icons.js';
import { createBrandLogo } from './BrandLogo.js';
import { openOnboardingModal } from '../pages/OnboardingPage.js';

export function createStudentNavbar() {
  const navbar = createElement('header', {
    className: 'student-top-navbar',
    attributes: { 'aria-label': 'Navigasi Atas Siswa' }
  });

  function render() {
    navbar.innerHTML = '';
    const user = sessionState.user || { displayName: 'Siswa', kelas: 'Kelas X' };
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';

    // 1. Left: Brand Logo
    const logoContainer = createElement('div', { className: 'student-navbar-brand' });
    const logo = createBrandLogo({
      variant: 'primary',
      size: 'sm',
      showSubtitle: false,
      onClick: () => router.navigate('/dashboard')
    });
    logoContainer.appendChild(logo);

    // 2. Right: Quick Nav Links (Panduan), User Chip, Theme Switcher, & Logout Button
    const rightActions = createElement('div', { className: 'student-navbar-actions' });

    const guideBtn = createElement('button', {
      className: 'btn btn-secondary btn-sm student-nav-quick-btn btn-flat-no-shadow',
      attributes: { type: 'button', title: 'Buka Panduan Awal Pemula (4 Langkah)' },
      text: 'Panduan Pemula',
      events: {
        click: () => openOnboardingModal()
      }
    });

    // User Chip: "Nama - X TJKT 2"
    const userChip = createElement('div', {
      className: 'student-user-chip',
      attributes: { title: `Login sebagai ${user.displayName || 'Siswa'}` },
      innerHTML: `
        <span class="student-chip-avatar">${(user.displayName || 'S')[0].toUpperCase()}</span>
        <span class="student-chip-text">
          <strong class="student-chip-name">${user.displayName || 'Siswa'}</strong>
          <span class="student-chip-divider">•</span>
          <span class="student-chip-class">${user.kelas && !user.kelas.includes('XI') ? user.kelas : 'X TJKT 2'}</span>
        </span>
      `
    });

    // Theme Switcher Button
    const themeBtn = createElement('button', {
      className: 'student-theme-btn',
      attributes: {
        type: 'button',
        title: currentTheme === 'dark' ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap',
        'aria-label': 'Ganti Tema Tampilan'
      },
      innerHTML: currentTheme === 'dark'
        ? `${icons.sun || '☀️'} <span>Mode Terang</span>`
        : `${icons.moon || '🌙'} <span>Mode Gelap</span>`,
      events: {
        click: () => {
          const next = currentTheme === 'dark' ? 'light' : 'dark';
          document.documentElement.setAttribute('data-theme', next);
          localStorage.setItem('ids_lab_theme', next);
          render();
        }
      }
    });

    // Logout Button
    const logoutBtn = createElement('button', {
      className: 'student-logout-btn btn btn-secondary btn-sm',
      attributes: { type: 'button', title: 'Keluar dari Akun Siswa' },
      innerHTML: `${icons.logout || ''}<span>Keluar</span>`,
      events: {
        click: async () => {
          await api.logout();
          sessionState.user = null;
          sessionState.authenticated = false;
          router.navigate('/');
        }
      }
    });

    rightActions.appendChild(guideBtn);
    rightActions.appendChild(userChip);
    rightActions.appendChild(themeBtn);
    rightActions.appendChild(logoutBtn);

    navbar.appendChild(logoContainer);
    navbar.appendChild(rightActions);
  }

  render();
  navbar.refresh = render;
  return navbar;
}

export default createStudentNavbar;

