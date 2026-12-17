import {getSession} from "./auth";

// Legacy global entries have no owner, so never assign them to the next login.
export function progressKey(key: string) {
  return key + ":" + (getSession()?.id || "guest");
}
