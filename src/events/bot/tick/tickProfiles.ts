import BotEvent from "#core/botEvent.js";

export default new BotEvent<"tick">({
  async callback({ bot, args: [time] }) {
    bot.profiles
      .array() // only ticks profiles in cache
      .forEach((profile) => profile.emit("tick", time));
    await bot.saveProfiles();
  },
  async onError(e, { bot }) {
    bot.logger.error("TickProfiles", "Error with tickProfiles event", e);
  },
});
