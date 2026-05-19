import CLICommand from "#core/cliCommand.js";

export default new CLICommand({
  name: "exit",
  description: "Turns off the Bot.",
  options: [],
  acceptsPrimaryArg: false,
  shouldReprompt: false,
  async execute({ bot }) {
    await bot.exit();
  },
});
