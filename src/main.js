/**
 * Application Entry Point — TCP/IP & Internet Protocol Learning Lab (Kelas X)
 * Student Portal (Modul 1 & Modul 2) + Teacher/Researcher Admin Panel.
 */

import './styles/main.css';

import { router } from './app/router.js';
import { createApp } from './app/App.js';
import { api } from './api/client.js';

// Student Pages
import { createLoginPage } from './pages/LoginPage.js';
import { createDashboardPage } from './pages/DashboardPage.js';
import { createModulePage } from './pages/ModulePage.js';
import { createLapsMissionPage } from './pages/LapsMissionPage.js';
import { createLeaderboardPage } from './pages/LeaderboardPage.js';
import { createOnboardingPage } from './pages/OnboardingPage.js';
import { createPreTestPage } from './pages/PreTestPage.js';
import { createPostTestPage } from './pages/PostTestPage.js';
import { createResearchModePage } from './pages/ResearchModePage.js';
import { createCtfInvestigationPage } from './pages/CtfInvestigationPage.js';

// Admin Pages
import { createAdminLoginPage } from './pages/admin/AdminLoginPage.js';
import { createAdminDashboardPage } from './pages/admin/AdminDashboardPage.js';
import { createAdminStudentsPage } from './pages/admin/AdminStudentsPage.js';
import { createAdminProgressPage } from './pages/admin/AdminProgressPage.js';
import { createAdminLapsLogPage } from './pages/admin/AdminLapsLogPage.js';

/**
 * Session state — cached client-side after API check
 */
export const sessionState = {
  user: null,
  authenticated: false
};

async function init() {
  const appContainer = document.getElementById('app');
  if (!appContainer) {
    console.error('Root container #app not found.');
    return;
  }

  // Check existing session
  const sessionCheck = await api.getSession();
  if (sessionCheck.success && sessionCheck.authenticated) {
    sessionState.user = sessionCheck.user;
    sessionState.authenticated = true;
  }

  const appElement = createApp();
  appContainer.appendChild(appElement);

  const isStudentPortalRole = (role) => role === 'siswa' || role === 'audit';

  // ── Student Routes ──
  router.register('/', () => {
    if (sessionState.authenticated && isStudentPortalRole(sessionState.user?.role)) {
      const onboardingDone = Boolean(
        sessionState.user?.onboardingCompleted || Number(sessionState.user?.onboarding_completed) === 1
      );
      router.navigate(onboardingDone ? '/dashboard' : '/onboarding');
      return null;
    }
    if (sessionState.authenticated && sessionState.user?.role === 'admin') {
      router.navigate('/admin');
      return null;
    }
    return createLoginPage();
  });

  router.register('/dashboard', () => {
    if (!sessionState.authenticated || !isStudentPortalRole(sessionState.user?.role)) {
      router.replace('/');
      return null;
    }
    return createDashboardPage();
  });

  router.register('/modul/:id', (params) => {
    if (!sessionState.authenticated || !isStudentPortalRole(sessionState.user?.role)) {
      router.replace('/');
      return null;
    }
    return createModulePage(params);
  });

  router.register('/misi/:id', (params) => {
    if (!sessionState.authenticated || !isStudentPortalRole(sessionState.user?.role)) {
      router.replace('/');
      return null;
    }
    return createLapsMissionPage(params);
  });

  router.register('/leaderboard', () => {
    if (!sessionState.authenticated) {
      router.replace('/');
      return null;
    }
    if (isStudentPortalRole(sessionState.user?.role)) {
      router.replace('/dashboard');
      return null;
    }
    return createLeaderboardPage();
  });

  router.register('/admin/peringkat', () => {
    if (!sessionState.authenticated || sessionState.user?.role !== 'admin') {
      router.replace(isStudentPortalRole(sessionState.user?.role) ? '/dashboard' : '/admin/login');
      return null;
    }
    return createLeaderboardPage();
  });

  router.register('/onboarding', () => {
    if (!sessionState.authenticated || !isStudentPortalRole(sessionState.user?.role)) {
      router.replace('/');
      return null;
    }
    const onboardingDone = Boolean(
      sessionState.user?.onboardingCompleted || Number(sessionState.user?.onboarding_completed) === 1
    );
    if (onboardingDone) {
      router.navigate('/dashboard');
      return null;
    }
    return createOnboardingPage();
  });

  router.register('/pretest', () => {
    return createPreTestPage();
  });

  router.register('/posttest', () => {
    return createPostTestPage();
  });

  router.register('/research', () => {
    if (!sessionState.authenticated || sessionState.user?.role !== 'admin') {
      router.navigate(isStudentPortalRole(sessionState.user?.role) ? '/dashboard' : '/admin/login');
      return document.createElement('div');
    }
    return createResearchModePage();
  });

  router.register('/admin/riset', () => {
    if (!sessionState.authenticated || sessionState.user?.role !== 'admin') {
      router.navigate('/admin/login');
      return document.createElement('div');
    }
    return createResearchModePage();
  });

  router.register('/ctf/:id', (params) => {
    return createCtfInvestigationPage(params);
  });

  // ── Admin Routes ──
  router.register('/admin/login', () => {
    if (sessionState.authenticated && sessionState.user?.role === 'admin') {
      router.navigate('/admin');
      return document.createElement('div');
    }
    return createAdminLoginPage();
  });

  router.register('/admin', () => {
    if (!sessionState.authenticated || sessionState.user?.role !== 'admin') {
      router.navigate('/admin/login');
      return document.createElement('div');
    }
    return createAdminDashboardPage();
  });

  router.register('/admin/siswa', () => {
    if (!sessionState.authenticated || sessionState.user?.role !== 'admin') {
      router.navigate('/admin/login');
      return document.createElement('div');
    }
    return createAdminStudentsPage();
  });

  router.register('/admin/progres', () => {
    if (!sessionState.authenticated || sessionState.user?.role !== 'admin') {
      router.navigate('/admin/login');
      return document.createElement('div');
    }
    return createAdminProgressPage();
  });

  router.register('/admin/log-laps', () => {
    if (!sessionState.authenticated || sessionState.user?.role !== 'admin') {
      router.navigate('/admin/login');
      return document.createElement('div');
    }
    return createAdminLapsLogPage();
  });

  // Fallback Route
  router.register('*', () => {
    if (sessionState.authenticated && sessionState.user?.role === 'admin') {
      router.navigate('/admin');
    } else if (sessionState.authenticated && isStudentPortalRole(sessionState.user?.role)) {
      router.navigate('/dashboard');
    } else {
      router.navigate('/');
    }
    return document.createElement('div');
  });

  // Start router
  router.init();
  if (typeof window !== 'undefined') {
    window.__appRouter = router;
  }
}

// Boot
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
