import { SlashCommandBuilder } from "discord.js";
import Interaction, { InteractionTypes } from "#core/interaction.js";

export default new Interaction({
  data: new SlashCommandBuilder()
    .setName("_commandTemplate") // Should always be the same as the filename
    .setDescription("Template"),

  interactionType: InteractionTypes.Command,
  ephemeral: true,

  callback: async ({ context }) => {
    await context.editReply("Template command executed!");
  },

  onError: (e, bot) => {
    bot.logger.error("TemplateCommand", "Command Error", e);
  },
});
