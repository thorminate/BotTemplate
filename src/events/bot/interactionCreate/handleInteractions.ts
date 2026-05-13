import {
  ButtonInteraction,
  CacheType,
  ChannelSelectMenuInteraction,
  ChatInputCommandInteraction,
  MentionableSelectMenuInteraction,
  MessageFlags,
  ModalSubmitInteraction,
  PermissionFlagsBits,
  PermissionsBitField,
  RoleSelectMenuInteraction,
  StringSelectMenuInteraction,
  UserSelectMenuInteraction,
} from "discord.js";
import Profile from "#profile/profile.js";
import BotEvent from "#core/botEvent.js";
import Bot from "#~/bot.js";
import ProfileRef from "#profile/utils/profileRef.js";

type AnyInteraction<CT extends CacheType> = ButtonInteraction<CT> &
  ChannelSelectMenuInteraction<CT> &
  ChatInputCommandInteraction<CT> &
  MentionableSelectMenuInteraction<CT> &
  ModalSubmitInteraction<CT> &
  RoleSelectMenuInteraction<CT> &
  StringSelectMenuInteraction<CT> &
  UserSelectMenuInteraction<CT>;

export default new BotEvent<"interactionCreate">({
  callback: async ({ args: [context], bot }) => {
    const log = bot.logger.for("InteractionHandler");
    let type = "";

    if (context.isButton()) {
      type = "button";
    } else if (context.isChannelSelectMenu()) {
      type = "channelSelectMenu";
    } else if (context.isCommand()) {
      type = "command";
    } else if (context.isMentionableSelectMenu()) {
      type = "mentionableSelectMenu";
    } else if (context.isModalSubmit()) {
      type = "modal";
    } else if (context.isRoleSelectMenu()) {
      type = "roleSelectMenu";
    } else if (context.isStringSelectMenu()) {
      type = "stringSelectMenu";
    } else if (context.isUserSelectMenu()) {
      type = "profileSelectMenu";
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
      type === "button"
        ? await bot.buttons.get(id)
        : type === "channelSelectMenu"
          ? await bot.channelSelectMenus.get(id)
          : type === "command"
            ? await bot.commands.get(id)
            : type === "mentionableSelectMenu"
              ? await bot.mentionableSelectMenus.get(id)
              : type === "modal"
                ? await bot.modals.get(id)
                : type === "roleSelectMenu"
                  ? await bot.roleSelectMenus.get(id)
                  : type === "stringSelectMenu"
                    ? await bot.stringSelectMenus.get(id)
                    : type === "profileSelectMenu"
                      ? await bot.userSelectMenus.get(id)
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
    let profileRef: ProfileRef | undefined;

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

      profileRef = profile.toRef();
      profile = undefined;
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
        profile: profileRef,
        bot,
      } as {
        error: never;
        context: AnyInteraction<CacheType>;
        profile: ProfileRef;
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
