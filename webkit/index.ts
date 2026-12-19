/**
 * Key Prices, store side.
 *
 * Millennium injects this module into every Steam web page. It only acts on the
 * page of a game and on wishlists.
 */

import { Offer, unwrap } from '../shared/offer';
import { BADGE, createBadge } from './badge';

async function getOffer(appid: number, name: string): Promise<Offer | null> {
	const raw = await frontend.getOffer(appid, name, (document.documentElement.lang || 'en').slice(0, 2));
	return unwrap(raw);
}

/** Steam's lowest price for the game itself: bundles and the list of DLC are left out. */
function storePrice(area: Element): string {
	let best = { cents: Infinity, text: '' };
	for (const el of Array.from(area.querySelectorAll<HTMLElement>('[data-price-final]'))) {
		if (el.closest('[data-ds-bundleid], .game_area_dlc_section')) continue;
		const cents = Number(el.dataset.priceFinal);
		const text = (el.querySelector('.discount_final_price') ?? el).textContent?.trim() ?? '';
		if (cents > 0 && cents < best.cents) best = { cents, text };
	}
	return best.text;
}

async function gamePage(appid: number) {
	const area = document.querySelector('#game_area_purchase');
	const name = document.querySelector('#appHubAppName')?.textContent?.trim();
	if (!area || !name) return;
	const offer = await getOffer(appid, name);
	if (offer && !area.querySelector('.' + BADGE)) area.prepend(createBadge(offer, appid, storePrice(area), 'large'));
}

/** The card: smallest ancestor of a game link that also holds another game link and a button. */
function cardOf(link: Element): HTMLElement | null {
	for (let el = link.parentElement; el && el !== document.body; el = el.parentElement) {
		if (el.querySelectorAll('a[href*="/app/"]').length >= 2 && el.querySelector('button')) return el;
	}
	return null;
}

/** The list only keeps the visible cards in the page: each is handled as it appears. */
async function card(el: HTMLElement) {
	const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('a[href*="/app/"]')).filter((a) => a.textContent?.trim());
	const title = links[0];
	const price = links.at(-1);
	const appid = Number(title?.href.match(/\/app\/(\d+)/)?.[1]);
	// No price on the card: the game is not out yet, or no longer sold.
	if (!appid || !price || price === title) return;
	const old = el.querySelector<HTMLElement>('.' + BADGE);
	if (old && Number(old.dataset.appid) !== appid) old.remove();
	if (el.dataset.keyPrices === String(appid)) return;
	el.dataset.keyPrices = String(appid);

	const offer = await getOffer(appid, title.textContent!.trim()).catch(() => null);
	if (!offer || !price.isConnected || el.dataset.keyPrices !== String(appid) || el.querySelector('.' + BADGE)) return;
	const text = price.querySelector('[aria-label]') ? lastPrice(price) : price.textContent!;
	price.parentElement!.before(createBadge(offer, appid, text, 'small'));
}

/** The price to pay: the last one in the link, after the discount and the old price. */
function lastPrice(link: Element): string {
	const leaves = Array.from(link.querySelectorAll('*')).filter((e) => !e.children.length && /\d/.test(e.textContent ?? ''));
	return leaves.at(-1)?.textContent ?? '';
}

function wishlist() {
	let scheduled = false;
	const scan = () => {
		scheduled = false;
		const cards = new Set(Array.from(document.querySelectorAll('a[href*="/app/"]')).map(cardOf));
		for (const el of cards) if (el) void card(el);
	};
	new MutationObserver(() => {
		if (scheduled) return;
		scheduled = true;
		requestAnimationFrame(scan);
	}).observe(document.body, { childList: true, subtree: true });
	scan();
}

export default async function main() {
	const game = location.pathname.match(/^\/app\/(\d+)/);
	if (game) await gamePage(Number(game[1]));
	else if (/^\/wishlist\//.test(location.pathname)) wishlist();
}
