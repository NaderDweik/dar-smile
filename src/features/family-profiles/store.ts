// Device storage for saved people. Every call is guarded: storage may be blocked or hold junk.
import { KEY, parsePeople, type Person } from './logic';

export function loadPeople(): Person[] {
  try {
    return parsePeople(JSON.parse(window.localStorage.getItem(KEY) ?? 'null'));
  } catch {
    return [];
  }
}

export function savePeople(list: Person[]): boolean {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}
