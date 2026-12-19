# Key Prices

A [Millennium](https://steambrew.app) plugin that shows the Instant Gaming price of a game next to Steam's, on store pages and in your wishlist.

## What it does

- Store page of a game: the price, the difference with Steam and a link, above the purchase options.
- Wishlist: the same on each card.
- Nothing is shown when the game is out of stock, unknown to the shop, or not sold as a Steam key.

The link opens in your own browser. There is no affiliate code. English, or French when Steam is in French.

## Good to know

- The price is the one Instant Gaming shows on its own page. Check the total before paying: taxes or fees may be added at checkout.
- Games are matched by name, then by Steam app id. Check the edition and the region on the shop's page before buying.
- The shop offers no official service for this: the plugin uses the address made for its browser extension, which may change or stop without notice.

## Installing

Requires a Millennium version that installs `.star` plugins (tested with 3.7.0 on Windows 11).

1. Download `key-prices.star` from the [latest release](https://github.com/Norphirion/key-prices/releases/latest).
2. Drop it into Millennium's plugin list, or copy it into `Steam\millennium\plugins\`.
3. In Millennium > Plugins, turn **Key Prices** on, then click **Save changes**.
4. **Quit Steam completely and start it again.** A newly enabled plugin only loads its part of Steam's interface on a full restart.

## Privacy

The name or the app id of the games you look at, and your language, are sent to `www.instant-gaming.com`. Nothing about your Steam account is. Answers are kept in memory for one hour.

## Building

```bash
npm install
npm run build
```

Quit Steam, copy `dist/key-prices.star` into `Steam\millennium\plugins\`, then start Steam again.

## License

MIT. Not affiliated with Valve or Instant Gaming.
