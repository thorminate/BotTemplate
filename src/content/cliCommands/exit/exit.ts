import CLICommand from "#cli/cliCommand.js";

export default new CLICommand({
  name: "exit",
  description: "Turns off the Bot.",
  options: [],
  acceptsPrimaryArg: false,
  shouldReprompt: false,
  async execute({ bot }) {
    bot.logger.warn("ExitCLICommand", "Shutting down...");
    await bot.exit();
  },
});
