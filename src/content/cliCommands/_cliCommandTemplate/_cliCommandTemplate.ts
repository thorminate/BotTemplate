import CLICommand from "#core/cliCommand.js";

export default new CLICommand({
  name: "_cliCommandTemplate",
  description: "Command description.",
  options: [
    {
      name: "optionName",
      description: "Option description.",
      transform: (val) => val.slice(0, 3), // in this example, only the first three letters of the option value is passed.
    },
  ],
  acceptsPrimaryArg: true, // whether or not the command accepts a primary argument, i.e. arguments after the command name and before options

  execute: async ({ primaryArgs, bot, options }) => {
    const log = bot.logger.for("_cliCommandTemplate");

    log.info("Command", primaryArgs, options);
  },
});
