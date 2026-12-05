import { WorkspaceShell } from "@/components/shells";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <WorkspaceShell area="provider">{children}</WorkspaceShell>;
}
