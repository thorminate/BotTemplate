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
import Time from "#models/core/time.js";

export type ProfileCreationResult =
  | "profileAlreadyExists"
  | "notAnImageUrl"
  | "internalError";

export interface ProfileCreationOptions {
  user: User;
  name: string;
  avatar: string;
  race?: string;
}

async function isImageUrl(url: string) {
  try {
    const response = await fetch(url, { method: "HEAD" });

    if (!response.ok) {
      return false;
    }

    const contentType = response.headers.get("content-type");
    return contentType && contentType.startsWith("image/");
  } catch {
    return false;
  }
}

export default class PlayerManager extends LifecycleCachedManager<
  Profile,
  ProfileStorage
> {
  getKey(instance: Profile): string {
    return instance._id;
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
        `Profile ${inst._id} could not be serialized, skipping save`,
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

    // Catch up on lost ticks
    const lastTick = inst.lastTicked.clone();
    const diff = inst.lastTicked.timeDiff(Time.now());

    for (let i = 1; i <= diff; i++) {
      lastTick.addTime(i);
      aeonix.logger.debug(
        "PlayerManager.onLoad",
        "Catching up ticks",
        lastTick,
      );
      await inst.emit("tick", lastTick);
    }

    return inst;
  }

  async getRef(id: string): Promise<ProfileRef | undefined> {
    return (await this.exists(id)) ? new ProfileRef(id) : undefined;
  }

  async create({
    user,
    name,
    avatar,
    race,
  }: ProfileCreationOptions): Promise<Profile | ProfileCreationResult> {
    if (await aeonix.profiles.exists(user.id)) return "profileAlreadyExists";

    if (!avatar) avatar = user.displayAvatarURL();
    if (!(await isImageUrl(avatar))) return "notAnImageUrl";

    const profile = await Profile.create({ user, name, avatar, race });

    aeonix.profiles.set(profile);
    aeonix.profiles.markCreated(profile._id);

    profile.user = await profile.fetchUser();
    profile.dmChannel = await profile.user?.createDM().catch(() => undefined);

    profile._events = new ProfileEventsManager(profile);

    return profile;
  }
}
