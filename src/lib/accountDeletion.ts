/**
 * True from the moment "Delete account" starts until the page reloads (or the
 * attempt fails). While it is set, nothing may write the profile back to the
 * backend — otherwise the cloud sync could re-create the row the deletion has
 * just removed.
 */
let deleting = false;

export const isDeletingAccount = (): boolean => deleting;

export function setDeletingAccount(value: boolean): void {
  deleting = value;
}
