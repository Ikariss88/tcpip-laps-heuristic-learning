/**
 * Quiz Card Component
 * Displays a single question, its evidence/context, options, and handles user answer selection.
 * Options displayed with circular radio-style indicators for better visual clarity.
 */

import { createElement } from '../utils/dom.js';
import { createFeedbackPanel } from './FeedbackPanel.js';

const OPTION_LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function createQuizCard({ question, selectedAnswer, isLocked, feedback, onSelectOption, onSubmitAnswer }) {
  const container = createElement('div', {
    className: 'quiz-card card',
    attributes: { 'data-question-id': question.id }
  });

  const header = createElement('div', {
    className: 'quiz-card-header',
    children: [
      createElement('div', {
        className: 'quiz-meta-tags',
        children: [
          createElement('span', { className: 'badge badge-primary', text: question.id }),
          question.lapsStage ? createElement('span', { className: 'badge badge-subtle', text: question.lapsStage }) : null,
          question.difficulty ? createElement('span', { className: 'badge badge-outline', text: question.difficulty }) : null
        ].filter(Boolean)
      }),
      isLocked ? createElement('span', { className: 'badge badge-neutral', text: 'Terkunci' }) : null
    ].filter(Boolean)
  });

  const questionBody = createElement('div', { className: 'quiz-question-body' });
  const questionTitle = createElement('h3', { className: 'quiz-question-text', text: question.question });
  questionBody.appendChild(questionTitle);

  if (question.context) {
    questionBody.appendChild(createElement('p', { className: 'quiz-context-text', text: question.context }));
  }

  if (question.evidence && question.evidence.length > 0) {
    const evidenceBox = createElement('pre', {
      className: 'code-block quiz-evidence-block',
      children: [
        createElement('code', { text: question.evidence.join('\n') })
      ]
    });
    questionBody.appendChild(evidenceBox);
  }

  // Options list with radio-circle style
  const optionsList = createElement('div', { className: 'quiz-options-list' });

  question.options.forEach((opt, idx) => {
    const isSelected = selectedAnswer === opt.id;
    const label = OPTION_LABELS[idx] || opt.id.toUpperCase();

    let optClass = 'quiz-option-item';
    if (isSelected) optClass += ' quiz-option-selected';

    let circleClass = 'quiz-option-circle';
    let iconHtml = '';

    if (isLocked) {
      if (opt.id === question.correctAnswer) {
        optClass += ' quiz-option-correct';
        circleClass += ' circle-correct';
        iconHtml = '✓';
      } else if (isSelected && !feedback?.isCorrect) {
        optClass += ' quiz-option-wrong';
        circleClass += ' circle-wrong';
        iconHtml = '✗';
      } else {
        circleClass += ' circle-neutral';
        iconHtml = label;
      }
    } else {
      if (isSelected) {
        circleClass += ' circle-selected';
      }
      iconHtml = label;
    }

    const circle = createElement('div', {
      className: circleClass,
      html: iconHtml
    });

    const optionTextEl = createElement('span', {
      className: 'quiz-option-text',
      text: opt.text
    });

    const optionEl = createElement('div', {
      className: optClass,
      children: [circle, optionTextEl],
      events: {
        click: () => {
          if (!isLocked && onSelectOption) {
            onSelectOption(opt.id);
          }
        }
      }
    });

    if (isLocked) {
      optionEl.style.cursor = 'default';
    }

    optionsList.appendChild(optionEl);
  });

  container.appendChild(header);
  container.appendChild(questionBody);
  container.appendChild(optionsList);

  if (!isLocked && onSubmitAnswer) {
    const actionRow = createElement('div', {
      className: 'quiz-action-row',
      children: [
        createElement('button', {
          className: 'btn btn-primary',
          attributes: { disabled: !selectedAnswer ? 'true' : null },
          text: 'Kirim Jawaban',
          events: {
            click: () => onSubmitAnswer()
          }
        })
      ]
    });
    container.appendChild(actionRow);
  }

  if (isLocked && feedback) {
    const fbPanel = createFeedbackPanel({
      isCorrect: feedback.isCorrect,
      explanation: feedback.explanation,
      misconception: feedback.misconception,
      remediation: feedback.remediation,
      scoreImpact: feedback.scoreImpact
    });
    container.appendChild(fbPanel);
  }

  return container;
}
