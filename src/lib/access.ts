import { hashKey } from "./keys";
import type { StoredSite } from "./store/types";

// Who may edit a site? Its signed-in owner, OR whoever holds the secret edit key.
// Pure function = easy to unit test (security logic should always be tested).
export function canEdit(site: StoredSite, who: { userId?: string | null; key?: string | null }): boolean {
  if (who.userId && site.ownerId && who.userId === site.ownerId) return true;
  if (who.key && site.editKeyHash === hashKey(who.key)) return true;
  return false;
}
