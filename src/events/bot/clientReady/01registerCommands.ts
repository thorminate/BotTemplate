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

export async function registerCommands(bot: Bot): Promise<boolean> {
  const payload = [
    ...(await bot.commands.getAll()),
    ...(await bot.userContextMenus.getAll()),
    ...(await bot.messageContextMenus.getAll()),
  ]
    .filter((c) => !c.deleted)
    .map((c) => c.data.toJSON())
    .sort((a, b) => a.name.localeCompare(b.name));

  const hash = crypto
    .createHash("sha256")
    .update(JSON.stringify(payload))
    .digest("hex");

  if (bot.state.lastCommandDeployHash === hash) {
    return true;
  }

  if (!bot.guildId) {
    return false;
  }

  const applicationCommands = await getApplicationCommands(bot, bot.guildId);

  await applicationCommands.set(payload);

  bot.state.lastCommandDeployHash = hash;

  return true;
}

export default new BotEvent<"ready">({
  callback: async ({ bot }) => {
    const log = bot.logger.for("CommandRegistrant");
    log.info("Checking commands...");

    const result = await registerCommands(bot);

    if (!result) {
      log.info("No guild id found, skipping command registration.");
      return;
    }

    log.info("Commands A-OK!");
  },

  onError: async (e, { bot }) => {
    bot.logger.error("CommandRegistrant", "CommandRegistrant Error", e);
  },
});
