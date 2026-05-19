import { DMChannel, GuildMemberRoleManager, User } from "discord.js";
import bot from "#~/index.js";
import merge from "#utils/merge.js";
import Settings, { RawSettings } from "#profile/utils/settings/settings.js";
import Serializable, { baseFields, defineField } from "#core/serializable.js";
import ConcreteConstructor from "#utils/concreteConstructor.js";
import ProfileEventsManager, {
  ProfileEvents,
} from "#profile/utils/profileEvents.js";
import profileModel from "./utils/profileModel.js";
import ProfileRef from "#profile/utils/profileRef.js";

export interface RawProfile {
  id: string;
  lastAccessed: number;
  settings: RawSettings;
}

const v1 = defineField(baseFields, {
  add: {
    id: { id: 0, type: String },
    lastAccessed: { id: 1, type: Number },
    settings: {
      id: 8,
      type: Settings as ConcreteConstructor<Settings>,
    },
  },
});

export default class Profile
  extends Serializable<RawProfile>
  implements RawProfile
{
  static override fields = [v1];
  static override migrators = [];
  protected override get _inspectExcludedKeys(): (string | symbol)[] {
    return [...super._inspectExcludedKeys, "_events"];
  }

  id: string;
  lastAccessed: number;

  settings: Settings;

  user?: User;
  dmChannel?: DMChannel;

  _events: ProfileEventsManager;

  async emit<T extends keyof ProfileEvents>(
    e: T,
    ...args: ProfileEvents[T]
  ): Promise<boolean> {
    return this._events.emit(e, ...args);
  }

  async fetchUser() {
    this.user = bot.users.cache.get(this.id);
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

    await profileModel.findByIdAndUpdate(this.id, merge({}, data), {
      upsert: true,
      returnDocument: "after",
      setDefaultsOnInsert: true,
    });
  }

  async delete(): Promise<void> {
    await (
      (
        await bot.guilds.cache.get(bot.guildId)?.members.fetch(this.id)
      )?.roles as GuildMemberRoleManager
    )?.remove(bot.profileRoleId, "Profile deleted");

    await profileModel.findByIdAndDelete({
      _id: this.id,
    } as Record<string, string>);

    bot.profiles.release(this.id);
    bot.profiles._weakRefs.delete(this.id);
    bot.profiles.markDeleted(this.id);
  }

  toRef() {
    return new ProfileRef(this.id, this);
  }

  constructor(user?: User) {
    super();
    if (user) {
      this.id = user?.id ?? "";
    } else {
      this.id = "";
    }
    this.settings = new Settings(this);
    this._events = new ProfileEventsManager(this);

    this.lastAccessed = Date.now();
  }

  static async create(user?: User): Promise<Profile> {
    return new Profile(user);
  }
}
