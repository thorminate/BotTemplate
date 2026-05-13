import { DMChannel, GuildMemberRoleManager, User } from "discord.js";
import bot from "#~/index.js";
import merge from "#utils/merge.js";
import Settings, { RawSettings } from "#profile/utils/settings/settings.js";
import Serializable, { baseFields, defineField } from "#core/serializable.js";
import ConcreteConstructor from "#utils/concreteConstructor.js";
import ProfileEventsManager, {
  ProfileEvents,
} from "#profile/utils/profileEvents.js";
import { ClassConstructor } from "#utils/typeDescriptor.js";
import Time from "../core/time.js";
import profileModel from "./utils/profileModel.js";
import ProfileRef from "#profile/utils/profileRef.js";
import { ProfileCreationOptions } from "#managers/profileManager.js";

export interface RawProfile {
  _id: string;
  lastAccessed: number;
  lastTicked: Time;

  settings: RawSettings;
}

const v1 = defineField(baseFields, {
  add: {
    _id: { id: 0, type: String },
    lastAccessed: { id: 1, type: Number },
    lastTicked: { id: 2, type: Time as ClassConstructor },
    settings: {
      id: 8,
      type: Settings as ConcreteConstructor<Settings>,
    },
  },
});

export default class Profile extends Serializable<RawProfile> {
  static override fields = [v1];
  static override migrators = [];

  _id: string;
  lastAccessed: number;
  lastTicked: Time;

  settings: Settings;

  user?: User;
  dmChannel?: DMChannel;

  _events: ProfileEventsManager;

  async emit<T extends keyof ProfileEvents>(
    e: T,
    ...args: ProfileEvents[T]
  ): Promise<boolean> {
    if (e === "tick") this.lastTicked = Time.now();
    return this._events.emit(e, ...args);
  }

  async fetchUser() {
    this.user = bot.users.cache.get(this._id);
    return this.user;
  }
  async fetchDMChannel() {
    if (!this.user) await this.fetchUser();
    this.dmChannel = await this.user?.createDM().catch(() => undefined);
    return this.dmChannel;
  }

  async isAdmin(): Promise<boolean> {
    const guild = bot.guilds.cache.get(bot.guildId);

    if (!guild) {
      bot.logger.warn("profile.isAdmin", "Unable to fetch master guild");
      return false;
    }

    const masterRole = guild.roles.cache.get(bot.masterRoleId);

    if (!masterRole) {
      bot.logger.warn("profile.isAdmin", "Unable to fetch master role");
      return false;
    }

    if (!this.user) return false;

    return masterRole.members?.has(this.user.id) ?? false;
  }

  async commit(saveIntoCache = true): Promise<void> {
    if (saveIntoCache) bot.profiles.set(this);

    const data = await bot.profiles.onSave(this);

    await profileModel.findByIdAndUpdate(this._id, merge({}, data), {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
    });
  }
  async delete(): Promise<void> {
    await (
      (
        await bot.guilds.cache.get(bot.guildId)?.members.fetch(this._id)
      )?.roles as GuildMemberRoleManager
    )?.remove(bot.profileRoleId, "Profile deleted");

    await profileModel.findByIdAndDelete({
      _id: this._id,
    } as Record<string, string>);

    bot.profiles.release(this._id);
    bot.profiles._weakRefs.delete(this._id);
    bot.profiles.markDeleted(this._id);
  }

  toRef() {
    return new ProfileRef(this._id, this);
  }

  constructor(data?: ProfileCreationOptions) {
    super();
    if (data) {
      this._id = data.user?.id ?? "";
    } else {
      this._id = "";
    }
    this.settings = new Settings(this);
    this._events = new ProfileEventsManager(this);

    this.lastAccessed = Date.now();
    this.lastTicked = new Time(0, 0, 0, 0);
  }

  static async create(data?: ProfileCreationOptions): Promise<Profile> {
    return new Profile(data as ProfileCreationOptions);
  }
}
