import {
  APIButtonComponentWithCustomId,
  AutocompleteInteraction,
  ButtonBuilder,
  ButtonInteraction,
  ButtonStyle,
  CacheType,
  ChannelSelectMenuBuilder,
  ChannelSelectMenuInteraction,
  ChatInputCommandInteraction,
  ContextMenuCommandBuilder,
  MentionableSelectMenuBuilder,
  MentionableSelectMenuInteraction,
  MessageContextMenuCommandInteraction,
  ModalBuilder,
  ModalSubmitInteraction,
  PermissionResolvable,
  RoleSelectMenuBuilder,
  RoleSelectMenuInteraction,
  SlashCommandBuilder,
  SlashCommandOptionsOnlyBuilder,
  SlashCommandSubcommandsOnlyBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuInteraction,
  UserContextMenuCommandInteraction,
  UserSelectMenuBuilder,
  UserSelectMenuInteraction,
} from "discord.js";
import merge from "#utils/merge.js";
import Bot from "#~/bot.js";
import Profile from "#profile/profile.js";

export type ButtonContext = Omit<
  ButtonInteraction<CacheType>,
  "reply" | "deferReply" | "showModal" | "update" | "deferUpdate"
>;

export type ChannelSelectMenuContext = Omit<
  ChannelSelectMenuInteraction<CacheType>,
  "reply" | "deferReply" | "showModal" | "update" | "deferUpdate"
>;

export type CommandContext = Omit<
  ChatInputCommandInteraction<CacheType>,
  "reply" | "deferReply" | "showModal"
>;

export type MentionableSelectMenuContext = Omit<
  MentionableSelectMenuInteraction<CacheType>,
  "reply" | "deferReply" | "showModal" | "update" | "deferUpdate"
>;

export type ModalContext = Omit<
  ModalSubmitInteraction<CacheType>,
  "reply" | "deferReply" | "update" | "deferUpdate"
>;

export type RoleSelectMenuContext = Omit<
  RoleSelectMenuInteraction<CacheType>,
  "reply" | "deferReply" | "showModal" | "update" | "deferUpdate"
>;

export type StringSelectMenuContext = Omit<
  StringSelectMenuInteraction<CacheType>,
  "reply" | "deferReply" | "showModal" | "update" | "deferUpdate"
>;

export type UserSelectMenuContext = Omit<
  UserSelectMenuInteraction<CacheType>,
  "reply" | "deferReply" | "showModal" | "update" | "deferUpdate"
>;

export type UserContextMenuContext = Omit<
  UserContextMenuCommandInteraction<CacheType>,
  "reply" | "deferReply" | "showModal" | "update" | "deferUpdate"
>;

export type MessageContextMenuContext = Omit<
  MessageContextMenuCommandInteraction<CacheType>,
  "reply" | "deferReply" | "showModal" | "update" | "deferUpdate"
>;

export enum InteractionTypes {
  Button = "button",
  ChannelSelectMenu = "channelSelectMenu",
  Command = "command",
  MentionableSelectMenu = "mentionableSelectMenu",
  Modal = "modal",
  RoleSelectMenu = "roleSelectMenu",
  StringSelectMenu = "stringSelectMenu",
  UserSelectMenu = "userSelectMenu",
  UserContextMenu = "userContextMenu",
  MessageContextMenu = "messageContextMenu",
}

// Only button styles that can produce an interaction and have a custom id
export type CallbackButtonStyle = Exclude<
  ButtonStyle,
  ButtonStyle.Link | ButtonStyle.Premium
>;

export class CallbackButtonBuilder extends ButtonBuilder {
  override data: Partial<APIButtonComponentWithCustomId> = {};
  override setStyle(style: CallbackButtonStyle): this {
    return super.setStyle(style);
  }
}

type BuilderTypeFromInteractionType<T extends InteractionTypes> =
  T extends "button"
    ? CallbackButtonBuilder
    : T extends "channelSelectMenu"
      ? ChannelSelectMenuBuilder
      : T extends "command"
        ?
            | SlashCommandBuilder
            | SlashCommandSubcommandsOnlyBuilder
            | SlashCommandOptionsOnlyBuilder
        : T extends "mentionableSelectMenu"
          ? MentionableSelectMenuBuilder
          : T extends "modal"
            ? ModalBuilder
            : T extends "roleSelectMenu"
              ? RoleSelectMenuBuilder
              : T extends "stringSelectMenu"
                ? StringSelectMenuBuilder
                : T extends "userSelectMenu"
                  ? UserSelectMenuBuilder
                  : T extends "userContextMenu"
                    ? ContextMenuCommandBuilder
                    : T extends "messageContextMenu"
                      ? ContextMenuCommandBuilder
                      : never;

type ContextTypeFromInteractionType<T extends InteractionTypes> =
  T extends "button"
    ? ButtonContext
    : T extends "channelSelectMenu"
      ? ChannelSelectMenuContext
      : T extends "command"
        ? CommandContext
        : T extends "mentionableSelectMenu"
          ? MentionableSelectMenuContext
          : T extends "modal"
            ? ModalContext
            : T extends "roleSelectMenu"
              ? RoleSelectMenuContext
              : T extends "stringSelectMenu"
                ? StringSelectMenuContext
                : T extends "userSelectMenu"
                  ? UserSelectMenuContext
                  : T extends "userContextMenu"
                    ? UserContextMenuContext
                    : T extends "messageContextMenu"
                      ? MessageContextMenuContext
                      : never;

