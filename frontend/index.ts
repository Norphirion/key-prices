/**
 * Key Prices, Steam client side.
 *
 * The wishlist page may only talk to a short list of sites, so the shop is
 * asked from here, for store pages too: one memory and one queue for both.
 */

import { definePlugin } from 'millennium';
import { Offer, readOffer } from '../shared/offer';

const SHOP = 'https://www.instant-gaming.com/ext_api/';
const KEEP = 60 * 60_000;
const PAUSE = 15 * 60_000;
const AT_ONCE = 4;

const memory = new Map<string, { until: number; offer: Promise<Offer | null> }>();
const waiting: (() => void)[] = [];
let running = 0;
let pausedUntil = 0;

async function ask(params: Record<string, string>): Promise<any> {
	if (running >= AT_ONCE) await new Promise<void>((resolve) => waiting.push(resolve));
	else running++;
	try {
		if (Date.now() < pausedUntil) throw new Error('paused');
		const query = new URLSearchParams({ process: 'find_game', platform: 'pc', type: 'steam', region: '', steamappid: '', name: '', ...params });
		const response = await fetch(`${SHOP}?${query}`, { credentials: 'omit', signal: AbortSignal.timeout(12_000) });
		if (!response.ok) {
			// Refused or overloaded: leave the shop alone for a while.
			pausedUntil = Date.now() + PAUSE;
			throw new Error(`HTTP ${response.status}`);
		}
		return await response.json();
	} finally {
		// The place goes straight to the next in line, if any.
		const next = waiting.shift();
		if (next) next(); else running--;
	}
}

/** The shop knows few games by app id, and finds none when given both: name first, app id next. */
async function find(appid: number, name: string, isolang: string): Promise<Offer | null> {
	const byName = await ask({ name, isolang });
	if (byName?.success) {
		const offer = readOffer(byName, name);
		if (offer) return offer;
	}
	return readOffer(await ask({ steamappid: String(appid), isolang }));
}

/**
 * The shop's offer for a game, as JSON; "null" when there is none.
 * @ffi
 */
export async function getOffer(appid: number, name: string, isolang: string): Promise<string> {
	const key = `${appid}|${isolang}`;
	let entry = memory.get(key);
	if (!entry || entry.until < Date.now()) {
		entry = { until: Date.now() + KEEP, offer: find(appid, name, isolang) };
		memory.set(key, entry);
		// A failure is not an answer: ask again next time.
		entry.offer.catch(() => memory.delete(key));
	}
	return JSON.stringify(await entry.offer.catch(() => null));
}

export default definePlugin(() => ({
	icon: (window as any).SP_REACT.createElement('span', null, '🔑'),
}));
