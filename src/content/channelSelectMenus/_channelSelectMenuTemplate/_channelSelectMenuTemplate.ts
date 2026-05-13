import { ChannelSelectMenuBuilder } from "discord.js";
import Interaction, { InteractionTypes } from "#core/interaction.js";
import bot from "#~/index.js";

export default new Interaction({
  data: new ChannelSelectMenuBuilder()
    .setCustomId("_channelSelectMenuTemplate") // Should always be the same as the filename
    .setPlaceholder("Template"),

  interactionType: InteractionTypes.ChannelSelectMenu,
  ephemeral: true,
  acknowledge: true,
  passProfile: false,

  callback: async ({ context }) => {
    await context.editReply({
      content: "Template channelSelectMenu executed!",
    });
  },

  onError: (e) => {
    bot.logger.error("ChannelSelectMenuTemplate", "Button Error", e);
  },
});
