import { baseFields, defineField } from "#core/serializable.js";
import { ProfileSubclassBase } from "#profile/utils/profileSubclassBase.js";

export interface RawSettings {
  agree: number;
}

const v1 = defineField(baseFields, {
  add: {
    inboxShowArchived: { id: 0, type: Boolean },
    inboxShowNotifications: { id: 1, type: Boolean },
    questsShowAbandoned: { id: 2, type: Boolean },
  },
});

const v2 = defineField(v1, {
  remove: [
    "inboxShowArchived",
    "inboxShowNotifications",
    "questsShowAbandoned",
  ],
  add: {
    agree: { id: 0, type: Number },
  },
});

export default class Settings
  extends ProfileSubclassBase<RawSettings>
  implements RawSettings
{
  static override fields = [v1, v2];
  static override migrators = [
    this.defineMigrator(v1, v2, async (data) => {
      delete data.inboxShowArchived;
      delete data.inboxShowNotifications;
      delete data.questsShowAbandoned;

      data.agree = 0;
    }),
  ];

  agree: number = 0;
}
