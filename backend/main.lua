-- Key Prices, Lua backend. Nothing to do here: prices are read by the Steam
-- client side (frontend/index.ts) and shown by the store side (webkit/).

local logger     = require("logger")
local millennium = require("millennium")

return {
    on_load = function()
        logger:info("Key Prices loaded, Millennium " .. millennium.version())
        millennium.ready()
    end,
    on_unload = function()
        logger:info("Key Prices unloaded")
    end,
}
