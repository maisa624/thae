import { MarketShell } from "@/components/shells";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <MarketShell>{children}</MarketShell>;
}
