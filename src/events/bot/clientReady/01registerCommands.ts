import BotEvent from "#core/botEvent.js";
import {
  ApplicationCommand,
  ApplicationCommandOption,
  ApplicationCommandOptionBase,
  ApplicationIntegrationType,
  InteractionContextType,
  Locale,
  LocalizationMap,
} from "discord.js";
import Interaction, { InteractionTypes } from "#core/interaction.js";
import Bot from "#~/bot.js";

async function getApplicationCommands(bot: Bot, guildId: string) {
  const applicationCommands = (await bot.guilds.fetch(guildId)).commands;
  await applicationCommands.fetch();
  return applicationCommands;
}

function areLocalizationsDifferent(
  existing: LocalizationMap | null | undefined,
  local: LocalizationMap | null | undefined,
): boolean {
  const existingEntries = Object.entries(existing ?? {});
  const localEntries = Object.entries(local ?? {});

  if (existingEntries.length !== localEntries.length) return true;

  for (const [locale, value] of localEntries) {
    if (existing?.[locale as Locale] !== value) return true;
  }

  return false;
}

function areArraysDifferent<T>(
  existing: T[] | null | undefined,
  local: T[] | null | undefined,
): boolean {
  const a = existing ?? [];
  const b = local ?? [];
  return a.length !== b.length || a.some((v, i) => v !== b[i]);
}

function areChoicesDifferent(
  existing: {
    name: string;
    value: string | number;
    name_localizations?: LocalizationMap;
  }[],
  local: {
    name: string;
    value: string | number;
    name_localizations?: LocalizationMap;
  }[],
): boolean {
  if (existing.length !== local.length) return true;

  for (const localChoice of local) {
    const existingChoice = existing.find((c) => c.name === localChoice.name);
    if (!existingChoice) return true;
    if (localChoice.value !== existingChoice.value) return true;
    if (
      areLocalizationsDifferent(
        localChoice.name_localizations,
        existingChoice.name_localizations,
      )
    )
      return true;
  }

  return false;
}

function areOptionsDifferent(
  existing: ApplicationCommandOption[],
  local: ApplicationCommandOption[],
): boolean {
  if (existing.length !== local.length) return true;

  for (const localOption of local) {
    const existingOption = existing.find((o) => o.name === localOption.name);
    if (!existingOption) return true;

    const l = localOption as ApplicationCommandOptionBase & {
      nameLocalizations?: LocalizationMap;
      descriptionLocalizations?: LocalizationMap;
      choices?: {
        name: string;
        value: string | number;
        name_localizations?: LocalizationMap;
      }[];
      autocomplete?: boolean;
      minValue?: number;
      maxValue?: number;
      minLength?: number;
      maxLength?: number;
      channelTypes?: number[];
    };
    const e = existingOption as typeof l;

    if (
      l.description !== e.description ||
      l.type !== e.type ||
      (l.required ?? false) !== (e.required ?? false) ||
      (l.autocomplete ?? false) !== (e.autocomplete ?? false) ||
      (l.minValue ?? null) !== (e.minValue ?? null) ||
      (l.maxValue ?? null) !== (e.maxValue ?? null) ||
      (l.minLength ?? null) !== (e.minLength ?? null) ||
      (l.maxLength ?? null) !== (e.maxLength ?? null) ||
      areLocalizationsDifferent(l.nameLocalizations, e.nameLocalizations) ||
      areLocalizationsDifferent(
        l.descriptionLocalizations,
        e.descriptionLocalizations,
      ) ||
      areArraysDifferent(l.channelTypes, e.channelTypes) ||
      areChoicesDifferent(l.choices ?? [], e.choices ?? [])
    ) {
      return true;
    }
  }

  return false;
}

function areCommandsDifferent(
  existing: ApplicationCommand,
  local: Interaction<InteractionTypes.Command, boolean, boolean>,
): boolean {
  const localJSON = local.data.toJSON();

  return (
    existing.description !== localJSON.description ||
    (existing.nsfw ?? false) !== (localJSON.nsfw ?? false) ||
    (existing.defaultMemberPermissions?.bitfield ?? null) !==
      (localJSON.default_member_permissions != null
        ? BigInt(localJSON.default_member_permissions)
        : null) ||
    areArraysDifferent(
      existing.contexts ?? null,
      (localJSON.contexts as InteractionContextType[] | undefined) ?? null,
    ) ||
    areArraysDifferent(
      existing.integrationTypes ?? null,
      (localJSON.integration_types as
        | ApplicationIntegrationType[]
        | undefined) ?? null,
    ) ||
    areLocalizationsDifferent(
      existing.nameLocalizations,
      localJSON.name_localizations,
    ) ||
    areLocalizationsDifferent(
      existing.descriptionLocalizations,
      localJSON.description_localizations,
    ) ||
    areOptionsDifferent(
      existing.options ?? [],
      local.data.options?.map((o) => o.toJSON()) ?? [],
    )
  );
}

export default new BotEvent<"ready">({
  callback: async ({ bot }) => {
    const log = bot.logger.for("CommandRegistrant");
    log.info("Registering commands...");

    const localCommands = await bot.commands.getAll();
    const applicationCommands = await getApplicationCommands(bot, bot.guildId);

    for (const localCommand of localCommands) {
      const { name } = localCommand.data.toJSON();

      if (!name) {
        log.debug(
          `Skipping command with no name: ${localCommand.data.description || "(no description)"}`,
        );
        continue;
      }

      const existingCommand = applicationCommands.cache.find(
        (cmd) => cmd.name === name,
      );

      if (existingCommand) {
        if (localCommand.deleted) {
          log.info(`Deleting command: ${name}`);
          await applicationCommands.delete(existingCommand.id);
          log.info(`Deleted command: ${name}`);
          continue;
        }

        if (areCommandsDifferent(existingCommand, localCommand)) {
          log.info(`Updating command: ${name}`);
          await applicationCommands.edit(
            existingCommand.id,
            localCommand.data.toJSON(),
          );
          log.info(`Updated command: ${name}`);
        }
      } else {
        if (localCommand.deleted) continue;

        log.info(`Creating command: ${name}`);
        await applicationCommands.create(localCommand.data.toJSON());
        log.info(`Created command: ${name}`);
      }

      localCommand.id = existingCommand?.id;
      bot.commands.set(localCommand);
    }

    for (const existingCommand of applicationCommands.cache.values()) {
      const isLocal = localCommands.some(
        (local) => local.data.name === existingCommand.name,
      );

      if (!isLocal) {
        log.info(`Deleting stale command: ${existingCommand.name}`);
        await applicationCommands.delete(existingCommand.id);
        log.info(`Deleted stale command: ${existingCommand.name}`);
      }
    }

    log.info("Commands A-OK!");
  },

  onError: async (e, { bot }) => {
    bot.logger.error("CommandRegistrant", "CommandRegistrant Error", e);
  },
});
