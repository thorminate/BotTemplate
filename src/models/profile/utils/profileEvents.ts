import { EventEmitter } from "events";
import path from "path";
import url from "url";
import getAllFiles from "#utils/getAllFiles.js";
import profile from "#profile/profile.js";
import profileEventDeclaration, {
  ProfileEventParams,
} from "#core/profileEvent.js";
import bot from "#~/index.js";

export interface ProfileEvents {
  // fill in however you wish, the tuple will be the args that are passed to the event.
  example: [string, number];
}

export type ProfileEventUnion<
  T extends { [K in keyof T]: unknown[] },
  Discriminant extends string = "type",
  PayloadProp extends string = "args",
> = {
  [K in keyof T]: { [P in Discriminant]: K } & { [P in PayloadProp]: T[K] } & {
    profile: profile;
  };
}[keyof T];

export type AnyProfileEvent = ProfileEventUnion<ProfileEvents>;

export default class ProfileEventsManager extends EventEmitter {
  parent: profile;

  override emit<Event extends keyof ProfileEvents>(
    eventName: Event,
    ...args: ProfileEvents[Event]
  ): boolean;
  override emit(eventName: string, ...args: unknown[]): boolean {
    return super.emit(eventName, ...args);
  }

  override on<Event extends keyof ProfileEvents>(
    event: Event,
    listener: (...args: ProfileEvents[Event]) => void,
  ): this;
  override on(event: string, listener: (...args: unknown[]) => void): this {
    super.on(event, listener);
    return this;
  }

  override once<Event extends keyof ProfileEvents>(
    event: Event,
    listener: (...args: ProfileEvents[Event]) => void,
  ): this;
  override once(event: string, listener: (...args: unknown[]) => void): this {
    super.once(event, listener);
    return this;
  }

  override off<Event extends keyof ProfileEvents>(
    event: Event,
    listener: (...args: ProfileEvents[Event]) => void,
  ): this;
  override off(event: string, listener: (...args: unknown[]) => void): this {
    super.off(event, listener);
    return this;
  }

  override removeAllListeners<Event extends keyof ProfileEvents>(
    event?: Event,
  ): this;
  override removeAllListeners(event?: string): this {
    super.removeAllListeners(event);
    return this;
  }

  override addListener<Event extends keyof ProfileEvents>(
    event: Event,
    listener: (...args: ProfileEvents[Event]) => void,
  ): this;
  override addListener(
    event: string,
    listener: (...args: unknown[]) => void,
  ): this {
    super.addListener(event, listener);
    return this;
  }

  override prependListener<Event extends keyof ProfileEvents>(
    event: Event,
    listener: (...args: ProfileEvents[Event]) => void,
  ): this;
  override prependListener(
    event: string,
    listener: (...args: unknown[]) => void,
  ): this {
    super.prependListener(event, listener);
    return this;
  }

  override prependOnceListener<Event extends keyof ProfileEvents>(
    event: Event,
    listener: (...args: ProfileEvents[Event]) => void,
  ): this;
  override prependOnceListener(
    event: string,
    listener: (...args: unknown[]) => void,
  ): this {
    super.prependOnceListener(event, listener);
    return this;
  }

  override listeners<Event extends keyof ProfileEvents>(
    event: Event,
  ): Array<(...args: unknown[]) => void>;
  override listeners(event: string): Array<(...args: unknown[]) => void> {
    return super.listeners(event) as Array<(...args: unknown[]) => void>;
  }

  override rawListeners<Event extends keyof ProfileEvents>(
    event: Event,
  ): Array<(...args: unknown[]) => void>;
  override rawListeners(event: string): Array<(...args: unknown[]) => void> {
    return super.rawListeners(event) as Array<(...args: unknown[]) => void>;
  }

  override listenerCount<Event extends keyof ProfileEvents>(
    event: Event,
  ): number;
  override listenerCount(event: string): number {
    return super.listenerCount(event);
  }

  override eventNames(): Array<keyof ProfileEvents> {
    return super.eventNames() as Array<keyof ProfileEvents>;
  }

  constructor(profile: profile) {
    super();
    this.parent = profile;
    void this.setUpListeners();
  }

  call<T extends keyof ProfileEvents>(e: T, ...args: ProfileEvents[T]): boolean;
  call(e: string, ...args: unknown[]): boolean {
    return super.emit(e, ...args);
  }

  private async setUpListeners() {
    try {
      const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

      const eventFolders = await getAllFiles(
        path.join(__dirname, "..", "..", "..", "events", "profile"),
        true,
      );

      for (const eventFolder of eventFolders) {
        const eventFiles = await getAllFiles(eventFolder);
        eventFiles.sort((a: string, b: string) => a.localeCompare(b));

        const eventName = eventFolder.replace(/\\/g, "/").split("/").pop();

        if (!eventName) {
          bot.logger.error(
            "profileEventsManager",
            "Event name is undefined",
            eventFolder,
          );
          return;
        }

        this.on(eventName as keyof ProfileEvents, async (...args) => {
          for (const eventFile of eventFiles) {
            const filePath = path.resolve(eventFile);
            const fileUrl = url.pathToFileURL(filePath);
            const eventModule: {
              default: profileEventDeclaration<keyof ProfileEvents>;
            } = await import(
              fileUrl.toString() +
                "?t=" +
                Date.now() +
                "&debug=fromProfileEventHandler"
            );

            const params = new ProfileEventParams(this.parent, bot, ...args);

            await eventModule.default.callback(params).catch((e: unknown) => {
              eventModule.default.onError(e, params);
            });
          }
        });
      }
    } catch (e) {
      bot.logger.error("profileEventsManager", "Failed to load events", e);
    }
  }
}
