import { Client, ClientEvents, GatewayIntentBits, Partials } from "discord.js";
import readline from "readline/promises";
import Logger from "#utils/log.js";
import mongoose from "mongoose";
import { readFileSync } from "fs";
import eventManager from "#handlers/eventHandler.js";
import ButtonManager from "#managers/buttonManager.js";
import CommandManager from "#managers/commandManager.js";
import ChannelSelectMenuManager from "#managers/channelSelectMenuManager.js";
import MentionableSelectMenuManager from "#managers/mentionableSelectMenuManager.js";
import ModalManager from "#managers/modalManager.js";
import RoleSelectMenuManager from "#managers/roleSelectMenuManager.js";
import StringSelectMenuManager from "#managers/stringSelectMenuManager.js";
import UserSelectMenuManager from "#managers/userSelectMenuManager.js";
import ProfileManager from "#managers/profileManager.js";
import { IPackageJson } from "package-json-type";
import BotCLI from "#core/cli.js";
import config from "#~/config.js";
import Time from "./models/core/time.js";
import PersistentState from "./models/core/persistentState.js";
import UserContextMenuManager from "./managers/userContextMenuManager.js";
import MessageContextMenuManager from "./managers/messageContextMenuManager.js";

export type BotEvents = ClientEvents & {
  tick: [time: Time];
};

export default class Bot extends Client {
  rl: readline.Interface;
  db = mongoose;

  guildId: string = "";
  profileRoleId: string = "";
  masterRoleId: string = "";
  packageJson: IPackageJson = JSON.parse(
    readFileSync("./package.json").toString(),
  );

  ticker!: NodeJS.Timeout;

  profiles = new ProfileManager(this);
  buttons = new ButtonManager(this);
  channelSelectMenus = new ChannelSelectMenuManager(this);
  commands = new CommandManager(this);
  mentionableSelectMenus = new MentionableSelectMenuManager(this);
  modals = new ModalManager(this);
  roleSelectMenus = new RoleSelectMenuManager(this);
  stringSelectMenus = new StringSelectMenuManager(this);
  userSelectMenus = new UserSelectMenuManager(this);
  userContextMenus = new UserContextMenuManager(this);
  messageContextMenus = new MessageContextMenuManager(this);
  cli = new BotCLI(this);
  state = new PersistentState();
  config = config;

  logger: Logger;

  private _readyPromise: Promise<void> | null = null;
  get ready() {
    return this._readyPromise || Promise.resolve();
  }

  get time() {
    return this.state.time;
  }

  tick() {
    this.time.addTime(1);

    this.emit("tick", this.time);
  }

  async exit(code: number = 0) {
    this.logger.warn("Process", "Shutting down...");
    this.logger.setShouldReprompt(false);
    try {
      await this.fullSave();
      if (this.user) {
        this.user.setPresence({ status: "invisible" });
      }
      await this.destroy();
      process.exit(code); // Exit with the provided code
    } catch (e) {
      this.logger.error("Process", "Failed to shutdown", e);
      process.exit(1); // Exit with error code
    }
  }

  reloadEnvironmentVars() {
    this.guildId = process.env.GUILD_ID || "";
  }

  async saveProfiles() {
    const allProfiles = await this.profiles.getAll(false);

    for (const profile of allProfiles) {
      const diff = Date.now() - profile.lastAccessed!;

      // if the profile has not been accessed within the alloted tick, unload the profile from the cache
      if (diff > this.config.tickRate) {
        await profile.commit(false);
        this.profiles.release(profile.id);
      } else {
        await profile.commit();
      }
    }
  }

  async fullSave() {
    await this.saveProfiles();
    await this.state.save();
  }

