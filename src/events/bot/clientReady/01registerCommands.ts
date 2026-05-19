import BotEvent from "#core/botEvent.js";
import Bot from "#~/bot.js";
import crypto from "crypto";

async function getApplicationCommands(bot: Bot, guildId?: string) {
  if (!guildId) {
    const app = await bot.application?.fetch();
    if (!app) throw new Error("Unable to fetch application");
    return app.commands;
  }

  const guild = await bot.guilds.fetch(guildId);
  return guild.commands;
}

export default new BotEvent<"ready">({
  callback: async ({ bot }) => {
    const log = bot.logger.for("CommandRegistrant");
    log.info("Checking commands...");

    const payload = (await bot.commands.getAll())
      .filter((c) => !c.deleted)
      .map((c) => c.data.toJSON())
      .sort((a, b) => a.name.localeCompare(b.name));

    const hash = crypto
      .createHash("sha256")
      .update(JSON.stringify(payload))
      .digest("hex");

    if (bot.state.lastCommandDeployHash === hash) {
      log.info("Commands A-OK!");
      return;
    }

    log.info(
      "Commands changed, re-registering...",
      "Previous hash:",
      bot.state.lastCommandDeployHash,
      "New hash:",
      hash,
    );

    const applicationCommands = await getApplicationCommands(bot, bot.guildId);

    await applicationCommands.set(payload);

    bot.state.lastCommandDeployHash = hash;
    log.info("Commands A-OK!");
  },

  onError: async (e, { bot }) => {
    bot.logger.error("CommandRegistrant", "CommandRegistrant Error", e);
  },
});
