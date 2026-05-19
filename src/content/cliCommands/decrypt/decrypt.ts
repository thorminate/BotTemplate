import run from "package-run";
import CLICommand from "#core/cliCommand.js";
import bot from "#~/index.js";

export default new CLICommand({
  name: "decrypt",
  description: "Decrypts the .env file.",
  options: [],
  acceptsPrimaryArg: false,
  async execute() {
    const log = bot.logger.for("DecryptCLICommand");
    log.info("Decrypting .env file...");

    await run({
      command: "decrypt",
      silent: true,
    });

    log.info("Done!");
  },
});
