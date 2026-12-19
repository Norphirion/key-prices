/** The shop's price, as shown on a store page (large) and on a wishlist card (small). */

import { Offer, difference, parsePrice } from '../shared/offer';
import { texts } from './i18n';

export const BADGE = 'key-prices-badge';

const CSS = `
.${BADGE} { display: flex; align-items: center; gap: 10px; box-sizing: border-box; color: #c6d4df; font-size: 13px; line-height: 1.2; }
.${BADGE}.large { padding: 12px 16px; margin-bottom: 14px; border-radius: 4px; background: rgba(0, 0, 0, .25); font-size: 14px; }
.${BADGE}.small { justify-content: flex-end; margin: 2px 0; font-size: 12px; }
.${BADGE} a { color: #fff !important; background: #e8590c; border-radius: 3px; padding: 6px 10px; text-decoration: none; white-space: nowrap; }
.${BADGE}.small a { padding: 2px 8px; }
.${BADGE} a:hover { background: #ff6b1a; }
.${BADGE} .shop { font-weight: 700; color: #fff; }
.${BADGE}.large .shop { margin-right: auto; }
.${BADGE} .region { text-transform: capitalize; font-weight: 400; opacity: .7; margin-left: 6px; }
.${BADGE} .diff { white-space: nowrap; opacity: .8; }
.${BADGE} .diff.cheaper { color: #beee11; opacity: 1; }
.${BADGE} .price { font-weight: 700; color: #fff; white-space: nowrap; }
`;

function installStyle() {
	if (document.getElementById(BADGE + '-style')) return;
	const style = document.createElement('style');
	style.id = BADGE + '-style';
	style.textContent = CSS;
	document.head.appendChild(style);
}

function span(className: string, text: string): HTMLElement {
	const el = document.createElement('span');
	el.className = className;
	el.textContent = text;
	return el;
}

export function createBadge(offer: Offer, appid: number, steamText: string, size: 'large' | 'small'): HTMLElement {
	installStyle();
	const t = texts();
	const steam = parsePrice(steamText);
	const write = (value: number) => {
		const amount = value.toFixed(2);
		return offer.symbol === '€' ? `${amount.replace('.', ',')}€` : `${offer.symbol}${amount}`;
	};
	const price = write(offer.price);

	const badge = document.createElement('div');
	badge.className = `${BADGE} ${size}`;
	badge.dataset.appid = String(appid);
	badge.title = t.hint;

	const shop = span('shop', 'Instant Gaming');
	if (offer.region) shop.append(span('region', offer.region));
	badge.append(shop);

	const diff = difference(offer, steam);
	if (diff !== null) badge.append(span(diff < 0 ? 'diff cheaper' : 'diff', diff === 0 ? t.same : `${diff > 0 ? '+' : ''}${diff}% vs Steam`));

	const link = document.createElement('a');
	// Opens in the player's own browser, not in Steam.
	link.href = 'steam://openurl_external/' + offer.url;
	if (size === 'large') {
		badge.append(span('price', price));
		link.textContent = t.see;
	} else {
		link.textContent = price;
	}
	// A wishlist card reacts to clicks and drags: keep ours to ourselves.
	for (const type of ['click', 'mousedown', 'pointerdown']) link.addEventListener(type, (e) => e.stopPropagation());
	badge.append(link);
	return badge;
}
