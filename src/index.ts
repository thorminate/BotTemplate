#!/usr/bin/env node

import readline from "readline/promises";
import { appendFileSync, existsSync, writeFileSync } from "fs";
import { config as dotenv } from "@dotenvx/dotenvx";
import { magenta, green } from "ansis";
import Bot from "#~/bot.js";
import Logger from "#utils/log.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  history: ["exit"],
  historySize: 10,
  prompt: `${magenta("Bot")} ${green(">>")} `,
});

const logger = new Logger(rl);

if (!existsSync("./.env")) {
  const log = logger.for("BotSetupWizard");

  log.warn(".env file not found, starting setup wizard...");

  const token = await rl.question("Enter your token: ");
  writeFileSync("./.env", `TOKEN="${token}"`);

  const mongodbUri = await rl.question("Enter your MongoDB URI: ");
  appendFileSync("./.env", `\nMONGODB_URI="${mongodbUri}"`);

  const profileRoleId = await rl.question(
    "What ID does the profile role have? ",
  );
  appendFileSync("./.env", `\nPROFILE_ROLE="${profileRoleId}"`);

  log.info("Setup wizard complete!");
}

const dotenvx = dotenv({
  quiet: true,
});

logger.info(
  "Dotenvx",
  `Injecting env (${Object.keys(dotenvx.parsed ?? {}).length}) from .env`,
);

const bot = new Bot(rl, logger);

export default bot;
