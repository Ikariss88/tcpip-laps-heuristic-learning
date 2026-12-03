/**
 * Student Login Page — Kelas X
 * Masuk cukup dengan Nama Lengkap Siswa saja (otomatis tercatat pada Kelas X).
 */

import { createElement } from '../utils/dom.js';
import { api } from '../api/client.js';
import { router } from '../app/router.js';
import { sessionState } from '../main.js';
import { createBrandLogo } from '../components/BrandLogo.js';

export function createLoginPage() {
  const container = createElement('div', { className: 'auth-page-container' });

  const brandHeader = createBrandLogo({
    variant: 'primary',
    size: 'md',
    showSubtitle: true,
    className: 'auth-brand-logo'
  });

  const card = createElement('div', {
    className: 'auth-card card',
    children: [
      createElement('div', {
        className: 'auth-header',
        children: [
          brandHeader,
          createElement('h1', {
            className: 'auth-title',
            text: 'Selamat Datang di Ruang Belajar'
          }),
          createElement('p', {
            className: 'auth-subtitle',
            text: 'Media pembelajaran interaktif Prinsip Dasar TCP/IP dan Internet Protocol (IP) untuk Kelas X. Cukup ketik nama lengkapmu untuk mulai belajar.'
          })
        ]
      }),

      createElement('form', {
        className: 'auth-form',
        events: {
          submit: async (e) => {
            e.preventDefault();
            const nameInput = container.querySelector('#student-name');
            const errorBox = container.querySelector('#login-error');
            const submitBtn = container.querySelector('#submit-btn');

            const nama = nameInput.value.trim();
            const alphabetCount = (nama.match(/[a-zA-Z]/g) || []).length;
            if (!nama || alphabetCount < 3) {
              showError('Nama siswa harus mengandung minimal 3 huruf alfabet.');
              nameInput.focus();
              return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = 'Membuka Ruang Belajar...';
            errorBox.style.display = 'none';

            try {
              const res = await api.loginSiswa(nama);
              if (res.success && res.user) {
                sessionState.user = res.user;
                sessionState.authenticated = true;
                const onboardingDone = Boolean(res.user.onboardingCompleted || Number(res.user.onboarding_completed) === 1);
                router.navigate(onboardingDone ? '/dashboard' : '/onboarding');
              } else {
                showError(res.error || 'Gagal masuk ke ruang belajar.');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Mulai Belajar Sekarang';
              }
            } catch (err) {
              showError('Terjadi kendala koneksi. Silakan coba lagi.');
              submitBtn.disabled = false;
              submitBtn.textContent = 'Mulai Belajar Sekarang';
            }
          }
        },
        children: [
          createElement('div', {
            id: 'login-error',
            className: 'alert alert-danger',
            style: { display: 'none', marginBottom: '1.25rem' }
          }),

          createElement('div', {
            className: 'form-group',
            children: [
              createElement('label', {
                className: 'form-label',
                attributes: { for: 'student-name' },
                text: 'Nama Lengkap Siswa'
              }),
              createElement('input', {
                id: 'student-name',
                className: 'form-input',
                attributes: {
                  type: 'text',
                  required: 'true',
                  value: '',
                  placeholder: 'Contoh: Tengku Zulfikar',
                  autocomplete: 'name',
                  autofocus: 'true'
                }
              })
            ]
          }),

          createElement('div', {
            className: 'auth-info-note',
            children: [
              createElement('p', {
                text: 'Tidak memerlukan kata sandi. Progres bacaan dan capaian latihanmu di Kelas X akan otomatis tersimpan sesuai nama lengkap yang kamu masukkan.'
              })
            ]
          }),

          createElement('button', {
            id: 'submit-btn',
            className: 'btn btn-primary btn-block btn-lg btn-flat-no-shadow',
            attributes: { type: 'submit' },
            text: 'Mulai Belajar Sekarang'
          }),

          createElement('div', {
            className: 'auth-footer-link',
            children: [
              createElement('a', {
                href: '/admin/login',
                className: 'auth-nav-link text-caption',
                text: 'Masuk sebagai Guru / Peneliti',
                events: {
                  click: (e) => {
                    e.preventDefault();
                    router.navigate('/admin/login');
                  }
                }
              })
            ]
          })
        ]
      })
    ]
  });

  container.appendChild(card);

  function showError(msg) {
    const errorBox = container.querySelector('#login-error');
    if (errorBox) {
      errorBox.textContent = msg;
      errorBox.style.display = 'block';
    }
  }

  return container;
}

export default createLoginPage;
