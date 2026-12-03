/**
 * Dynamic Uncapped Per-Session XP & Active Duration Engine (Server & Shared Logic)
 *
 * Sistem XP Dinamis Tanpa Plafon (Berbasis Ketepatan & Kecepatan per Sesi Utuh):
 *
 * 1. Poin Ketepatan per Bagian (langsung dihitung saat tiap sub-bab / tahap 1-4 selesai):
 *    - Sub-bab Modul 1-3         : 40 XP (0 salah), -10 XP per salah (minimum 15 XP)
 *    - Tahap Latihan Praktik 1-2 : 100 XP (0 salah), -15 XP per salah (minimum 40 XP)
 *    - Tahap Challenge CTF       : 150 XP (0 salah), -20 XP per salah (minimum 60 XP)
 *
 * 2. Bonus Kecepatan & Ketepatan Sesi Utuh (dihitung sekali saat bagian ke-4 sesi selesai):
 *    - Konversi durasi aktif sesi ke menit: durasi_menit = seconds / 60
 *    - Anti-Rush: selesai < 3m (Modul), < 4m (Praktik), < 5m (CTF) => Bonus Kecepatan = 0 XP + Indikasi Terburu-buru
 *    - Bonus Dasar Kecepatan (jika >= batas minimum):
 *        * Modul 1-3         (ambang 30 menit): Math.max(0, Math.round((30 - durasi_menit) * 10))
 *        * Latihan Praktik   (ambang 35 menit): Math.max(0, Math.round((35 - durasi_menit) * 15))
 *        * Challenge CTF     (ambang 45 menit): Math.max(0, Math.round((45 - durasi_menit) * 20))
 *    - Pengali Ketepatan Sesi pada Bonus Kecepatan:
 *        * 0 total salah di sesi  => 1.2
 *        * 1-2 total salah di sesi => 0.8
 *        * >= 3 total salah di sesi => 0.4
 *        (hasil dibulatkan ke bilangan bulat)
 *
 * 3. Bonus Strategi Khusus CTF (saat sesi CTF tuntas):
 *    - OPTIMAL : +150 XP
 *    - EFISIEN : +80 XP
 *    - MANUAL  : 0 XP
 */

export const MIN_DURATION_THRESHOLDS = {
  modul1: 180,   // 3 menit
  modul2: 180,   // 3 menit
  modul3: 180,   // 3 menit
  praktik1: 240, // 4 menit
  praktik2: 240, // 4 menit
  ctf: 300       // 5 menit
};

export const SPEED_THRESHOLD_MINUTES = {
  modul: 30,
  praktik: 35,
  ctf: 45
};

export const SPEED_RATE_PER_MINUTE = {
  modul: 10,
  praktik: 15,
  ctf: 20
};

export const PART_ACCURACY_CONFIG = {
  modul: { base: 40, penalty: 10, min: 15 },
  praktik: { base: 100, penalty: 15, min: 40 },
  ctf: { base: 150, penalty: 20, min: 60 }
};

export const CTF_STRATEGY_BONUS = {
  optimal: 150,
  efficient: 80,
  manual: 0
};

