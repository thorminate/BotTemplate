import { getModelForClass } from "@typegoose/typegoose";
import profileStorage from "#profile/utils/profileStorage.js";

export default getModelForClass(profileStorage);
