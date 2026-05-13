import {
  CacheType,
  PermissionFlagsBits,
  PermissionsBitField,
  AutocompleteInteraction,
} from "discord.js";
import BotEvent from "#core/botEvent.js";
import Interaction, { InteractionTypes } from "#core/interaction.js";
import ProfileRef from "#profile/utils/profileRef.js";
import Profile from "#profile/profile.js";

export default new BotEvent<"interactionCreate">({
  callback: async ({ args: [context], bot }) => {
    const log = bot.logger.for("InteractionHandler");
    if (!context.isAutocomplete()) {
      return;
    }

    if (!context.inGuild()) {
      await context.respond([
        {
          name: "You must be in a server to use this command.",
          value: "You must be in a server to use this command.",
        },
      ]);
      return;
    }

    const localInteractions = bot.commands.array();

    if (!localInteractions) {
      log.error("An interaction was received, but no local content exists.");
      return;
    }

    const interaction:
      | Interaction<InteractionTypes.Command, boolean, boolean>
      | undefined = localInteractions.find(
      (
        interaction: Interaction<InteractionTypes.Command, boolean, boolean>,
      ) => {
        return interaction.data.name === context.commandName;
      },
    );

    if (!interaction) return;

    if (!context.member) {
      log.error("Interaction member is falsy.", context);
      return;
    }

    if (interaction.adminOnly === true) {
      if (
        !(context.member.permissions as PermissionsBitField).has(
          PermissionFlagsBits.Administrator,
        )
      ) {
        await context.respond([
          {
            name: "Only administrators can use this.",
            value: "Only administrators can use this.",
          },
        ]);
        return;
      }
    }

    if (interaction.permissionsRequired?.length) {
      for (const permission of interaction.permissionsRequired) {
        if (
          !(context.member.permissions as PermissionsBitField).has(permission)
        ) {
          await context.respond([
            {
              name: "You do not have the required permissions to use this.",
              value: "You do not have the required permissions to use this.",
            },
          ]);
          return;
        }
      }
    }

    let profile: Profile | undefined;
    let profileRef: ProfileRef | undefined;

    if (interaction.autocomplete?.passprofile) {
      profile = await bot.profiles.get(context.user.id);

      if (!profile) {
        await context.respond([
          {
            name: "You aren't a profile. Register with the `/init` command.",
            value: "You aren't a profile. Register with the `/init` command.",
          },
        ]);
        return;
      }

      profileRef = profile.toRef();
      profile = undefined;
    }
    await context.respond(
      (await interaction.autocomplete
        ?.callback({
          context,
          profile: profileRef,
        } as {
          context: AutocompleteInteraction<CacheType>;
          profile: ProfileRef;
        })
        .catch((e: unknown) => {
          try {
            interaction.onError(e, bot);
          } catch (e) {
            log.error("Error with autocomplete error handler", e);
          }
        })) ?? [],
    );
  },
  onError: async (e, { bot }) =>
    bot.logger.error("InteractionHandler", "Autocomplete Error", e),
});
