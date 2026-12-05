"use client";

import { tr } from "@/lib/i18n";
import { UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { EmptyState } from "@/components/common";
import { PageSkeleton, useStore } from "@/components/store";
import { Button } from "@/components/ui/button";
import { ROLE_LABEL } from "@/lib/constants";
import { session } from "@/lib/mock-api";
import { demoAccountIds } from "@/mocks/users";
import type { Database, Role, User } from "@/types";

/** Shows a view to matching demo roles. A navigation convenience only, not access control. */
export function RoleGate({ roles, children }: { roles: Role[]; children: (db: Database, user: User) => ReactNode }) {
  const snapshot = useStore();
  if (!snapshot) return <PageSkeleton />;
  const { db, user } = snapshot;
  if (user && roles.includes(user.role)) return children(db, user);

  return (
    <EmptyState
      icon={UserRound}
      title={tr("Choose a demo account")}
      hint={tr("This area is for: {roles}.", { roles: roles.map((r) => tr(ROLE_LABEL[r]).toLowerCase()).join(", ") })}
      action={
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {db.users.filter((u) => demoAccountIds.includes(u.id) && roles.includes(u.role)).map((account) => (
            <Button key={account.id} onClick={() => session.signIn(account.id)}>
              {tr("Continue as {name} ({role})", { name: account.name, role: tr(ROLE_LABEL[account.role]) })}
            </Button>
          ))}
        </div>
      }
    />
  );
}
