"use client";

import { useState } from "react";
import type { InvitedMember, RosterMember } from "@/types/roster";

export type InvitedMembersApi = {
  invited: Record<string, InvitedMember>;
  invitedIds: string[];
  toggleMember: (id: string, checked: boolean) => void;
  setCanEdit: (id: string, canEdit: boolean) => void;
  toggleSelectAll: (ids: string[], checked: boolean) => void;
  bulkSetCanEdit: (ids: string[], canEdit: boolean) => void;
  bulkRemove: (ids: string[]) => void;
  clearAll: () => void;
};

export function useInvitedMembers(
  roster: RosterMember[],
): InvitedMembersApi {
  const [invited, setInvited] = useState<Record<string, InvitedMember>>({});

  const findMember = (id: string) => roster.find((m) => m.id === id) ?? null;

  const toggleMember = (id: string, checked: boolean) => {
    setInvited((prev) => {
      const next = { ...prev };
      if (checked) {
        const member = findMember(id);
        if (member) next[id] = { member, canEdit: false };
      } else {
        delete next[id];
      }
      return next;
    });
  };

  const setCanEdit = (id: string, canEdit: boolean) => {
    setInvited((prev) =>
      prev[id] ? { ...prev, [id]: { ...prev[id], canEdit } } : prev,
    );
  };

  const toggleSelectAll = (ids: string[], checked: boolean) => {
    setInvited((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        if (checked) {
          if (!next[id]) {
            const member = findMember(id);
            if (member) next[id] = { member, canEdit: false };
          }
        } else {
          delete next[id];
        }
      });
      return next;
    });
  };

  const bulkSetCanEdit = (ids: string[], canEdit: boolean) => {
    setInvited((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        if (next[id]) next[id] = { ...next[id], canEdit };
      });
      return next;
    });
  };

  const bulkRemove = (ids: string[]) => {
    setInvited((prev) => {
      const next = { ...prev };
      ids.forEach((id) => delete next[id]);
      return next;
    });
  };

  const clearAll = () => setInvited({});

  return {
    invited,
    invitedIds: Object.keys(invited),
    toggleMember,
    setCanEdit,
    toggleSelectAll,
    bulkSetCanEdit,
    bulkRemove,
    clearAll,
  };
}