type RawInteractionTypeFromInteractionType<T extends InteractionTypes> =
  T extends "button"
    ? ButtonInteraction<CacheType>
    : T extends "channelSelectMenu"
      ? ChannelSelectMenuInteraction<CacheType>
      : T extends "command"
        ? ChatInputCommandInteraction<CacheType>
        : T extends "mentionableSelectMenu"
          ? MentionableSelectMenuInteraction<CacheType>
          : T extends "modal"
            ? ModalSubmitInteraction<CacheType>
            : T extends "roleSelectMenu"
              ? RoleSelectMenuInteraction<CacheType>
              : T extends "stringSelectMenu"
                ? StringSelectMenuInteraction<CacheType>
                : T extends "userSelectMenu"
                  ? UserSelectMenuInteraction<CacheType>
                  : T extends "userContextMenu"
                    ? UserContextMenuCommandInteraction<CacheType>
                    : T extends "messageContextMenu"
                      ? MessageContextMenuCommandInteraction<CacheType>
                      : never;

export interface SeeInteractionErrorPropertyForMoreDetails_1 {
  /**
   * ❌ ERROR: `passProfile` must be `true` if `environmentOnly` is `true`.
   * Fix your arguments to the interaction constructor.
   */
  error: never;
}

export interface SeeInteractionErrorPropertyForMoreDetails_2 {
  /**
   * ❌ ERROR: `passProfile` must be `true` if `passEnvironment` is `true`.
   * Fix your arguments to the interaction constructor.
   */
  error: never;
}

export interface SeeInteractionErrorPropertyForMoreDetails_3 {
  /**
   * ❌ ERROR: `passProfile` must be `true` if `passEnvironment` is `true` or `environmentOnly` is `true`.
   * Fix your arguments to the interaction constructor.
   */
  error: never;
}

type AutocompleteCallback<PassProfile extends boolean> =
  PassProfile extends true
    ? (masterContext: {
        context: AutocompleteInteraction<CacheType>;
        profile: Profile;
      }) => Promise<{ name: string; value: string }[]>
    : (masterContext: {
        context: AutocompleteInteraction<CacheType>;
      }) => Promise<{ name: string; value: string }[]>;

class AutocompleteHandler<PassProfile extends boolean> {
  passprofile!: PassProfile;
  callback!: AutocompleteCallback<PassProfile>;

  constructor(o: AutocompleteHandler<PassProfile>) {
    return merge(this, o);
  }
}

type TAutocompleteHandler<
  InteractionType extends InteractionTypes,
  PassProfile extends boolean,
> = InteractionType extends "command"
  ? AutocompleteHandler<PassProfile>
  : never;

type InteractionCallback<
  Acknowledge extends boolean | undefined,
  PassProfile extends boolean | undefined,
  InteractionType extends InteractionTypes,
> = Acknowledge extends true
  ? PassProfile extends true
    ? (masterContext: {
        context: ContextTypeFromInteractionType<InteractionType>;
        profile: Profile;
        bot: Bot;
      }) => Promise<void>
    : (masterContext: {
        context: ContextTypeFromInteractionType<InteractionType>;
        bot: Bot;
      }) => Promise<void>
  : PassProfile extends true
    ? (masterContext: {
        context: RawInteractionTypeFromInteractionType<InteractionType>;
        profile: Profile;
        bot: Bot;
      }) => Promise<void>
    : (masterContext: {
        context: RawInteractionTypeFromInteractionType<InteractionType>;
        bot: Bot;
      }) => Promise<void>;

export default class Interaction<
  InteractionType extends InteractionTypes,
  Acknowledge extends boolean = true,
  PassProfile extends boolean = false,
  AutocompletePassProfile extends boolean = false,
> {
  id?: string;
  data!: BuilderTypeFromInteractionType<InteractionType>;
  type!: InteractionType;
  permissionsRequired?: Array<PermissionResolvable>;
  adminOnly?: boolean;
  acknowledge?: Acknowledge;
  ephemeral?: boolean;
  deleted?: boolean;
  passProfile?: PassProfile;
  callback!: InteractionCallback<Acknowledge, PassProfile, InteractionType>;
  autocomplete?: TAutocompleteHandler<InteractionType, AutocompletePassProfile>;
  onError!: (e: unknown, bot: Bot) => void;

  constructor(
    o: Interaction<
      InteractionType,
      Acknowledge,
      PassProfile,
      AutocompletePassProfile
    >,
  ) {
    o.ephemeral ??= false;
    o.permissionsRequired ??= [];
    o.adminOnly ??= false;
    o.deleted ??= false;
    o.passProfile ??= false as PassProfile;
    o.acknowledge ??= true as Acknowledge;

    const clean = merge(this, o);

    // keep data prototype intact, `merge` only copies values
    clean.data = o.data;
  }
}
