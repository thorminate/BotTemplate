import { SlashCommandBuilder } from "discord.js";
import Interaction, { InteractionTypes } from "#core/interaction.js";

export default new Interaction({
  data: new SlashCommandBuilder().setName("ping").setDescription("Ping pong"),

  type: InteractionTypes.Command,
  ephemeral: true,

  callback: async ({ context }) => {
    await context.editReply({
      content: "Pong!",
    });
  },

  onError: (e, bot) => {
    bot.logger.error("PingCommand", "Command Error", e);
  },
});
