/**
 * Admin Login Page
 * Clean heading with TCP/IP LAB Brand Header, Password Visibility Toggle, and No CSV Mention.
 */

import { createElement } from '../../utils/dom.js';
import { api } from '../../api/client.js';
import { router } from '../../app/router.js';
import { sessionState } from '../../main.js';
import { createBrandLogo } from '../../components/BrandLogo.js';
import { icons } from '../../utils/icons.js';

export function createAdminLoginPage() {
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
          createElement('h1', { className: 'auth-title', text: 'Login Guru & Peneliti' }),
          createElement('p', {
            className: 'auth-subtitle',
            text: 'Masuk untuk mengelola data siswa Kelas X serta memantau capaian belajar.'
          })
        ]
      }),

      createElement('form', {
        className: 'auth-form',
        events: {
          submit: async (e) => {
            e.preventDefault();
            const userInput = container.querySelector('#admin-username');
            const passInput = container.querySelector('#admin-password');
            const errorBox = container.querySelector('#admin-error');
            const submitBtn = container.querySelector('#admin-submit-btn');

            if (!userInput.value || !passInput.value) {
              showError('Username dan password wajib diisi.');
              return;
            }

            submitBtn.disabled = true;
            submitBtn.textContent = 'Memverifikasi...';
            errorBox.style.display = 'none';

            try {
              const res = await api.loginAdmin(userInput.value, passInput.value);
              if (res.success && res.user) {
                sessionState.user = res.user;
                sessionState.authenticated = true;
                router.navigate('/admin');
              } else {
                showError(res.error || 'Username atau password salah.');
                submitBtn.disabled = false;
                submitBtn.textContent = 'Masuk ke Panel Admin';
              }
            } catch (err) {
              showError('Gagal terhubung ke server.');
              submitBtn.disabled = false;
              submitBtn.textContent = 'Masuk ke Panel Admin';
            }
          }
        },
        children: [
          createElement('div', {
            id: 'admin-error',
            className: 'alert alert-danger',
            style: { display: 'none', marginBottom: '1.25rem' }
          }),

          createElement('div', {
            className: 'form-group',
            children: [
              createElement('label', {
                className: 'form-label',
                attributes: { for: 'admin-username' },
                text: 'Username'
              }),
              createElement('input', {
                id: 'admin-username',
                className: 'form-input',
                attributes: {
                  type: 'text',
                  required: 'true',
                  value: '',
                  placeholder: 'Masukkan username admin...',
                  autocomplete: 'username'
                }
              })
            ]
          }),

          createElement('div', {
            className: 'form-group',
            children: [
              createElement('label', {
                className: 'form-label',
                attributes: { for: 'admin-password' },
                text: 'Password'
              }),
              (() => {
                const passWrap = createElement('div', { className: 'password-input-group' });
                const passInput = createElement('input', {
                  id: 'admin-password',
                  className: 'form-input',
                  attributes: {
                    type: 'password',
                    required: 'true',
                    value: '',
                    placeholder: 'Masukkan kata sandi...',
                    autocomplete: 'current-password'
                  }
                });

                let isVisible = false;
                const toggleBtn = createElement('button', {
                  className: 'btn-toggle-password',
                  attributes: {
                    type: 'button',
                    'aria-label': 'Lihat Password',
                    title: 'Lihat Password'
                  },
                  html: icons.eye,
                  events: {
                    click: () => {
                      isVisible = !isVisible;
                      passInput.type = isVisible ? 'text' : 'password';
                      toggleBtn.innerHTML = isVisible ? icons.eyeOff : icons.eye;
                      toggleBtn.setAttribute('title', isVisible ? 'Sembunyikan Password' : 'Lihat Password');
                      toggleBtn.setAttribute('aria-label', isVisible ? 'Sembunyikan Password' : 'Lihat Password');
                    }
                  }
                });

                passWrap.appendChild(passInput);
                passWrap.appendChild(toggleBtn);
                return passWrap;
              })()
            ]
          }),

          createElement('div', {
            className: 'auth-info-note',
            children: [
              createElement('p', {
                text: 'Akses panel administrator untuk guru pengampu & peneliti instrumen pembelajaran.'
              })
            ]
          }),

          createElement('button', {
            id: 'admin-submit-btn',
            className: 'btn btn-primary btn-block btn-lg btn-flat-no-shadow',
            attributes: { type: 'submit' },
            text: 'Masuk ke Panel Admin'
          }),

          createElement('div', {
            className: 'auth-footer-link',
            children: [
              createElement('a', {
                href: '/',
                className: 'auth-nav-link text-caption',
                text: 'Kembali ke Halaman Siswa',
                events: {
                  click: (e) => {
                    e.preventDefault();
                    router.navigate('/');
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
    const errorBox = container.querySelector('#admin-error');
    if (errorBox) {
      errorBox.textContent = msg;
      errorBox.style.display = 'block';
    }
  }

  return container;
}

export default createAdminLoginPage;
