import {
  ContainerBuilder,
  MessageFlags,
  PermissionFlagsBits,
  SeparatorBuilder,
  SeparatorSpacingSize,
  SlashCommandBuilder,
  TextDisplayBuilder,
} from "discord.js";
import Interaction, { InteractionTypes } from "#core/interaction.js";

export default new Interaction({
  data: new SlashCommandBuilder().setName("ping").setDescription("Ping pong"),

  interactionType: InteractionTypes.Command,
  ephemeral: true,
  permissionsRequired: [PermissionFlagsBits.Administrator],

  callback: async ({ context }) => {
    const sampleData = {
      "<role-id>": {
        emoji: "<:emoji-name:emoji-id>", //must be registered in the developer portal https://discord.com/developers/applications/<your-app-id>/emojis
        users: {
          "<user-id>": {
            status: "rank-up",
            message: "did rlly well or sum",
            quote: "quote",
          },
          "<user-id2>": {
            status: "rank-up",
            message: "did rlly well or sum",
            quote: "quote",
          },
          "<user-id3>": {
            status: "rank-up",
            message: "did really well or sum ASDasdASDasdASDasdASDasd",
            quote: "quote",
          },
        },
      },
    } as Record<
      string,
      {
        emoji: string;
        users: Record<
          string,
          { status: string; message: string; quote: string }
        >;
      }
    >;

    const c = new ContainerBuilder().setAccentColor(0x1abc9c); //clean teal

    for (const role of Object.keys(sampleData)) {
      const data = sampleData[role];

      if (!data) continue;

      c.addTextDisplayComponents(
        new TextDisplayBuilder().setContent(`${data.emoji}: <@${role}>`),
      );

      c.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large),
      );

      for (const user of Object.keys(data.users)) {
        const userData = data.users[user];

        if (!userData) continue;

        c.addTextDisplayComponents(
          new TextDisplayBuilder().setContent(
            `**<@${user}> — ${userData.status} :**\n${userData.message}\n> ${userData.quote}\n`,
          ),
        );
      }

      c.addSeparatorComponents(
        new SeparatorBuilder().setSpacing(SeparatorSpacingSize.Large),
      );
    }

    await context.editReply({
      components: [c],
      flags: MessageFlags.IsComponentsV2,
    });
  },

  onError: (e, bot) => {
    bot.logger.error("TemplateCommand", "Command Error", e);
  },
});
