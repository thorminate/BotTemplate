import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import Interaction, { InteractionTypes } from "#core/interaction.js";

export default new Interaction({
  data: new SlashCommandBuilder().setName("ping").setDescription("Ping pong"),

  interactionType: InteractionTypes.Command,
  ephemeral: true,
  permissionsRequired: [PermissionFlagsBits.Administrator],

  callback: async ({ context }) => {
    await context.editReply(`Pong! 🏓 <@${context.user.id}>`);
  },

  onError: (e, bot) => {
    bot.logger.error("TemplateCommand", "Command Error", e);
  },
});
