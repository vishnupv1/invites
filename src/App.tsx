import { lazy, Suspense, useLayoutEffect, useState, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import { Admin } from "./pages/Admin";
import { Auth } from "./pages/Auth";
import { CreateGuest } from "./pages/CreateGuest";
import { Editor } from "./pages/Editor";
import { Home } from "./pages/Home";
import { InvitePage } from "./pages/InvitePage";
import { SiteFooter } from "./components/SiteFooter";
import { DesktopNav } from "./components/shell/DesktopNav";
import { IrApp } from "./components/shell/IrApp";
import { WhatsAppBubble } from "./components/shell/WhatsAppBubble";
import { PageMeta } from "./lib/seo";
import { Studio } from "./pages/Studio";
import { TemplatePage } from "./pages/TemplatePage";
import { Spinner } from "./components/Loader";
import { OpenInvite } from "./pages/OpenInvite";
import { BrowsePage } from "./pages/BrowsePage";
import { EmbedInvite } from "./pages/EmbedInvite";
import { GuideArticle, GuidesIndex } from "./pages/Guides";
import { Topic } from "./pages/Topic";
import { TOPICS } from "./data/topics";
import { redirectTarget } from "./data/paths";
import { Feedback } from "./pages/Feedback";
import { Contact, Privacy, Refunds, Terms } from "./pages/Legal";
import { Occasions } from "./pages/Occasions";
import { Pricing } from "./pages/Pricing";
import { NotFound, Unauthorized } from "./pages/Unauthorized";
import { WelcomeSignIn } from "./components/WelcomeSignIn";
import { useSession } from "./session";

const DesignCheck = lazy(() => import("./pages/DesignCheck"));

function adminMayOpen(pathname: string) {
  return (
    pathname === "/admin" ||
    pathname === "/create" ||
    pathname.startsWith("/create/") ||
    pathname.startsWith("/template/") ||
    pathname.startsWith("/browse") ||
    pathname.startsWith("/open/") ||
    pathname.startsWith("/i/") ||
    pathname.startsWith("/embed/")
  );
}

function RequireAccount({ children }: { children: ReactNode }) {
  const { ready, signedIn, host } = useSession();
  const location = useLocation();
  if (!ready) return <div className="acct-wait" aria-busy="true" aria-label="Loading"><Spinner size="md" /></div>;
  if (host?.admin) return <Navigate to="/admin" replace />;
  if (!signedIn) {
    return <Navigate to="/unauthorized" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }
  return children;
}

function SessionGate({ children }: { children: ReactNode }) {
  const { ready, host } = useSession();
  const { pathname } = useLocation();
  const [opened, setOpened] = useState(ready);
  if (ready && !opened) setOpened(true);
  // Signing in from the editor must not close it, or the file being added is lost.
  const editing = opened && (pathname === "/create" || pathname.startsWith("/create/"));
  if (!ready && !editing) return <div className="acct-wait" aria-busy="true" aria-label="Loading"><Spinner size="md" /></div>;
  if (host?.admin && !adminMayOpen(pathname)) return <Navigate to="/admin" replace />;
  return children;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    document.querySelectorAll(".rsvp-main, .ir-detail-scroll, .ir-browse-grid").forEach((node) => {
      if (node instanceof HTMLElement) node.scrollTop = 0;
    });
  }, [pathname]);
  return null;
}

function LegacyRedirect() {
  const { pathname } = useLocation();
  const { id } = useParams();
  const target = redirectTarget(pathname) ?? (id ? redirectTarget(`/c/${id}`) : undefined) ?? "/occasions";
  return <Navigate to={target} replace />;
}

function Shell({ children }: { children: ReactNode }) {
  return (
    <IrApp>
      <DesktopNav />
      <main className="wrap">{children}</main>
      <SiteFooter />
    </IrApp>
  );
}

export default function App() {
  return (
    <>
      <PageMeta />
      <ScrollToTop />
      <SessionGate>
      <WelcomeSignIn />
      <WhatsAppBubble />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/how" element={<Home focus="how" />} />
        <Route path="/features" element={<Home focus="features" />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route path="/faq" element={<Home focus="faq" />} />
        <Route path="/occasions" element={<Occasions />} />
        <Route path="/login" element={<Auth />} />
        <Route
          path="/design-check"
          element={
            <Suspense fallback={<div className="acct-wait" aria-busy="true" aria-label="Loading"><Spinner size="md" /></div>}>
              <DesignCheck />
            </Suspense>
          }
        />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/refunds" element={<Refunds />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/guides" element={<GuidesIndex />} />
        <Route path="/guides/:slug" element={<GuideArticle />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/browse/:id?" element={<BrowsePage />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/templates" element={<RequireAccount><Studio view="templates" /></RequireAccount>} />
        <Route path="/preview/:id" element={<RequireAccount><TemplatePage library /></RequireAccount>} />
        <Route path="/open/:id" element={<OpenInvite />} />
        {TOPICS.map((topic) => (
          <Route
            key={topic.id}
            path={topic.path}
            element={
              <Shell>
                <Topic />
              </Shell>
            }
          />
        ))}
        <Route path="/c/:id" element={<LegacyRedirect />} />
        <Route path="/embed/:id" element={<EmbedInvite />} />
        <Route path="/template/:id" element={<TemplatePage />} />
        <Route path="/create" element={<CreateGuest />} />
        <Route path="/create/:id" element={<Editor />} />
        <Route path="/studio" element={<RequireAccount><Studio view="dashboard" /></RequireAccount>} />
        <Route path="/events" element={<RequireAccount><Studio view="events" /></RequireAccount>} />
        <Route path="/drafts" element={<RequireAccount><Studio view="drafts" /></RequireAccount>} />
        <Route path="/favorites" element={<RequireAccount><Studio view="favorites" /></RequireAccount>} />
        <Route path="/guests" element={<RequireAccount><Studio view="guests" /></RequireAccount>} />
        <Route path="/wishes" element={<RequireAccount><Studio view="wishes" /></RequireAccount>} />
        <Route path="/purchases" element={<RequireAccount><Studio view="purchases" /></RequireAccount>} />
        <Route path="/settings" element={<RequireAccount><Studio view="settings" /></RequireAccount>} />
        <Route path="/i/:code" element={<InvitePage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
      </SessionGate>
    </>
  );
}