  async makeAllCaches(shouldInitCLI = false, shouldClear = false) {
    const log = this.logger.for("CacheOrchestrator");
    try {
      if (shouldClear) {
        const clearCLI = () => {
          this.cli.cache.clear();
          this.rl.removeAllListeners("line");
        };

        this.buttons.empty();
        this.channelSelectMenus.empty();
        this.commands.empty();
        this.mentionableSelectMenus.empty();
        this.modals.empty();
        this.profiles.empty();
        this.roleSelectMenus.empty();
        this.stringSelectMenus.empty();
        this.userSelectMenus.empty();
        this.userContextMenus.empty();
        this.messageContextMenus.empty();

        if (shouldInitCLI) clearCLI();
      }

      await Promise.all([
        this.buttons.loadAll(),
        this.channelSelectMenus.loadAll(),
        this.commands.loadAll(),
        this.mentionableSelectMenus.loadAll(),
        this.modals.loadAll(),
        this.roleSelectMenus.loadAll(),
        this.stringSelectMenus.loadAll(),
        this.userSelectMenus.loadAll(),
        this.userContextMenus.loadAll(),
        this.messageContextMenus.loadAll(),
        shouldInitCLI ? this.cli.init() : null,
      ]);

      this.profiles.markReady();
    } catch (e) {
      log.error("Failed to make all caches", e);
    }
  }

  reloadTicker(rate: number) {
    if (this.ticker) clearInterval(this.ticker);
    this.ticker = setInterval(() => {
      this.tick();
    }, rate);
  }

  async refreshCaches() {
    await this.makeAllCaches(true, true);
  }

  constructor(rl: readline.Interface, logger: Logger) {
    const log = logger.for("BotConstructor");

    log.info("Starting boot-up sequence...");

    super({
      presence: {
        status: "online",
        afk: false,
      },
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildModeration,
        GatewayIntentBits.GuildExpressions,
        GatewayIntentBits.GuildIntegrations,
        GatewayIntentBits.GuildWebhooks,
        GatewayIntentBits.GuildInvites,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMessageReactions,
        GatewayIntentBits.GuildMessageTyping,
        GatewayIntentBits.DirectMessages,
        GatewayIntentBits.DirectMessageReactions,
        GatewayIntentBits.DirectMessageTyping,
        GatewayIntentBits.GuildScheduledEvents,
        GatewayIntentBits.AutoModerationConfiguration,
        GatewayIntentBits.AutoModerationExecution,
        GatewayIntentBits.GuildMessagePolls,
        GatewayIntentBits.DirectMessagePolls,
        GatewayIntentBits.GuildMembers,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildPresences,
      ],
      partials: [
        Partials.Channel,
        Partials.GuildMember,
        Partials.GuildScheduledEvent,
        Partials.Message,
        Partials.Reaction,
        Partials.User,
        Partials.ThreadMember,
      ],
    });

    this.logger = logger;
    this.config = config;
    this.rl = rl;

    this.reloadEnvironmentVars();

    const mdbUri = process.env.MONGODB_URI;
    const dscToken = process.env.DISCORD_TOKEN;

    this._readyPromise = (async () => {
      try {
        if (!dscToken || !mdbUri) {
          log.fatal("Missing token(s)", {
            discordToken: dscToken,
            mongodbUri: mdbUri,
          });
          return;
        }

        await this.cli.init();

        await eventManager(this).then(() => {
          this.logger.info("EventDistributor", "Event handler initialized.");
        });

        await Promise.all([
          mongoose.connect(mdbUri),
          this.login(dscToken),
        ]).then(([db]) => {
          this.logger.info(
            "NetworkingHandler",
            "Established connection to external services.",
          );
          this.db = db;
          process.on("SIGINT", async () => {
            await mongoose.connection.close();
          });
        });

        this.state = await PersistentState.fetch();

        await this.makeAllCaches();
      } catch (e) {
        log.fatal("Failed to start Bot", e);
        await this.exit(1);
      }
    })();

    this.reloadTicker(this.config.tickRate);
  }

  override on<Event extends keyof BotEvents>(
    event: Event,
    listener: (...args: BotEvents[Event]) => void,
  ): this {
    super.on(event as string, listener);
    return this;
  }

  override once<Event extends keyof BotEvents>(
    event: Event,
    listener: (...args: BotEvents[Event]) => void,
  ): this {
    super.once(event as string, listener);
    return this;
  }

  override emit<Event extends keyof BotEvents>(
    event: Event,
    ...args: BotEvents[Event]
  ): boolean {
    return super.emit(event as string, ...args);
  }

  override off<Event extends keyof BotEvents>(
    event: Event,
    listener: (...args: BotEvents[Event]) => void,
  ): this {
    super.off(event as string, listener);
    return this;
  }

  override removeAllListeners<Event extends keyof BotEvents>(
    event?: Event,
  ): this {
    super.removeAllListeners(event as string);
    return this;
  }
}
