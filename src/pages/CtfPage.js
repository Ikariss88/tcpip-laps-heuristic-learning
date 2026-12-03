/**
 * Interactive CTF Investigation Page — v2.0
 * Mengintegrasikan seluruh 4 langkah LAPS-Heuristik dalam 1 alur kasus utuh.
 * Menampilkan artefak log nyata, pertanyaan pemandu heuristik, validasi flag,
 * dan refleksi metakognisi.
 */

import { createElement } from '../utils/dom.js';
import { api } from '../api/client.js';
import { router } from '../app/router.js';
import { CTF_DATA } from '../data/ctfData.js';

export function createCtfPage(params) {
  const container = createElement('div', { className: 'ctf-investigation-page page-container' });
  const ctfId = params?.id || 'ctf-easy';
  const ctf = CTF_DATA.find(c => c.id === ctfId) || CTF_DATA[0];

  let currentStageIndex = 1;
  const userAnswers = {};
  let activeArtifactId = ctf.artifacts[0]?.id || '';
  let isCaseCompleted = false;

  function render() {
    container.innerHTML = '';

    // -------------------------------------------------------------
    // TOP NAVIGATION
    // -------------------------------------------------------------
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
        }),
        createElement('span', {
          className: `badge ${ctf.badgeClass}`,
          text: `Tingkat ${ctf.difficulty} • ${ctf.targetSystem}`
        })
      ]
    });

    // -------------------------------------------------------------
    // HEADER & SCENARIO BRIEFING
    // -------------------------------------------------------------
    const header = createElement('header', {
      className: 'ctf-header-box card',
      children: [
        createElement('h1', { text: ctf.title }),
        createElement('p', { className: 'ctf-context-p', text: ctf.context })
      ]
    });

    // -------------------------------------------------------------
    // SPLIT LAYOUT: LEFT = ARTIFACTS, RIGHT = LAPS STEPPER
    // -------------------------------------------------------------
    const workspace = createElement('div', { className: 'ctf-workspace-grid' });

    // LEFT: EVIDENCE & LOG VIEWER
    const artifactPanel = createElement('div', {
      className: 'artifact-panel card',
      children: [
        createElement('div', {
          className: 'panel-header',
          children: [
            createElement('h3', { text: 'Artefak Bukti & Log Sistem' }),
            createElement('span', { className: 'text-caption text-muted', text: `${ctf.artifacts.length} Sumber Bukti` })
          ]
        }),
        // Tab buttons
        createElement('div', {
          className: 'artifact-tabs-bar',
          children: ctf.artifacts.map(art => createElement('button', {
            className: `tab-btn ${activeArtifactId === art.id ? 'active' : ''}`,
            text: art.name,
            events: {
              click: () => {
                activeArtifactId = art.id;
                render();
              }
            }
          }))
        }),
        // Active artifact content
        createElement('div', {
          className: 'artifact-log-container',
          children: [
            createElement('pre', {
              className: 'code-log-viewer',
              text: ctf.artifacts.find(a => a.id === activeArtifactId)?.content || 'Tidak ada data log.'
            })
          ]
        })
      ]
    });

    // RIGHT: LAPS-HEURISTIK INTERACTIVE STEPPER
    const lapsPanel = createElement('div', {
      className: 'laps-investigation-panel card',
      children: [
        // Stepper Navigation Tabs
        createElement('div', {
          className: 'laps-stepper-tabs',
          children: ctf.lapsStages.map(st => createElement('button', {
            className: `step-tab ${currentStageIndex === st.stageIndex ? 'active' : ''}`,
            text: `Tahap ${st.stageIndex}`,
            events: {
              click: () => {
                currentStageIndex = st.stageIndex;
                render();
              }
            }
          }))
        }),

        // Active Stage Content
        createStageContentElement(ctf.lapsStages.find(s => s.stageIndex === currentStageIndex))
      ]
    });

    workspace.appendChild(artifactPanel);
    workspace.appendChild(lapsPanel);

    container.appendChild(topNav);
    container.appendChild(header);
    container.appendChild(workspace);
  }

  function createStageContentElement(stage) {
    if (!stage) return createElement('div');

    const wrapper = createElement('div', { className: 'stage-content-wrapper' });

    // Stage Header
    const stageHeader = createElement('div', {
      className: 'stage-header',
      children: [
        createElement('div', {
          className: 'stage-title-row',
          children: [
            createElement('span', { className: 'badge badge-primary', text: `TAHAP 0${stage.stageIndex} DARI 04` }),
            createElement('span', { className: 'badge badge-neutral text-xs', text: stage.cognitiveIndicator })
          ]
        }),
        createElement('h2', { className: 'stage-main-title', text: stage.title }),
        createElement('div', {
          className: 'heuristic-callout',
          children: [
            createElement('strong', { text: 'Pertanyaan Pemandu Heuristik: ' }),
            createElement('span', { text: `"${stage.heuristicQuestion}"` })
          ]
        }),
        createElement('p', { className: 'stage-prompt-text text-muted', text: stage.prompt })
      ]
    });

    // Stage Tasks Form
    const tasksForm = createElement('form', {
      className: 'stage-tasks-form',
      events: {
        submit: async (e) => {
          e.preventDefault();

          // Validate current stage
          let allAnswered = true;
          stage.tasks.forEach(task => {
            const val = userAnswers[task.id];
            if (val === undefined || val === '') {
              allAnswered = false;
            }
          });

          if (!allAnswered) {
            alert('Mohon isi semua pertanyaan pada tahap ini terlebih dahulu.');
            return;
          }

          // Advance to next stage or finish
          if (currentStageIndex < 4) {
            currentStageIndex++;
            render();
          } else {
            // Final submission
            await finishCtfInvestigation();
          }
        }
      },
      children: [
        createElement('div', {
          className: 'tasks-list',
          children: stage.tasks.map(task => createTaskElement(task))
        }),

        createElement('div', {
          className: 'stage-action-row',
          children: [
            currentStageIndex > 1
              ? createElement('button', {
                  className: 'btn btn-secondary',
                  attributes: { type: 'button' },
                  text: 'Tahap Sebelumnya',
                  events: {
                    click: () => {
                      currentStageIndex--;
                      render();
                    }
                  }
                })
              : null,
            createElement('button', {
              className: 'btn btn-primary',
              attributes: { type: 'submit' },
              text: currentStageIndex < 4 ? 'Simpan & Lanjut ke Tahap Berikutnya' : 'Selesaikan & Kirim Laporan Investigasi'
            })
          ].filter(Boolean)
        })
      ]
    });

    wrapper.appendChild(stageHeader);
    wrapper.appendChild(tasksForm);

    return wrapper;
  }

  function createTaskElement(task) {
    const taskContainer = createElement('div', { className: 'task-item-card' });

    taskContainer.appendChild(createElement('label', {
      className: 'task-label',
      text: task.label
    }));

    if (task.type === 'input') {
      const input = createElement('input', {
        className: 'form-input',
        attributes: {
          type: 'text',
          placeholder: task.placeholder || '',
          value: userAnswers[task.id] || ''
        },
        events: {
          input: (e) => {
            userAnswers[task.id] = e.target.value.trim();
          }
        }
      });
      taskContainer.appendChild(input);
    } else if (task.type === 'select') {
      const optionsGroup = createElement('div', {
        className: 'analysis-options-group',
        attributes: { role: 'radiogroup', 'aria-label': task.label }
      });

      const optionLetters = ['A', 'B', 'C', 'D', 'E', 'F'];

      task.options.forEach((optText, idx) => {
        const isSelected = userAnswers[task.id] === idx;

        const optionCard = createElement('div', {
          className: `analysis-option-card ${isSelected ? 'selected' : ''}`,
          attributes: {
            role: 'radio',
            'aria-checked': isSelected ? 'true' : 'false',
            tabindex: '0'
          },
          children: [
            // Letter indicator badge (A, B, C, D)
            createElement('div', {
              className: `analysis-option-letter ${isSelected ? 'selected' : ''}`,
              text: optionLetters[idx] || String(idx + 1)
            }),
            // Wrapped text container (never overflows screen!)
            createElement('div', {
              className: 'analysis-option-text',
              text: optText
            }),
            // Checkmark / radio dot indicator
            createElement('div', {
              className: `analysis-option-indicator ${isSelected ? 'selected' : ''}`,
              text: isSelected ? '✓' : ''
            })
          ],
          events: {
            click: () => {
              userAnswers[task.id] = idx;
              // Snappy visual update for all cards in this group
              const siblings = optionsGroup.querySelectorAll('.analysis-option-card');
              siblings.forEach((sib, sIdx) => {
                const letter = sib.querySelector('.analysis-option-letter');
                const indicator = sib.querySelector('.analysis-option-indicator');
                if (sIdx === idx) {
                  sib.classList.add('selected');
                  sib.setAttribute('aria-checked', 'true');
                  if (letter) letter.classList.add('selected');
                  if (indicator) {
                    indicator.classList.add('selected');
                    indicator.textContent = '✓';
                  }
                } else {
                  sib.classList.remove('selected');
                  sib.setAttribute('aria-checked', 'false');
                  if (letter) letter.classList.remove('selected');
                  if (indicator) {
                    indicator.classList.remove('selected');
                    indicator.textContent = '';
                  }
                }
              });
            },
            keydown: (e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault();
                optionCard.click();
              }
            }
          }
        });

        optionsGroup.appendChild(optionCard);
      });

      taskContainer.appendChild(optionsGroup);
    } else if (task.type === 'textarea') {
      const textarea = createElement('textarea', {
        className: 'form-input form-textarea',
        attributes: {
          rows: 4,
          placeholder: task.placeholder || ''
        },
        events: {
          input: (e) => {
            userAnswers[task.id] = e.target.value;
          }
        }
      });
      textarea.value = userAnswers[task.id] || '';
      taskContainer.appendChild(textarea);
    }

    if (task.hint) {
      let hintVisible = false;

      const hintBox = createElement('div', {
        className: 'task-hint-box',
        style: { display: 'none' },
        children: [
          createElement('span', { className: 'hint-text', text: `Petunjuk: ${task.hint}` })
        ]
      });

      const hintBtn = createElement('button', {
        className: 'btn-hint-toggle',
        attributes: { type: 'button' },
        innerHTML: 'Petunjuk',
        events: {
          click: (e) => {
            e.preventDefault();
            hintVisible = !hintVisible;
            hintBox.style.display = hintVisible ? 'flex' : 'none';
            hintBtn.innerHTML = hintVisible ? '▲ Sembunyikan Petunjuk' : 'Petunjuk';
            if (hintVisible) {
              hintBtn.classList.add('active');
            } else {
              hintBtn.classList.remove('active');
            }
          }
        }
      });

      const hintContainer = createElement('div', {
        className: 'task-hint-wrapper',
        children: [hintBtn, hintBox]
      });

      taskContainer.appendChild(hintContainer);
    }

    return taskContainer;
  }

  async function finishCtfInvestigation() {
    // Calculate total score based on all tasks
    let earnedPoints = 0;
    let totalPoints = 0;

    ctf.lapsStages.forEach(st => {
      st.tasks.forEach(task => {
        totalPoints += 10;
        const ans = userAnswers[task.id];

        if (task.type === 'input') {
          if (String(ans).toLowerCase() === String(task.expectedAnswer).toLowerCase()) {
            earnedPoints += 10;
          }
        } else if (task.type === 'select') {
          if (ans === task.correctIndex) {
            earnedPoints += 10;
          }
        } else if (task.type === 'textarea') {
          // Check keyword heuristics
          const text = String(ans || '').toLowerCase();
          const matches = (task.expectedKeywords || []).filter(kw => text.includes(kw));
          if (matches.length >= 2 || text.length > 50) {
            earnedPoints += 10;
          } else {
            earnedPoints += 5;
          }
        }
      });
    });

    const finalScore = Math.min(100, Math.round((earnedPoints / totalPoints) * 100));

    // Submit to server
    await api.submitCtf(ctf.id, {
      lapsAnswers: userAnswers,
      score: finalScore,
      completed: true
    });

    // Show completion alert
    alert(`Investigasi Selesai!\nSkor Akhir: ${finalScore}%\nSeluruh 4 tahap LAPS-Heuristik telah berhasil Anda selesaikan.`);
    router.navigate('/ctf');
  }

  render();
  return container;
}

export default createCtfPage;
