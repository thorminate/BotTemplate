import {
  ButtonInteraction,
  CacheType,
  ChannelSelectMenuInteraction,
  ChatInputCommandInteraction,
  MentionableSelectMenuInteraction,
  MessageContextMenuCommandInteraction,
  MessageFlags,
  ModalSubmitInteraction,
  PermissionFlagsBits,
  PermissionsBitField,
  RoleSelectMenuInteraction,
  StringSelectMenuInteraction,
  UserContextMenuCommandInteraction,
  UserSelectMenuInteraction,
} from "discord.js";
import BotEvent from "#core/botEvent.js";
import Bot from "#~/bot.js";
import Profile from "#profile/profile.js";
import { InteractionTypes } from "#~/models/core/interaction.js";

type AnyInteraction<CT extends CacheType> = ButtonInteraction<CT> &
  ChannelSelectMenuInteraction<CT> &
  ChatInputCommandInteraction<CT> &
  MentionableSelectMenuInteraction<CT> &
  ModalSubmitInteraction<CT> &
  RoleSelectMenuInteraction<CT> &
  StringSelectMenuInteraction<CT> &
  UserSelectMenuInteraction<CT> &
  UserContextMenuCommandInteraction<CT> &
  MessageContextMenuCommandInteraction<CT>;

export default new BotEvent<"interactionCreate">({
  callback: async ({ args: [context], bot }) => {
    const log = bot.logger.for("InteractionHandler");
    let type: InteractionTypes;

    if (context.isButton()) {
      type = InteractionTypes.Button;
    } else if (context.isChannelSelectMenu()) {
      type = InteractionTypes.ChannelSelectMenu;
    } else if (context.isChatInputCommand()) {
      type = InteractionTypes.Command;
    } else if (context.isMentionableSelectMenu()) {
      type = InteractionTypes.MentionableSelectMenu;
    } else if (context.isModalSubmit()) {
      type = InteractionTypes.Modal;
    } else if (context.isRoleSelectMenu()) {
      type = InteractionTypes.RoleSelectMenu;
    } else if (context.isStringSelectMenu()) {
      type = InteractionTypes.StringSelectMenu;
    } else if (context.isUserSelectMenu()) {
      type = InteractionTypes.UserSelectMenu;
    } else if (context.isUserContextMenuCommand()) {
      type = InteractionTypes.UserContextMenu;
    } else if (context.isMessageContextMenuCommand()) {
      type = InteractionTypes.MessageContextMenu;
    } else {
      return;
    }

    if (!context.inGuild()) {
      await context.reply({
        content: "Bot needs to be in a guild to function properly",
        flags: MessageFlags.Ephemeral,
      });
      return;
    }

    const id = context.isCommand() ? context.commandName : context.customId;

    const interaction =
      type === InteractionTypes.Button
        ? await bot.buttons.get(id)
        : type === InteractionTypes.ChannelSelectMenu
          ? await bot.channelSelectMenus.get(id)
          : type === InteractionTypes.Command
            ? await bot.commands.get(id)
            : type === InteractionTypes.MentionableSelectMenu
              ? await bot.mentionableSelectMenus.get(id)
              : type === InteractionTypes.Modal
                ? await bot.modals.get(id)
                : type === InteractionTypes.RoleSelectMenu
                  ? await bot.roleSelectMenus.get(id)
                  : type === InteractionTypes.StringSelectMenu
                    ? await bot.stringSelectMenus.get(id)
                    : type === InteractionTypes.UserSelectMenu
                      ? await bot.userSelectMenus.get(id)
                      : type === InteractionTypes.UserContextMenu
                        ? await bot.userContextMenus.get(id)
                        : type === InteractionTypes.MessageContextMenu
                          ? await bot.messageContextMenus.get(id)
                          : undefined;

    if (!interaction) return;

    if (!context.member) {
      log.error("Interaction member is falsy", context);
      return;
    }

    if (interaction.adminOnly === true) {
      if (
        !(context.member.permissions as PermissionsBitField).has(
          PermissionFlagsBits.Administrator,
        )
      ) {
        await context.reply({
          content: "Only administrators can use this.",
          flags: MessageFlags.Ephemeral,
        });
        return;
      }
    }

    if (interaction.permissionsRequired?.length) {
      for (const permission of interaction.permissionsRequired) {
        if (
          !(context.member.permissions as PermissionsBitField).has(permission)
        ) {
          await context.reply({
            content: "You don't have permissions to use this.",
            flags: MessageFlags.Ephemeral,
          });
          return;
        }
      }
    }

    let profile: Profile | undefined;

    if (interaction.passProfile) {
      profile = await bot.profiles.get(context.user.id);

      if (!profile) {
        await context.reply({
          content: `You aren't a profile. Register with the </init:${
            (await bot.commands.get("init"))?.id
          }> command.`,
          flags: MessageFlags.Ephemeral,
        });
        return;
      }
    }

    if (
      interaction.acknowledge === true ||
      interaction.ephemeral === undefined
    ) {
      await context.deferReply({
        flags: interaction.ephemeral ? MessageFlags.Ephemeral : undefined,
      });
    }

    await interaction
      .callback({
        context,
        profile,
        bot,
      } as {
        error: never;
        context: AnyInteraction<CacheType>;
        profile: Profile;
        bot: Bot;
      })
      .catch((e: unknown) => {
        try {
          interaction.onError(e, bot);
        } catch (e) {
          log.error("Interaction error handler error", e);
        }
      });
  },
  onError: async (e, { args: [context], bot }) => {
    if (context.isRepliable() && !context.replied)
      if (!context.deferred)
        await context
          .reply({
            content:
              "An internal error has occurred, please submit a bug report explaining what you did to trigger this. " +
              e,
            flags: MessageFlags.Ephemeral,
          })
          .catch(() => undefined);
      else
        await context
          .editReply({
            content:
              "An internal error has occurred, please submit a bug report explaining what you did to trigger this. " +
              e,
          })
          .catch(() => undefined);
    bot.logger.error("InteractionHandler", "Interaction Error", e);
  },
});
