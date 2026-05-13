import CLICommand from "#cli/cliCommand.js";

export default new CLICommand({
  name: "fetch",
  description: "Fetches data from the Bot's database.",
  options: [],
  acceptsPrimaryArg: true,
  execute: async ({ primaryArgs, bot }) => {
    const log = bot.logger.for("FetchCLICommand");
    if (!primaryArgs[0]) {
      log.error("Missing argument, requires a fetchable type (profile)");
      return;
    }
    switch (primaryArgs[0]) {
      case "profile": {
        if (!primaryArgs[1]) {
          log.error("Missing argument, requires a profile id");
          return;
        }

        log.info(
          "Fetched profile data",
          await bot.profiles.get(primaryArgs[1]),
        );
        break;
      }
    }
  },
});
