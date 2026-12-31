import { lazy, Suspense, useLayoutEffect, useState, type ComponentType, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import { WhatsAppBubble } from "./components/shell/WhatsAppBubble";
import { PageMeta } from "./lib/seo";
import { DesignWait } from "./components/DesignWait";
import { LoadBoundary } from "./components/LoadBoundary";
import { Spinner } from "./components/Loader";
import { loadChunk } from "./lib/load-chunk";
import { TOPICS } from "./data/topics";
import { redirectTarget } from "./data/paths";
import { useSession } from "./session";

/** Each page is its own download, so a guest opening an invitation never fetches the editor or the dashboard. */
function page<P>(load: () => Promise<ComponentType<P>>) {
  return lazy(() => loadChunk(load).then((component) => ({ default: component })));
}

const Admin = page(() => import("./pages/Admin").then((module) => module.Admin));
const Auth = page(() => import("./pages/Auth").then((module) => module.Auth));
const CreateGuest = page(() => import("./pages/CreateGuest").then((module) => module.CreateGuest));
const Editor = page(() => import("./pages/Editor").then((module) => module.Editor));
const Home = page(() => import("./pages/Home").then((module) => module.Home));
const InvitePage = page(() => import("./pages/InvitePage").then((module) => module.InvitePage));
const Studio = page(() => import("./pages/Studio").then((module) => module.Studio));
const TemplatePage = page(() => import("./pages/TemplatePage").then((module) => module.TemplatePage));
const OpenInvite = page(() => import("./pages/OpenInvite").then((module) => module.OpenInvite));
const BrowsePage = page(() => import("./pages/BrowsePage").then((module) => module.BrowsePage));
const EmbedInvite = page(() => import("./pages/EmbedInvite").then((module) => module.EmbedInvite));
const Topic = page(() => import("./pages/Topic").then((module) => module.Topic));
const Feedback = page(() => import("./pages/Feedback").then((module) => module.Feedback));
const Occasions = page(() => import("./pages/Occasions").then((module) => module.Occasions));
const Pricing = page(() => import("./pages/Pricing").then((module) => module.Pricing));
const GuideArticle = page(() => import("./pages/Guides").then((module) => module.GuideArticle));
const GuidesIndex = page(() => import("./pages/Guides").then((module) => module.GuidesIndex));
const BlogArticle = page(() => import("./pages/Blog").then((module) => module.BlogArticle));
const BlogIndex = page(() => import("./pages/Blog").then((module) => module.BlogIndex));
const Contact = page(() => import("./pages/Legal").then((module) => module.Contact));
const Privacy = page(() => import("./pages/Legal").then((module) => module.Privacy));
const Refunds = page(() => import("./pages/Legal").then((module) => module.Refunds));
const Terms = page(() => import("./pages/Legal").then((module) => module.Terms));
const NotFound = page(() => import("./pages/Unauthorized").then((module) => module.NotFound));
const Unauthorized = page(() => import("./pages/Unauthorized").then((module) => module.Unauthorized));
const Shell = page(() => import("./components/shell/SiteShell").then((module) => module.SiteShell));
const WelcomeSignIn = page(() => import("./components/WelcomeSignIn").then((module) => module.WelcomeSignIn));
const DesignCheck = page(() => import("./pages/DesignCheck").then((module) => module.default));

function isGuestPage(pathname: string) {
  return pathname.startsWith("/i/") || pathname.startsWith("/embed/");
}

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
  // An invitation never waits for the account check. The API may be slow or down.
  if (!ready && !editing && !isGuestPage(pathname)) return <div className="acct-wait" aria-busy="true" aria-label="Loading"><Spinner size="md" /></div>;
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

/** Guests get a plain wait, with nothing of the site's own look before the invitation. */
function PageWait({ guest }: { guest: boolean }) {
  if (guest) return <DesignWait />;
  return <div className="acct-wait" aria-busy="true" aria-label="Loading"><Spinner size="md" /></div>;
}

export default function App() {
  const { pathname } = useLocation();
  const guest = isGuestPage(pathname);
  return (
    <>
      <PageMeta />
      <ScrollToTop />
      <SessionGate>
      {guest ? null : (
        <LoadBoundary quiet at={pathname}>
          <Suspense fallback={null}><WelcomeSignIn /></Suspense>
        </LoadBoundary>
      )}
      <WhatsAppBubble />
      <LoadBoundary at={pathname}>
      <Suspense fallback={<PageWait guest={guest} />}>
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
          element={<DesignCheck />}
        />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/refunds" element={<Refunds />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/feedback" element={<Feedback />} />
        <Route path="/guides" element={<GuidesIndex />} />
        <Route path="/guides/:slug" element={<GuideArticle />} />
        <Route path="/blog" element={<BlogIndex />} />
        <Route path="/blog/:slug" element={<BlogArticle />} />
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
      </Suspense>
      </LoadBoundary>
      </SessionGate>
    </>
  );
}
