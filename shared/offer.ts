/** What both sides share: reading a shop's answer, and comparing prices. */

export interface Offer {
	/** As the shop shows it on the game's page and in the cart. */
	price: number;
	/** Currency symbol, as the shop shows it. */
	symbol: string;
	url: string;
	/** Region in the shop's address ("europe"), when the key is not a global one. */
	region: string;
}

const SHOP_HOST = 'www.instant-gaming.com';

/** A name reduced to its letters and digits, whatever the script. */
export function plainName(name: string): string {
	return name.replace(/[™®©]/g, '').normalize('NFD').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
}

/** The currency symbol of a price text: "7.29&nbsp;€" gives "€". */
export function symbolOf(text: string): string {
	return text.replace(/&nbsp;/g, ' ').replace(/&euro;/g, '€').replace(/&pound;/g, '£').replace(/&#?\w+;/g, '').replace(/[\d\s.,'-]/g, '');
}

/** A price as Steam writes it: "2,99€", "$1,299.99", "1 299,00 zł". Null when there is none. */
export function parsePrice(text: string): { value: number; symbol: string } | null {
	const digits = text.match(/\d[\d\s.,]*/)?.[0].replace(/\s/g, '').replace(/[.,]$/, '');
	if (!digits) return null;
	const cents = digits.match(/([.,])(\d{2}|--)$/);
	const whole = (cents ? digits.slice(0, cents.index) : digits).replace(/[.,]/g, '');
	const value = Number(whole + '.' + (cents ? cents[2] : '0'));
	return Number.isFinite(value) ? { value, symbol: symbolOf(text) } : null;
}

/**
 * The offer in the shop's answer, or null when there is nothing worth showing:
 * unknown game, another game, no stock, no price, or not a Steam key.
 * @param name the game looked for; leave out when the shop was asked by app id.
 */
export function readOffer(answer: any, name?: string): Offer | null {
	if (!answer?.success || answer.in_stock !== true) return null;
	if (name !== undefined && (!plainName(name) || plainName(String(answer.name)) !== plainName(name))) return null;
	const price = Number(answer.price);
	const symbol = symbolOf(String(answer.cur_price ?? ''));
	if (!(price > 0) || !symbol) return null;
	let url: URL;
	try { url = new URL(answer.url); } catch { return null; }
	if (url.protocol !== 'https:' || url.hostname !== SHOP_HOST) return null;
	const store = url.pathname.match(/-steam(?:-([a-z-]+))?\/?$/);
	if (!store) return null;
	return { price, symbol, url: url.origin + url.pathname, region: (store[1] ?? '').replace(/-/g, ' ') };
}

/** Difference with Steam in percent: -67 is 67% cheaper. Null when the currencies differ. */
export function difference(offer: Offer, steam: { value: number; symbol: string } | null): number | null {
	if (!steam || !(steam.value > 0) || steam.symbol !== offer.symbol) return null;
	return Math.round((offer.price / steam.value - 1) * 100);
}

/**
 * The offer in the Steam client's reply: JSON text, bare or wrapped by
 * Millennium as { type: 'string', value: '<json>' }. Null for anything else.
 */
export function unwrap(raw: unknown): Offer | null {
	const inner = raw && typeof raw === 'object' && 'value' in raw ? raw.value : raw;
	const offer = typeof inner === 'string' ? JSON.parse(inner) : inner;
	return offer && typeof offer.price === 'number' && typeof offer.symbol === 'string' && typeof offer.url === 'string' ? offer : null;
}
