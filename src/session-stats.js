export function getSessionDurationSeconds(session, endedAt = Date.now()) {
  if (!session.startedAt) return 0;
  return Math.max(1, Math.round((endedAt - session.startedAt) / 1000));
}

export function getChaosMeta(keysSmashed) {
  if (keysSmashed < 10) {
    return { level: 'Tiny chaos', tagline: '😎 Just getting started' };
  }
  if (keysSmashed < 30) {
    return { level: 'Happy chaos', tagline: '🚀 Warming up nicely' };
  }
  if (keysSmashed < 60) {
    return { level: 'Wild chaos', tagline: '🔥 Getting wild!' };
  }
  if (keysSmashed < 100) {
    return { level: 'Mega chaos', tagline: '⚡ Keyboard warrior!' };
  }
  return { level: 'Legendary chaos', tagline: '🏆 Absolute legend!' };
}

export function startSession(session) {
  session.keysSmashed = 0;
  session.rotationIndex = {};
  session.startedAt = Date.now();
}

export function buildReportText(session, endedAt = Date.now()) {
  const duration = getSessionDurationSeconds(session, endedAt);
  const { level, tagline } = getChaosMeta(session.keysSmashed);

  return [
    '🎉 Baby Smash Report',
    `Score: ${session.keysSmashed} keys smashed`,
    `Duration: ${duration} seconds`,
    `Chaos level: ${level}`,
    tagline,
    'babytyping.com',
  ].join('\n');
}
