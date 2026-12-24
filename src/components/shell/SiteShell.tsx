import type { ReactNode } from "react";
import { SiteFooter } from "../SiteFooter";
import { DesktopNav } from "./DesktopNav";
import { IrApp } from "./IrApp";

export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <IrApp>
      <DesktopNav />
      <main className="wrap">{children}</main>
      <SiteFooter />
    </IrApp>
  );
}
