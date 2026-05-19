import CLICommand from "#core/cliCommand.js";

export default new CLICommand({
  name: "get",
  description: "Gets a config value.",
  options: [],
  acceptsPrimaryArg: true,
  execute: async ({ primaryArgs, bot }) => {
    const log = bot.logger.for("GetCLICommand");
    if (!primaryArgs[0]) {
      log.error("Missing argument, requires a config key");
      return;
    }
    if (primaryArgs[0] === "time") {
      log.info(
        `Got current time:\n Time: ${bot.time.currentTime}\n Day: ${bot.time.currentDay}\n Month: ${bot.time.currentMonth}\n Year: ${bot.time.currentYear}`,
      );
      return;
    }

    if (!(primaryArgs[0] in bot.config)) {
      log.error("Invalid config key");
      return;
    }

    log.info(
      `Got config value ${primaryArgs[0]}`,
      bot.config[primaryArgs[0] as keyof typeof bot.config] as unknown,
    );
  },
});
