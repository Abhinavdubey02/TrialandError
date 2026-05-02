import { env } from '../config/env.js';

let tick = 0;
const mock = [{ externalMatchId: 'match-1', teamA: 'IND', teamB: 'AUS', status: 'LIVE', score: '120/3', overs: '14.2' }];

export async function fetchLiveMatches() {
  if (env.provider === 'mock') {
    tick += 1;
    const balls = tick % 6;
    const over = 14 + Math.floor(tick / 6);
    return mock.map((m) => ({ ...m, overs: `${over}.${balls}`, score: `${120 + tick}/${3 + (tick % 20 === 0 ? 1 : 0)}` }));
  }
  const res = await fetch(`${env.cricketApiUrl}/currentMatches?apikey=${env.cricketApiKey}`);
  if (!res.ok) throw new Error('External API failed');
  const data = await res.json();
  return data.data.map((x) => ({
    externalMatchId: String(x.id),
    teamA: x.teamInfo?.[0]?.shortname || 'TBD',
    teamB: x.teamInfo?.[1]?.shortname || 'TBD',
    status: x.status?.includes('Live') ? 'LIVE' : 'UPCOMING',
    score: x.score?.[0]?.r ? `${x.score[0].r}/${x.score[0].w}` : '0/0',
    overs: x.score?.[0]?.o?.toString() || '0.0'
  }));
}
