import { nanoid } from "nanoid";

export function newOrganiserToken() {
  return `org_${nanoid(12)}`;
}

export function newManageToken() {
  return nanoid(16);
}
