/**
 * CTF List Page — Overview of the 3 Real-Case CTF Scenarios
 * Based on LAPS-Heuristik Problem-Solving Framework.
 */

import { createElement } from '../utils/dom.js';
import { api } from '../api/client.js';
import { router } from '../app/router.js';
import { CTF_DATA } from '../data/ctfData.js';

export function createCtfListPage() {
  const container = createElement('div', { className: 'ctf-list-page page-container' });

  async function loadAndRender() {
    container.innerHTML = '<div class="loading-state">Memuat bank kasus CTF...</div>';

    const res = await api.getProgress();
    const ctfProgress = res.success ? (res.ctf || []) : [];

    container.innerHTML = '';

    // Header
    const topNav = createElement('div', {
      className: 'module-top-nav',
      children: [
        createElement('button', {
          className: 'btn btn-ghost btn-sm nav-back-bold',
          style: { fontWeight: '700', fontSize: '0.95rem' },
          text: 'Kembali ke Beranda',
          events: {
            click: () => router.navigate('/dashboard')
          }
        })
      ]
    });

    const header = createElement('header', {
      className: 'page-header',
      children: [
        createElement('h1', { text: 'Real-Case CTF Investigation' }),
        createElement('p', {
          className: 'text-muted',
          text: 'Uji kemampuan berpikir kritis Anda dalam menangani 3 skenario insiden keamanan realistis. Setiap kasus mengintegrasikan seluruh 4 tahap LAPS-Heuristik: Memahami Masalah, Merencanakan Pemecahan, Melaksanakan Rencana, dan Meninjau Kembali.'
        })
      ]
    });

    // 3 Cases Grid
    const grid = createElement('div', {
      className: 'ctf-grid-container',
      children: CTF_DATA.map((ctf, idx) => {
        const prog = ctfProgress.find(c => c.ctfId === ctf.id);
        const isSolved = prog?.completed;

        return createElement('div', {
          className: `ctf-overview-card card ${isSolved ? 'card-completed' : ''}`,
          children: [
            createElement('div', {
              className: 'card-header-row',
              children: [
                createElement('span', { className: `badge ${ctf.badgeClass}`, text: `Kasus 0${idx + 1} • Tingkat ${ctf.difficulty}` }),
                createElement('span', {
                  className: `badge ${isSolved ? 'badge-success' : 'badge-neutral'}`,
                  text: isSolved ? '✓ Selesai' : 'Insvestigasi'
                })
              ]
            }),
            createElement('h2', { className: 'ctf-card-title', text: ctf.title }),
            createElement('p', { className: 'ctf-target text-caption', text: `Target: ${ctf.targetSystem}` }),
            createElement('p', { className: 'ctf-desc', text: ctf.context }),

            createElement('div', {
              className: 'laps-stages-mini-list',
              children: [
                createElement('strong', { className: 'text-caption', text: 'Struktur LAPS-Heuristik:' }),
                createElement('div', {
                  className: 'laps-pill-group',
                  children: [
                    createElement('span', { className: 'mini-pill', text: '1. Memahami Masalah' }),
                    createElement('span', { className: 'mini-pill', text: '2. Merencanakan' }),
                    createElement('span', { className: 'mini-pill', text: '3. Melaksanakan' }),
                    createElement('span', { className: 'mini-pill', text: '4. Meninjau Kembali' })
                  ]
                })
              ]
            }),

            createElement('div', {
              className: 'card-action-row',
              children: [
                createElement('span', { className: 'text-caption text-muted', text: `Waktu: ≈ ${ctf.estimatedMinutes} menit` }),
                createElement('button', {
                  className: `btn ${isSolved ? 'btn-secondary' : 'btn-primary'}`,
                  text: isSolved ? 'Buka Kembali Kasus' : 'Mulai Investigasi',
                  events: {
                    click: () => router.navigate(`/ctf/${ctf.id}`)
                  }
                })
              ]
            })
          ]
        });
      })
    });

    container.appendChild(topNav);
    container.appendChild(header);
    container.appendChild(grid);
  }

  loadAndRender();
  return container;
}

export default createCtfListPage;
