import bot from "#~/index.js";
import ProfileEvent from "#models/core/profileEvent.js";

export default new ProfileEvent<"tick">({
  callback: async () => {
    // do something
  },
  onError(e) {
    bot.logger.error("TickProfile", "Error with tickProfile event", e);
  },
});
