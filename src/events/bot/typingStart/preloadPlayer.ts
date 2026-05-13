import BotEvent from "#core/botEvent.js";

export default new BotEvent<"typingStart">({
  async callback({ bot, args: [typeContext] }) {
    const profileId = typeContext.user.id;
    await bot.profiles.preload(profileId);
  },

  onError(e, { bot }) {
    bot.logger.error("PreloadProfile", "Error with preloadProfile event", e);
  },
});
