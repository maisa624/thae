"use client";

import { tr } from "@/lib/i18n";
import { ChevronDown, LogOut, RotateCcw, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { LanguageToggle } from "@/components/language";
import { useStore } from "@/components/store";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ROLE_HOME, ROLE_LABEL } from "@/lib/constants";
import { session } from "@/lib/mock-api";
import { demoAccountIds } from "@/mocks/users";

export function AccountMenu() {
  const snapshot = useStore();
  const router = useRouter();
  if (!snapshot) return <LanguageToggle />;
  const { db, user } = snapshot;

  return (
    <div className="flex items-center gap-2">
    <LanguageToggle />
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="max-w-32 text-foreground sm:max-w-48">
          <UserRound aria-hidden />
          <span className="truncate">{user ? user.name : tr("Demo login")}</span>
          <ChevronDown aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>{tr("Switch demo account")}</DropdownMenuLabel>
        {db.users.filter((u) => demoAccountIds.includes(u.id)).map((account) => (
          <DropdownMenuItem
            key={account.id}
            onSelect={() => {
              session.signIn(account.id);
              router.push(ROLE_HOME[account.role]);
            }}
          >
            <div>
              <p className="font-medium">{account.name}{account.id === user?.id && tr(" (current)")}</p>
              <p className="text-xs text-muted-foreground">{tr(ROLE_LABEL[account.role])}</p>
            </div>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() => {
            session.resetData();
            toast.success(tr("Demo data restored."));
          }}
        >
          <RotateCcw aria-hidden /> {tr("Reset demo data")}
        </DropdownMenuItem>
        {user && (
          <DropdownMenuItem onSelect={() => { session.signIn(null); router.push("/"); }}>
            <LogOut aria-hidden /> {tr("Sign out")}
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
    </div>
  );
}
