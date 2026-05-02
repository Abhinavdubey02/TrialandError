import { env } from '../config/env.js';
import { fetchLiveMatches } from '../integrations/cricket.provider.js';
import { publish } from '../queue/pubsub.js';

export function startPoller() {
  setInterval(async () => {
    try {
      const matches = await fetchLiveMatches();
      for (const m of matches) await publish('match.raw', m);
    } catch (e) { console.error('poller_error', e.message); }
  }, env.pollIntervalMs);
}
