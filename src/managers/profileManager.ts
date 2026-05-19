import { User } from "discord.js";
import Profile from "#profile/profile.js";
import ProfileRef from "#profile/utils/profileRef.js";
import aeonix from "#~/index.js";
import { Model } from "mongoose";
import ProfileStorage from "#profile/utils/profileStorage.js";
import profileModel from "#profile/utils/profileModel.js";
import { decode } from "cbor2";
import semibinaryToBuffer from "#profile/utils/semibinaryToBuffer.js";
import { SerializedData } from "#core/serializable.js";
import { inflateSync } from "zlib";
import ProfileEventsManager from "#profile/utils/profileEvents.js";
import LifecycleCachedManager from "#manager/lifecycleCachedManager.js";

export type ProfileCreationResult = "profileAlreadyExists";

export default class PlayerManager extends LifecycleCachedManager<
  Profile,
  ProfileStorage
> {
  getKey(instance: Profile): string {
    return instance.id;
  }

  model(): Model<ProfileStorage> {
    return profileModel;
  }

  async inst(): Promise<Profile> {
    return await Profile.create();
  }

  override async onAccess(instance: Profile): Promise<void> {
    instance.lastAccessed = Date.now();
  }

  async onSave(inst: Profile): Promise<ProfileStorage | undefined> {
    const rawPlayer = await inst.serialize();

    if (!rawPlayer) {
      this.bot?.logger.error(
        "ProfileManager.onSave",
        `Profile ${inst.id} could not be serialized, skipping save`,
        inst,
      );
      return;
    }

    // Compress class and convert to pojo
    const compressed = new ProfileStorage(rawPlayer);

    return compressed;
  }

  async onLoad(data: ProfileStorage): Promise<Profile> {
    const uncompressed = (() => {
      const uncompressed = decode(inflateSync(semibinaryToBuffer(data.d)));
      const obj: SerializedData = {
        d: uncompressed,
        v: data.v,
      } as SerializedData;

      if (data._id) obj._id = data._id;

      return obj;
    })();

    // Uncompress pojo
    const inst = await Profile.deserialize(uncompressed);

    // Fetch all the data for quick use
    inst.user = await inst.fetchUser();
    inst.dmChannel = await inst.fetchDMChannel();

    return inst;
  }

  async getRef(id: string): Promise<ProfileRef | undefined> {
    return (await this.exists(id)) ? new ProfileRef(id) : undefined;
  }

  async getOrCreate(user: User): Promise<Profile> {
    const profile = (await this.get(user.id)) ?? (await this.create(user));
    if (typeof profile === "string")
      throw new Error("Error getting or creating profile: " + profile);
    return profile;
  }

  async create(user: User): Promise<Profile | ProfileCreationResult> {
    if (await aeonix.profiles.exists(user.id)) return "profileAlreadyExists";

    const profile = await Profile.create(user);

    aeonix.profiles.set(profile);
    aeonix.profiles.markCreated(profile.id);

    profile.user = user;
    await profile.fetchDMChannel();

    profile._events = new ProfileEventsManager(profile);

    return profile;
  }
}
