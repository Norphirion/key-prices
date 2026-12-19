/** Interface texts: French when Steam is in French, English otherwise. */

const en = {
	see: 'See the offer',
	same: 'same price as Steam',
	hint: 'Price shown by Instant Gaming. Check the edition, the region and the final price on their page.',
};

const fr: typeof en = {
	see: "Voir l'offre",
	same: 'même prix que Steam',
	hint: "Prix affiché par Instant Gaming. Vérifie l'édition, la région et le prix final sur leur page.",
};

export const texts = () => (document.documentElement.lang.startsWith('fr') ? fr : en);