export function formatDurationMmSs(seconds) {
  const sec = Math.max(0, Math.round(Number(seconds || 0)));
  if (sec <= 0) return '00m 00d';
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${String(mins).padStart(2, '0')}m ${String(rem).padStart(2, '0')}d`;
}

export function formatXpValue(value) {
  const safe = Math.max(0, Math.round(Number(value || 0)));
  return `${safe.toLocaleString('id-ID')} XP`;
}

export function parseSectionWrongsMap(raw) {
  const result = { 0: 0, 1: 0, 2: 0, 3: 0 };
  if (!raw) return result;
  let obj = raw;
  if (typeof raw === 'string') {
    try {
      obj = JSON.parse(raw);
    } catch (e) {
      return result;
    }
  }
  if (!obj || typeof obj !== 'object') return result;
  for (let i = 0; i < 4; i++) {
    const val = obj[i] ?? obj[String(i)] ?? 0;
    result[i] = Math.max(0, Math.round(Number(val || 0)));
  }
  return result;
}

export function computePartAccuracyXp(type, wrongCount = 0) {
  const cfg = PART_ACCURACY_CONFIG[type] || PART_ACCURACY_CONFIG.modul;
  const safeWrong = Math.max(0, Math.round(Number(wrongCount || 0)));
  return Math.max(cfg.min, cfg.base - safeWrong * cfg.penalty);
}

export function getSessionAccuracyMultiplier(totalSessionWrong = 0) {
  const safeWrong = Math.max(0, Math.round(Number(totalSessionWrong || 0)));
  if (safeWrong <= 0) return 1.2;
  if (safeWrong <= 2) return 0.8;
  return 0.4;
}

export function computeSessionSpeedBonus(sessionKey, seconds, totalSessionWrong, isCompleted) {
  const accuracyMultiplier = getSessionAccuracyMultiplier(totalSessionWrong);
  if (!isCompleted) {
    return {
      baseSpeedXp: 0,
      accuracyMultiplier,
      speedBonusXp: 0,
      isRushed: false
    };
  }

  const sec = Math.max(0, Math.round(Number(seconds || 0)));
  const minSec = MIN_DURATION_THRESHOLDS[sessionKey] || 180;

  if (sec < minSec) {
    return {
      baseSpeedXp: 0,
      accuracyMultiplier,
      speedBonusXp: 0,
      isRushed: true
    };
  }

  const type = sessionKey.startsWith('modul')
    ? 'modul'
    : (sessionKey.startsWith('praktik') ? 'praktik' : 'ctf');
  const durasiMenit = sec / 60;
  const thresholdMin = SPEED_THRESHOLD_MINUTES[type];
  const ratePerMin = SPEED_RATE_PER_MINUTE[type];
  const baseSpeedXp = Math.max(0, Math.round((thresholdMin - durasiMenit) * ratePerMin));
  const speedBonusXp = Math.round(baseSpeedXp * accuracyMultiplier);

  return {
    baseSpeedXp,
    accuracyMultiplier,
    speedBonusXp,
    isRushed: false
  };
}

export function resolveCtfEfficiencyTier(explicitTier, usedFollowTcpStream, stage2Answer = '') {
  const tier = String(explicitTier || '').toLowerCase().trim();
  const ans = String(stage2Answer || '').toLowerCase().replace(/\s+/g, ' ').trim();
  const compact = ans.replace(/\s+/g, '');

  if (
    tier === 'optimal' ||
    Boolean(usedFollowTcpStream) ||
    ans === 'http' ||
    ans.includes('follow tcp stream') ||
    ans.includes('follow stream') ||
    ans === 'tcp stream'
  ) {
    return { tier: 'optimal', xp: CTF_STRATEGY_BONUS.optimal, label: 'Optimal' };
  }

  if (
    tier === 'efficient' ||
    ans === 'tcp' ||
    ans.includes('ip.addr') ||
    compact.includes('ip.src==') ||
    compact.includes('ip.dst==') ||
    compact.includes('tcp.port==80') ||
    compact.includes('tcp.stream') ||
    ans === 'http.request' ||
    ans === 'http.response'
  ) {
    return { tier: 'efficient', xp: CTF_STRATEGY_BONUS.efficient, label: 'Efisien' };
  }

  return { tier: 'manual', xp: CTF_STRATEGY_BONUS.manual, label: 'Manual' };
}

/**
 * Bandingkan dua baris papan peringkat sesuai aturan:
 * 1. Skor XP tertinggi
 * 2. Jika sama persis: total durasi aktif tercepat
 * 3. Jika masih sama: jumlah percobaan salah paling sedikit
 */
export function compareLeaderboardEntries(a, b, category = 'Keseluruhan') {
  const getPrimaryScore = (row) => {
    if (category === 'Modul') return Number(row?.moduleXp || 0);
    if (category === 'Praktik') return Number(row?.practiceXp || 0);
    if (category === 'CTF') return Number(row?.ctfXp || 0);
    return Number(row?.totalXp || 0);
  };

  const getCategoryDuration = (row) => {
    const d = row?.durations || {};
    if (category === 'Modul') {
      return Number(d.modul1_seconds || 0) + Number(d.modul2_seconds || 0) + Number(d.modul3_seconds || 0);
    }
    if (category === 'Praktik') {
      return Number(d.praktik1_seconds || 0) + Number(d.praktik2_seconds || 0);
    }
    if (category === 'CTF') {
      return Number(d.ctf_seconds || 0);
    }
    return Number(row?.totalDurationSeconds ?? d.total_seconds ?? 0);
  };

  const getCategoryWrongs = (row) => {
    const s = row?.sessions || {};
    if (category === 'Modul') {
      return Number(s.modul1?.wrongAttempts || 0) + Number(s.modul2?.wrongAttempts || 0) + Number(s.modul3?.wrongAttempts || 0);
    }
    if (category === 'Praktik') {
      return Number(s.praktik1?.wrongAttempts || 0) + Number(s.praktik2?.wrongAttempts || 0);
    }
    if (category === 'CTF') {
      return Number(s.ctf?.wrongAttempts || 0);
    }
    return Number(row?.totalWrongAttempts || 0);
  };

  const getCategoryProgress = (row, targetCategory = category) => {
    const s = row?.sessions || {};
    const modulSec =
      Number(s.modul1?.sectionsDone ?? (s.modul1?.completed ? 4 : 0)) +
      Number(s.modul2?.sectionsDone ?? (s.modul2?.completed ? 4 : 0)) +
      Number(s.modul3?.sectionsDone ?? (s.modul3?.completed ? 4 : 0));
    const pracStages = Number(
      row?.practiceStagesDone ??
      (Number(s.praktik1?.stagesDone || 0) + Number(s.praktik2?.stagesDone || 0))
    );
    const ctfStages = Number(row?.ctfStagesDone ?? (s.ctf?.stagesDone || 0));

    if (targetCategory === 'Modul') return modulSec;
    if (targetCategory === 'Praktik') return pracStages;
    if (targetCategory === 'CTF') return ctfStages;
    return modulSec + pracStages + ctfStages;
  };

  const scoreA = getPrimaryScore(a);
  const scoreB = getPrimaryScore(b);
  const scoreDiff = scoreB - scoreA;
  if (scoreDiff !== 0) return scoreDiff;

  // Tie-breaker saat skor 0 XP: prioritaskan siswa yang sudah memiliki progres sub-bab/tahap atau durasi belajar aktif > 0 detik
  if (scoreA === 0 && scoreB === 0) {
    const progDiff = getCategoryProgress(b) - getCategoryProgress(a);
    if (progDiff !== 0) return progDiff;

    const catDurA = getCategoryDuration(a);
    const catDurB = getCategoryDuration(b);
    const activeCatDiff = (catDurB > 0 ? 1 : 0) - (catDurA > 0 ? 1 : 0);
    if (activeCatDiff !== 0) return activeCatDiff;
    if (catDurB !== catDurA) return catDurB - catDurA;

    const allProgDiff = getCategoryProgress(b, 'Keseluruhan') - getCategoryProgress(a, 'Keseluruhan');
    if (allProgDiff !== 0) return allProgDiff;

    const totalDurA = Number(a?.totalDurationSeconds || 0);
    const totalDurB = Number(b?.totalDurationSeconds || 0);
    const activeTotalDiff = (totalDurB > 0 ? 1 : 0) - (totalDurA > 0 ? 1 : 0);
    if (activeTotalDiff !== 0) return activeTotalDiff;
    if (totalDurB !== totalDurA) return totalDurB - totalDurA;

    return String(a?.displayName || '').localeCompare(String(b?.displayName || ''), 'id');
  }

  // Tie-breaker saat skor > 0 XP yang sama: durasi tercepat (ascending), lalu percobaan salah paling sedikit
  const durDiff = getCategoryDuration(a) - getCategoryDuration(b);
  if (durDiff !== 0) return durDiff;

  const totalDurDiff = Number(a?.totalDurationSeconds || 0) - Number(b?.totalDurationSeconds || 0);
  if (totalDurDiff !== 0) return totalDurDiff;

  const wrongDiff = getCategoryWrongs(a) - getCategoryWrongs(b);
  if (wrongDiff !== 0) return wrongDiff;

  const totalWrongDiff = Number(a?.totalWrongAttempts || 0) - Number(b?.totalWrongAttempts || 0);
  if (totalWrongDiff !== 0) return totalWrongDiff;

  return String(a?.displayName || '').localeCompare(String(b?.displayName || ''), 'id');
}

/**
 * Hitung keseluruhan skor XP dinamis tanpa plafon untuk 1 siswa (6 sesi utuh)
 */
export function computeMultiVariableScore({
  moduleProgress = {},
  metrics = {},
  lapsLogs = [],
  ctfTelemetry = {}
} = {}) {
  const m1Sec = Math.max(0, Math.round(Number(metrics.modul1_seconds || 0)));
  const m2Sec = Math.max(0, Math.round(Number(metrics.modul2_seconds || 0)));
  const m3Sec = Math.max(0, Math.round(Number(metrics.modul3_seconds || 0)));
  const p1Sec = Math.max(0, Math.round(Number(metrics.praktik1_seconds || 0)));
  const p2Sec = Math.max(0, Math.round(Number(metrics.praktik2_seconds || 0)));
  const ctfSec = Math.max(0, Math.round(Number(metrics.ctf_seconds || 0)));

  // 1. Modul Materi 1, 2, 3 (4 sub-bab per modul + Uji Pemahaman Interaktif Modul 1 & 2 + Bonus Kecepatan & Ketepatan Sesi Utuh)
  const calcModule = (key, sec, progInfo, drillWrong, sectionsMetric, sectionWrongsRaw) => {
    const rawSections = Math.min(4, Math.max(0, Number(sectionsMetric || 0), Number(progInfo?.sectionsDone || 0)));
    const isCompleted = Boolean(progInfo?.completed || rawSections >= 4 || metrics[`${key}_locked`]);
    const sectionsDone = isCompleted ? 4 : rawSections;
    const hasInteractiveDrill = key === 'modul1' || key === 'modul2';
    const drillSolved = hasInteractiveDrill && Boolean(metrics[`${key}_drill_solved`] || progInfo?.drillSolved);
    const drillWrongCount = hasInteractiveDrill ? Math.max(0, Math.round(Number(drillWrong || 0))) : 0;

    const fromMetricsMap = parseSectionWrongsMap(sectionWrongsRaw);
    const fromProgMap = parseSectionWrongsMap(progInfo?.sectionWrongs);
    const sectionWrongs = {
      0: Math.max(fromMetricsMap[0], fromProgMap[0]),
      1: Math.max(fromMetricsMap[1], fromProgMap[1]),
      2: Math.max(fromMetricsMap[2], fromProgMap[2]),
      3: Math.max(fromMetricsMap[3], fromProgMap[3])
    };

    const mapWrongSum = sectionWrongs[0] + sectionWrongs[1] + sectionWrongs[2] + sectionWrongs[3];
    const aggregateQuizWrong = Math.max(
      0,
      hasInteractiveDrill ? 0 : Math.round(Number(drillWrong || 0)),
      Math.round(Number(progInfo?.wrongAttempts || 0))
    );

    if (aggregateQuizWrong > mapWrongSum) {
      const targetIdx = sectionsDone > 0 ? Math.min(3, sectionsDone - 1) : 0;
      sectionWrongs[targetIdx] += (aggregateQuizWrong - mapWrongSum);
    }

    const sectionWrongSum = sectionWrongs[0] + sectionWrongs[1] + sectionWrongs[2] + sectionWrongs[3];
    const totalWrong = sectionWrongSum + drillWrongCount;

    let partAccuracyXp = 0;
    let firstTryCount = 0;
    const partBreakdowns = [];
    for (let idx = 0; idx < sectionsDone; idx++) {
      const w = sectionWrongs[idx] || 0;
      const xp = computePartAccuracyXp('modul', w);
      partAccuracyXp += xp;
      if (w === 0) firstTryCount += 1;
      partBreakdowns.push({ part: idx + 1, wrongAttempts: w, xp });
    }

    // Uji Pemahaman Interaktif (Modul 1: TCP Three-Way Handshake, Modul 2: Kalkulator Rumus 2^n - 2)
    const drillXp = drillSolved ? computePartAccuracyXp('modul', drillWrongCount) : 0;
    partAccuracyXp += drillXp;

    const speed = computeSessionSpeedBonus(key, sec, totalWrong, isCompleted);
    const totalXp = partAccuracyXp + speed.speedBonusXp;

    return {
      key,
      completed: isCompleted,
      sectionsDone,
      drillSolved,
      drillWrong: drillWrongCount,
      drillXp,
      seconds: sec,
      durationFormatted: formatDurationMmSs(sec),
      isRushed: speed.isRushed,
      wrongAttempts: totalWrong,
      sectionWrongs,
      firstTryCount,
      partBreakdowns,
      partAccuracyXp,
      accuracyXp: partAccuracyXp,
      baseSpeedXp: speed.baseSpeedXp,
      accuracyMultiplier: speed.accuracyMultiplier,
      speedBonusXp: speed.speedBonusXp,
      timeXp: speed.speedBonusXp,
      totalXp
    };
  };

  const modul1 = calcModule(
    'modul1',
    m1Sec,
    moduleProgress['modul-1'],
    metrics.modul1_drill_wrong,
    metrics.modul1_sections_done,
    metrics.modul1_section_wrongs
  );
  const modul2 = calcModule(
    'modul2',
    m2Sec,
    moduleProgress['modul-2'],
    metrics.modul2_drill_wrong,
    metrics.modul2_sections_done,
    metrics.modul2_section_wrongs
  );
  const modul3 = calcModule(
    'modul3',
    m3Sec,
    moduleProgress['modul-3'],
    metrics.modul3_drill_wrong,
    metrics.modul3_sections_done,
    metrics.modul3_section_wrongs
  );

  // 2. Latihan Praktik LAPS 1 & 2 (4 tahap per praktik + Bonus Kecepatan & Ketepatan Sesi Utuh)
  const calcPractice = (key, missionSlug, sec) => {
    const allMissionRows = lapsLogs.filter((r) => r.mission_slug === missionSlug);
    const uniqueAllStages = new Map();
    const uniqueCompletedStages = new Map();

    allMissionRows.forEach((r) => {
      const stNum = Number(r.step_number);
      if (stNum >= 1 && stNum <= 4) {
        uniqueAllStages.set(stNum, r);
        if (Boolean(r.is_completed)) {
          uniqueCompletedStages.set(stNum, r);
        }
      }
    });

    const completedStages = Array.from(uniqueCompletedStages.values());
    const completedCount = Math.min(4, completedStages.length);
    const isCompleted = completedCount >= 4 || Boolean(metrics[`${key}_locked`]);
    const effectiveStages = isCompleted ? 4 : completedCount;

    let partAccuracyXp = 0;
    let totalWrong = 0;
    let firstTryCount = 0;
    const partBreakdowns = [];

    // Hitung total salah lintas tahap pada sesi ini
    uniqueAllStages.forEach((st) => {
      totalWrong += Math.max(0, Math.round(Number(st.wrong_attempts || 0)));
    });

    if (completedStages.length > 0) {
      completedStages.slice(0, 4).forEach((st) => {
        const w = Math.max(0, Math.round(Number(st.wrong_attempts || 0)));
        const xp = computePartAccuracyXp('praktik', w);
        partAccuracyXp += xp;
        if (w === 0) firstTryCount += 1;
        partBreakdowns.push({ part: Number(st.step_number), wrongAttempts: w, xp });
      });
      if (isCompleted && completedStages.length < 4) {
        const missing = 4 - completedStages.length;
        partAccuracyXp += missing * PART_ACCURACY_CONFIG.praktik.base;
        firstTryCount += missing;
      }
    } else if (isCompleted) {
      partAccuracyXp = 4 * PART_ACCURACY_CONFIG.praktik.base;
      firstTryCount = 4;
    }

    const speed = computeSessionSpeedBonus(key, sec, totalWrong, isCompleted);
    const totalXp = partAccuracyXp + speed.speedBonusXp;

    return {
      key,
      missionSlug,
      completed: isCompleted,
      stagesDone: effectiveStages,
      seconds: sec,
      durationFormatted: formatDurationMmSs(sec),
      isRushed: speed.isRushed,
      wrongAttempts: totalWrong,
      firstTryCount,
      partBreakdowns,
      partAccuracyXp,
      accuracyXp: partAccuracyXp,
      baseSpeedXp: speed.baseSpeedXp,
      accuracyMultiplier: speed.accuracyMultiplier,
      speedBonusXp: speed.speedBonusXp,
      timeXp: speed.speedBonusXp,
      totalXp
    };
  };

  const praktik1 = calcPractice('praktik1', 'modul-1', p1Sec);
  const praktik2 = calcPractice('praktik2', 'modul-2', p2Sec);

  // 3. Challenge CTF: Follow the Leader (4 tahap + Bonus Kecepatan & Ketepatan Sesi + Bonus Strategi CTF)
  const allCtfRows = lapsLogs.filter((r) => r.mission_slug === 'ctf-wireshark');
  const ctfAllStageMap = new Map();
  const ctfCompletedMap = new Map();
  allCtfRows.forEach((r) => {
    const stNum = Number(r.step_number);
    if (stNum >= 1 && stNum <= 4) {
      ctfAllStageMap.set(stNum, r);
      if (Boolean(r.is_completed)) {
        ctfCompletedMap.set(stNum, r);
      }
    }
  });

  const ctfCompletedList = Array.from(ctfCompletedMap.values());
  const ctfStagesDone = Math.min(4, ctfCompletedList.length);
  const ctfCompleted = ctfStagesDone >= 4 || Boolean(metrics.ctf_locked) || Boolean(ctfTelemetry?.completed);
  const effectiveCtfStages = ctfCompleted ? 4 : ctfStagesDone;

  let ctfPartAccuracyXp = 0;
  let ctfWrongTotal = 0;
  let ctfFirstTryCount = 0;
  const ctfPartBreakdowns = [];

  ctfAllStageMap.forEach((st) => {
    ctfWrongTotal += Math.max(0, Math.round(Number(st.wrong_attempts || 0)));
  });

  ctfCompletedList.slice(0, 4).forEach((st) => {
    const w = Math.max(0, Math.round(Number(st.wrong_attempts || 0)));
    const xp = computePartAccuracyXp('ctf', w);
    ctfPartAccuracyXp += xp;
    if (w === 0) ctfFirstTryCount += 1;
    ctfPartBreakdowns.push({ part: Number(st.step_number), wrongAttempts: w, xp });
  });
  if (ctfCompleted && ctfCompletedList.length < 4) {
    const missing = 4 - ctfCompletedList.length;
    ctfPartAccuracyXp += missing * PART_ACCURACY_CONFIG.ctf.base;
    ctfFirstTryCount += missing;
  }

  const stage2Rec = ctfCompletedMap.get(2) || ctfAllStageMap.get(2);
  const hasStrategyContext = ctfCompleted || Boolean(ctfCompletedMap.get(2)) || Boolean(ctfTelemetry?.efficiency_tier || ctfTelemetry?.efficiencyTier);
  const efficiencyResolved = hasStrategyContext
    ? resolveCtfEfficiencyTier(
        ctfTelemetry?.efficiency_tier || ctfTelemetry?.efficiencyTier,
        ctfTelemetry?.used_follow_tcp_stream || ctfTelemetry?.usedFollowTcpStream,
        stage2Rec?.technical_answer || ''
      )
    : { tier: '', xp: 0, label: ctfStagesDone > 0 ? `${ctfStagesDone}/4 Tahap` : 'Belum Mulai' };

  const ctfStrategyXp = ctfCompleted ? efficiencyResolved.xp : 0;
  const ctfSpeed = computeSessionSpeedBonus('ctf', ctfSec, ctfWrongTotal, ctfCompleted);

  const ctf = {
    key: 'ctf',
    completed: ctfCompleted,
    stagesDone: effectiveCtfStages,
    seconds: ctfSec,
    durationFormatted: formatDurationMmSs(ctfSec),
    isRushed: ctfSpeed.isRushed,
    wrongAttempts: ctfWrongTotal,
    firstTryCount: ctfFirstTryCount,
    partBreakdowns: ctfPartBreakdowns,
    partAccuracyXp: ctfPartAccuracyXp,
    accuracyXp: ctfPartAccuracyXp,
    baseSpeedXp: ctfSpeed.baseSpeedXp,
    accuracyMultiplier: ctfSpeed.accuracyMultiplier,
    speedBonusXp: ctfSpeed.speedBonusXp,
    timeXp: ctfSpeed.speedBonusXp,
    strategyXp: ctfStrategyXp,
    efficiencyXp: ctfStrategyXp,
    efficiencyLabel: efficiencyResolved.label,
    efficiencyTier: efficiencyResolved.tier,
    totalXp: ctfPartAccuracyXp + ctfSpeed.speedBonusXp + ctfStrategyXp
  };

  // Totals & Aggregations (Tanpa Plafon)
  const moduleXpTotal = modul1.totalXp + modul2.totalXp + modul3.totalXp;
  const practiceXpTotal = praktik1.totalXp + praktik2.totalXp;
  const ctfXpTotal = ctf.totalXp;
  const totalXp = moduleXpTotal + practiceXpTotal + ctfXpTotal;

  const partAccuracyXpTotal =
    modul1.partAccuracyXp +
    modul2.partAccuracyXp +
    modul3.partAccuracyXp +
    praktik1.partAccuracyXp +
    praktik2.partAccuracyXp +
    ctf.partAccuracyXp;

  const speedBonusXpTotal =
    modul1.speedBonusXp +
    modul2.speedBonusXp +
    modul3.speedBonusXp +
    praktik1.speedBonusXp +
    praktik2.speedBonusXp +
    ctf.speedBonusXp;

  const totalWrongAttempts =
    modul1.wrongAttempts +
    modul2.wrongAttempts +
    modul3.wrongAttempts +
    praktik1.wrongAttempts +
    praktik2.wrongAttempts +
    ctf.wrongAttempts;

  const totalDurationSeconds = m1Sec + m2Sec + m3Sec + p1Sec + p2Sec + ctfSec;

  const totalCompletedParts =
    modul1.sectionsDone +
    modul2.sectionsDone +
    modul3.sectionsDone +
    praktik1.stagesDone +
    praktik2.stagesDone +
    ctf.stagesDone;

  const totalFirstTryParts =
    modul1.firstTryCount +
    modul2.firstTryCount +
    modul3.firstTryCount +
    praktik1.firstTryCount +
    praktik2.firstTryCount +
    ctf.firstTryCount;

  const modulesCompletedCount = [modul1.completed, modul2.completed, modul3.completed].filter(Boolean).length;
  const firstTryAccuracy = totalCompletedParts > 0
    ? Math.round((totalFirstTryParts / totalCompletedParts) * 100)
    : 0;

  const rushedSessions = [modul1, modul2, modul3, praktik1, praktik2, ctf]
    .filter((s) => s.isRushed)
    .map((s) => s.key);

  return {
    totalXp,
    moduleXp: moduleXpTotal,
    practiceXp: practiceXpTotal,
    ctfXp: ctfXpTotal,
    totalWrongAttempts,
    factors: {
      partAccuracyXp: partAccuracyXpTotal,
      speedBonusXp: speedBonusXpTotal,
      strategyXp: ctf.strategyXp,
      // Backward-compatible aliases
      accuracyXp: partAccuracyXpTotal,
      timeBonusXp: speedBonusXpTotal,
      efficiencyXp: ctf.strategyXp
    },
    durations: {
      modul1_seconds: m1Sec,
      modul2_seconds: m2Sec,
      modul3_seconds: m3Sec,
      praktik1_seconds: p1Sec,
      praktik2_seconds: p2Sec,
      ctf_seconds: ctfSec,
      total_seconds: totalDurationSeconds,
      totalFormatted: formatDurationMmSs(totalDurationSeconds)
    },
    sessions: {
      modul1,
      modul2,
      modul3,
      praktik1,
      praktik2,
      ctf
    },
    rushedSessions,
    hasRushedIndication: rushedSessions.length > 0,
    modulesCompleted: modulesCompletedCount,
    practiceStagesDone: praktik1.stagesDone + praktik2.stagesDone,
    ctfStagesDone: ctf.stagesDone,
    ctfCompleted: ctf.completed,
    ctfEfficiencyLabel: ctf.efficiencyLabel,
    ctfEfficiencyTier: ctf.efficiencyTier,
    firstTryAccuracy
  };
}
