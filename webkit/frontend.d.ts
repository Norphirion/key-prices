/** Functions of frontend/index.ts marked `@ffi`; Starlight routes `frontend.<name>()` to the Steam client. */
declare const frontend: {
	getOffer(appid: number, name: string, isolang: string): Promise<unknown>;
};
