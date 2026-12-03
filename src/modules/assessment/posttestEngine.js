/**
 * Post-Test Engine
 * Manages post-test session, deterministic per-student question & 5-option (A-E) randomization, submission, and scoring.
 */

import { posttestQuestions } from '../../data/posttest.js';
import { scoreAssessment } from './assessmentScoring.js';
import { store } from '../../app/state.js';
import { logEvent } from '../analytics/eventLogger.js';
import { deterministicShuffle, getActiveStudentIdentity } from '../../utils/antiCheat.js';

const OPTION_LETTERS = ['a', 'b', 'c', 'd', 'e'];

export class PostTestEngine {
  constructor() {
    const identity = getActiveStudentIdentity();
    const isTzuii = String(identity.username || '').toLowerCase().includes('tzuii');

    // Acak urutan soal dan urutan 5 pilihan ganda (A-E) secara deterministik per akun siswa
    const orderedQuestions = isTzuii
      ? [...posttestQuestions]
      : deterministicShuffle(posttestQuestions, 'posttest::questions_order', identity.username);

    this.questions = orderedQuestions.map((q) => {
      const rawOpts = (q.options || []).map((opt) => ({
        text: opt.text,
        isCorrect: opt.id === q.correctAnswer
      }));
      const shuffledOpts = isTzuii
        ? rawOpts
        : deterministicShuffle(rawOpts, `posttest::${q.id}::opts`, identity.username);

      let newCorrectId = q.correctAnswer;
      const remappedOptions = shuffledOpts.map((item, idx) => {
        const letterId = OPTION_LETTERS[idx] || String.fromCharCode(97 + idx);
        if (item.isCorrect) {
          newCorrectId = letterId;
        }
        return {
          id: letterId,
          text: item.text
        };
      });

      return {
        ...q,
        options: remappedOptions,
        correctAnswer: newCorrectId
      };
    });

    this.answers = {};
  }

  getQuestions() {
    return this.questions;
  }

  setAnswer(questionId, optionId) {
    this.answers[questionId] = optionId;
  }

  getAnswer(questionId) {
    return this.answers[questionId];
  }

  getAllAnswers() {
    return { ...this.answers };
  }

  getAnsweredCount() {
    return Object.keys(this.answers).length;
  }

  isAllAnswered() {
    return this.getAnsweredCount() === this.questions.length;
  }

  submit() {
    const result = scoreAssessment(this.questions, this.answers);
    const state = store.getState();
    const scores = { ...state.scores, posttest: result.percentage };

    store.setState({ scores });

    logEvent('posttest_completed', {
      total: result.totalQuestions,
      correct: result.correctCount,
      percentage: result.percentage,
      cognitiveBreakdown: result.cognitiveBreakdown
    });

    return result;
  }
}
