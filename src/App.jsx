import { createContext, lazy, Suspense, useContext, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  CircleHelp,
  Clock3,
  Compass,
  CreditCard,
  FileCheck2,
  FileText,
  Filter,
  Globe2,
  House,
  Inbox,
  LayoutDashboard,
  Layers3,
  Loader2,
  LogOut,
  Menu,
  MoreHorizontal,
  PenTool,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react";
import "./App.css";
import "./quality-refresh.css";
import "./publication-tracker.css";
import "./control-center.css";
import "./analytics.css";
import "./dashboard-clarity.css";
import "./dashboard-brand.css";
import "./site-integration.css";
import "./pricing-calculator.css";
import "./mobile-centering.css";
import "./landing-refresh.css";
import "./aw-hero.css";
import "./aw-home.css";
import "./liquid-buttons.css";
import "./workspace-extras.css";
import "./site-polish.css";
import "./liquid-glass.css";
import "./dashboard-liquid.css";
import "./pages-refresh.css";
import "./apple-mobile.css";
import { pipelineApi, pipelineLiveEnabled, hasAuthSession, clearLocalSession } from "./pipeline-api";
const Analytics = lazy(() => import("./analytics"));
const SiteIntegration = lazy(() => import("./SiteIntegration"));
import askwiseLogo from "./assets/askwise-avatar.svg";

const stages = [
  ["brief", "Бриф"],
  ["facts", "Факты"],
  ["structure", "Структура"],
  ["writing", "Текст"],
  ["visual", "Инфографика"],
  ["validation", "Проверка"],
  ["review", "AI-ревью"],
  ["publish", "Публикация"],
];
const pages = {
  product: {
    eyebrow: "01 – ПРОДУКТ",
    title: "ИИ-конвейер статей|для роста сайта.",
    lead: "Askwise помогает выпускать статьи сериями: команда ИИ-агентов исследует темы, работает с фактами, строит структуру, пишет материал и проверяет его перед публикацией. Вы видите весь процесс в одном кабинете.",
    cards: [
      [
        "Темы — не из воздуха",
        "SEO-анализ показывает, что ищет аудитория, какие вопросы она задаёт и на какие из них ваш сайт может дать полезный ответ.",
      ],
      [
        "План — вместо хаоса",
        "Темы становятся контент-планом: у каждой статьи есть задача, место в серии и связь с другими материалами.",
      ],
      [
        "Команда — вместо одного запроса",
        "Специализированные ИИ-агенты создают и проверяют статьи по этапам, чтобы выпускать их регулярно и не терять качество.",
      ],
    ],
  },
  how: {
    eyebrow: "02 – КАК ЭТО РАБОТАЕТ",
    title: "От задачи бизнеса|к потоку статей.",
    lead: "Команда ИИ-агентов ведёт каждый материал по понятному маршруту: от темы и фактов до проверки. Вы видите текущий этап, результат и следующий шаг.",
  },
  quality: {
    eyebrow: "03 – КАЧЕСТВО",
    title: "Полезно людям.|Понятно поиску.",
    lead: "Регулярный выпуск не должен снижать качество. Поэтому ИИ-команда проверяет факты, ясность текста, структуру, поисковую логику и готовность материала к публикации.",
  },
  pricing: {
    eyebrow: "04 – ТАРИФЫ",
    title: "Платите за объём|готовых материалов.",
    lead: "Стоимость зависит от того, сколько статей вам нужно выпускать в месяц. Начните с первого потока и оцените, как работает система на вашей нише.",
  },
  journal: {
    eyebrow: "05 – ЖУРНАЛ",
    title: "Как создавать контент,|который находят.",
    lead: "Практичные заметки о SEO-анализе, выборе тем, контент-плане и качестве материалов для сайта.",
  },
};
const pagesEn = {
  product: { eyebrow: "01 – PRODUCT", title: "AI workflow for SEO content|that grows your site.", lead: "Askwise helps you publish articles in series: an AI team researches topics, works with evidence, builds structure, writes the draft, and reviews it before publication. You see the entire process in one workspace.", cards: [["Topics with evidence", "Demand research shows what your audience is looking for, the questions they ask, and where your site can give a useful answer."], ["A plan instead of chaos", "Topics become a content plan: every article has a purpose, a place in the series, and links to related materials."], ["A team, not one prompt", "Specialised AI agents create and review articles in stages, so you can publish consistently without losing quality."]] },
  how: { eyebrow: "02 – HOW IT WORKS", title: "From a business goal|to a flow of articles.", lead: "An AI team takes each article through a clear path: from topic and evidence to review. You see the current stage, the outcome, and the next step." },
  quality: { eyebrow: "03 – QUALITY", title: "Useful to people.|Clear to search.", lead: "Publishing regularly should not reduce quality. That is why the AI team checks facts, clarity, structure, search logic, and publication readiness." },
  pricing: { eyebrow: "04 – PRICING", title: "Pay for the volume|of finished articles.", lead: "Pricing depends on how many articles you need to publish every month. Start with your first workflow and see how the system works for your niche." },
  journal: { eyebrow: "05 – ЖУРНАЛ", title: "How to create content|people can find.", lead: "Practical notes on SEO research, topic selection, content planning, and article quality for your site." },
};
const publicPaths = {
  home: "/",
  product: "/product/",
  how: "/how-it-works/",
  quality: "/quality/",
  pricing: "/pricing/",
  journal: "/journal/",
  privacy: "/privacy/",
  terms: "/terms/",
  payments: "/payments/",
};
const journalSlugs = [
  "fakt-ne-ssylka-a-otvetstvennost",
  "kontent-plan-kak-vybirat-temy",
  "chto-proveryaet-ai-redakciya",
];
const siteOrigin = import.meta.env.VITE_SITE_URL || "https://askwise.ru";
const LanguageContext = createContext({ lang: "ru" });
const useLanguage = () => useContext(LanguageContext);
const isDemoWorkspace = () => {
  try { return window.sessionStorage.getItem("askwise-demo-workspace") === "true"; } catch { return false; }
};

const seoPages = {
  home: {
    title: "Askwise — SEO-контент для сайта: от спроса до готовой статьи",
    description: "Askwise изучает нишу и сайт, собирает контент-план и готовит SEO-статьи с проверкой фактов, структуры и поисковой логики.",
  },
  product: {
    title: "ИИ-конвейер для создания SEO-статей — Askwise",
    description: "Узнайте, как Askwise превращает анализ спроса в контент-план и серию SEO-статей: от фактов до проверки перед публикацией.",
  },
  how: {
    title: "Как работает ИИ-команда для контента — Askwise",
    description: "Восемь этапов создания статьи в Askwise: тема, факты, структура, текст, инфографика, проверка, AI-ревью и публикация.",
  },
  quality: {
    title: "Контроль качества SEO-статей — Askwise",
    description: "Askwise проверяет факты, ясность, структуру, SEO-поля и внутренние ссылки, чтобы материалы были полезны читателям и понятны поиску.",
  },
  pricing: {
    title: "Тарифы Askwise — создание SEO-статей для бизнеса",
    description: "Сравните тарифы Askwise для регулярного выпуска SEO-статей: от первой бесплатной статьи до потока материалов для команды или агентства.",
  },
  journal: {
    title: "Журнал Askwise — SEO, контент-план и качество статей",
    description: "Три экспертные заметки Askwise о работе с фактами, системном контент-плане и контроле качества материалов перед публикацией.",
  },
  privacy: { title: "Политика конфиденциальности — Askwise", description: "Рабочая версия политики конфиденциальности Askwise: какие данные обрабатываются и как защищается рабочее пространство клиента." },
  terms: { title: "Условия использования — Askwise", description: "Рабочая версия условий использования сервиса Askwise до оформления финальной оферты и юридических реквизитов." },
  payments: { title: "Правила оплаты и возвратов — Askwise", description: "Рабочая версия правил оплаты, отмены и возвратов Askwise до подключения платёжного сервиса." },
};
function SeoMeta({ page }) {
  useEffect(() => {
    const article = page.match(/^journal\/(\d+)$/);
    const base = article
      ? {
          title: `${journalArticles[Number(article[1])].title} — Askwise Journal`,
          description: journalArticles[Number(article[1])].lead,
        }
      : seoPages[page] || seoPages.home;
    const url = new URL(urlForPage(page), siteOrigin).toString();
    document.title = base.title;
    const setMeta = (selector, content, attribute = "name") => {
      let element = document.head.querySelector(selector);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attribute, selector.match(/="([^"]+)/)?.[1] || "");
        document.head.append(element);
      }
      element.setAttribute("content", content);
    };
    setMeta('meta[name="description"]', base.description);
    setMeta('meta[property="og:title"]', base.title, "property");
    setMeta('meta[property="og:description"]', base.description, "property");
    setMeta('meta[property="og:url"]', url, "property");
    setMeta('meta[name="twitter:title"]', base.title);
    setMeta('meta[name="twitter:description"]', base.description);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.append(canonical);
    }
    canonical.setAttribute("href", url);
    document.documentElement.lang = "ru";
    document.head.querySelectorAll('link[rel="alternate"][hreflang]').forEach((node) => node.remove());
    const schemaId = "askwise-structured-data";
    document.getElementById(schemaId)?.remove();
    const organization = {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Askwise",
      url: siteOrigin,
      logo: new URL("/favicon.svg", siteOrigin).toString(),
    };
    const website = {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Askwise",
      url: siteOrigin,
      inLanguage: "ru-RU",
    };
    const articleIndex = article ? Number(article[1]) : -1;
    const structuredData = articleIndex >= 0
      ? [
          organization,
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: journalArticles[articleIndex].title,
            description: journalArticles[articleIndex].lead,
            url,
            inLanguage: "ru-RU",
            datePublished: "2026-11-18",
            dateModified: "2026-11-29",
            author: { "@type": "Organization", name: "Askwise Editorial" },
            publisher: { "@type": "Organization", name: "Askwise", logo: { "@type": "ImageObject", url: new URL("/favicon.svg", siteOrigin).toString() } },
            mainEntityOfPage: { "@type": "WebPage", "@id": url },
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Главная", item: siteOrigin },
              { "@type": "ListItem", position: 2, name: "Журнал", item: new URL(urlForPage("journal"), siteOrigin).toString() },
              { "@type": "ListItem", position: 3, name: journalArticles[articleIndex].title, item: url },
            ],
          },
        ]
      : [organization, website, ...(page === "product" ? [{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "Askwise",
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          inLanguage: "ru-RU",
          description: base.description,
          url,
        }] : [])];
    const script = document.createElement("script");
    script.id = schemaId;
    script.type = "application/ld+json";
    script.text = JSON.stringify(structuredData);
    document.head.append(script);
  }, [page]);
  return null;
}
const legacyPagePaths = {
  home: "/",
  product: "/product/",
  how: "/how-it-works/",
  quality: "/quality/",
  pricing: "/pricing/",
  journal: "/journal/",
  privacy: "/privacy/",
  terms: "/terms/",
  payments: "/payments/",
};
const internalPages = ["login", "signup", "onboarding", "app"];
const appTabs = new Set(["overview", "requests", "plan", "queue", "published", "analytics", "agents", "site", "leads", "reports", "subscription", "workspace"]);
function appLocation() {
  const value = decodeURIComponent(window.location.hash.slice(1));
  const [route, query = ""] = value.split("?");
  const match = route.match(/^app(?:\/([^/]+))?(?:\/([^/]+))?$/);
  const tab = match?.[1];
  return {
    tab: tab && appTabs.has(tab) ? tab : "overview",
    requestId: tab === "requests" ? match?.[2] || "" : "",
    filter: new URLSearchParams(query).get("filter") || "",
  };
}
function pageFromLocation() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const hash = decodeURIComponent(window.location.hash.slice(1));
  if (internalPages.includes(hash) || /^app(?:\/|$)/.test(hash) || /^invite\/.+/.test(hash) || /^reset-password\/.+/.test(hash))
    return { page: hash.startsWith("app") ? "app" : hash };
  const match = Object.entries(publicPaths).find(([, url]) =>
    path === (url.replace(/\/+$/, "") || "/"),
  );
  if (match) return { page: match[0] };
  const articleIndex = journalSlugs.findIndex((slug) => path === `/journal/${slug}`);
  if (articleIndex >= 0) return { page: `journal/${articleIndex}` };
  return { page: legacyPagePaths[hash] || "home" };
}
function urlForPage(page) {
  if (publicPaths[page]) return publicPaths[page];
  const article = page.match(/^journal\/(\d+)$/);
  if (article && journalSlugs[Number(article[1])])
    return `/journal/${journalSlugs[Number(article[1])]}/`;
  return `/#${page}`;
}
const NON_BREAKING_WORDS = new Set([
  "в", "во", "на", "с", "со", "к", "ко", "по", "о", "об", "обо", "от", "ото",
  "до", "из", "изо", "за", "под", "подо", "над", "надо", "при", "для", "без",
  "безо", "у", "про", "через", "и", "а", "но", "да", "или", "либо", "не", "ни",
  "же", "ли", "бы", "что", "как", "где", "чем", "чтобы", "если", "когда",
  "a", "an", "the", "to", "of", "in", "on", "at", "for", "and", "or", "but",
  "with", "from", "by", "as",
]);
const typographic = (text) => {
  if (typeof text !== "string") return text;
  const tokens = text.trim().split(/[ \t\n\r]+/);
  if (tokens.length < 2) return text;
  let result = tokens[0];
  for (let i = 1; i < tokens.length; i += 1) {
    const previous = tokens[i - 1]
      .replace(/^[«„“("']+|[.,:;!?»”")]+$/g, "")
      .toLowerCase();
    const current = tokens[i];
    const currentIsDash = /^[—–-]$/.test(current);
    result += (NON_BREAKING_WORDS.has(previous) && !currentIsDash ? "\u00A0" : " ") + current;
  }
  return result;
};
const split = (t) => (
  <>
    {t.split("|").map((s, i) => (
      <span key={s}>
        {s}
        {i < t.split("|").length - 1 && <br />}
      </span>
    ))}
  </>
);
function Logo({ go }) {
  return (
    <button className="logo" onClick={() => go("home")}>
      <img className="logo-mark" src={askwiseLogo} alt="" />
      Askwise<span className="logo-dot">.</span>
    </button>
  );
}
const PUBLIC_NAV = [
  ["Продукт", "product", Layers3, "glow"],
  ["Как это работает", "how", Compass, "spin"],
  ["Качество", "quality", ShieldCheck, "drop"],
  ["Тарифы", "pricing", CreditCard, "wave"],
];
function GlassNav({ activeId, go }) {
  const navRef = useRef(null);
  const lensRef = useRef(null);
  const dropsRef = useRef(null);
  const [hoverIndex, setHoverIndex] = useState(null);
  const activeIndex = PUBLIC_NAV.findIndex(([, id]) => id === activeId);
  const targetIndex = hoverIndex !== null ? hoverIndex : activeIndex;

  useEffect(() => {
    const nav = navRef.current;
    const lens = lensRef.current;
    const dropLayer = dropsRef.current;
    if (!nav || !lens) return undefined;
    const update = () => {
      const buttons = nav.querySelectorAll("button[data-nav-id]");
      const button = buttons[targetIndex];
      if (!button) {
        lens.style.opacity = "0";
        lens.dataset.rest = "true";
        if (dropLayer) dropLayer.style.opacity = "0";
        return;
      }
      const navRect = nav.getBoundingClientRect();
      const rect = button.getBoundingClientRect();
      const x = rect.left - navRect.left - nav.clientLeft;
      lens.style.width = `${rect.width}px`;
      lens.style.transform = `translate3d(${x}px, 0, 0) scale(${hoverIndex === null ? 1 : 1.04})`;
      lens.style.opacity = hoverIndex === null ? "0.78" : "1";
      lens.dataset.rest = hoverIndex === null ? "true" : "false";
      if (dropLayer) {
        dropLayer.style.width = `${rect.width}px`;
        dropLayer.style.transform = `translate3d(${x}px, 0, 0)`;
        dropLayer.style.opacity = "1";
      }
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(nav);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [targetIndex, hoverIndex, activeId]);

  const spawnDrops = (count = 3) => {
    const host = dropsRef.current;
    if (!host || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    host.replaceChildren();
    const slots = [0.25, 0.52, 0.76];
    for (let i = 0; i < count; i += 1) {
      const drop = document.createElement("i");
      const size = i === 0 ? 10.4 + Math.random() * 1.6 : 7.6 + Math.random() * 2;
      const slot = slots[i % slots.length] + (Math.random() * 0.1 - 0.05);
      drop.className = "nav-drop";
      drop.style.setProperty("--s", `${size.toFixed(1)}px`);
      drop.style.setProperty("--x", `${(slot * 100).toFixed(1)}%`);
      drop.style.setProperty("--y", `${(60 + Math.random() * 18).toFixed(1)}%`);
      drop.style.setProperty("--dx", `${(Math.random() * 4 - 2).toFixed(1)}px`);
      drop.style.setProperty("--dy", `${(7 + Math.random() * 6).toFixed(1)}px`);
      drop.style.animationDelay = `${i * 90 + Math.round(Math.random() * 60)}ms`;
      host.appendChild(drop);
      const clean = () => drop.remove();
      drop.addEventListener("animationend", clean, { once: true });
      window.setTimeout(clean, 2500);
    }
  };

  return (
    <nav
      ref={navRef}
      className="site-nav"
      aria-label="Разделы сайта"
      onPointerLeave={() => setHoverIndex(null)}
    >
      <span className="nav-glass-lens" ref={lensRef} data-rest="true" aria-hidden="true" />
      {PUBLIC_NAV.map(([label, id, Icon, fx], index) => (
        <button
          key={id}
          type="button"
          data-nav-id={id}
          data-fx={fx}
          className={[activeId === id ? "is-current" : "", hoverIndex === index ? "is-lens-target" : ""].filter(Boolean).join(" ")}
          aria-current={activeId === id ? "page" : undefined}
          onPointerEnter={() => { if (hoverIndex !== index) { setHoverIndex(index); spawnDrops(3); } }}
          onFocus={() => setHoverIndex(index)}
          onBlur={() => setHoverIndex(null)}
          onClick={() => { spawnDrops(2); go(id); }}
        >
          <Icon className="nav-icon" size={17} strokeWidth={1.9} aria-hidden="true" />
          <span>{label}</span>
        </button>
      ))}
      <span className="nav-glass-drops" ref={dropsRef} aria-hidden="true" />
    </nav>
  );
}
const MOBILE_DOCK_ITEMS = [
  ["home", "Главная", House],
  ["product", "Продукт", Layers3],
  ["pricing", "Тарифы", CreditCard],
  ["journal", "Журнал", BookOpen],
];
const MOBILE_MENU_ITEMS = [
  ["Главная", "home", House],
  ["Продукт", "product", Layers3],
  ["Как это работает", "how", Compass],
  ["Качество", "quality", ShieldCheck],
  ["Тарифы", "pricing", CreditCard],
  ["Журнал", "journal", BookOpen],
];
function MobileDock({ page, go, hidden = false }) {
  const active = page === "home"
    ? "home"
    : ["product", "how", "quality"].includes(page)
      ? "product"
      : page === "pricing"
        ? "pricing"
        : typeof page === "string" && page.startsWith("journal")
          ? "journal"
          : "";
  return (
    <div className={"mobile-dock" + (hidden ? " is-hidden" : "")} role="navigation" aria-label="Быстрый переход">
      <div className="mobile-dock-shell mobile-dock-glass">
        <span className="mobile-dock-shine" aria-hidden="true" />
        {MOBILE_DOCK_ITEMS.map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            className={"mobile-dock-item" + (active === id ? " is-active" : "")}
            aria-current={active === id ? "page" : undefined}
            onClick={() => go(id)}
          >
            <Icon size={20} strokeWidth={active === id ? 2.3 : 1.9} aria-hidden="true" />
            <span>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
function Header({ go, setMenu, menuOpen, sessionActive, page }) {
  return (
    <header>
      <Logo go={go} />
      <GlassNav activeId={page} go={go} />
      <div className="head-actions">
        {sessionActive ? (
          <button className="mini cta" onClick={() => go("app")}>
            Открыть кабинет <ArrowRight size={14} />
          </button>
        ) : (
          <>
            <button className="login" onClick={() => go("login")}>Войти</button>
            <button className="mini cta" onClick={() => go("signup")}>
              Получить 10 статей бесплатно <ArrowRight size={14} />
            </button>
          </>
        )}
      </div>
      <button
        type="button"
        className="hamb"
        onClick={() => setMenu((x) => !x)}
        aria-label={menuOpen ? "Закрыть меню" : "Открыть меню"}
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
      >
        {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
      </button>
    </header>
  );
}
function StatusFlow({ compact = false }) {
  const { lang } = useLanguage();
  const labels = lang === "en" ? ["Brief", "Facts", "Structure", "Draft", "Visuals", "Validation", "AI review", "Publication"] : stages.map(([, label]) => label);
  return (
    <div className={"status-flow " + (compact ? "compact" : "")}>
      {stages.map(([id], i) => (
        <div className={i < 3 ? "complete" : i === 3 ? "current" : ""} key={id}>
          <span>
            {i < 3 ? (
              <Check size={12} />
            ) : i === 3 ? (
              <i />
            ) : (
              String(i + 1).padStart(2, "0")
            )}
          </span>
          <b>{labels[i]}</b>
          {i < stages.length - 1 && <em />}
        </div>
      ))}
    </div>
  );
}
function Landing({ go }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const [readingProgress, setReadingProgress] = useState(0);
  const [activeFeature, setActiveFeature] = useState(0);
  const [activeWorkspaceTab, setActiveWorkspaceTab] = useState(0);
  const [pricingAudience, setPricingAudience] = useState("site");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const t = en ? {
    label: "AI EDITORIAL WORKFLOW FOR SEO", hero: "Ready-to-publish SEO articles for your site", lead: "Askwise studies your niche and website, builds a content plan, and prepares articles with fact and structure checks. You approve and publish.", benefits: ["A content plan for your site", "Facts and SEO logic checked", "You approve before publishing"], cta: "Get 10 articles free", example: "See how it works", micro: "7 days of access · 10 articles · no card required", processLabel: "01 – HOW IT WORKS", process: "From your website to a ready-to-review article — in one clear workflow", processLead: "Askwise handles the repeatable editorial work. You can see every stage and step in whenever your context or decision is needed.", steps: [["Add your site and goal", "Tell us what your business does and who the content is for."], ["Get topics and a content plan", "Each topic connects search demand with your product and site structure."], ["Review a prepared article", "The AI editorial workflow researches the topic, builds the logic, and prepares the draft."], ["Approve before publishing", "Check the outcome and comments, then make the final decision."]], getLabel: "02 – YOUR CONTENT SYSTEM", get: "Not a pile of drafts — a content system you can manage", value: [["A plan for your website", "Topics reflect your niche, product, audience, and search demand."], ["Connected SEO articles", "Materials work as a series, not as a random publishing list."], ["A visible workflow", "See research, structure, drafting, review, and comments for every topic."], ["Quality checks", "Facts, clarity, SEO fields, and internal links are checked before release."], ["Your final word", "Askwise never publishes on its own; the decision stays with you or your team."], ["Your brand context", "Include your products, audience, voice, competitors, and editorial rules."]], compare: "Do more than write a draft. Understand what to write — and why.", quality: "Quality is checked before release — not after something goes wrong", audience: "For teams that need content regularly — without chaos in topics and drafts", pricing: "Try 10 articles first. Then choose the pace that fits.", faq: "Frequently asked questions", final: "Start with 10 free articles — see the whole workflow in your niche" } : {
    label: "ИИ-РЕДАКЦИЯ ДЛЯ SEO-КОНТЕНТА", hero: "Готовые SEO-статьи для вашего сайта", lead: "Askwise изучает вашу нишу и сайт, собирает контент-план и готовит статьи с проверкой фактов и структуры. Вам остаётся утвердить и опубликовать.", benefits: ["Контент-план под ваш сайт", "Факты и SEO-логика проверены", "Публикацию утверждаете вы"], cta: "Получить 10 статей бесплатно", example: "Как это работает", micro: "7 дней доступа · 10 статей · без привязки карты", processLabel: "01 – КАК ЭТО РАБОТАЕТ", process: "От адреса сайта до готовой статьи — в понятном процессе", processLead: "Askwise берёт на себя повторяющиеся редакционные этапы. Вы видите ход работы и подключаетесь там, где нужен ваш контекст или решение.", steps: [["Добавляете сайт и задачу", "Расскажите, чем занимается бизнес и для кого вы пишете."], ["Получаете темы и контент-план", "Темы связываются со спросом, продуктом и структурой сайта."], ["Получаете подготовленный материал", "ИИ-редакция исследует тему, выстраивает логику и готовит статью."], ["Утверждаете перед публикацией", "Проверяете результат, комментарии и принимаете финальное решение."]], getLabel: "02 – ВАША КОНТЕНТ-СИСТЕМА", get: "Не набор черновиков, а управляемую контент-систему", value: [["Контент-план для вашего сайта", "Темы учитывают нишу, продукт, аудиторию и поисковый спрос."], ["Связанные SEO-статьи", "Материалы работают как серия, а не как случайный список публикаций."], ["Прозрачный процесс", "Видно исследование, структуру, текст, проверку и комментарии."], ["Контроль качества", "Факты, ясность, SEO-поля и внутренние ссылки проверяются до публикации."], ["Ваше финальное слово", "Askwise не публикует материалы самостоятельно — решение остаётся за вами."], ["Контекст бренда", "Учитывайте продукты, аудиторию, стиль, конкурентов и редакционные ограничения."]], compare: "Не просто написать текст. Сначала понять, что и зачем писать.", quality: "Качество проверяется до публикации, а не после проблем", audience: "Для тех, кому нужен контент регулярно — без хаоса в темах и черновиках", pricing: "Сначала попробуйте 10 статей. Затем выберите нужный темп.", faq: "Частые вопросы", final: "Начните с 10 бесплатных статей — увидите весь процесс на своей нише" };
  t.cta = en ? "Get it free" : "Получить бесплатно";
  if (!en) t.quality = <><span>Качество проверяется</span><span className="quality-title-accent">до публикации</span><span>а не после проблем</span></>;
  const scroll = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const checks = en ? ["Facts and sources", "Logic and structure", "SEO and site connections", "Clarity and brand rules"] : ["Факты и источники", "Логика и структура", "SEO и связи со страницами сайта", "Ясность и правила бренда"];
  const faqs = en ? [["How is Askwise different from article generators?", "A generator writes from a prompt. Askwise supports the full path from your site and content plan to a checked article you approve."], ["What is included in the first free article?", "Topic preparation, structure, draft, SEO fields, and checks before your approval."], ["How long does it take to prepare an article?", "The timing depends on the topic and the context you provide. You can see each stage in the workspace instead of waiting for an unexplained final draft."], ["Can I set the tone and brand rules?", "Yes. Add your products, audience, preferred terminology, examples, restrictions, and editorial guidelines. They stay visible throughout the workflow."], ["Can Askwise publish without me?", "No. Publication is a separate decision made by you or your team."], ["Can I ask for changes before approval?", "Yes. Review the material, comments, and source notes, then return it for a focused revision before you approve it."], ["Do I need an existing content plan?", "No. Askwise can start with your website and business goal, then prepare connected topics and a content plan."], ["What happens after the free article?", "You can choose a plan for ongoing work or return later. There are no automatic charges."]] : [["Чем Askwise отличается от генераторов статей?", "Генератор создаёт текст по запросу. Askwise помогает выстроить весь путь: от сайта и контент-плана до статьи, проверок и утверждения."], ["Что входит в первую бесплатную статью?", "Подготовка темы, структура, текст, SEO-поля и проверки перед вашим утверждением."], ["Сколько времени занимает подготовка статьи?", "Срок зависит от темы и контекста, который вы добавите. В кабинете виден каждый этап, поэтому вы не ждёте необъяснимый финальный черновик."], ["Можно ли задать тон и правила бренда?", "Да. Добавьте продукты, аудиторию, предпочтительные термины, примеры, ограничения и редакционные правила. Они остаются видимыми на всём маршруте материала."], ["Может ли Askwise опубликовать статью без меня?", "Нет. Публикация — отдельное решение пользователя или его команды."], ["Можно ли попросить доработки перед утверждением?", "Да. Посмотрите материал, комментарии и основания, затем верните его на адресную доработку перед утверждением."], ["Нужен ли готовый контент-план?", "Нет. Можно начать с сайта и цели бизнеса: Askwise подготовит связанные темы и контент-план."], ["Что будет после бесплатной статьи?", "Вы сможете выбрать тариф для регулярной работы или вернуться позже. Автоматического списания нет."]];
  const homeFeatures = en ? [
    {
      short: "Topics with evidence",
      card: "Demand research shows what your audience is looking for, the questions they ask, and where your site can give a useful answer.",
      label: "NICHE SEO RESEARCH",
      title: "Articles begin with understanding the niche, not with a neural network.",
      text: "Before a workflow starts, Askwise helps identify what the audience searches for, which problems it wants to solve, and which topics competitors already cover. The AI team receives a considered plan instead of random ideas.",
      outcome: "Your site answers questions people actually ask",
      steps: ["What the audience searches for", "Which topics are already covered", "What to publish first"],
    },
    {
      short: "A plan instead of chaos",
      card: "Topics become a content plan: every article has a purpose, a place in the series, and links to related materials.",
      label: "CONTENT PLAN",
      title: "Every topic gets its place in the system.",
      text: "Before drafting begins, you can see which reader question the material answers, which search intent it serves, and where it takes the reader next. The content plan becomes a clear queue for the AI team.",
      outcome: "Every article has a role in the larger series",
      steps: ["Reader question", "Answer plan and SEO fields", "Links to related pages"],
    },
    {
      short: "A team, not one prompt",
      card: "Specialised AI agents create and review articles in stages, so you can publish consistently without losing quality.",
      label: "QUALITY CONTROL",
      title: "Volume grows while quality stays under control.",
      text: "Quality agents check facts, clarity, structure, required elements, and internal links. If something is not ready, feedback returns to the right stage instead of getting lost in a finished draft.",
      outcome: "Quality is reviewed before anything goes live",
      steps: ["Facts and sources", "Clarity and format", "Pre-publication check"],
    },
  ] : [
    {
      short: "Темы — не из воздуха",
      card: "SEO-анализ показывает, что ищет аудитория, какие вопросы она задаёт и на какие из них ваш сайт может дать полезный ответ.",
      label: "SEO-АНАЛИЗ НИШИ",
      title: "Статьи начинаются не с нейросети, а с понимания ниши.",
      text: "Перед запуском потока Askwise помогает определить, что ищет аудитория, какие проблемы она пытается решить и какие темы уже раскрывают конкуренты. Так ИИ-команда получает не случайные идеи, а осмысленный план работы.",
      outcome: "Сайт отвечает на вопросы, которые действительно задают",
      steps: ["Что ищет аудитория", "Какие темы уже заняты", "Что стоит выпустить первым"],
    },
    {
      short: "План — вместо хаоса",
      card: "Темы становятся контент-планом: у каждой статьи есть задача, место в серии и связь с другими материалами.",
      label: "КОНТЕНТ-ПЛАН",
      title: "Каждой теме — своё место в системе.",
      text: "До написания видно, какой вопрос читателя решает материал, для какого запроса он нужен и куда поведёт человека дальше. Контент-план становится понятной очередью для команды ИИ-агентов.",
      outcome: "У каждой статьи есть роль в общей серии",
      steps: ["Вопрос читателя", "План ответа и SEO-поля", "Связи с другими страницами"],
    },
    {
      short: "Команда — вместо одного запроса",
      card: "Специализированные ИИ-агенты создают и проверяют статьи по этапам, чтобы выпускать их регулярно и не терять качество.",
      label: "КОНТРОЛЬ КАЧЕСТВА",
      title: "Объём растёт, а качество остаётся под контролем.",
      text: "Агенты качества проверяют факты, ясность, структуру, обязательные элементы и внутренние ссылки. Если что-то не готово, замечание возвращается на нужный этап — проблема не теряется в готовом тексте.",
      outcome: "Качество проверяется до выхода материала",
      steps: ["Факты и источники", "Понятность и формат", "Проверка перед публикацией"],
    },
  ];
  const activeHomeFeature = homeFeatures[activeFeature];
  const homeWorkspaceLabels = en ? ["Plan", "Queue", "Article", "Review"] : ["План", "Очередь", "Материал", "Проверка"];
  const homeWorkspaceCopy = en
    ? ["Topics connected to product pages and reader intent.", "Every article has a visible status and next step.", "Structure, source notes, and a place for internal links.", "Comments stay with the material until it is ready for approval."]
    : ["Темы связаны со страницами продукта и намерением читателя.", "У каждой статьи виден статус и следующий шаг.", "Структура, основания и место для внутренней ссылки.", "Замечания остаются с материалом до готовности к утверждению."];
  const homePlans = en ? [
    { id: "explore", name: "Explore", price: "Free", volume: "10 articles free", text: "Create up to 10 materials, experience the full route, and see whether Askwise works for you.", points: ["Up to 10 articles from brief to result", "Up to 2 websites in one workspace", "Workspace access", "No card required"] },
    { id: "start", name: "Start", price: "4,950 ₽", volume: "up to 30 articles per month", text: "For launching regular SEO content across up to three websites.", points: ["Up to 3 websites in one workspace", "Niche SEO research", "Content plan and queue", "Full AI-agent workflow"] },
    { id: "growth", name: "Growth", price: "7,900 ₽", volume: "up to 50 articles per month", text: "For businesses that need a stable flow of materials.", points: ["Everything in Start", "Up to 5 websites and a shared article pool", "Queue priority", "Article statuses and history"], featured: true },
    { id: "scale", name: "Scale", price: "19,900 ₽", volume: "up to 150 articles per month", text: "For teams and agencies managing several directions.", points: ["Everything in Growth", "Up to 10 websites in one workspace", "Multiple content directions", "Extended team roles"] },
    { id: "custom", name: "Custom", price: "from 44,900 ₽", volume: "300 / 500 / 1000 articles per month", text: "For agencies and networks: a configurable package with a shared pool and a priority queue.", points: ["300 / 500 / 1000 articles per month", "Up to 10–20+ websites in one workspace", "Shared project pool and priority queue", "API, webhooks and advanced reports"], custom: true },
  ] : [
    { id: "explore", name: "Знакомство", price: "Бесплатно", volume: "до 10 статей без оплаты", text: "Чтобы создать до 10 материалов, пройти весь путь и понять, подходит ли вам Askwise.", points: ["До 10 статей от брифа до результата", "До 2 сайтов в одном кабинете", "Доступ к личному кабинету", "Без привязки карты"] },
    { id: "start", name: "Старт", price: "4 950 ₽", volume: "до 30 статей в месяц", text: "Чтобы запустить регулярный SEO-контент и вести до трёх сайтов.", points: ["До 3 сайтов в одном кабинете", "SEO-анализ ниши", "Контент-план и очередь", "Полный цикл ИИ-агентов"] },
    { id: "growth", name: "Рост", price: "7 900 ₽", volume: "до 50 статей в месяц", text: "Для бизнеса, которому нужен стабильный поток материалов.", points: ["Всё из тарифа «Старт»", "До 5 сайтов и общий пул статей", "Приоритет в очереди", "Статусы и история статей"], featured: true },
    { id: "scale", name: "Масштаб", price: "19 900 ₽", volume: "до 150 статей в месяц", text: "Для команд и агентств, которые ведут несколько направлений.", points: ["Всё из тарифа «Рост»", "До 10 сайтов в одном кабинете", "Несколько контент-направлений", "Расширенные роли команды"] },
    { id: "custom", name: "По выбору", price: "от 44 900 ₽", volume: "300 / 500 / 1000 статей в месяц", text: "Для агентств и сетей: гибкий пакет с общим пулом статей и приоритетной очередью.", points: ["300 / 500 / 1000 статей в месяц", "До 10–20+ сайтов в одном кабинете", "Единый пул проектов и приоритетная очередь", "API, webhooks и расширенные отчёты"], custom: true },
  ];
  const onHomeFeatureKey = (event, index) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setActiveFeature(index);
    }
  };
  useEffect(() => {
    if (!selectedPlan) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setSelectedPlan(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedPlan]);

  useEffect(() => {
    const updateProgress = () => {
      const available = document.documentElement.scrollHeight - window.innerHeight;
      setReadingProgress(available > 0 ? Math.min(100, Math.max(0, (window.scrollY / available) * 100)) : 0);
    };
    updateProgress();
    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);
  return <main className="new-landing aw-home">
    <div className="landing-progress" aria-hidden="true"><i style={{ width: `${readingProgress}%` }}/></div>

    <section className="aw-hero" aria-labelledby="hero-title">
      <div className="aw-hero-bg" aria-hidden="true">
        <i className="hero-grid" />
        <i className="hero-wash hero-wash-a" />
        <i className="hero-wash hero-wash-b" />
        <i className="hero-ring hero-ring-a" />
        <i className="hero-ring hero-ring-b" />
      </div>

      <div className="aw-hero-copy">
        <span className="hero-eyebrow">{t.label}</span>
        <h1 id="hero-title" className={en ? "hero-title" : "hero-title hero-title-ru"}>
          {en ? (
            <>Ready-to-publish <span className="hero-grad">SEO articles</span><br />for your site</>
          ) : (
            <>Готовые <span className="hero-grad">SEO-статьи</span><br />для вашего сайта</>
          )}
        </h1>
        <p className="hero-lead">{t.lead}</p>
        <div className="hero-cta-row">
          <button className="cta hero-cta" onClick={() => go("signup")}>
            {t.cta}<ArrowRight />
          </button>
          <a
            className="hero-text-link"
            href="#process"
            onClick={(event) => {
              event.preventDefault();
              scroll("process");
            }}
          >
            {t.example}<ArrowDownIcon />
          </a>
        </div>
      </div>

      <div
        className="aw-hero-visual"
        role="img"
        aria-label={en ? "Askwise workspace preview: content plan, article draft and quality checks" : "Превью рабочего пространства Askwise: контент-план, черновик статьи и проверка качества"}
      >
        <div className="hero-app">
          <div className="hero-app-bar">
            <div className="hero-app-brand">
              <img src={askwiseLogo} alt="" />
              <b>Askwise</b>
              <span>{en ? "Workspace" : "Рабочее пространство"}</span>
            </div>
            <div className="hero-app-flow">
              {(en ? ["Topic", "Facts", "Structure", "Review"] : ["Тема", "Факты", "Структура", "Проверка"]).map((label, i) => (
                <span key={label} className={i === 3 ? "is-current" : "is-done"}>
                  {i === 3 ? <i /> : <Check size={11} />}{label}
                </span>
              ))}
            </div>
            <div className="hero-app-live"><i />{en ? "AI editorial team is active" : "ИИ-редакция работает"}</div>
          </div>

          <div className="hero-app-body">
            <aside className="hero-plan">
              <div className="hero-panel-head">
                <small>{en ? "CONTENT PLAN" : "КОНТЕНТ-ПЛАН"}</small>
                <span>{en ? "12 topics" : "12 тем"}</span>
              </div>
              <ul>
                <li className="is-active">
                  <span className="hero-plan-dot"><Check size={12} /></span>
                  <div><b>{en ? "CRM for the sales team" : "CRM для отдела продаж"}</b><em>{en ? "Ready for review" : "Готово к проверке"}</em></div>
                </li>
                <li>
                  <span className="hero-plan-dot">02</span>
                  <div><b>{en ? "Automating sales reports" : "Автоматизация отчётов"}</b><em>{en ? "Research and structure" : "Исследование и структура"}</em></div>
                </li>
                <li>
                  <span className="hero-plan-dot">03</span>
                  <div><b>{en ? "CRM rollout in 30 days" : "Внедрение CRM за 30 дней"}</b><em>{en ? "In the queue" : "В очереди"}</em></div>
                </li>
              </ul>
              <div className="hero-plan-foot"><Sparkles size={12} />{en ? "Connected to search demand" : "Связано с поисковым спросом"}</div>
            </aside>

            <div className="hero-article">
              <div className="hero-article-top">
                <span className="hero-article-state"><i />{en ? "Draft ready for review" : "Черновик готов к проверке"}</span>
                <span className="hero-article-time">{en ? "Just now" : "Только что"}</span>
              </div>
              <div className="hero-article-title">{en ? "How to choose a CRM for a sales team" : "Как выбрать CRM для отдела продаж"}</div>
              <p>{en ? "We compare rollout scenarios, telephony integrations and reporting that shows the real pipeline without manual spreadsheets." : "Сравниваем сценарии внедрения, интеграцию с телефонией и отчётность, которая показывает воронку без ручных таблиц."}</p>
              <div className="hero-article-tags">
                <span>{en ? "SEO structure" : "SEO-структура"}</span>
                <span>{en ? "6 sources" : "6 источников"}</span>
                <span>{en ? "1,240 words" : "1 240 слов"}</span>
              </div>
              <div className="hero-article-foot">
                <span className="hero-await"><i />{en ? "Waiting for your approval" : "Ждёт вашего утверждения"}</span>
                <span className="hero-ui-actions" aria-hidden="true">
                  <span className="hero-ui-btn primary">{en ? "Approve" : "Утвердить"}</span>
                  <span className="hero-ui-btn">{en ? "Comment" : "Комментарий"}</span>
                </span>
              </div>
            </div>

            <aside className="hero-checks">
              <div className="hero-check-head">
                <span className="hero-check-medal"><ShieldCheck size={18} /></span>
                <div><small>{en ? "QUALITY CHECK" : "ПРОВЕРКА КАЧЕСТВА"}</small><b>{en ? "4 of 4 passed" : "4 из 4 пройдено"}</b></div>
              </div>
              <ul>
                {(en ? ["Facts and sources", "Logic and structure", "Search intent", "Clarity of text"] : ["Факты и источники", "Логика и структура", "Поисковый интент", "Ясность текста"]).map((label) => (
                  <li key={label}><span><Check size={11} /></span>{label}</li>
                ))}
              </ul>
            </aside>
          </div>
        </div>

        <div className="hero-badge hero-badge-one" aria-hidden="true"><span><Sparkles size={13} /></span>{en ? "Plan built from your site" : "План собран под ваш сайт"}</div>
        <div className="hero-badge hero-badge-two" aria-hidden="true"><span><Check size={13} /></span>{en ? "Facts checked before publishing" : "Факты проверены до публикации"}</div>
      </div>
    </section>

    <section className="aw-section aw-process reveal" id="process">
      <div className="aw-shell">
        <div className="aw-head reveal">
          <span className="aw-eyebrow">{t.processLabel}</span>
          <h2 className="aw-display">
            {en ? <>From your website to a ready-to-review article — <span className="aw-grad">in one clear workflow</span></> : <>От адреса сайта до готовой статьи — <span className="aw-grad">в понятном процессе</span></>}
          </h2>
          <p className="aw-lead">{t.processLead}</p>
        </div>

        <div className="aw-steps">
          {t.steps.map(([title, text], i) => {
            const Icon = [Globe2, Layers3, FileText, FileCheck2][i];
            return (
              <article className="aw-step reveal" style={{ "--i": i }} key={title}>
                <div className="aw-step-top">
                  <span className="aw-step-num">0{i + 1}</span>
                  <span className="aw-step-icon"><Icon size={20} /></span>
                </div>
                <h3>{typographic(title)}</h3>
                <p>{text}</p>
              </article>
            );
          })}
        </div>

        <div className="aw-center-action reveal">
          <SecondaryLink onClick={() => go("how")} label={en ? "Explore the detailed route" : "Посмотреть подробный маршрут"} />
        </div>
      </div>
    </section>

    <section className="aw-section aw-value reveal" id="benefits">
      <div className="aw-shell">
        <div className="aw-head aw-head-left reveal">
          <span className="aw-eyebrow">{t.getLabel}</span>
          <h2 className="aw-display">
            Контент-система<br /><span className="aw-grad">вместо потока черновиков</span>
          </h2>
          <p className="aw-lead">
            Шесть связанных элементов, которые превращают отдельные статьи в понятную редакционную систему.
          </p>
        </div>

        <div className="aw-bento">
          {t.value.map(([title, text], i) => {
            const Icon = [Layers3, FileText, Search, ShieldCheck, Check, PenTool][i];
            return (
              <article className={`aw-bento-card aw-value-card aw-value-card-${i} reveal`} key={title}>
                <span className="aw-card-icon"><Icon size={20} /></span>
                <div className="aw-value-copy">
                  <h3>{typographic(title)}</h3>
                  <p>{text}</p>
                </div>
                {i === 1 && (
                  <div className="aw-links-mini" aria-hidden="true">
                    <div className="aw-links-hub">
                      <i><FileText size={12} /></i>
                      <span><small>{en ? "CLUSTER" : "КЛАСТЕР"}</small><b>{en ? "CRM for the sales team" : "CRM для отдела продаж"}</b></span>
                      <em>{en ? "3 articles" : "3 статьи"}</em>
                    </div>
                    <div className="aw-links-branches"><i /><i /><i /></div>
                    <div className="aw-links-chips">
                      <span>{en ? "How to choose CRM" : "Как выбрать CRM"}</span>
                      <span>{en ? "Rollout in 30 days" : "Внедрение за 30 дней"}</span>
                      <span>{en ? "Report automation" : "Автоматизация отчётов"}</span>
                    </div>
                  </div>
                )}
                {i === 2 && (
                  <div className="aw-flow-mini" aria-hidden="true">
                    {(en ? [["01", "Brief"], ["02", "Structure"], ["03", "Draft"], ["04", "Review"]] : [["01", "Бриф"], ["02", "Структура"], ["03", "Текст"], ["04", "Проверка"]]).map(([num, label], idx) => (
                      <span key={num} className={idx < 3 ? "is-done" : "is-live"}><i>{idx < 3 ? <Check size={10} /> : num}</i>{label}</span>
                    ))}
                  </div>
                )}
                {i === 3 && (
                  <div className="aw-quality-mini" aria-hidden="true">
                    {(en ? ["Facts", "Structure", "Sources"] : ["Факты", "Структура", "Источники"]).map((label) => (
                      <span key={label}><i><Check size={9} /></i>{label}</span>
                    ))}
                    <b>4 / 4</b>
                  </div>
                )}
                {i === 4 && (
                  <div className="aw-approve-mini" aria-hidden="true">
                    <span><i />{en ? "Waiting for your decision" : "Ждёт вашего решения"}</span>
                    <b>{en ? "Approve" : "Утвердить"} <ArrowRight size={12} /></b>
                  </div>
                )}
                {i === 0 && (
                  <div className="aw-plan-mini" aria-hidden="true">
                    <div className="aw-plan-mini-head">
                      <span>{en ? "Content plan" : "Контент-план"}</span>
                      <b>{en ? "12 topics" : "12 тем"}</b>
                    </div>
                    {(en
                      ? [["01", "CRM for the sales team", "Ready"], ["02", "Automating reports", "In progress"], ["03", "CRM rollout in 30 days", "Queued"]]
                      : [["01", "CRM для отдела продаж", "Готово"], ["02", "Автоматизация отчётов", "В работе"], ["03", "Внедрение за 30 дней", "В очереди"]]
                    ).map(([num, name, status], idx) => (
                      <div className={idx === 0 ? "is-first" : ""} key={num}>
                        <i>{idx === 0 ? <Check size={11} /> : num}</i>
                        <span><b>{name}</b><em>{status}</em></span>
                      </div>
                    ))}
                  </div>
                )}
                {i === 5 && (
                  <div className="aw-context-chips" aria-hidden="true">
                    {(en ? ["Products", "Audience", "Tone of voice", "Restrictions", "Competitors"] : ["Продукты", "Аудитория", "Стиль", "Ограничения", "Конкуренты"]).map((chip) => (
                      <span key={chip}>{chip}</span>
                    ))}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <div className="aw-center-action reveal">
          <SecondaryLink onClick={() => scroll("product")} label={en ? "Explore the product" : "Подробнее о продукте"} />
        </div>
      </div>
    </section>

    <section className="aw-section aw-product reveal" id="product">
      <div className="aw-shell">
        <div className="aw-head reveal">
          <span className="aw-eyebrow">{en ? "03 – PRODUCT" : "03 – ПРОДУКТ"}</span>
          <h2 className="aw-display">
            {en ? <>AI workflow for SEO content <span className="aw-grad">that grows your site.</span></> : <>ИИ-конвейер статей <span className="aw-grad">для роста сайта.</span></>}
          </h2>
          <p className="aw-lead">
            {en ? "Askwise helps you publish articles in series: an AI team researches topics, works with evidence, builds structure, writes the draft, and reviews it before publication. You see the entire process in one workspace." : "Askwise помогает выпускать статьи сериями: команда ИИ-агентов исследует темы, работает с фактами, строит структуру, пишет материал и проверяет его перед публикацией. Вы видите весь процесс в одном кабинете."}
          </p>
        </div>

        <div className="aw-product-stage reveal">
          <div className="aw-product-tabs" role="tablist" aria-label={en ? "Product capabilities" : "Возможности продукта"}>
            {homeFeatures.map((item, i) => (
              <button
                type="button"
                key={item.short}
                id={`aw-feature-tab-${i}`}
                role="tab"
                aria-selected={activeFeature === i}
                aria-controls="aw-product-panel"
                tabIndex={activeFeature === i ? 0 : -1}
                className={`aw-product-tab${activeFeature === i ? " is-active" : ""}`}
                onClick={() => setActiveFeature(i)}
                onKeyDown={(event) => onHomeFeatureKey(event, i)}
              >
                <span className="aw-product-tab-top">
                  <i>0{i + 1}</i>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </span>
                <b>{typographic(item.short)}</b>
                <span>{item.card}</span>
              </button>
            ))}
          </div>

          <div className="aw-product-panel" id="aw-product-panel" role="tabpanel" aria-labelledby={`aw-feature-tab-${activeFeature}`} aria-live="polite" key={activeFeature}>
            <div className="aw-product-panel-head">
              <span className="aw-mini-label">{activeHomeFeature.label}</span>
              <span className="aw-product-index">0{activeFeature + 1} / 03</span>
            </div>
            <h3>{typographic(activeHomeFeature.title)}</h3>
            <p>{activeHomeFeature.text}</p>
            <div className="aw-product-outcome">
              <span>{en ? "Result" : "Результат"}</span>
              <strong>{activeHomeFeature.outcome}</strong>
            </div>
            <ol className="aw-product-steps">
              {activeHomeFeature.steps.map((step, i) => (
                <li key={step}><span>0{i + 1}</span>{step}</li>
              ))}
            </ol>
          </div>
        </div>

        <div className="aw-workspace reveal">
          <div className="aw-workspace-copy">
            <span className="aw-eyebrow">{en ? "PRODUCT WORKSPACE" : "РАБОЧЕЕ ПРОСТРАНСТВО"}</span>
            <h3>{typographic(en ? "A workspace that keeps the editorial context visible." : "Рабочее пространство, где редакционный контекст всегда виден.")}</h3>
            <p>{en ? "Askwise brings the plan, queue, material and review together so a team can see what is happening without reconstructing the story from messages." : "Askwise собирает план, очередь, материал и проверку в одном месте — команде не нужно восстанавливать историю из переписок."}</p>
            <button className="cta" onClick={() => go("signup")}>{en ? "Get 10 articles free" : "Получить 10 статей бесплатно"}<ArrowRight size={16} /></button>
          </div>

          <div className="aw-workspace-ui">
            <div className="aw-ws-tabs" role="tablist" aria-label={en ? "Workspace sections" : "Разделы рабочего пространства"}>
              {homeWorkspaceLabels.map((label, i) => (
                <button
                  type="button"
                  key={label}
                  role="tab"
                  aria-selected={activeWorkspaceTab === i}
                  className={activeWorkspaceTab === i ? "active" : ""}
                  onClick={() => setActiveWorkspaceTab(i)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="aw-ws-panel" key={activeWorkspaceTab} role="tabpanel">
              <span className="aw-ws-kicker">{en ? "PROJECT CONTEXT" : "КОНТЕКСТ ПРОЕКТА"}</span>
              <h4>{homeWorkspaceLabels[activeWorkspaceTab]}</h4>
              <p>{homeWorkspaceCopy[activeWorkspaceTab]}</p>
              <div className="aw-ws-foot">
                <span className="aw-ws-status"><Check size={14} />{en ? "Ready for your approval" : "Готово к вашему утверждению"}</span>
                <span className="aw-ws-next">{en ? "Next step" : "Следующий шаг"}<ArrowRight size={14} /></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="aw-section aw-compare reveal" id="difference">
      <div className="aw-shell">
        <div className="aw-head reveal">
          <span className="aw-eyebrow">{en ? "04 – THE DIFFERENCE" : "04 – В ЧЁМ РАЗНИЦА"}</span>
          <h2 className="aw-display">
            {en ? <>Do more than write a draft.<br /><span className="aw-grad">Understand what to write — and why.</span></> : <>Не просто написать текст.<br /><span className="aw-grad">Сначала понять, что и зачем писать.</span></>}
          </h2>
        </div>

        <div className="aw-compare-grid">
          <article className="aw-compare-card aw-compare-old reveal">
            <div className="aw-compare-top">
              <span className="aw-compare-label">{en ? "ORDINARY GENERATOR" : "ОБЫЧНЫЙ ГЕНЕРАТОР"}</span>
              <span className="aw-compare-tag">{en ? "One prompt" : "Один запрос"}</span>
            </div>
            <div className="aw-prompt-mock" aria-hidden="true">
              <div className="aw-prompt-bubble">
                <span>{en ? "PROMPT" : "ЗАПРОС"}</span>
                <b>{en ? "“Write an article about CRM”" : "«Напиши статью про CRM»"}</b>
              </div>
              <div className="aw-draft-mock">
                <div className="aw-draft-head"><i /><i /><i /></div>
                <b>{en ? "A draft appears" : "Появляется черновик"}</b>
                <span /><span /><span className="short" />
              </div>
            </div>
            <p>{en ? "Takes a topic, creates a draft, but does not know your site structure or show the reasoning behind the result." : "Получает тему и создаёт черновик, но не знает структуру сайта и не показывает логику решения."}</p>
          </article>

          <article className="aw-compare-card aw-compare-new reveal">
            <div className="aw-compare-top">
              <span className="aw-compare-label aw-brand-label">ASKWISE</span>
              <span className="aw-compare-tag">{en ? "A connected system" : "Связанная система"}</span>
            </div>
            <div className="aw-route" aria-hidden="true">
              {(en
                ? [["Site", "Context"], ["Demand", "Reason"], ["Plan", "Direction"], ["Review", "Decision"]]
                : [["Сайт", "Контекст"], ["Спрос", "Основание"], ["План", "Направление"], ["Проверка", "Решение"]]
              ).map(([title, detail], i) => (
                <div className="aw-route-node" key={title}>
                  <span className="aw-route-num">0{i + 1}</span>
                  <b>{title}</b>
                  <em>{detail}</em>
                </div>
              ))}
            </div>
            <p>{en ? "A connected route: site context, search demand, a plan, and review before the final decision." : "Связанный маршрут: контекст сайта, поисковый спрос, план и проверка перед финальным решением."}</p>
          </article>
        </div>
      </div>
    </section>

    <section className="aw-section aw-quality reveal" id="quality">
      <div className="aw-shell aw-quality-grid">
        <div className="aw-quality-copy reveal">
          <span className="aw-eyebrow">{en ? "05 – CHECKS BEFORE PUBLISHING" : "05 – ПРОВЕРКА ДО ПУБЛИКАЦИИ"}</span>
          <h2 className="aw-display aw-quality-title">
            <span>Качество проверяется</span>
            <span><span className="aw-grad">до публикации</span>,</span>
            <span>а не после проблем</span>
          </h2>
          <p className="aw-lead">
            {en ? "Checks surface a useful next action while the material is still in progress — before it reaches your readers." : "Проверки подсказывают, что улучшить, пока материал ещё в работе — до того, как он попадёт к читателям."}
          </p>
          <SecondaryLink onClick={() => go("quality")} label={en ? "How quality control works" : "Как устроен контроль качества"} />
        </div>

        <div className="aw-quality-board reveal">
          <div className="aw-checks-grid">
            {checks.map((x, i) => {
              const Icon = [FileCheck2, Search, Globe2, PenTool][i];
              const description = en
                ? ["Important claims need clear support.", "The article answers a reader’s question.", "Search logic and internal links are reviewed.", "Voice and sensitive wording stay in check."][i]
                : ["Важные утверждения должны иметь понятное основание.", "Статья отвечает на вопрос читателя, а не повторяет ключевые слова.", "Проверяются поисковая логика и внутренние ссылки.", "Учитываются тональность и чувствительные формулировки."][i];
              return (
                <article className="aw-check-card" key={x}>
                  <span className="aw-check-icon"><Icon size={19} /></span>
                  <h3>{typographic(x)}</h3>
                  <p>{description}</p>
                </article>
              );
            })}
          </div>

          <article className="aw-review-card">
            <div className="aw-review-head">
              <span className="aw-review-label"><Sparkles size={13} />{en ? "EXAMPLE AI REVIEW" : "ПРИМЕР AI-РЕВЬЮ"}</span>
              <span className="aw-review-count">04 / 04</span>
            </div>
            <div className="aw-review-quotes">
              <p><i />“{en ? "This claim needs a source" : "Утверждение требует источника"}”</p>
              <p><i />“{en ? "Add a link to the service page" : "Добавьте ссылку на страницу услуги"}”</p>
            </div>
            <div className="aw-review-foot">
              <ShieldCheck size={15} />
              <span>{en ? "Publication is a separate human decision." : "Публикация — отдельное решение человека."}</span>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section className={`aw-section aw-pricing public-pricing${calculatorOpen || selectedPlan ? " dialog-open" : ""}`} id="pricing">
      <div className="aw-shell">
        <div className="aw-head">
          <span className="aw-eyebrow">{en ? "06 – PRICING" : "06 – ТАРИФЫ"}</span>
          <h2 className="aw-display">
            {en ? t.pricing.replace("10 articles", "10\u00A0articles") : <>Сначала попробуйте 10{"\u00A0"}статей.<br /><span className="aw-grad">Затем выберите нужный темп.</span></>}
          </h2>
          <p className="aw-lead">{en ? "Pricing depends on how many articles you need each month. Start free, then choose the pace that fits your team." : "Стоимость зависит от объёма статей в месяц. Сначала попробуйте бесплатно, затем выберите темп, который подходит вашей команде."}</p>
        </div>

        <div className="aw-pricing-bar">
          <div>
            <span className="aw-pricing-include">{en ? "EVERY PLAN INCLUDES NICHE SEO RESEARCH" : "ВСЕ ТАРИФЫ ВКЛЮЧАЮТ SEO-АНАЛИЗ НИШИ"}</span>
            <p>{en ? "Topics, a content plan, AI-team work, quality control, and a workspace. The limit renews monthly after access is renewed." : "Темы, контент-план, работа команды ИИ-агентов, контроль качества и личный кабинет. Лимит обновляется каждый месяц после продления."}</p>
          </div>
          <div className="aw-audience" role="group" aria-label={en ? "Choose a scenario" : "Выберите сценарий"}>
            {(en ? [["site", "One site"], ["team", "Team"], ["agency", "Agency"]] : [["site", "Один сайт"], ["team", "Команда"], ["agency", "Агентство"]]).map(([id, label]) => (
              <button type="button" key={id} className={pricingAudience === id ? "active" : ""} onClick={() => setPricingAudience(id)}>{label}</button>
            ))}
          </div>
        </div>

        <article className="aw-free-plan">
          <div className="aw-free-copy">
            <span className="aw-mini-label">{en ? "EXPLORE" : "ЗНАКОМСТВО"}</span>
            <div className="aw-free-price">
              <strong>{en ? "Free" : "0 ₽"}</strong>
              <span>{en ? "10 articles · 2 websites · 7 days of access · no card required" : "10 статей · 2 сайта · 7 дней доступа · без привязки карты"}</span>
            </div>
          </div>
          <button className="cta" onClick={() => go("signup")}>{en ? "Get 10 articles free" : "Получить 10 статей бесплатно"}<ArrowRight /></button>
        </article>

        <section className="pricing-cards reveal" aria-label={en ? "Askwise plans" : "Тарифы Askwise"}>
          {homePlans.filter((plan) => plan.id !== "explore").map((plan) => {
            const recommended = (pricingAudience === "site" && plan.id === "start") || (pricingAudience === "team" && plan.id === "growth") || (pricingAudience === "agency" && plan.id === "scale");
            return (
              <article className={`plan-${plan.id} ${plan.featured ? "featured " : ""}${plan.custom ? "custom-plan " : ""}${recommended ? "recommended" : ""}`} key={plan.id}>
                {plan.featured && <b className="pricing-badge">{en ? "MOST POPULAR" : "ОСНОВНОЙ ВЫБОР"}</b>}
                <small>{plan.name.toUpperCase()}</small>
                <h2>{plan.price}<em>{plan.id === "explore" ? "" : (en ? <>/<br />month</> : <><br />в месяц</>)}</em></h2>
                <strong>{plan.volume}</strong>
                <p>{plan.text}</p>
                <ul>{plan.points.map((point) => <li key={point}><Check size={15} />{point}</li>)}</ul>
                <button type="button" className={plan.featured ? "cta" : "ghost"} onClick={() => plan.custom ? setCalculatorOpen(true) : setSelectedPlan(plan)}>
                  {plan.custom ? (en ? "Calculate plan" : "Рассчитать тариф") : (en ? "Choose plan" : "Выбрать тариф")} <ArrowRight size={16} />
                </button>
              </article>
            );
          })}
        </section>

        <p className="aw-pricing-note">{en ? "No recurring charges: you renew access yourself each month. Card and Faster Payments System payments through YooKassa will be available after the payment flow is launched." : "Без автосписаний: вы самостоятельно продлеваете доступ каждый месяц. Оплата картой и СБП через ЮKassa будет доступна после запуска платёжного контура."}</p>

      {selectedPlan && (
        <div className="pricing-dialog-backdrop" role="presentation" onMouseDown={() => setSelectedPlan(null)}>
          <section className="pricing-dialog" role="dialog" aria-modal="true" aria-labelledby="home-plan-dialog-title" onMouseDown={(event) => event.stopPropagation()}>
            <button type="button" className="pricing-dialog-close" onClick={() => setSelectedPlan(null)} aria-label={en ? "Close" : "Закрыть"}><X size={18} /></button>
            <small>{en ? "SELECTED PLAN" : "ВЫБРАН ТАРИФ"}</small>
            <h2 id="home-plan-dialog-title">{selectedPlan.name}</h2>
            <p>{selectedPlan.custom ? (en ? "Leave a request — we will prepare a plan for your volume and processes." : "Оставьте заявку — подготовим тариф под ваш объём и процессы.") : selectedPlan.id === "explore" ? (en ? "Create an account and publish up to 10 articles free, with no card required." : "Создайте аккаунт и выпустите до 10 статей без оплаты и без привязки карты.") : `${selectedPlan.price} ${en ? "per month" : "в месяц"} · ${selectedPlan.volume}.`}</p>
            {selectedPlan.id !== "explore" && <div className="payment-preview"><span>ЮKassa</span><b>{en ? "Cards · SBP" : "Карты · СБП"}</b><em>{en ? "Payments coming soon" : "Подключаем оплату"}</em></div>}
            <button className="cta" onClick={() => { setSelectedPlan(null); go("signup"); }}>{en ? "Continue to request" : "Продолжить к заявке"} <ArrowRight /></button>
            <p className="dialog-note">{selectedPlan.id === "explore" ? (en ? "Choose a paid plan after your 10 free articles." : "После бесплатных 10 статей вы сможете выбрать платный тариф.") : (en ? "This is a preliminary request: access will not be charged automatically." : "Сейчас это предварительное оформление: доступ не будет списан автоматически.")}</p>
          </section>
        </div>
      )}

        <PricingCalculator open={calculatorOpen} onClose={() => setCalculatorOpen(false)} go={go} en={en} />
      </div>
    </section>

    <section className="aw-section aw-faq" id="faq">
      <div className="aw-shell aw-faq-grid">
        <div className="aw-faq-intro reveal">
          <span className="aw-eyebrow">07 – FAQ</span>
          <h2 className="aw-display">{t.faq}</h2>
          <p className="aw-lead">{en ? "Short answers about workflow, checks, and what stays under your control." : "Коротко о процессе, проверках и том, что остаётся под вашим контролем."}</p>
          <div className="aw-glass-card">
            <div className="aw-glass-card-head">
              <span className="aw-glass-icon"><CircleHelp size={20} /></span>
              <div>
                <small>ПОДДЕРЖКА</small>
                <b>Не нашли ответ?</b>
              </div>
            </div>
            <p>Напишите нам в Telegram — подскажем по процессу, тарифам и подключению сайта.</p>
            <a className="aw-glass-cta" href="https://t.me/romrss" target="_blank" rel="noreferrer">
              Написать в поддержку <ArrowUpRight size={15} />
            </a>
          </div>
        </div>

        <div className="aw-faq-list reveal">
          {faqs.map(([q, a], index) => (
            <details key={q} className="aw-faq-item" open={index === 0}>
              <summary><span>{q}</span><i><Plus size={16} /></i></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>

    <section className="aw-section aw-final-section">
      <div className="aw-shell">
        <div className="aw-final-card reveal">
          <div className="aw-final-bg" aria-hidden="true"><i /><i /><i /></div>
          <span className="aw-final-eyebrow">ASKWISE</span>
          <h2>
            {en ? (
              <>Start with 10 free articles —<br /><span>see the whole workflow in your niche</span></>
            ) : (
              <>Начните с 10 бесплатных статей —<br /><span>увидите весь процесс на своей нише</span></>
            )}
          </h2>
          <p>{en ? "Start with your site and goal, then move through topic selection, the article, and review before publication." : "Сначала сайт и задача, затем тема, статья и проверка перед публикацией."}</p>
          <div className="aw-final-actions">
            <button className="aw-final-cta" onClick={() => go("signup")}>{t.cta}<ArrowRight /></button>
            <span className="aw-final-meta">{t.micro}</span>
          </div>
        </div>
      </div>
    </section>
  </main>;
}
function ArrowDownIcon() { return <ArrowRight size={16} style={{ transform: "rotate(90deg)" }} />; }
function SecondaryLink({ go, page, label, onClick }) { return <button className="secondary-page-link" onClick={onClick || (() => go(page))}><span>{label}</span><ArrowRight size={16}/></button>; }
function PageArt({ kind }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const data = kind === "product" ? (en ? ["WORKSPACE PREVIEW", "A visible editorial system — not another black box.", ["Content plan", "Article queue", "Review history"]] : ["ПРЕВЬЮ РАБОЧЕГО ПРОСТРАНСТВА", "Понятная редакционная система, а не ещё один чёрный ящик.", ["Контент-план", "Очередь статей", "История проверок"]]) : kind === "how" ? (en ? ["HOW THE MATERIAL MOVES", "Every stage leaves a visible result.", ["Your context", "Askwise prepares", "You approve"]] : ["КАК ДВИГАЕТСЯ МАТЕРИАЛ", "Каждый этап оставляет понятный результат.", ["Ваш контекст", "Askwise готовит", "Вы утверждаете"]]) : kind === "quality" ? (en ? ["CHECKS BEFORE RELEASE", "Clear signals for the next editorial decision.", ["Needs attention", "Checked", "Ready to approve"]] : ["ПРОВЕРКА ПЕРЕД ВЫПУСКОМ", "Понятные сигналы для следующего редакционного решения.", ["Нужно внимание", "Проверено", "Готово к утверждению"]]) : kind === "pricing" ? (en ? ["START SAFELY", "Try up to 10 articles before choosing a pace.", ["10 articles", "7 days", "No card"]] : ["БЕЗОПАСНЫЙ СТАРТ", "Сначала попробуйте до 10 статей, затем выберите темп.", ["10 статей", "7 дней", "Без карты"]]) : (en ? ["ASKWISE JOURNAL", "Editorial practice for useful, reviewable content.", ["Facts", "Content plan", "AI review"]] : ["ЖУРНАЛ ASKWISE", "Редакционная практика о полезном и проверяемом контенте.", ["Факты", "Контент-план", "AI-ревью"]]);
  const pricingTitle = en ? <>Try up to<br/><span>10 articles</span> before choosing a pace.</> : <>Сначала попробуйте до<br/><span>10 статей</span>, затем выберите темп.</>;
  return <section className={"public-art public-art-" + kind + " reveal"}><div><small>{data[0]}</small><h2>{kind === "pricing" ? pricingTitle : data[1]}</h2></div><div className="public-art-pills">{data[2].map((item, index) => <span key={item}><b>{String(index + 1).padStart(2, "0")}</b>{item}</span>)}</div></section>;
}

const journalArticles = [
  {
    title: "Почему факт — не ссылка, а ответственность",
    label: "01 · FACTS",
    lead: "Ссылка в черновике ещё не делает утверждение достоверным. Редакционная работа начинается с вопроса: что именно источник подтверждает, в каком контексте и можно ли это честно перенести в материал?",
    sections: [
      [
        "Ссылка не равна доказательству",
        "Один и тот же материал может быть рекламным, устаревшим, вторичным или вырванным из контекста. Поэтому редактору важно не просто сохранить URL, а связать конкретное утверждение с фрагментом источника, датой его снимка и границами применимости.",
      ],
      [
        "У факта есть паспорт",
        "Полезный факт отвечает на четыре вопроса: кто источник, когда информация была актуальна, какую именно мысль она подтверждает и насколько надёжен источник. Такой «паспорт» помогает автору не усиливать формулировку сильнее, чем позволяют данные.",
      ],
      [
        "Ответственность начинается до текста",
        "Если в структуру попадают неподтверждённые цифры, широкие обещания или чужая интерпретация, красивый текст не исправит проблему. Гораздо дешевле остановиться на этапе фактов, чем объяснять после публикации, откуда взялся сомнительный тезис.",
      ],
    ],
    takeaway:
      "Хорошая редакция хранит не коллекцию ссылок, а цепочку оснований для каждого важного решения.",
  },
  {
    title: "Контент-план: как перестать выбирать темы в последний момент",
    label: "02 · SYSTEM",
    lead: "Контент-план нужен не для заполнения таблицы идеями. Его задача — снять ежедневный вопрос «о чём писать?» и связать каждую тему с аудиторией, спросом, продуктовой задачей и местом в системе сайта.",
    sections: [
      [
        "Начните не с списка тем",
        "Сначала определите вопросы аудитории, на которые бизнес действительно может дать полезный и честный ответ. Затем разложите их на хабы и дочерние материалы: так отдельные публикации начинают усиливать друг друга, а не конкурировать за внимание.",
      ],
      [
        "У каждой темы должна быть причина",
        "В рабочем плане у темы есть кластер, роль, волна, ожидаемый эффект и ограничение. Это позволяет не смешивать новости, объясняющие гайды и сравнения в одну неуправляемую очередь.",
      ],
      [
        "План становится маршрутом",
        "Когда тема попадает в очередь, редактор уже знает, что нужно проверить, какие внутренние ссылки существуют и какой результат считается готовым. Работа начинается с решения, а не с пустого документа.",
      ],
    ],
    takeaway:
      "Хороший контент-план превращает выбор темы из импровизации в управляемый маршрут.",
  },
  {
    title: "Что должна проверять AI‑редакция до публикации",
    label: "03 · REVIEW",
    lead: "AI‑редакция полезна не тогда, когда пытается заменить автора, а когда последовательно проверяет то, что человеку легко пропустить в длинном материале: источники, границы утверждений, структуру и читательский вывод.",
    sections: [
      [
        "Сначала правила, потом мнение",
        "Машинная проверка хорошо ловит отсутствие источника, битые ссылки, незаполненные поля, повторяющиеся блоки и нарушения формата. Эти правила должны быть прозрачными: редактору важно видеть не только ошибку, но и её владельца.",
      ],
      [
        "Затем смысловой взгляд",
        "AI‑ревью помогает спросить: отвечает ли материал на заявленный вопрос, не обещает ли больше, чем позволяют факты, нет ли в выводе логического скачка. Это не оценка «хорошо/плохо», а адресные замечания к конкретному блоку.",
      ],
      [
        "Публикация — отдельное решение",
        "Даже прошедший проверки материал не должен публиковаться сам по себе. Финальное подтверждение человека фиксирует ответственность за заголовок, ссылки, контекст и момент выхода.",
      ],
    ],
    takeaway:
      "Сильная AI‑редакция не заменяет редактора — она делает его решения спокойнее, точнее и заметнее.",
  },
];
const journalArticlesEn = [
  { title: "A fact is not a link: it is responsibility", label: "01 · FACTS", lead: "A link in a draft does not make a claim reliable. Editorial work begins with a question: what exactly does this source support, in which context, and can it be carried into the article honestly?", sections: [["A link is not evidence", "The same source can be promotional, outdated, secondary, or stripped of context. Editors need more than a URL: they need a link between a specific claim, the source excerpt, its capture date, and its limits."], ["Every fact needs a record", "A useful fact answers four questions: who is the source, when was the information current, what exact point does it support, and how reliable is it? This record prevents writers from making claims stronger than the evidence allows."], ["Responsibility begins before the draft", "If unsupported figures, sweeping promises, or someone else’s interpretation enter the outline, polished prose will not solve the problem. It is far cheaper to stop at the evidence stage than explain a doubtful claim after publication."]], takeaway: "A strong editorial team keeps not a collection of links, but a chain of reasons behind every important decision." },
  { title: "Content planning: stop choosing topics at the last minute", label: "02 · SYSTEM", lead: "A content plan is not a spreadsheet filled with ideas. Its job is to remove the daily question, “What should we write about?”, and connect every topic to an audience, demand, product goal, and place in the site structure.", sections: [["Start with questions, not a list", "First identify the questions your business can answer usefully and honestly. Then arrange them into hubs and supporting pieces, so individual publications strengthen one another instead of competing for attention."], ["Every topic needs a reason", "In a working plan, each topic has a cluster, role, wave, expected outcome, and constraint. That keeps news, explanatory guides, and comparisons from becoming one unmanageable queue."], ["The plan becomes a route", "When a topic enters the queue, the editor already knows what to check, which internal links exist, and what a finished result looks like. Work starts with a decision, not an empty document."]], takeaway: "A good content plan turns topic selection from improvisation into a manageable route." },
  { title: "What an AI editorial team should check before publication", label: "03 · REVIEW", lead: "An AI editorial team is useful not when it tries to replace a writer, but when it consistently checks what is easy to miss in a long piece: sources, claim boundaries, structure, and the reader’s takeaway.", sections: [["Rules before opinion", "Automated validation catches missing sources, broken links, empty fields, repeated blocks, and formatting issues. These rules should be transparent: editors need to see not only an error, but also who owns it."], ["Then a semantic review", "AI review asks whether the piece answers its stated question, promises more than the facts allow, or makes a logical leap in its conclusion. It is not a vague “good or bad” judgment, but targeted feedback on a specific block."], ["Publication is a separate decision", "Even a reviewed article should not publish itself. A final human confirmation records responsibility for the headline, links, context, and timing."]], takeaway: "A strong AI editorial team does not replace the editor — it makes editorial decisions calmer, more precise, and easier to see." },
];
function JournalArticle({ article, go }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  return (
    <main className="journal-article">
      <section className="article-hero reveal">
        <button className="back-link" onClick={() => go("journal")}>
          <ChevronLeft /> {en ? "Back to journal" : "К журналу"}
        </button>
        <small>{article.label} · ASKWISE JOURNAL</small>
        <h1>{article.title}</h1>
        <p>{article.lead}</p>
        <div className="article-meta">
          <span>ASKWISE EDITORIAL</span>
          <span>{en ? "6 min read" : "6 мин чтения"}</span>
          <span>{en ? "18 NOVEMBER 2026" : "18 НОЯБРЯ 2026"}</span>
        </div>
      </section>
      <article className="journal-paper reveal">
        {article.sections.map(([heading, text], i) => (
          <section key={heading}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h2>{heading}</h2>
              <p>{text}</p>
            </div>
          </section>
        ))}
        <blockquote>{article.takeaway}</blockquote>
      </article>
    </main>
  );
}

const legalPages = {
  privacy: {
    eyebrow: "ЮРИДИЧЕСКАЯ ИНФОРМАЦИЯ",
    title: "Политика конфиденциальности",
    updated: "Черновик от 25 ноября 2026 года",
    intro: "Этот документ объясняет, какие данные может обрабатывать Askwise и для каких целей. Он опубликован как рабочая основа до определения юридического лица, страны работы и финального порядка обработки данных.",
    sections: [
      ["Какие данные могут обрабатываться", "При работе с сервисом могут обрабатываться данные, которые вы вводите самостоятельно: имя, рабочий email, название компании, сведения о сайте, нише, продуктах, контент-плане, статьях и настройках команды. Технически могут фиксироваться данные сессии, время входа и действия в рабочем пространстве — это нужно для безопасности и работы сервиса."],
      ["Зачем это нужно", "Данные используются только для создания и ведения рабочего пространства, подготовки материалов, отображения статусов конвейера, поддержки пользователей, защиты аккаунта и улучшения работы сервиса. Мы не продаём данные клиентов и не используем материалы одной компании для доступа другой компании."],
      ["Хранение и доступ", "Доступ к материалам, настройкам и рабочим данным получают только пользователи вашей команды в соответствии со своей ролью и технические системы, необходимые для работы Askwise. В будущем сроки хранения, место размещения данных и порядок удаления будут зафиксированы в финальной версии документа."],
      ["Ваши обращения", "Вы сможете запросить уточнение, исправление или удаление данных в пределах, разрешённых законом и договорными обязательствами. Контакт для таких обращений будет указан после оформления юридических реквизитов проекта."],
    ],
  },
  terms: {
    eyebrow: "ЮРИДИЧЕСКАЯ ИНФОРМАЦИЯ",
    title: "Условия использования",
    updated: "Черновик от 25 ноября 2026 года",
    intro: "Это предварительное описание правил работы с Askwise. Оно помогает понять назначение сервиса до запуска платного доступа, но не заменяет финальный договор или оферту.",
    sections: [
      ["Назначение сервиса", "Askwise помогает командам планировать и готовить серии материалов для сайтов: проводить подготовку тем, собирать контент-план, запускать этапы ИИ-конвейера и отслеживать состояние каждой статьи."],
      ["Ответственность за материалы", "ИИ помогает подготовить материал, но не принимает юридически значимые решения за пользователя. Перед публикацией пользователь обязан проверить факты, ссылки, соответствие материала законодательству, правилам площадки, интересам бренда и требованиям своей отрасли."],
      ["Допустимое использование", "Нельзя использовать сервис для нарушения закона, прав третьих лиц, распространения вредоносного кода, спама, вводящей в заблуждение информации или материалов, для которых у пользователя нет необходимых прав. Нельзя пытаться получить доступ к данным других пользователей или нарушить работу платформы."],
      ["Доступ и изменения", "На этапе beta-версии отдельные функции, тарифы и интерфейс могут меняться. О существенных изменениях условий платного доступа пользователи будут уведомляться до их вступления в силу."],
    ],
  },
  payments: {
    eyebrow: "ЮРИДИЧЕСКАЯ ИНФОРМАЦИЯ",
    title: "Правила оплаты",
    updated: "Черновик от 25 ноября 2026 года",
    intro: "Страница описывает планируемый порядок оплаты тарифов Askwise. Сейчас оплата на сайте не подключена: выбор тарифа не списывает деньги и не создаёт обязательств.",
    sections: [
      ["Как будет работать оплата", "Планируется оплата доступа к выбранному тарифу за один месяц через ЮKassa: банковской картой или СБП. Для первой версии пользователь будет продлевать доступ вручную; автоматические списания не предусмотрены."],
      ["Когда предоставляется доступ", "После подключения платежей доступ и лимит статей должны активироваться только после подтверждения успешного платежа платёжным сервисом. Страница успешной оплаты в браузере сама по себе не будет считаться подтверждением."],
      ["Лимиты тарифа", "Каждый тариф будет включать лимит статей на расчётный месяц. Точные правила переноса неиспользованного объёма, приостановки доступа, смены тарифа и корпоративных условий будут опубликованы до запуска продаж."],
      ["Возвраты и документы", "Правила возврата, реквизиты продавца, порядок выдачи чеков и документов зависят от страны, юридического статуса проекта и выбранной модели продаж. Они будут определены и опубликованы до приёма первых платежей."],
    ],
  },
};

function LegalPage({ kind, go, sessionActive = false }) {
  const { lang } = useLanguage();
  const page = legalPages[kind];
  const enContent = {
    privacy: { eyebrow: "LEGAL INFORMATION", title: "Privacy policy", updated: "Draft dated 25 November 2026", intro: "This document explains which data Askwise may process and for what purposes. It is published as a working basis until the legal entity, operating country, and final data-processing procedure are determined.", sections: [["Data we may process", "While using the service, we may process data you enter yourself: your name, work email, company name, website details, niche, products, content plan, articles, and team settings. Session data, sign-in time, and workspace activity may be recorded for security and service operation."], ["Why we use it", "Data is used only to create and operate your workspace, prepare materials, show workflow statuses, support users, protect accounts, and improve the service. We do not sell client data or use one company’s materials to give another company access."], ["Storage and access", "Only members of your team according to their role, and technical systems required for Askwise to operate, can access materials, settings, and working data. Retention periods, data location, and deletion procedures will be set out in the final document."], ["Your requests", "You will be able to request clarification, correction, or deletion of data within the limits allowed by law and contractual obligations. A contact for such requests will be provided once the project’s legal details are finalised."]] },
    terms: { eyebrow: "LEGAL INFORMATION", title: "Terms of use", updated: "Draft dated 25 November 2026", intro: "This is a preliminary description of the rules for using Askwise. It helps explain the service before paid access is launched, but does not replace the final agreement or offer.", sections: [["Purpose of the service", "Askwise helps teams plan and prepare series of website materials: research topics, build a content plan, run stages of an AI workflow, and track the state of every article."], ["Responsibility for materials", "AI helps prepare material but does not make legally significant decisions for the user. Before publication, the user must verify facts, links, legal compliance, platform rules, brand interests, and industry requirements."], ["Acceptable use", "The service must not be used to violate the law or third-party rights, distribute malicious code or spam, publish misleading information, or use materials without the necessary rights. Users must not attempt to access other users’ data or disrupt the platform."], ["Access and changes", "During beta, individual features, plans, and the interface may change. Users will be notified of material changes to paid-access terms before they take effect."]] },
    payments: { eyebrow: "LEGAL INFORMATION", title: "Payment policy", updated: "Draft dated 25 November 2026", intro: "This page describes the planned payment process for Askwise plans. Payments are not currently enabled on the site: choosing a plan does not charge money or create obligations.", sections: [["How payment will work", "We plan to offer one-month access to the selected plan through YooKassa, by bank card or the Faster Payments System. In the first version, users will renew access manually; recurring charges are not planned."], ["When access is provided", "Once payments are connected, access and article limits should activate only after the payment provider confirms a successful payment. A successful-payment page in the browser alone will not count as confirmation."], ["Plan limits", "Each plan will include an article limit for a billing month. Exact rules for unused volume, pausing access, changing plans, and enterprise terms will be published before sales begin."], ["Refunds and documents", "Refund rules, seller details, receipt and document procedures depend on the country, legal status of the project, and sales model. They will be determined and published before the first payments are accepted."]] },
  };
  const content = lang === "en" ? enContent[kind] : page;
  return (
    <>
      <a className="skip-link" href="#main-content">Перейти к содержимому</a>
      <main className="legal-page" id="main-content">
      <section className="legal-hero reveal">
        <button className="back-link" onClick={() => go("home")}>
          <ChevronLeft /> {lang === "en" ? "Back to home" : "На главную"}
        </button>
        <small>{content.eyebrow}</small>
        <h1>{content.title}</h1>
        <p>{content.intro}</p>
        <em>{content.updated}</em>
      </section>
      <article className="legal-paper reveal">
        <p className="legal-status">{lang === "en" ? "Important: this is an informational draft. Before payments are launched, it must be adapted to the project’s jurisdiction and legal details, then reviewed by a qualified lawyer." : "Важно: это информационный черновик. До запуска платежей его нужно адаптировать под юрисдикцию и реквизиты проекта, затем проверить у профильного юриста."}</p>
        {content.sections.map(([heading, text], index) => (
          <section key={heading}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <div><h2>{heading}</h2><p>{text}</p></div>
          </section>
        ))}
      </article>
      </main>
      <MobileDock page={kind} go={go} sessionActive={sessionActive} />
    </>
  );
}

function PublicPage({ kind, go }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  let p = (en ? pagesEn : pages)[kind];
  const [activeFeature, setActiveFeature] = useState(0);
  const featureDetailRef = useRef(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [pricingAudience, setPricingAudience] = useState("site");
  const featureDetails = [
    {
      label: "SEO-АНАЛИЗ НИШИ",
      title: "Статьи начинаются не с нейросети,\nа с понимания ниши.",
      text: "Перед запуском потока Askwise помогает определить, что ищет аудитория, какие проблемы она пытается решить и какие темы уже раскрывают конкуренты. Так ИИ-команда получает не случайные идеи, а осмысленный план работы.",
      steps: [
        "Что ищет аудитория",
        "Какие темы уже заняты",
        "Что стоит выпустить первым",
      ],
    },
    {
      label: "КОНТЕНТ-ПЛАН",
      title: "Каждой теме — своё место в системе.",
      text: "До написания видно, какой вопрос читателя решает материал, для какого запроса он нужен и куда поведёт человека дальше. Контент-план становится понятной очередью для команды ИИ-агентов.",
      steps: [
        "Вопрос читателя",
        "План ответа и SEO-поля",
        "Связи с другими страницами",
      ],
    },
    {
      label: "КОНТРОЛЬ КАЧЕСТВА",
      title: "Объём растёт, а качество остаётся\nпод контролем.",
      text: "Агенты качества проверяют факты, ясность, структуру, обязательные элементы и внутренние ссылки. Если что-то не готово, замечание возвращается на нужный этап — проблема не теряется в готовом тексте.",
      steps: [
        "Факты и источники",
        "Понятность и формат",
        "Проверка перед публикацией",
      ],
    },
  ];
  const featureDetailsEn = [
    { label: "NICHE SEO RESEARCH", title: "Articles begin with understanding the niche, not with a neural network.", text: "Before a workflow starts, Askwise helps identify what the audience searches for, which problems it wants to solve, and which topics competitors already cover. The AI team receives a considered plan instead of random ideas.", steps: ["What the audience searches for", "Which topics are already covered", "What to publish first"] },
    { label: "CONTENT PLAN", title: "Every topic gets its place in the system.", text: "Before drafting begins, you can see which reader question the material answers, which search intent it serves, and where it takes the reader next. The content plan becomes a clear queue for the AI team.", steps: ["Reader question", "Answer plan and SEO fields", "Links to related pages"] },
    { label: "QUALITY CONTROL", title: "Volume grows while quality stays under control.", text: "Quality agents check facts, clarity, structure, required elements, and internal links. If something is not ready, feedback returns to the right stage instead of getting lost in a finished draft.", steps: ["Facts and sources", "Clarity and format", "Pre-publication check"] },
  ];
  const featureOutcomes = en
    ? [
        "Your site answers questions people actually ask",
        "Every article has a role in the larger series",
        "Quality is reviewed before anything goes live",
      ]
    : [
        "Сайт отвечает на вопросы, которые действительно задают",
        "У каждой статьи есть роль в общей серии",
        "Качество проверяется до выхода материала",
      ];
  const details = {
    product: {
      label: "ЕДИНАЯ СИСТЕМА ПРОИЗВОДСТВА",
      title: "От поиска темы до готовой статьи —|с понятными ролями.",
      items: [
        [
          "01",
          "Находим основу для тем",
          "SEO-анализ ниши показывает, какие вопросы задают потенциальные клиенты и какие темы нужны вашему сайту.",
        ],
        [
          "02",
          "Собираем контент-план",
          "Объединяем темы в контент-план, чтобы материалы не повторялись и усиливали друг друга.",
        ],
        [
          "03",
          "Запускаем ИИ-команду",
          "Агенты создают статьи сериями и проверяют каждую перед публикацией.",
        ],
      ],
    },
    how: {
      label: "КАК ДВИГАЕТСЯ МАТЕРИАЛ",
      title: "У каждого агента — понятная зона ответственности.",
      items: [
        ["Исследователь", "Собирает запросы, факты и вопросы аудитории."],
        ["Редактор", "Определяет логику и порядок раскрытия темы."],
        ["Автор", "Готовит понятный ответ на конкретный вопрос читателя."],
        ["Контроль качества", "Сверяет факты, ясность, SEO-логику и готовность к публикации."],
      ],
    },
    quality: {
      label: "ПРИНЦИП КАЧЕСТВА",
      title: "Сначала польза и ясность.|Затем масштаб.",
      items: [
        [
          "01",
          "Спрос",
          "Тема появляется из анализа спроса, а не из случайной идеи.",
        ],
        [
          "02",
          "Ответ",
          "Структура и язык помогают читателю быстро найти понятный и полный ответ.",
        ],
        [
          "03",
          "Контроль",
          "Проверки удерживают качество каждой статьи в серии.",
        ],
      ],
    },
    pricing: {
      label: "ЧТО ВХОДИТ В ПОТОК",
      title: "Вы выбираете объём материалов в месяц.",
      items: [
        ["7 дней", "Тестовый доступ, чтобы посмотреть процесс на своей нише."],
        ["5 статей", "Первая серия: от анализа тем до проверки материалов."],
        ["Объём", "Дальнейший тариф зависит от количества статей в месяц."],
      ],
    },
    journal: {
      label: "ПРАКТИКА РЕДАКЦИИ",
      title: "Хороший контент начинается|с понимания читателя.",
      items: [
        ["Спрос", "Как выбирать темы, которые ищет аудитория."],
        ["Система", "Как контент-план превращается в связанные материалы."],
        ["Качество", "Что проверить, прежде чем статья выйдет на сайт."],
      ],
    },
  }[kind];
  const detailsEn = {
    product: { label: "ONE PRODUCTION SYSTEM", title: "From topic research to a finished article — with clear roles.", items: [["01", "Find a foundation for topics", "Niche SEO research shows which questions potential clients ask and which topics your website needs."], ["02", "Build a content plan", "Combine topics into a plan so materials do not repeat and strengthen one another."], ["03", "Launch the AI team", "Agents create articles in series and review each one before publication."]] },
    how: { label: "HOW MATERIAL MOVES", title: "Every agent has a clear area of responsibility.", items: [["Researcher", "Collects search queries, facts, and audience questions."], ["Editor", "Defines the logic and order of the topic."], ["Writer", "Prepares a clear answer to a specific reader question."], ["Quality control", "Checks facts, clarity, SEO logic, and publication readiness."]] },
    quality: { label: "QUALITY PRINCIPLE", title: "Usefulness and clarity first.|Scale second.", items: [["01", "Demand", "A topic comes from demand research, not a random idea."], ["02", "Answer", "Structure and language help readers find a clear, complete answer quickly."], ["03", "Control", "Checks maintain the quality of every article in the series."]] },
    pricing: { label: "WHAT THE WORKFLOW INCLUDES", title: "Choose your monthly content volume.", items: [["7 days", "Trial access to see the process with your niche."], ["5 articles", "Your first series: from topic research to material review."], ["Volume", "The next plan depends on the number of articles per month."]] },
    journal: { label: "EDITORIAL PRACTICE", title: "Good content starts|with understanding the reader.", items: [["Demand", "How to choose topics your audience searches for."], ["System", "How a content plan becomes connected materials."], ["Quality", "What to check before an article goes live."]] },
  }[kind];
  const detail = (en ? featureDetailsEn : featureDetails)[activeFeature];
  const pageDetails = en ? detailsEn : details;
  const selectFeature = (i) => {
    setActiveFeature(i);
    // The selected card changes the panel below it. Bring that result into view
    // so the interaction does not depend on the user noticing content below a tall grid.
    window.requestAnimationFrame(() => {
      featureDetailRef.current?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
        block: "center",
      });
    });
  };
  const onFeatureKey = (event, i) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectFeature(i);
    }
  };
  return (
    <main className={"public-page public-" + kind + " apple-page"}>
      <section className="page-hero reveal">
        {kind === "product" ? (
          <div className="product-hero-eyebrow"><small>{p.eyebrow}</small></div>
        ) : <small>{p.eyebrow}</small>}
        <h1>{kind === "product" ? (en ? <><span>AI workflow for SEO content</span><span>that grows your site.</span></> : <><span>ИИ-конвейер статей</span><span>для роста сайта.</span></>) : kind === "journal" && !en ? <><span>Как создавать контент,</span><span>который находят.</span></> : split(p.title)}</h1>
        <p>{p.lead}</p>
        <button className="cta" onClick={() => go("signup")}>
          {en ? "Get 10 articles free" : "Получить 10 статей бесплатно"} <ArrowRight />
        </button>
        {kind === "product" && <aside className="product-hero-flow" aria-label={en ? "Askwise editorial workflow" : "Редакционный поток Askwise"}>
          <div className="product-hero-flow-top"><span className="product-hero-flow-dot"/><small>{en ? "ASKWISE FLOW" : "ПОТОК ASKWISE"}</small><b>{en ? "LIVE" : "В РАБОТЕ"}</b></div>
          <div className="product-hero-flow-route">
            {(en ? [["01", "Demand"], ["02", "Structure"], ["03", "Article"]] : [["01", "Спрос"], ["02", "Структура"], ["03", "Статья"]]).map(([number, label], index) => <div key={label} className={index === 2 ? "active" : ""}><i>{number}</i><span>{label}</span>{index < 2 && <em/>}</div>)}
          </div>
          <div className="product-hero-flow-card"><span>{en ? "NEXT MATERIAL" : "СЛЕДУЮЩИЙ МАТЕРИАЛ"}</span><b>{en ? "How to choose CRM for a sales team" : "Как выбрать CRM для отдела продаж"}</b><small><i/> {en ? "Research and structure are ready" : "Исследование и структура готовы"}</small></div>
        </aside>}
        {kind === "quality" && <aside className="quality-hero-scan" aria-label={en ? "Quality review preview" : "Превью контроля качества"}>
          <div className="quality-hero-scan-top"><span/><small>{en ? "QUALITY REVIEW" : "КОНТРОЛЬ КАЧЕСТВА"}</small><b>{en ? "LIVE" : "В РАБОТЕ"}</b></div>
          <div className="quality-scan-orbit"><i/><i/><i/><em/></div>
          <div className="quality-scan-center"><ShieldCheck size={25}/><b>{en ? "Review" : "Проверка"}</b><small>{en ? "in progress" : "в процессе"}</small></div>
          <div className="quality-scan-signals">
            {(en ? [["Facts", "Checked"], ["Structure", "Checked"], ["Reader", "Needs review"]] : [["Факты", "Проверено"], ["Структура", "Проверено"], ["Читатель", "Нужно внимание"]]).map(([label,status], index) => <span key={label} className={index === 2 ? "attention" : ""}><i>{index === 2 ? "!" : "✓"}</i><b>{label}</b><small>{status}</small></span>)}
          </div>
        </aside>}
        {kind === "journal" && <aside className="journal-hero-cover" aria-label={en ? "Decorative Askwise journal illustration" : "Декоративная иллюстрация журнала Askwise"}>
          <div className="journal-object journal-object-back"/>
          <div className="journal-object journal-object-middle"/>
          <div className="journal-object journal-object-front">
            <em/><em/><em/><em/><em/><em/>
            <div className="journal-note-row done"><i/><span/></div>
            <div className="journal-note-row"><i/><span/></div>
            <div className="journal-note-row done"><i/><span/></div>
            <div className="journal-note-row"><i/><span/></div>
            <div className="journal-note-row done"><i/><span/></div>
          </div>
          <div className="journal-cover-pages"><span/><span/><span/></div>
        </aside>}
        {kind === "pricing" && <aside className="pricing-hero-meter" aria-label={en ? "Monthly volume preview" : "Превью объёма материалов"}>
          <div className="pricing-hero-meter-top"><small>{en ? "MONTHLY VOLUME" : "ОБЪЁМ В МЕСЯЦ"}</small><span>{en ? "Flexible" : "Гибко"}</span></div>
          <div className="pricing-hero-meter-value"><b>10</b><em>{en ? "articles to start" : "статей для старта"}</em></div>
          <div className="pricing-hero-meter-bars"><i/><i/><i/><i/></div>
          <p>{en ? "Start safely, then choose the pace that works for your team." : "Начните безопасно, затем выберите темп для вашей команды."}</p>
          <div className="pricing-hero-safe-row"><span className="pricing-hero-safe-icon">✓</span><b className="pricing-hero-safe-copy">{en ? "No card required" : "Без привязки карты"}</b><ArrowRight size={16}/></div>
        </aside>}
        {kind === "how" && <>
          <div className="hero-route" aria-label={en ? "Simple workflow" : "Короткий маршрут"}>{(en ? ["Context", "Plan", "Article", "Approval"] : ["Контекст", "План", "Статья", "Утверждение"]).map((label, index) => <span key={label}><b>0{index + 1}</b>{label}</span>)}</div>
          <aside className="how-hero-board" aria-label={en ? "Article workflow preview" : "Превью процесса подготовки статьи"}>
            <div className="how-hero-board-top"><span/><small>{en ? "ARTICLE WORKFLOW" : "МАРШРУТ МАТЕРИАЛА"}</small><b>{en ? "IN PROGRESS" : "В РАБОТЕ"}</b></div>
            <h2>{en ? "How to choose a CRM" : "Как выбрать CRM для отдела продаж"}</h2>
            <p>{en ? "A visible route from demand research to your decision." : "Понятный путь от анализа спроса до вашего решения."}</p>
            <div className="how-hero-board-steps">{(en ? ["Demand", "Structure", "Review"] : ["Спрос", "Структура", "Проверка"]).map((label, index) => <span key={label} className={index === 2 ? "current" : ""}><i>{index < 2 ? "✓" : "03"}</i>{label}</span>)}</div>
            <footer><span>{en ? "Next: your approval" : "Далее: ваше утверждение"}</span><ArrowRight size={16}/></footer>
          </aside>
        </>}
      </section>
      {kind === "product" && <ProductDetailModules en={en} go={go} />}
      {kind === "how" && <HowDetailModules en={en} go={go} />}
      {kind === "quality" && <QualityDetailModules en={en} go={go} />}
      <PageArt kind={kind} />
      {kind === "product" && (
        <>
          <section className="feature-grid" aria-label={en ? "SEO workflow stages" : "Этапы SEO-конвейера"}>
            {p.cards.map(([h, d], i) => (
              <article
                className={
                  "reveal feature-card " +
                  (activeFeature === i ? "selected" : "")
                }
                role="button"
                tabIndex={0}
                key={h}
                onClick={() => selectFeature(i)}
                onKeyDown={(event) => onFeatureKey(event, i)}
                aria-expanded={activeFeature === i}
                aria-controls="feature-detail"
              >
                <span>0{i + 1}</span>
                <h3>{h}</h3>
                <p>{d}</p>
                <div className="feature-card-outcome">
                  <small>{en ? "Result" : "Результат"}</small>
                  <strong>{featureOutcomes[i]}</strong>
                </div>
                <ArrowUpRight aria-hidden="true" />
              </article>
            ))}
          </section>
          <section
            className="feature-detail reveal shown"
            id="feature-detail"
            ref={featureDetailRef}
            aria-live="polite"
          >
            <div>
              <small>{detail.label}</small>
              <h2>{detail.title}</h2>
              <p>{detail.text}</p>
            </div>
            <ol>
              {detail.steps.map((step, i) => (
                <li key={step}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {step}
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
      {kind === "quality" && (
        <section className="checks reveal">
          <header className="checks-header">
            <div>
              <small>{en ? "READY FOR RELEASE" : "ГОТОВНОСТЬ К ВЫПУСКУ"}</small>
              <h3>{en ? "Five checks before publication" : "Пять проверок перед публикацией"}</h3>
            </div>
            <span>{en ? "5 of 5" : "5 из 5"}</span>
          </header>
          <div className="checks-list">
          {(en ? [
            "Topic is supported by demand research",
            "Facts and sources are checked",
            "Structure answers the reader’s question",
            "Internal links are relevant",
            "Material is ready for publication",
          ] : [
            "Тема подтверждена анализом спроса",
            "Факты и источники проверены",
            "Структура отвечает на вопрос читателя",
            "Внутренние ссылки уместны",
            "Материал готов к публикации",
          ]).map((x) => (
            <div key={x}>
              <Check /> {x}
            </div>
          ))}
          </div>
        </section>
      )}
      {kind === "pricing" && (
        <>
          <section className="pricing-intro reveal">
            <span>{en ? "EVERY PLAN INCLUDES NICHE SEO RESEARCH" : "ВСЕ ТАРИФЫ ВКЛЮЧАЮТ SEO-АНАЛИЗ НИШИ"}</span>
            <p>{en ? "Topics, a content plan, AI-team work, quality control, and a workspace. The limit renews monthly after access is renewed." : "Темы, контент-план, работа команды ИИ-агентов, контроль качества и личный кабинет. Лимит обновляется каждый месяц после продления."}</p>
          </section>
          <div className="pricing-audience" role="group" aria-label={en ? "Choose a scenario" : "Выберите сценарий"}>
            {(en ? [["site", "One site"], ["team", "Team"], ["agency", "Agency"]] : [["site", "Один сайт"], ["team", "Команда"], ["agency", "Агентство"]]).map(([id, label]) => <button key={id} className={pricingAudience === id ? "active" : ""} onClick={() => setPricingAudience(id)}>{label}</button>)}
          </div>
          <section className="pricing-cards reveal" aria-label={en ? "Askwise plans" : "Тарифы Askwise"}>
            {(en ? [
              { id: "explore", name: "Explore", price: "Free", volume: "10 articles free", text: "Create up to 10 materials, experience the full route, and see whether Askwise works for you.", points: ["Up to 10 articles from brief to result", "Up to 2 websites in one workspace", "Workspace access", "No card required"] },
              { id: "start", name: "Start", price: "4,950 ₽", volume: "up to 30 articles per month", text: "For launching regular SEO content across up to three websites.", points: ["Up to 3 websites in one workspace", "Niche SEO research", "Content plan and queue", "Full AI-agent workflow"] },
              { id: "growth", name: "Growth", price: "7,900 ₽", volume: "up to 50 articles per month", text: "For businesses that need a stable flow of materials.", points: ["Everything in Start", "Up to 5 websites and a shared article pool", "Queue priority", "Article statuses and history"], featured: true },
              { id: "scale", name: "Scale", price: "19,900 ₽", volume: "up to 150 articles per month", text: "For teams and agencies managing several directions.", points: ["Everything in Growth", "Up to 10 websites in one workspace", "Multiple content directions", "Extended team roles"] },
              { id: "custom", name: "Custom", price: "from 44,900 ₽", volume: "300 / 500 / 1000 articles per month", text: "For agencies and networks: a configurable package with a shared pool and a priority queue.", points: ["300 / 500 / 1000 articles per month", "Up to 10–20+ websites in one workspace", "Shared project pool and priority queue", "API, webhooks and advanced reports"], custom: true },
            ] : [
              { id: "explore", name: "Знакомство", price: "Бесплатно", volume: "до 10 статей без оплаты", text: "Чтобы создать до 10 материалов, пройти весь путь и понять, подходит ли вам Askwise.", points: ["До 10 статей от брифа до результата", "До 2 сайтов в одном кабинете", "Доступ к личному кабинету", "Без привязки карты"] },
              { id: "start", name: "Старт", price: "4 950 ₽", volume: "до 30 статей в месяц", text: "Чтобы запустить регулярный SEO-контент и вести до трёх сайтов.", points: ["До 3 сайтов в одном кабинете", "SEO-анализ ниши", "Контент-план и очередь", "Полный цикл ИИ-агентов"] },
              { id: "growth", name: "Рост", price: "7 900 ₽", volume: "до 50 статей в месяц", text: "Для бизнеса, которому нужен стабильный поток материалов.", points: ["Всё из тарифа «Старт»", "До 5 сайтов и общий пул статей", "Приоритет в очереди", "Статусы и история статей"], featured: true },
              { id: "scale", name: "Масштаб", price: "19 900 ₽", volume: "до 150 статей в месяц", text: "Для команд и агентств, которые ведут несколько направлений.", points: ["Всё из тарифа «Рост»", "До 10 сайтов в одном кабинете", "Несколько контент-направлений", "Расширенные роли команды"] },
              { id: "custom", name: "По выбору", price: "от 44 900 ₽", volume: "300 / 500 / 1000 статей в месяц", text: "Для агентств и сетей: гибкий пакет с общим пулом статей и приоритетной очередью.", points: ["300 / 500 / 1000 статей в месяц", "До 10–20+ сайтов в одном кабинете", "Единый пул проектов и приоритетная очередь", "API, webhooks и расширенные отчёты"], custom: true },
            ]).map((plan) => {
              const recommended = (pricingAudience === "site" && plan.id === "start") || (pricingAudience === "team" && plan.id === "growth") || (pricingAudience === "agency" && plan.id === "scale");
              return <article className={`plan-${plan.id} ${plan.featured ? "featured " : ""}${plan.custom ? "custom-plan " : ""}${recommended ? "recommended" : ""}`} key={plan.id}>
                {plan.featured && <b className="pricing-badge">{en ? "MOST POPULAR" : "ОСНОВНОЙ ВЫБОР"}</b>}
                <small>{plan.name.toUpperCase()}</small>
                <h2>{plan.price}<em>{plan.id === "explore" ? "" : (en ? <>/<br />month</> : <><br />в месяц</>)}</em></h2>
                <strong>{plan.volume}</strong>
                <p>{plan.text}</p>
                <ul>{plan.points.map((point) => <li key={point}><Check size={15} />{point}</li>)}</ul>
                <button className={plan.featured ? "cta" : "ghost"} onClick={() => plan.custom ? setCalculatorOpen(true) : setSelectedPlan(plan)}>
                  {plan.custom ? (en ? "Calculate plan" : "Рассчитать тариф") : plan.id === "explore" ? (en ? "Start for free" : "Начать бесплатно") : (en ? "Choose plan" : "Выбрать тариф")} <ArrowRight size={16} />
                </button>
              </article>;
            })}
          </section>
          <p className="pricing-note reveal">{en ? "No recurring charges: you renew access yourself each month. Card and Faster Payments System payments through YooKassa will be available after the payment flow is launched." : "Без автосписаний: вы самостоятельно продлеваете доступ каждый месяц. Оплата картой и СБП через ЮKassa будет доступна после запуска платёжного контура."}</p>
          {selectedPlan && (
            <div className="pricing-dialog-backdrop" role="presentation" onMouseDown={() => setSelectedPlan(null)}>
              <section className="pricing-dialog" role="dialog" aria-modal="true" aria-labelledby="plan-dialog-title" onMouseDown={(event) => event.stopPropagation()}>
                <button className="pricing-dialog-close" onClick={() => setSelectedPlan(null)} aria-label="Закрыть"><X size={18} /></button>
                <small>ВЫБРАН ТАРИФ</small>
                <h2 id="plan-dialog-title">{selectedPlan.name}</h2>
                <p>{selectedPlan.custom ? "Оставьте заявку — подготовим тариф под ваш объём и процессы." : selectedPlan.id === "explore" ? "Создайте аккаунт и выпустите до 10 статей без оплаты и без привязки карты." : `${selectedPlan.price} в месяц · ${selectedPlan.volume}.`}</p>
                {selectedPlan.id !== "explore" && <div className="payment-preview"><span>ЮKassa</span><b>Карты · СБП</b><em>Подключаем оплату</em></div>}
                <button className="cta" onClick={() => go("signup")}>Продолжить к заявке <ArrowRight /></button>
                <p className="dialog-note">{selectedPlan.id === "explore" ? "После бесплатных 10 статей вы сможете выбрать платный тариф." : "Сейчас это предварительное оформление: доступ не будет списан автоматически."}</p>
              </section>
            </div>
          )}
          <PricingCalculator open={calculatorOpen} onClose={() => setCalculatorOpen(false)} go={go} en={en} />
        </>
      )}
      {kind === "journal" && (
        <section className="journal-grid reveal">
          {(en ? journalArticlesEn : journalArticles).map((article, i) => (
            <article key={article.title}>
              <div className="journal-card-cover" aria-hidden="true">
                <span className="journal-cover-index">{String(i + 1).padStart(2, "0")}</span>
                <span className="journal-cover-tag">{article.label.split("·")[1]?.trim() || "JOURNAL"}</span>
                <i /><i /><i className="short" />
                <b>{en ? "ASKWISE JOURNAL" : "ЖУРНАЛ ASKWISE"}</b>
              </div>
              <small>{article.label} · {en ? "EDITORIAL PRACTICE" : "ПРАКТИКА РЕДАКЦИИ"}</small>
              <h3>{article.title}</h3>
              <button className="ghost journal-read" onClick={() => go("journal/" + i)}>
                {en ? "Read" : "Читать"} <ArrowRight size={15} />
              </button>
            </article>
          ))}
        </section>
      )}
      <section className="page-deep-dive reveal">
        <div className="deep-head">
          <small>{pageDetails.label}</small>
          <h2>{pageDetails.title.split("|").map((line, i) => <span key={line}>{i > 0 && <br/>}{line}</span>)}</h2>
        </div>
        <div className="deep-grid">
          {pageDetails.items.map(([n, h, d]) => (
            <article key={h}>
              <span>{n}</span>
              <h3>{h}</h3>
              <p>{d}</p>
            </article>
          ))}
        </div>
        <div className="page-cta">
          <div>
            <small>ASKWISE WORKSPACE</small>
            <b>
              {en ? "Launch your first series of materials and see how the system works with topics from your niche." : <>Запустите первую серию материалов и посмотрите, как система работает на темах<br/>вашей ниши.</>}
            </b>
          </div>
          <button className="cta" onClick={() => go("signup")}>
            {en ? "Try for free" : "Попробовать бесплатно"} <ArrowRight />
          </button>
        </div>
      </section>
    </main>
  );
}
function ProductDetailModules({ en, go }) {
  const [tab, setTab] = useState(0);
  const labels = en ? ["Plan", "Queue", "Article", "Review"] : ["План", "Очередь", "Материал", "Проверка"];
  const copy = en ? ["Topics connected to product pages and reader intent.", "Every article has a visible status and next step.", "Structure, source notes, and a place for internal links.", "Comments stay with the material until it is ready for approval."] : ["Темы связаны со страницами продукта и намерением читателя.", "У каждой статьи виден статус и следующий шаг.", "Структура, основания и место для внутренней ссылки.", "Замечания остаются с материалом до готовности к утверждению."];
  useEffect(() => {
    const interval = window.setInterval(() => setTab((current) => (current + 1) % labels.length), 4200);
    return () => window.clearInterval(interval);
  }, [labels.length]);
  return <section className="detail-module product-detail-module"><div><small>{en ? "PRODUCT WORKSPACE" : "РАБОЧЕЕ ПРОСТРАНСТВО"}</small><h2>{en ? "A workspace that keeps the editorial context visible." : "Рабочее пространство, где редакционный контекст всегда виден."}</h2><p>{en ? "Askwise brings the plan, queue, material and review together so a team can see what is happening without reconstructing the story from messages." : "Askwise собирает план, очередь, материал и проверку в одном месте — команде не нужно восстанавливать историю из переписок."}</p><button className="cta" onClick={() => go("signup")}>{en ? "Get 10 articles free" : "Получить 10 статей бесплатно"}<ArrowRight/></button></div><div className="workspace-surface"><div role="tablist">{labels.map((label,i)=><button role="tab" aria-selected={tab===i} className={tab===i?"active":""} onClick={()=>setTab(i)} key={label}>{label}</button>)}</div><div key={tab} className="workspace-panel"><small>{en ? "PROJECT CONTEXT" : "КОНТЕКСТ ПРОЕКТА"}</small><h3>{labels[tab]}</h3><p>{copy[tab]}</p><span className="workspace-status">✓ {en ? "Ready for your approval" : "Готово к вашему утверждению"}</span><span className="workspace-sticker"><i>✓</i>{en ? "Checked" : "Проверено"}</span><span className="workspace-next">{en ? "Next step" : "Следующий шаг"}<ArrowRight size={13}/></span></div></div></section>;
}
function HowDetailModules({ en, go }) {
  const stages = en ? [["Site context", "Your website, business goal, audience and constraints.", "Add context"], ["Demand and evidence", "Questions, sources and search demand are collected.", "Check direction"], ["Topics and plan", "Topics receive a role and a place in the content plan.", "Approve priorities"], ["Research and structure", "The material gets a reader path and grounded claims.", "Add comments"], ["Draft and checks", "Text, SEO fields and internal links are prepared and reviewed.", "Review feedback"], ["Approval", "You make the publishing decision when the material is ready.", "Make the final decision"]] : [["Контекст сайта", "Ваш сайт, задача бизнеса, аудитория и ограничения.", "Добавляете контекст"], ["Спрос и факты", "Собираются вопросы, источники и поисковый спрос.", "Проверяете направление"], ["Темы и план", "Темы получают роль и место в контент-плане.", "Утверждаете приоритеты"], ["Исследование и структура", "У материала появляется путь читателя и основания для утверждений.", "Добавляете комментарии"], ["Черновик и проверки", "Готовятся текст, SEO-поля и внутренние ссылки, затем проходит проверка.", "Проверяете замечания"], ["Утверждение", "Когда материал готов, решение о публикации принимаете вы.", "Принимаете финальное решение"]];
  return <section className="timeline-module"><small>{en ? "THE DETAILED ROUTE" : "ПОДРОБНЫЙ МАРШРУТ"}</small><h2>{en ? "Each stage has a result — and a clear place for your decision." : <>У каждого этапа есть результат —<br/> и понятное место для вашего решения.</>}</h2>{stages.map(([title,text,human],i)=><article key={title}><b>{String(i+1).padStart(2,"0")}</b><div><h3>{title}</h3><p>{text}</p></div><span>{human}</span></article>)}<aside><ShieldCheck/><div><h3>{en ? "You keep control" : "Вы сохраняете контроль"}</h3><p>{en ? "Topics, brand rules, comments and the final publishing decision remain with you or your team." : "Темы, правила бренда, комментарии и финальное решение о публикации остаются у вас или вашей команды."}</p></div><button className="cta" onClick={()=>go("signup")}>{en ? "Get 10 articles free" : "Получить 10 статей бесплатно"}<ArrowRight size={16}/></button></aside></section>;
}
function QualityDetailModules({ en, go }) {
  const notes = en ? ["This claim needs a source", "The conclusion goes beyond the evidence", "Add a link to the service page", "The reader’s question is not fully answered"] : ["Утверждение требует источника", "Вывод шире, чем позволяют данные", "Добавьте внутреннюю ссылку на страницу услуги", "Вопрос пользователя раскрыт не полностью"];
  return <section className="quality-detail-module reveal"><div><small>{en ? "REVIEW EXAMPLES" : "ПРИМЕРЫ ЗАМЕЧАНИЙ"}</small><h2>{en ? "Specific feedback, not a vague quality score." : "Конкретные замечания, а не расплывчатая оценка качества."}</h2><p>{en ? "Checks surface a useful next action while the material is still in progress." : "Проверки показывают полезное следующее действие, пока материал ещё в работе."}</p><span className="quality-review-note">{en ? "Every note has an owner and next step" : "У каждого замечания есть владелец и следующий шаг"}</span></div><div className="review-stack"><header><span>{en ? "ARTICLE REVIEW" : "ПРОВЕРКА МАТЕРИАЛА"}</span><b>{en ? "4 useful signals" : "4 полезных сигнала"}</b></header>{notes.map((note,i)=><p key={note} className={i<2?"needs-attention":"is-checked"}><span>{i<2?"!":"✓"}</span><b>{note}</b><em>{i<2?(en?"Needs attention":"Нужно внимание"):(en?"Checked":"Проверено")}</em></p>)}</div><aside><ShieldCheck/><div><small>{en ? "FINAL DECISION" : "ФИНАЛЬНОЕ РЕШЕНИЕ"}</small><b>{en ? "AI helps review the work. A person makes legal, reputational, and publishing decisions." : "AI помогает проверять работу. Юридические, репутационные решения и публикацию утверждает человек."}</b></div><button className="cta" onClick={()=>go("signup")}>{en ? "Get 10 articles free" : "Получить 10 статей бесплатно"}<ArrowRight/></button></aside></section>;
}
const statusLabels = {
  brief_draft: "Бриф создан",
  needs_facts: "Проверяем факты",
  ready_for_structure: "Готово к структуре",
  structuring: "Строим структуру",
  ready_for_writing: "Готово к тексту",
  writing: "Пишем черновик",
  ready_for_assembly: "Готово к сборке",
  assembling: "Собираем материал",
  machine_review: "Проверка качества",
  needs_structure_revision: "Нужна структура",
  needs_writer_revision: "Нужны правки текста",
  llm_review: "AI‑ревью",
  approved: "Готово к публикации",
  published: "Опубликовано",
  monitoring: "Мониторинг",
  blocked: "Заблокировано",
};
const ownerLabels = {
  facts: "проверку фактов",
  structure: "структуру",
  writer: "текст",
  system: "администратору конвейера",
};
const revisionOwnerLabels = {
  facts: "Агент проверки фактов",
  structure: "Агент структуры",
  writer: "Агент-автор",
  system: "Оркестратор конвейера",
};
const nextStepFor = (status, revision) => {
  if (revision) {
    const owner = ownerLabels[revision.targetOwner] || revision.targetOwner;
    return {
      title: `Доработать ${owner}`,
      description:
        revision.instructions?.join(" ") ||
        "Конвейер передал материал на адресную доработку.",
      tab:
        revision.targetOwner === "facts"
          ? "facts"
          : revision.targetOwner === "structure"
            ? "structure"
            : revision.targetOwner === "writer"
              ? "draft"
              : "history",
    };
  }
  const steps = {
    brief_draft: [
      "Запустить проверку фактов",
      "Конвейер соберёт источники и проверит утверждения.",
      "facts",
    ],
    needs_facts: [
      "Дождаться проверки фактов",
      "Нужны подтверждённые источники и ответы на открытые вопросы.",
      "facts",
    ],
    ready_for_structure: [
      "Построить структуру",
      "Можно запустить следующий этап: конвейер подготовит план статьи.",
      "structure",
    ],
    structuring: [
      "Дождаться структуры",
      "Конвейер формирует логичный план и SEO-поля материала.",
      "structure",
    ],
    ready_for_writing: [
      "Написать черновик",
      "Проверенные факты и структура готовы для автора.",
      "draft",
    ],
    writing: [
      "Дождаться черновика",
      "Автор формирует текст на основе согласованных данных.",
      "draft",
    ],
    ready_for_assembly: [
      "Собрать материал",
      "Можно подготовить инфографику и финальную сборку.",
      "visual",
    ],
    assembling: [
      "Дождаться сборки",
      "Конвейер проверяет состав материала и визуальные слоты.",
      "visual",
    ],
    machine_review: [
      "Дождаться проверки качества",
      "Автоматическая проверка выявит ошибки до ревью.",
      "validation",
    ],
    needs_structure_revision: [
      "Исправить структуру",
      "Замечания отправлены ответственному за структуру.",
      "structure",
    ],
    needs_writer_revision: [
      "Исправить текст",
      "Замечания отправлены автору материала.",
      "draft",
    ],
    llm_review: [
      "Дождаться AI-ревью",
      "Последняя смысловая проверка определит, готов ли материал к публикации.",
      "review",
    ],
    approved: [
      "Опубликовать материал",
      "Материал прошёл проверки и готов к передаче в CMS.",
      "publish",
    ],
    published: [
      "Проверить результат публикации",
      "Материал опубликован; далее начнётся наблюдение за результатом.",
      "publish",
    ],
    monitoring: [
      "Следить за результатами",
      "Материал находится на этапе мониторинга после публикации.",
      "publish",
    ],
    blocked: [
      "Разобрать блокировку",
      "Откройте историю и устраните причину, указанную конвейером.",
      "history",
    ],
  };
  const [title, description, tab] = steps[status] || [
    "Проверить состояние",
    "Статус обновляется из конвейера.",
    "overview",
  ];
  return { title, description, tab };
};
const revisionOwnersForStatus = (status) => {
  const available = {
    brief_draft: ["facts", "system"],
    structuring: ["facts", "structure", "system"],
    writing: ["facts", "system"],
    assembling: ["facts", "structure", "writer", "system"],
    machine_review: ["facts", "structure", "writer", "system"],
    llm_review: ["facts", "structure", "writer", "system"],
    approved: ["facts", "structure", "writer", "system"],
    blocked: ["facts"],
  };
  return available[status] || [];
};
const kindLabels = {
  compare: "Сравнение",
  guide: "Гайд",
  news: "Новость",
  programmatic: "SEO‑страница",
  unknown: "Материал",
};
const requestTitle = (r) =>
  r.brief.inputType === "planned_topic" ? r.brief.title : r.brief.eventSummary;
const requestRow = (r) => ({
  id: r.id,
  title: requestTitle(r),
  status: statusLabels[r.status] || r.status,
  type:
    kindLabels[r.brief.inputType === "news" ? "news" : r.brief.materialKind] ||
    "Материал",
  risk: r.status === "blocked" ? "high" : "low",
  createdAt: r.createdAt,
  updatedAt: r.updatedAt || r.createdAt,
  rawStatus: r.status,
  raw: r,
});
const demoPlanTopics = [
  { id: "demo-1", title: "Как выбрать CRM для отдела продаж", cluster: "CRM для B2B", intent: "Помочь руководителю сравнить варианты и перейти к внедрению CRM." },
  { id: "demo-2", title: "Внедрение CRM: план без остановки продаж", cluster: "CRM для B2B", intent: "Снять опасения перед внедрением и показать последовательность работ." },
  { id: "demo-3", title: "Как автоматизировать обработку лидов в B2B", cluster: "Продажи", intent: "Показать, где теряются заявки и как выстроить процесс." },
  { id: "demo-4", title: "Какие отчёты CRM нужны руководителю продаж", cluster: "Аналитика", intent: "Ответить на вопрос о контроле воронки и команды." },
  { id: "demo-5", title: "CRM и телефония: что даёт интеграция", cluster: "Интеграции", intent: "Связать продукт с прикладной задачей отдела продаж." },
  { id: "demo-6", title: "Чек-лист: подготовка компании к внедрению CRM", cluster: "CRM для B2B", intent: "Дать читателю практический следующий шаг." },
];
const demoRequests = [
  { id: "DEMO-02", title: "Как выбрать CRM для отдела продаж", status: "Готово к вашему утверждению", type: "Гайд", risk: "low", createdAt: "2026-12-03T10:30:00.000Z", rawStatus: "approved", raw: { status: "approved", brief: { inputType: "planned_topic", title: "Как выбрать CRM для отдела продаж" } } },
  { id: "DEMO-01", title: "Внедрение CRM: план без остановки продаж", status: "Пишем черновик", type: "Гайд", risk: "low", createdAt: "2026-12-03T09:15:00.000Z", rawStatus: "writing", raw: { status: "writing", brief: { inputType: "planned_topic", title: "Внедрение CRM: план без остановки продаж" } } },
];
function AppShell({ go }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const demoMode = isDemoWorkspace();
  const initialAppLocation = appLocation();
  const [tab, setTab] = useState(initialAppLocation.tab),
    [create, setCreate] = useState(false),
    [requests, setRequests] = useState([]),
    [liveRequests, setLiveRequests] = useState([]),
    [loadError, setLoadError] = useState(
      pipelineLiveEnabled
        ? ""
        : en
          ? "The secure workflow connection is not enabled yet. Data is hidden so the workspace does not show assumptions."
          : "Защищённое подключение к конвейеру ещё не включено. Данные не отображаются, чтобы кабинет не показывал предположения.",
    ),
    [loading, setLoading] = useState(pipelineLiveEnabled && !demoMode),
    [queue, setQueue] = useState([]),
    [selected, setSelected] = useState(null),
    [liveState, setLiveState] = useState(
      pipelineLiveEnabled && !demoMode ? "connecting" : "offline",
    ),
    [lastSync, setLastSync] = useState(null),
    [notification, setNotification] = useState(""),
    [user, setUser] = useState(null),
    [workspace, setWorkspace] = useState(null),
    [siteIntegration, setSiteIntegration] = useState(null),
    [profileOpen, setProfileOpen] = useState(false),
    [mobileNavOpen, setMobileNavOpen] = useState(false),
    [tourOpen, setTourOpen] = useState(() => {
      try { return !window.localStorage.getItem("askwise-tour-complete"); } catch { return true; }
    }),
    [tourStep, setTourStep] = useState(0),
    [sectionGuideOpen, setSectionGuideOpen] = useState(false);
  const navigate = (nextTab = "overview", requestId = "", filter = "") => {
    const safeTab = appTabs.has(nextTab) ? nextTab : "overview";
    const suffix = filter ? `?filter=${encodeURIComponent(filter)}` : "";
    window.history.pushState({}, "", `#app/${safeTab}${requestId ? `/${encodeURIComponent(requestId)}` : ""}${suffix}`);
    setCreate(false);
    setSelected(null);
    setMobileNavOpen(false);
    setTab(safeTab);
  };
  const previousStatuses = useRef(new Map());
  useEffect(() => {
    const syncRoute = () => {
      const route = appLocation();
      setTab(route.tab);
      if (!route.requestId) setSelected(null);
    };
    addEventListener("hashchange", syncRoute);
    addEventListener("popstate", syncRoute);
    return () => {
      removeEventListener("hashchange", syncRoute);
      removeEventListener("popstate", syncRoute);
    };
  }, []);
  useEffect(() => {
    if (!pipelineLiveEnabled || demoMode) return;
    let active = true;
    let refreshing = false;
    const refresh = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const [data, queueData, account, siteData] = await Promise.all([
          pipelineApi.listRequests({ pageSize: 100 }),
          pipelineApi.listQueue(),
          pipelineApi.me(),
          pipelineApi.getSiteIntegration().catch(() => null),
        ]);
        if (active) {
          const rows = (data.items || []).map(requestRow);
          const changed = rows.find((row) => {
            const previous = previousStatuses.current.get(row.id);
            return (
              previous &&
              previous !== row.rawStatus &&
              [
                "approved",
                "published",
                "needs_structure_revision",
                "needs_writer_revision",
                "blocked",
              ].includes(row.rawStatus)
            );
          });
          previousStatuses.current = new Map(
            rows.map((row) => [row.id, row.rawStatus]),
          );
          setLiveRequests(rows);
          const route = appLocation();
          if (route.requestId) {
            const requested = rows.find((row) => row.id === route.requestId);
            if (requested) setSelected(requested);
          }
          if (changed) {
            setNotification(
              `${changed.title}: ${statusLabels[changed.rawStatus] || changed.rawStatus}.`,
            );
          }
          setQueue(queueData.items || []);
          setUser(account.user || null);
          setWorkspace(account.workspace || null);
          if (siteData) setSiteIntegration(siteData);
          setLoadError("");
          setLastSync(new Date());
        }
      } catch (e) {
        if (active) {
          if (e.status === 401) {
            go("login");
            return;
          }
          setLoadError(en ? "Could not refresh workflow data." : "Не удалось обновить данные конвейера.");
        }
      } finally {
        refreshing = false;
        if (active) setLoading(false);
      }
    };
    void refresh();
    const unsubscribe = pipelineApi.subscribe({
      onOpen: () => {
        if (active) {
          setLiveState("online");
          void refresh();
        }
      },
      onEvent: (event) => {
        if (active && event.type !== "heartbeat") void refresh();
      },
      onError: () => {
        if (active) setLiveState("reconnecting");
      },
    });
    const fallback = setInterval(() => {
      if (document.visibilityState === "visible") void refresh();
    }, 15_000);
    return () => {
      active = false;
      unsubscribe();
      clearInterval(fallback);
    };
  }, [go, en, demoMode]);
  const menu = [
    ["overview", LayoutDashboard, en ? "Overview" : "Обзор"],
    ["plan", Layers3, en ? "Content plan" : "План контента"],
    ["requests", FileText, en ? "Materials" : "Материалы"],
    ["queue", Clock3, en ? "Queue" : "Очередь"],
    ["published", FileCheck2, en ? "Published" : "Публикации"],
    ["analytics", BarChart3, en ? "Analytics" : "Аналитика"],
    ["agents", Sparkles, en ? "AI agents" : "ИИ-агенты"],
    ["site", Globe2, en ? "Website" : "Сайт"],
    ...(user?.role === "admin"
      ? [["leads", Inbox, en ? "Requests" : "Заявки"]]
      : []),
    ["workspace", Users, en ? "Team & access" : "Команда и доступы"],
  ];
  const addRequest = async (brief, options = {}) => {
    try {
      const result = pipelineLiveEnabled && !demoMode
        ? await pipelineApi.createRequest(brief)
        : {
            item: {
              id: "A-004" + Math.floor(Math.random() * 50 + 3),
              brief,
              status: "brief_draft",
              createdAt: new Date().toISOString(),
            },
          };
      const row = requestRow(result.item);
      if (pipelineLiveEnabled && !demoMode) setLiveRequests((x) => [row, ...x]);
      else setRequests((x) => [row, ...x]);
      if (options.navigate !== false) {
        setCreate(false);
        setTab("requests");
      }
      return row;
    } catch (e) {
      throw new Error(e.message || (en ? "Could not create the material." : "Не удалось создать материал."));
    }
  };
  const addTopic = async (topic) => {
    if (pipelineLiveEnabled) {
      const result = await pipelineApi.createRequestFromTopic(topic.slug);
      const row = requestRow(result.item);
      setLiveRequests((x) => [row, ...x.filter((item) => item.id !== row.id)]);
      setQueue((x) =>
        x.some((item) => item.slug === topic.slug)
          ? x
          : [
              ...x,
              {
                requestId: row.id,
                slug: topic.slug,
                title: topic.h1 || topic.question,
                status: "pending",
              },
            ],
      );
      return row;
    }
    const brief = {
      inputType: "planned_topic",
      title: topic.h1 || topic.question,
      cluster: topic.cluster || (en ? "Unclustered" : "Без кластера"),
      materialKind: topic.kind === "compare" ? "compare" : "guide",
      goal: topic.intent || (en ? "Create a useful resource for the audience." : "Создать полезный материал для аудитории."),
      knownFacts: (en ? "Topic from the content plan: " : "Тема из контент-плана: ") + topic.slug,
      forbiddenMentions: topic.boundary || "",
      internalLinks: topic.url || "",
    };
    await addRequest(brief);
    setQueue((x) => (x.includes(topic.slug) ? x : [...x, topic.slug]));
  };
  const addGeneratedPlanItem = async (topic) => {
    const row = await addRequest({
      inputType: "planned_topic",
      title: topic.title,
      cluster: topic.cluster,
      materialKind: topic.kind || "guide",
      goal: topic.intent,
      knownFacts: en ? "Topic created in the Askwise personal content plan." : "Тема создана в персональном контент-плане Askwise.",
      forbiddenMentions: en ? "Follow the company strategy constraints." : "Учитывать ограничения из стратегии компании.",
      internalLinks: "/",
    }, { navigate: false });
    if (pipelineLiveEnabled) {
      const queueData = await pipelineApi.addToQueue([row.id]);
      setQueue(queueData.items || []);
    }
    return row;
  };
  const allRequests = pipelineLiveEnabled && !demoMode ? liveRequests : (demoMode ? [...demoRequests, ...requests] : requests);
  const analyticsRefreshKey = allRequests
    .filter((row) => ["published", "monitoring"].includes(row.rawStatus))
    .map((row) => `${row.id}:${row.rawStatus || ""}:${row.updatedAt || ""}`)
    .join("|");
  const initials = (user?.name || (en ? "Guest" : "Гость")).split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const workspaceName = workspace?.name || user?.company || (en ? "Workspace" : "Рабочее пространство");
  const logout = async () => {
    if (pipelineLiveEnabled && !demoMode) await pipelineApi.logout();
    go("login");
  };
  const refreshSiteIntegration = async () => {
    if (!pipelineLiveEnabled || demoMode) return;
    try {
      const data = await pipelineApi.getSiteIntegration();
      setSiteIntegration(data);
    } catch {
      // The Site page shows its own retry state when data is unavailable.
    }
  };
  const extraTitles = {
    site: en ? "Website" : "Сайт",
    leads: en ? "Requests" : "Заявки",
    subscription: en ? "Plan and limits" : "Тариф и лимиты",
    reports: en ? "Reports" : "Отчёты",
  };
  const title = create
    ? (en ? "New material" : "Новый материал")
    : menu.find((x) => x[0] === tab)?.[2] || extraTitles[tab] || (en ? "Materials" : "Материалы");
  const guideBySection = {
    overview: { title: en ? "Start in your workspace" : "Как начать работу", intro: en ? "Use this screen as your daily starting point: it shows the next useful action and where materials are moving." : "Это ваш ежедневный стартовый экран: здесь видно следующее полезное действие и движение материалов.", result: en ? "You will choose a first priority and see what Askwise does next." : "Вы выберете первый приоритет и увидите, что Askwise сделает дальше.", tip: en ? "Start with one topic — you do not need to set up the whole process at once." : "Начните с одной темы — не нужно настраивать весь процесс сразу.", action: () => navigate("plan"), actionLabel: en ? "Open content plan" : "Открыть план контента", steps: en ? ["Choose a topic in the content plan", "Follow the material route and review results", "Use the next-action card when a decision is needed"] : ["Выберите тему в контент-плане", "Следите за маршрутом материала и проверяйте результаты", "Используйте карточку следующего действия, когда требуется решение"] },
    plan: { title: en ? "How the content plan works" : "Как работать с планом контента", intro: en ? "Plan topics before launching work so every material supports one shared direction." : "Сначала соберите темы в план: так каждый материал работает на общее направление.", result: en ? "You will have a focused queue of topics ready for production." : "У вас появится сфокусированная очередь тем, готовых к запуску.", tip: en ? "Prioritise the topics closest to the current business goal." : "Сначала ставьте в приоритет темы, ближайшие к текущей задаче бизнеса.", action: () => setCreate(true), actionLabel: en ? "Create a material" : "Создать материал", steps: en ? ["Review priority topics and their intent", "Choose a topic that is ready to launch", "Send it to the material workflow"] : ["Посмотрите приоритетные темы и их задачу", "Выберите тему, готовую к запуску", "Отправьте её в маршрут создания материала"] },
    requests: { title: en ? "How to work with materials" : "Как работать с материалами", intro: en ? "Materials keep every stage, artifact and review in one visible place." : "В карточке материала собраны все этапы, результаты и проверки.", result: en ? "You will know what is ready and what decision is required from you." : "Вы поймёте, что уже готово и какое решение требуется от вас.", tip: en ? "Use the status first, then open the material only when you need detail." : "Сначала ориентируйтесь на статус, а карточку открывайте, когда нужны детали.", action: () => setCreate(true), actionLabel: en ? "Create a material" : "Создать материал", steps: en ? ["Open a material to see its current stage", "Use tabs to inspect the brief, facts, draft and review", "Run or approve the next available action"] : ["Откройте материал, чтобы увидеть его текущий этап", "Переходите по вкладкам: бриф, факты, черновик и проверка", "Запускайте или утверждайте доступное следующее действие"] },
    queue: { title: en ? "How to manage the queue" : "Как работать с очередью", intro: en ? "The queue helps keep priorities visible before work starts." : "Очередь помогает держать приоритеты под контролем до запуска работы.", result: en ? "The team works on the most important materials in the right order." : "Команда работает над самыми важными материалами в нужном порядке.", tip: en ? "Change priority only when the business context has genuinely changed." : "Меняйте приоритет только когда действительно изменилась задача бизнеса.", action: () => navigate("plan"), actionLabel: en ? "Open content plan" : "Открыть план контента", steps: en ? ["Check what is waiting and what is already running", "Adjust the priority when business context changes", "Open a material when it needs review or a decision"] : ["Проверьте, что ожидает запуска и что уже в работе", "Меняйте приоритет при изменении задач бизнеса", "Открывайте материал, когда нужна проверка или решение"] },
    published: { title: en ? "How to use publications" : "Как работать с публикациями", intro: en ? "This is a read-only record of released materials and their monitoring status." : "Это реестр выпущенных материалов и статусов их мониторинга.", result: en ? "You can quickly confirm what has been released and is being monitored." : "Вы быстро подтвердите, что уже выпущено и находится на мониторинге.", tip: en ? "Use this section to check results, not to edit the source material." : "Используйте этот раздел для контроля результата, а не для редактирования исходного материала.", action: () => navigate("requests"), actionLabel: en ? "Open materials" : "Открыть материалы", steps: en ? ["Review publication totals", "Open a published material when you need context", "Use monitoring statuses to keep track of released content"] : ["Смотрите общее число публикаций", "Открывайте опубликованный материал, когда нужен контекст", "Следите за статусами мониторинга выпущенного контента"] },
    analytics: { title: en ? "How to read publication analytics" : "Как читать аналитику публикаций", intro: en ? "This section shows the rhythm of releases and updates, plus a register of published articles." : "Раздел показывает динамику выпусков и обновлений, а также реестр вышедших статей.", result: en ? "You will see the publishing rhythm and can open any released article in one click." : "Вы увидите ритм публикаций и сможете быстро открыть нужную статью.", tip: en ? "First publications and updates are counted separately; days are grouped by Moscow time." : "Первые публикации и обновления считаются отдельно; дни сгруппированы по московскому времени.", action: () => navigate("published"), actionLabel: en ? "Open published list" : "Открыть публикации", steps: en ? ["Choose a period and grouping for the chart", "Hover or focus a bar to see that day's details", "Search the register, filter by status, or export CSV"] : ["Выберите период и группировку графика", "Наведите курсор на столбец, чтобы увидеть детали периода", "Ищите в реестре, фильтруйте по статусу или выгрузите CSV"] },
    agents: { title: en ? "How AI agents work" : "Как работают ИИ-агенты", intro: en ? "The board shows ownership of each step, not a separate set of tools to manage." : "Доска показывает ответственность на каждом этапе, а не отдельный набор инструментов для управления.", result: en ? "You will understand which role is moving each material forward." : "Вы поймёте, какая роль сейчас двигает каждый материал вперёд.", tip: en ? "The board is for visibility; detailed work always stays in the material card." : "Доска нужна для прозрачности; детали работы всегда находятся в карточке материала.", action: () => navigate("requests"), actionLabel: en ? "Open materials" : "Открыть материалы", steps: en ? ["See which agent owns the current stage", "Open the related material for details", "Review the result before the next stage is confirmed"] : ["Смотрите, какой агент отвечает за текущий этап", "Открывайте связанный материал для деталей", "Проверяйте результат перед подтверждением следующего этапа"] },
    subscription: { title: en ? "How to read your plan and limits" : "Как читать тариф и лимиты", intro: en ? "This screen shows the current plan, the article allowance and the remaining balance." : "Здесь видно текущий тариф, доступный объём статей и остаток лимита.", result: en ? "You will know how many materials are still available and when to renew your plan." : "Вы поймёте, сколько материалов ещё доступно и когда обновить тариф.", tip: en ? "The allowance is checked before a new material is created." : "Лимит проверяется перед созданием нового материала.", action: () => go("pricing"), actionLabel: en ? "View plans" : "Посмотреть тарифы", steps: en ? ["Review the current plan and price", "Check the used and remaining article allowance", "Open the pricing page to compare volumes"] : ["Проверьте текущий тариф и стоимость", "Посмотрите, сколько статей использовано и осталось", "Откройте страницу тарифов, чтобы сравнить объёмы"] },
    reports: { title: en ? "How to read the pipeline report" : "Как читать отчёт конвейера", intro: en ? "The report shows how materials are distributed across stages and how the queue is doing." : "Отчёт показывает распределение материалов по этапам и состояние очереди.", result: en ? "You will see where materials are and what needs attention." : "Вы увидите, где находятся материалы и что требует внимания.", tip: en ? "The report is built from the secure pipeline storage and does not expose service data." : "Отчёт строится по данным защищённого хранилища конвейера и не раскрывает служебные данные.", action: () => navigate("requests"), actionLabel: en ? "Open materials" : "Открыть материалы", steps: en ? ["Review total, today's and queue counts", "Check the stage distribution", "Open materials to act on a specific item"] : ["Посмотрите общее число, количество за сегодня и очередь", "Проверьте распределение материалов по этапам", "Откройте материалы, чтобы перейти к нужному пункту"] },
    workspace: { title: en ? "Team and access" : "Как управлять командой и доступами", intro: en ? "Keep company information and team permissions current here." : "Здесь поддерживаются в актуальном состоянии данные компании и доступы команды.", result: en ? "Everyone sees only the workspace and actions appropriate to their role." : "Каждый участник видит только своё рабочее пространство и доступные ему действия.", tip: en ? "Give the minimum role needed for a task; access can be expanded later." : "Назначайте минимально необходимую роль — расширить доступ можно позже.", action: () => setSectionGuideOpen(false), actionLabel: en ? "Review access" : "Проверить доступы", steps: en ? ["Update the company name when needed", "Check your current role and scope of access", "Invite teammates with the appropriate role"] : ["При необходимости обновите название компании", "Проверьте свою роль и уровень доступа", "Пригласите участников с подходящей ролью"] },
    site: { title: en ? "How to connect your website" : "Как подключить сайт", intro: en ? "Connect your website once and publish approved materials with one click — without copying text manually." : "Подключите сайт один раз, чтобы публиковать одобренные материалы в один клик — без ручного копирования текста.", result: en ? "Approved materials go straight to your WordPress, webhook or publication feed." : "Одобренные материалы уходят прямо в ваш WordPress, webhook или ленту публикаций.", tip: en ? "If publishing fails, the material stays approved and ready — fix the connection and retry." : "Если публикация не прошла, материал остаётся готовым к публикации — исправьте подключение и повторите.", steps: en ? ["Choose a method: WordPress, webhook or publication feed", "Save the connection details — they are shown once", "Test the connection until the status turns connected", "Publish approved materials from the Publication tab"] : ["Выберите способ: WordPress, webhook или лента публикаций", "Сохраните данные подключения — они показываются один раз", "Проверьте соединение до статуса «Подключено»", "Публикуйте одобренные материалы из вкладки «Публикация»"] },
    leads: { title: en ? "How to work with incoming requests" : "Как работать с заявками", intro: en ? "Requests from the custom plan calculator and website forms are collected here for the workspace administrator." : "Здесь собираются заявки с калькулятора «По выбору» и форм сайта — они доступны администратору рабочего пространства.", result: en ? "You will see who reached out, which package they configured and how to contact them." : "Вы увидите, кто обратился, какую конфигурацию выбрал и как с ним связаться.", tip: en ? "Reply within one business day and confirm the final price and terms." : "Ответьте в течение рабочего дня и подтвердите итоговую стоимость и условия.", action: () => setSectionGuideOpen(false), actionLabel: en ? "Got it" : "Понятно", steps: en ? ["Open a request card to see the contact and configuration", "Reply by e-mail or Telegram", "Confirm the final price and terms"] : ["Откройте карточку заявки — там контакт и конфигурация", "Ответьте по e-mail или в Telegram", "Подтвердите итоговую стоимость и условия"] },
  };
  const activeGuide = create
    ? { title: en ? "How to create a material" : "Как создать материал", intro: en ? "Choose the right starting point and Askwise will turn it into a structured brief." : "Выберите подходящую точку входа — Askwise соберёт из неё структурированный бриф.", result: en ? "You will create a clear brief that can move safely to the next stage." : "Вы создадите понятный бриф, который можно безопасно передать на следующий этап.", tip: en ? "Use a topic from the plan when the direction is already approved." : "Выбирайте тему из плана, если направление уже согласовано.", action: () => setSectionGuideOpen(false), actionLabel: en ? "Choose a starting point" : "Выбрать точку входа", steps: en ? ["Choose a topic from the plan, your own topic, or a news event", "Answer the short brief questions", "Review the brief before launching the next stage"] : ["Выберите тему из плана, свою тему или новостной повод", "Ответьте на короткие вопросы брифа", "Проверьте бриф перед запуском следующего этапа"] }
    : selected
      ? guideBySection.requests
      : guideBySection[tab] || guideBySection.overview;
  return (
    <main className="app-shell">
      <aside className="app-nav">
        <Logo go={go} />
        <small>WORKSPACE</small>
        {menu.map(([id, I, label]) => (
          <button
            className={tab === id && !create && !selected ? "selected" : ""}
            key={id}
            data-nav={id}
            title={label}
            onClick={() => navigate(id)}
          >
            <I size={17} />
            <span className="nav-label">{label}</span>
            {id === "requests" && allRequests.length > 0 && <em>{allRequests.length}</em>}
          </button>
        ))}
        <button
          type="button"
          className="nav-more-trigger"
          onClick={() => setMobileNavOpen(true)}
          aria-haspopup="dialog"
        >
          <MoreHorizontal size={16} />
          {en ? "More" : "Ещё"}
        </button>
        <div className="nav-bottom">
          <button className="nav-tour" onClick={() => { navigate("overview"); setTourStep(0); setTourOpen(true); }}>
            <Play size={15} /> <span>{en ? "Service tour" : "Экскурсия по сервису"}</span><ArrowRight size={14} />
          </button>
          {user && <div className="profile-wrap">
            <button className="profile-trigger" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen}>
              <span className="profile-avatar" aria-hidden="true">{initials}</span>
              <span><b>{user.name}</b><em>{workspaceName}</em></span>
            </button>
            {profileOpen && <div className="profile-menu">
              <div><b>{user.name}</b><small>{user.email}</small></div>
              <button onClick={() => { navigate("workspace"); setProfileOpen(false); }}><Users size={14} /> {en ? "Team & access" : "Команда и доступы"}</button>
              <button onClick={() => { navigate("subscription"); setProfileOpen(false); }}><ShieldCheck size={14} /> {en ? "Plan and limits" : "Тариф и лимиты"}</button>
              <button onClick={logout}><LogOut size={14} /> {en ? "Sign out" : "Выйти"}</button>
            </div>}
          </div>}
          <button>
            <Globe2 size={16} /> {en ? "English" : "Русский"}
          </button>
          <a className="nav-support" href="https://t.me/romrss" target="_blank" rel="noreferrer">✦ {en ? "Need help?" : "Нужна помощь?"}</a>
          <button onClick={() => go("home")}>← {en ? "Website" : "На сайт"}</button>
        </div>
      </aside>
      {mobileNavOpen && (
        <div
          className="mobile-nav-backdrop"
          role="presentation"
          onClick={() => setMobileNavOpen(false)}
        >
          <nav
            className="mobile-nav-sheet"
            role="dialog"
            aria-modal="true"
            aria-label={en ? "Workspace sections" : "Разделы кабинета"}
            onClick={(event) => event.stopPropagation()}
          >
            <header>
              <div>
                <small>ASKWISE / WORKSPACE</small>
                <b>{en ? "Workspace sections" : "Разделы кабинета"}</b>
              </div>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label={en ? "Close menu" : "Закрыть меню"}
              >
                <X size={17} />
              </button>
            </header>
            <div className="mobile-nav-sheet-list">
              {menu.map(([id, I, label]) => (
                <button
                  type="button"
                  key={id}
                  className={tab === id && !create && !selected ? "selected" : ""}
                  onClick={() => navigate(id)}
                >
                  <I size={17} />
                  <span>{label}</span>
                  {id === "requests" && allRequests.length > 0 && <em>{allRequests.length}</em>}
                </button>
              ))}
              <button
                type="button"
                className={tab === "subscription" ? "selected" : ""}
                onClick={() => navigate("subscription")}
              >
                <ShieldCheck size={17} />
                <span>{en ? "Plan and limits" : "Тариф и лимиты"}</span>
              </button>
              <button
                type="button"
                className={tab === "reports" ? "selected" : ""}
                onClick={() => navigate("reports")}
              >
                <BarChart3 size={17} />
                <span>{en ? "Reports" : "Отчёты"}</span>
              </button>
            </div>
            <button type="button" className="mobile-nav-sheet-site" onClick={() => go("home")}>
              <ArrowRight size={15} style={{ transform: "rotate(180deg)" }} />
              {en ? "Back to website" : "Вернуться на сайт"}
            </button>
          </nav>
        </div>
      )}
      <section className={"dashboard" + (tab === "overview" && !create && !selected ? " dashboard-overview" : "")}>
        <div className="dash-head">
          <div>
            <small>ASKWISE / WORKSPACE</small>
            <h1>{title}</h1>
            {pipelineLiveEnabled && !demoMode && (
              <small className={"live-connection " + liveState}>
                <i />
                {liveState === "online"
                  ? (en ? "REAL-TIME DATA" : "ДАННЫЕ В РЕАЛЬНОМ ВРЕМЕНИ")
                  : liveState === "reconnecting"
                    ? (en ? "RECONNECTING · BACKUP REFRESH" : "ПЕРЕПОДКЛЮЧАЕМСЯ · РЕЗЕРВНОЕ ОБНОВЛЕНИЕ")
                    : (en ? "CONNECTING WORKFLOW" : "ПОДКЛЮЧАЕМ КОНВЕЙЕР")}
                {lastSync &&
                  " · " +
                    lastSync.toLocaleTimeString(en ? "en-US" : "ru-RU", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
              </small>
            )}
          </div>
          <div className="dash-actions">
            <button className="section-guide-trigger" onClick={() => setSectionGuideOpen(true)}><CircleHelp size={16} /> {en ? "Section guide" : "Гайд по разделу"}</button>
            {!create && !selected && (
              <button className="cta" onClick={() => setCreate(true)}>
                <Plus size={17} /> {en ? "Create material" : "Создать материал"}
              </button>
            )}
          </div>
        </div>
        {!create && !selected && (
          <div className="workspace-context">
            <div className="workspace-context-mark" aria-hidden="true"><LayoutDashboard size={17} /></div>
            <div>
              <small>{en ? "WORKING IN" : "ВЫ РАБОТАЕТЕ В"}</small>
              <b>{workspaceName}</b>
            </div>
            <span className={demoMode ? "workspace-mode demo" : "workspace-mode"}>
              <i /> {demoMode ? (en ? "DEMO MODE" : "ДЕМО-РЕЖИМ") : (en ? "LIVE WORKSPACE" : "РАБОЧЕЕ ПРОСТРАНСТВО")}
            </span>
            <p>{en ? "Plans, materials and approvals — in one team workspace." : "Планы, материалы и согласования команды — в одном месте."}</p>
          </div>
        )}
        {create ? (
          <NewMaterial cancel={() => setCreate(false)} submit={addRequest} />
        ) : selected ? (
          <RequestDetail request={selected} back={() => setSelected(null)} siteIntegration={siteIntegration} onOpenSite={() => navigate("site")} />
        ) : tab === "overview" ? (
          <Overview setTab={navigate} requests={allRequests} loading={loading} demoMode={demoMode} tourOpen={tourOpen} setTourOpen={setTourOpen} tourStep={tourStep} setTourStep={setTourStep} />
        ) : tab === "plan" ? (
          <ContentPlan add={addTopic} addGenerated={addGeneratedPlanItem} queue={queue.map((item) => item.slug)} demoMode={demoMode} />
        ) : tab === "queue" ? (
          <ProductionQueue
            queue={queue}
            refreshQueue={async () => {
              const data = await pipelineApi.listQueue();
              setQueue(data.items || []);
            }}
          />
        ) : tab === "requests" ? (
          <Requests
            key={appLocation().filter || "all"}
            created={allRequests}
            create={() => setCreate(true)}
            open={(row) => {
              setSelected(row);
              window.history.pushState({}, "", `#app/requests/${encodeURIComponent(row.id)}`);
            }}
            loading={loading}
            error={loadError}
            initialFilter={appLocation().filter}
            demoMode={demoMode}
          />
        ) : tab === "published" ? (
          <PublicationTracker
            requests={allRequests}
            loading={loading}
            apiError={loadError}
          />
        ) : tab === "analytics" ? (
          <Suspense fallback={<div className="api-state">{en ? "Loading analytics…" : "Загружаем аналитику…"}</div>}>
          <Analytics
            key={demoMode ? "demo" : workspace?.id || user?.company || "workspace"}
            en={en}
            demoMode={demoMode}
            apiError={loadError}
            refreshKey={analyticsRefreshKey}
            onNavigate={navigate}
            onUnauthorized={() => go("login")}
            onOpenMaterial={async (id) => {
              const row = allRequests.find((item) => item.id === id);
              if (row) {
                setCreate(false);
                setSelected(row);
                window.history.pushState({}, "", `#app/requests/${encodeURIComponent(id)}`);
                setTab("requests");
                return;
              }
              if (pipelineLiveEnabled && !demoMode) {
                try {
                  const data = await pipelineApi.getRequest(id);
                  if (data?.item) {
                    setCreate(false);
                    setSelected(requestRow(data.item));
                    window.history.pushState({}, "", `#app/requests/${encodeURIComponent(id)}`);
                    setTab("requests");
                    return;
                  }
                } catch {}
              }
              navigate("requests");
            }}
          />
          </Suspense>
        ) : tab === "agents" ? (
          <AgentsBoard requests={allRequests} loading={loading} />
        ) : tab === "site" ? (
          <Suspense fallback={<div className="api-state">{en ? "Loading website settings…" : "Загружаем настройки сайта…"}</div>}>
          <SiteIntegration
            data={siteIntegration}
            loading={loading && !siteIntegration}
            en={en}
            demoMode={demoMode}
            onChange={setSiteIntegration}
            refresh={refreshSiteIntegration}
          />
          </Suspense>
        ) : tab === "leads" && user?.role === "admin" ? (
          <LeadsInbox en={en} demoMode={demoMode} />
        ) : tab === "subscription" ? (
          <SubscriptionStatus go={go} createdCount={allRequests.length} user={user} />
        ) : tab === "workspace" ? (
          <WorkspaceSettings
            key={workspace?.id || user?.company || "workspace"}
            user={user}
            workspace={workspace}
            setWorkspace={setWorkspace}
          />
        ) : (
          <Placeholder tab={tab} setTab={setTab} />
        )}
        {notification && (
          <div
            className="workspace-notification"
            role="status"
            aria-live="polite"
          >
            <span>{notification}</span>
            <button
              onClick={() => setNotification("")}
              aria-label="Закрыть уведомление"
            >
              <X size={15} />
            </button>
          </div>
        )}
        {sectionGuideOpen && <SectionGuide guide={activeGuide} close={() => setSectionGuideOpen(false)} en={en} />}
      </section>
    </main>
  );
}

function SectionGuide({ guide, close, en }) {
  return (
    <div className="section-guide-layer" role="dialog" aria-modal="true" aria-labelledby="section-guide-title">
      <section className="section-guide-card">
        <button className="section-guide-close" onClick={close} aria-label={en ? "Close guide" : "Закрыть гайд"}>×</button>
        <small>{en ? "ASKWISE GUIDE" : "ГАЙД ASKWISE"}</small>
        <div className="section-guide-icon"><CircleHelp size={22} /></div>
        <h2 id="section-guide-title">{guide.title}</h2>
        <p>{guide.intro}</p>
        <div className="section-guide-meta">
          <span><b>{en ? "Result:" : "Результат:"}</b> {guide.result}</span>
        </div>
        <ol>
          {guide.steps.map((step, index) => <li key={step}><span>{String(index + 1).padStart(2, "0")}</span><b>{step}</b></li>)}
        </ol>
        <aside className="section-guide-tip"><b>{en ? "What to remember" : "На что обратить внимание"}</b><span>{guide.tip}</span></aside>
        <div className="section-guide-actions"><button className="ghost" onClick={close}>{en ? "Close" : "Закрыть"}</button><button className="cta" onClick={() => { guide.action?.(); close(); }}>{guide.actionLabel || (en ? "Got it" : "Понятно")} <ArrowRight /></button></div>
      </section>
    </div>
  );
}

function RevisionOwnerSelect({ value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const selected = revisionOwnerLabels[value] || value;
  return (
    <div className="revision-owner-select">
      <button type="button" className={open ? "open" : ""} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((current) => !current)}>
        <span>{selected}</span><ChevronDown size={16} />
      </button>
      {open && <div className="revision-owner-options" role="listbox">
        {options.map((owner) => <button type="button" role="option" aria-selected={owner === value} className={owner === value ? "selected" : ""} key={owner} onClick={() => { onChange(owner); setOpen(false); }}>
          <span>{revisionOwnerLabels[owner] || owner}</span>{owner === value && <Check size={14} />}
        </button>)}
      </div>}
    </div>
  );
}

function WorkspaceSettings({ user, workspace, setWorkspace }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const [members, setMembers] = useState([]);
  const [name, setName] = useState(workspace?.name || user?.company || "");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("editor");
  const [notice, setNotice] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [busy, setBusy] = useState(false);
  const isAdmin = user?.role === "admin";
  useEffect(() => {
    if (!pipelineLiveEnabled || !isAdmin) return;
    let active = true;
    pipelineApi.listTeam().then((data) => { if (active) setMembers(data.items || []); }).catch(() => { if (active) setNotice(en ? "Could not load the team." : "Не удалось загрузить состав команды."); });
    return () => { active = false; };
  }, [isAdmin, en]);
  const saveName = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;
    setBusy(true); setNotice("");
    try {
      const result = await pipelineApi.updateWorkspace(name.trim());
      setWorkspace(result.workspace);
      setNotice(en ? "Company name saved." : "Название компании сохранено.");
    } catch (error) { setNotice(error.message || (en ? "Could not save the name." : "Не удалось сохранить название.")); } finally { setBusy(false); }
  };
  const invite = async (event) => {
    event.preventDefault();
    if (!email.trim()) return;
    setBusy(true); setNotice("");
    try {
      const result = await pipelineApi.inviteTeamMember(email.trim(), role);
      setEmail("");
      setInviteLink(`${window.location.origin}${window.location.pathname}#invite/${encodeURIComponent(result.invitation.token)}`);
      setNotice(en ? `An invitation for ${result.invitation.email} is ready. Send the link below to the participant.` : `Приглашение для ${result.invitation.email} готово. Передайте участнику ссылку ниже.`);
    } catch (error) { setNotice(error.message || (en ? "Could not create the invitation." : "Не удалось создать приглашение.")); } finally { setBusy(false); }
  };
  const roleLabel = en ? { admin: "Administrator", editor: "Editor", publisher: "Publisher", viewer: "Viewer" } : { admin: "Администратор", editor: "Редактор", publisher: "Публикатор", viewer: "Наблюдатель" };
  const memberCount = members.length || 1;
  const memberCountLabel = en
    ? `${memberCount} ${memberCount === 1 ? "member" : "members"}`
    : `${memberCount} ${
        memberCount % 10 === 1 && memberCount % 100 !== 11
          ? "участник"
          : [2, 3, 4].includes(memberCount % 10) && ![12, 13, 14].includes(memberCount % 100)
            ? "участника"
            : "участников"
      }`;
  return (
    <section className="workspace-settings reveal shown">
      <header className="workspace-settings-head">
        <div><small>{en ? "COMPANY & ACCESS" : "КОМПАНИЯ И ДОСТУПЫ"}</small><h2>{en ? <>Your team<br /><em>workspace.</em></> : <>Ваше рабочее<br /><em>пространство.</em></>}</h2></div>
        <span className="workspace-isolated"><ShieldCheck size={15} /> {en ? "Isolated data" : "Изолированные данные"}</span>
      </header>
      <div className="workspace-settings-intro"><p>{en ? "Data, materials, the queue, and the content plan are available only to members of this company." : "Данные, материалы, очередь и контент‑план доступны только участникам этой компании."}</p></div>
      {notice && <p className="workspace-settings-notice" role="status">{notice}</p>}
      <div className="workspace-settings-grid">
        <article className="workspace-card company-card">
          <small>{en ? "CURRENT COMPANY" : "ТЕКУЩАЯ КОМПАНИЯ"}</small><h3>{workspace?.name || user?.company || (en ? "Workspace" : "Рабочее пространство")}</h3>
          <p>{en ? "A separate workspace for your team. Materials, plans, and queues from other companies are never mixed here." : "Отдельное пространство вашей команды. Материалы, планы и очередь других компаний здесь не смешиваются."}</p>
          {isAdmin ? <form onSubmit={saveName} className="workspace-form"><label>{en ? "Company name" : "Название компании"}<input value={name} maxLength={120} onChange={(event) => setName(event.target.value)} placeholder={en ? "For example, Askwise Studio" : "Например, Askwise Studio"} /></label><button className="ghost" disabled={busy}><span>{en ? "Save name" : "Сохранить название"}</span><ArrowRight size={15} /></button></form> : <p className="workspace-access-note">{en ? "Only the workspace administrator can change the company name." : "Название компании может изменить администратор пространства."}</p>}
        </article>
        <article className="workspace-card access-card">
          <small>{en ? "YOUR ACCESS" : "ВАШ ДОСТУП"}</small><div className="workspace-user"><span>{(user?.name || "G").slice(0, 1).toUpperCase()}</span><div><b>{user?.name}</b><em>{roleLabel[user?.role] || (en ? "Member" : "Участник")}</em></div></div>
          <ul><li><Check size={14} /> {en ? "Can view only this company’s materials" : "Видит только материалы этой компании"}</li><li><Check size={14} /> {en ? "The queue and content plan are shared by the team" : "Очередь и контент‑план общие для команды"}</li><li><Check size={14} /> {en ? "Access is managed by the administrator" : "Доступы регулирует администратор"}</li></ul>
        </article>
        <article className="workspace-card team-card">
          <div className="workspace-card-title"><div><small>{en ? "TEAM" : "КОМАНДА"}</small><h3>{isAdmin ? memberCountLabel : (en ? "Workspace members" : "Участники пространства")}</h3></div><Users size={19} /></div>
          {isAdmin ? <><div className="member-list">{members.map((member) => <div key={member.id}><span>{member.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span><p><b>{member.name}</b><em>{roleLabel[member.role] || member.role} · {member.email}</em></p></div>)}</div><form onSubmit={invite} className="invite-form"><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@company.com" aria-label={en ? "Participant email" : "E-mail участника"} /><select value={role} onChange={(event) => setRole(event.target.value)} aria-label={en ? "Participant role" : "Роль участника"}><option value="editor">{en ? "Editor" : "Редактор"}</option><option value="publisher">{en ? "Publisher" : "Публикатор"}</option><option value="viewer">{en ? "Viewer" : "Наблюдатель"}</option></select><button className="cta" disabled={busy}>{en ? "Invite" : "Пригласить"}</button></form>{inviteLink && <label className="invite-link"><span>{en ? "Invitation link · valid for 7 days" : "Ссылка-приглашение · действует 7 дней"}</span><input readOnly value={inviteLink} onFocus={(event) => event.currentTarget.select()} /></label>}</> : <p>{en ? "The team list is visible to the administrator. Contact them if you need to change your role." : "Состав команды отображается у администратора. Обратитесь к нему, если нужно изменить вашу роль."}</p>}
        </article>
      </div>
    </section>
  );
}

function InvitationAcceptance({ token, go }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const [name, setName] = useState(""), [password, setPassword] = useState(""), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    try { await pipelineApi.acceptInvitation(token, name, password); go("login"); } catch (reason) { setError(reason.message || (en ? "Could not accept the invitation." : "Не удалось принять приглашение.")); } finally { setBusy(false); }
  };
  return <main className="auth-page invitation-page"><div className="auth-top"><Logo go={go} /><small>{en ? "TEAM INVITATION" : "ПРИГЛАШЕНИЕ В КОМАНДУ"}</small></div><section className="auth-card"><small>ASKWISE / WORKSPACE</small><h1>{en ? <>Join the<br /><em>company.</em></> : <>Присоединиться<br /><em>к компании.</em></>}</h1><p>{en ? "After you create a password, you will get access only to this team’s materials and queue." : "После создания пароля вы получите доступ только к материалам и очереди этой команды."}</p><form onSubmit={submit}><label>{en ? "Your name" : "Ваше имя"}<input required value={name} onChange={(event) => setName(event.target.value)} /></label><label>{en ? "Password" : "Пароль"}<input required minLength={12} type="password" value={password} onChange={(event) => setPassword(event.target.value)} /><small>{en ? "At least 12 characters" : "Не менее 12 символов"}</small></label>{error && <p className="auth-error">{error}</p>}<button className="cta" disabled={busy}>{en ? "Join" : "Присоединиться"} <ArrowRight /></button></form></section></main>;
}

function SubscriptionStatus({ go, createdCount, user }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const [selectedPlan, setSelectedPlan] = useState(user?.accessPlan || "explore");
  const plans = en ? {
    explore: { name: "Explore", limit: 10, price: "Free", description: "Up to 10 articles to experience the workflow and evaluate Askwise." },
    start: { name: "Start", limit: 30, price: "4,950 ₽", description: "For up to three websites and your first regular workflow." },
    growth: { name: "Growth", limit: 50, price: "7,900 ₽", description: "For stable monthly content production." },
    scale: { name: "Scale", limit: 150, price: "19,900 ₽", description: "For multiple directions and a larger editorial workload." },
  } : {
    explore: { name: "Знакомство", limit: 10, price: "Бесплатно", description: "До 10 статей и до 2 сайтов, чтобы пройти путь материала и оценить Askwise." },
    start: { name: "Старт", limit: 30, price: "4 950 ₽", description: "До 3 сайтов и первого регулярного потока статей." },
    growth: { name: "Рост", limit: 50, price: "7 900 ₽", description: "До 5 сайтов и стабильного выпуска материалов каждый месяц." },
    scale: { name: "Масштаб", limit: 150, price: "19 900 ₽", description: "До 10 сайтов, несколько направлений и большая редакционная нагрузка." },
  };
  const plan = plans[selectedPlan];
  const used = Math.min(plan.limit, createdCount);
  const remaining = Math.max(0, plan.limit - used);
  const progress = Math.round((used / plan.limit) * 100);
  return (
    <section className="subscription-page reveal shown">
      <div className="subscription-head">
        <div>
          <small>{en ? "ACCESS & LIMITS" : "ДОСТУП И ЛИМИТЫ"}</small>
          <h2>{en ? "Subscription and" : "Подписка и объём"}
            <br /><em>{en ? "content volume." : "контент-потока."}</em>
          </h2>
          <p>{en ? "See how many articles are available in the current period, when access needs renewal, and which plan is selected." : "Здесь будет видно, сколько статей доступно в текущем периоде, когда нужно продлить доступ и какой тариф выбран."}</p>
        </div>
        <span className="subscription-draft">{selectedPlan === "explore" ? (en ? "FREE ACCESS" : "БЕСПЛАТНЫЙ ДОСТУП") : (en ? "SELECTED PLAN" : "ВЫБРАННЫЙ ТАРИФ")}</span>
      </div>
      <section className="subscription-notice">
        <ShieldCheck size={18} />
        <p><b>{en ? "The Explore plan includes up to 10 articles." : "Тариф «Знакомство» включает до 10 статей."}</b> {en ? "After that, you can continue on a suitable paid plan. Payments will be connected as a separate secure stage." : "После этого вы сможете продолжить работу на подходящем платном тарифе. Оплата подключится отдельным безопасным этапом."}</p>
      </section>
      <div className="subscription-grid">
        <article className="subscription-card plan-card">
          <small>{en ? "CURRENT PLAN" : "ТЕКУЩИЙ ТАРИФ"}</small>
          <div className="plan-card-title"><b>{plan.name}</b><span>{plan.price} {en ? "/ month" : "/ месяц"}</span></div>
          <p>{plan.description}</p>
          <div className="period-line"><span><i /> {en ? "Available now" : "Доступно сейчас"}</span><b>{plan.limit} {en ? (plan.limit === 1 ? "article" : "articles") : (plan.limit === 1 ? "статья" : "статей")}</b></div>
          <div className="period-line"><span><i /> {en ? "Next step" : "Следующий шаг"}</span><b>{selectedPlan === "explore" ? (en ? "Choose a plan after 10 articles" : "Выбрать тариф после 10 статей") : (en ? "Renew access" : "Продлить доступ")}</b></div>
          <button className="ghost" onClick={() => go("pricing")}>{en ? "View all plans" : "Посмотреть все тарифы"} <ArrowRight size={15} /></button>
        </article>
        <article className="subscription-card usage-card">
          <small>{en ? "ARTICLES THIS MONTH" : "СТАТЬИ В ЭТОМ МЕСЯЦЕ"}</small>
          <div className="usage-numbers"><b>{used}</b><span>{en ? `of ${plan.limit}` : `из ${plan.limit}`}</span><em>{en ? `${remaining} remaining` : `${remaining} осталось`}</em></div>
          <div className="usage-meter" aria-label={en ? `${used} of ${plan.limit} articles used` : `Использовано ${used} из ${plan.limit} статей`}><i style={{ width: `${progress}%` }} /></div>
          <div className="usage-caption"><span>{en ? `${progress}% used` : `Использовано ${progress}%`}</span><span>{en ? "Limit renews with access" : "Лимит обновится после продления"}</span></div>
          <p>{en ? "The Explore limit is checked before a material is created. After payments are connected, plan limits will be activated by confirmed payments." : "Лимит «Знакомства» проверяется перед созданием материала. После подключения оплаты лимиты тарифов будут активироваться по подтверждённым платежам."}</p>
        </article>
      </div>
      <section className="subscription-plans" aria-label={en ? "Plan selection preview" : "Демонстрация выбора тарифа"}>
        <div><small>{en ? "PLANS" : "ТАРИФЫ"}</small><h3>{en ? "Start with up to 10 articles or choose your volume." : "Начните с 10 статей или выберите объём."}</h3></div>
        <div className="subscription-plan-options">
          {Object.entries(plans).map(([id, item]) => <button key={id} className={selectedPlan === id ? "selected" : ""} onClick={() => setSelectedPlan(id)}><span><b>{item.name}</b><em>{item.limit} {en ? "articles / month" : "статей / месяц"}</em></span><strong>{item.price}</strong>{selectedPlan === id && <Check size={17} />}</button>)}
        </div>
      </section>
      <section className="subscription-next">
        <div><small>{en ? "AFTER PAYMENTS ARE CONNECTED" : "ЧТО ПОЯВИТСЯ ПОСЛЕ ПОДКЛЮЧЕНИЯ ОПЛАТЫ"}</small><b>{en ? "YooKassa payments, webhook-based access activation, payment history, and automatic article accounting." : "Оплата через ЮKassa, активация доступа по webhook, история платежей и автоматический учёт статей."}</b></div>
        <button className="cta" onClick={() => go("pricing")}>{en ? "View plans" : "К тарифам"} <ArrowRight /></button>
      </section>
    </section>
  );
}
const agentStages = [
  {
    id: "orchestrator",
    name: "Оркестратор",
    description:
      "Выбирает следующий безопасный шаг и возвращает материал на нужную доработку.",
    statuses: [
      "brief_draft",
      "needs_facts",
      "ready_for_structure",
      "ready_for_writing",
      "ready_for_assembly",
      "machine_review",
      "llm_review",
      "approved",
    ],
  },
  {
    id: "search",
    name: "Поиск и факты",
    description:
      "Исследует спрос, источники, конкурентные материалы и открытые вопросы.",
    statuses: ["needs_facts"],
  },
  {
    id: "structure",
    name: "Архитектор",
    description:
      "Собирает структуру будущей статьи на основе фактов и задачи читателя.",
    statuses: ["structuring", "needs_structure_revision"],
  },
  {
    id: "writer",
    name: "Автор",
    description: "Готовит черновик по утверждённым фактам и структуре.",
    statuses: ["writing", "needs_writer_revision"],
  },
  {
    id: "visuals",
    name: "Инфографика",
    description: "Готовит проверяемые визуальные слоты для материала.",
    statuses: ["assembling"],
  },
  {
    id: "validator",
    name: "Контроль качества",
    description:
      "Проверяет факты, формат, внутренние ссылки и обязательные элементы.",
    statuses: ["machine_review"],
  },
  {
    id: "reviewer",
    name: "AI-ревьюер",
    description: "Проверяет смысл, границы утверждений и пользу для читателя.",
    statuses: ["llm_review"],
  },
  {
    id: "publisher",
    name: "Публикатор",
    description:
      "Передаёт одобренный материал на сайт и фиксирует отчёт о публикации.",
    statuses: ["approved", "published", "monitoring"],
  },
];
const activeAgentFor = (row) =>
  agentStages.find((agent) =>
    agent.statuses.includes(row.rawStatus || row.raw?.status),
  );
function CountUp({ value, pad = 0, duration = 800 }) {
  const [shown, setShown] = useState(0);
  const target = Number(value) || 0;
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    let raf = 0;
    let start = 0;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setShown(target * eased);
      if (progress < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const text = String(Math.round(reduced ? target : shown));
  return <>{pad ? text.padStart(pad, "0") : text}</>;
}
function StatSpark({ bars = [38, 68, 46, 82, 58, 92, 72] }) {
  return (
    <span className="stat-spark" aria-hidden="true">
      {bars.map((height, index) => <i key={index} style={{ height: `${height}%` }} />)}
    </span>
  );
}
function Overview({ setTab, requests, loading, demoMode, tourOpen, setTourOpen, tourStep, setTourStep }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const items = requests;
  const inWork = items.filter(
    (row) =>
      !["published", "monitoring", "approved", "blocked"].includes(
        row.rawStatus || row.status,
      ),
  ).length;
  const ready = items.filter((row) =>
    ["approved"].includes(row.rawStatus || row.status),
  ).length;
  const published = items.filter((row) =>
    ["published", "monitoring"].includes(row.rawStatus || row.status),
  ).length;
  const active = items
    .filter(
      (row) =>
        !["published", "monitoring", "approved", "blocked"].includes(
          row.rawStatus || row.status,
        ),
    )
    .slice(0, 4);
  const byAgent = agentStages
    .map((agent) => ({
      ...agent,
      items: items.filter((row) =>
        agent.statuses.includes(row.rawStatus || row.status),
      ),
    }))
    .filter((agent) => agent.items.length);
  const tour = en ? [
    ["Start with your site", "Add the site and business direction. Askwise uses this context to prepare a relevant plan.", "Next"],
    ["Confirm your goal", "Tell us what the content should support: traffic, product understanding, or demand from search.", "Next"],
    ["Receive a content plan", "The plan connects topics to demand, your site structure, and business goals.", "Next"],
    ["Choose a topic", "Select one priority topic. Askwise will collect research, build the structure, and prepare the draft.", "Next"],
    ["Review before release", "Open the finished material, check its logic and sources, then decide whether it is ready for publication.", "Finish tour"],
  ] : [
    ["Начните с сайта", "Добавьте сайт и задачу бизнеса. Askwise использует этот контекст, чтобы подготовить релевантный план.", "Дальше"],
    ["Уточните цель", "Подскажите, что должен поддерживать контент: трафик, понимание продукта или спрос из поиска.", "Дальше"],
    ["Получите контент-план", "План связывает темы со спросом, структурой сайта и задачами бизнеса.", "Дальше"],
    ["Выберите тему", "Выберите приоритетную тему. Askwise соберёт исследование, структуру и подготовит черновик.", "Дальше"],
    ["Проверьте перед выпуском", "Откройте готовый материал, проверьте его логику и источники, затем решите, готов ли он к публикации.", "Завершить экскурсию"],
  ];
  const finishTour = () => { try { window.localStorage.setItem("askwise-tour-complete", "true"); } catch {} setTourOpen(false); };
  const advanceTour = () => {
    if (tourStep === tour.length - 1) return finishTour();
    setTourStep((current) => current + 1);
  };
  const hasRequests = items.length > 0;
  const nextAction = requests.some((item) => item.rawStatus === "approved")
    ? { eyebrow: en ? "YOUR DECISION IS NEEDED" : "НУЖНО ВАШЕ РЕШЕНИЕ", title: en ? "Article ready for review" : "Статья готова к проверке", text: en ? "Open the material, review its structure and checks, then decide whether it is ready for publication." : "Откройте материал, посмотрите структуру и проверки, затем решите, готов ли он к публикации.", label: en ? "Review article" : "Проверить статью", action: () => setTab("requests", "", "ready") }
    : { eyebrow: en ? "YOUR FIRST RESULT" : "ВАШ ПЕРВЫЙ РЕЗУЛЬТАТ", title: en ? "Choose your first topic" : "Выберите первую тему", text: en ? "Askwise will prepare the research, structure, and draft. You review the result before release." : "Askwise подготовит исследование, структуру и черновик. Перед выпуском вы проверите результат.", label: en ? "Choose a topic" : "Выбрать тему", action: () => setTab("plan") };
  const nextStep = requests.some((item) => item.rawStatus === "approved")
    ? { text: en ? "The material has passed every check. All that is left is your decision about publication." : "Материал прошёл все проверки. Осталось только ваше решение о публикации.", label: en ? "Review article" : "Проверить статью", action: () => setTab("requests", "", "ready") }
    : hasRequests
      ? { text: en ? "Continue working with materials or add a new topic from the content plan." : "Продолжайте работу с материалами или добавьте новую тему из контент-плана.", label: en ? "Open content plan" : "Открыть контент-план", action: () => setTab("plan") }
      : { text: en ? "Choose the first topic from your content plan. Every next step will be clear without needing to understand the internal workflow." : "Выберите первую тему из плана контента. Каждый следующий шаг будет понятен без необходимости разбираться во внутренней механике сервиса.", label: en ? "Choose first topic" : "Выбрать первую тему", action: () => setTab("plan") };
  return (
    <section className="control-center reveal shown">
      <div className="control-intro">
        <div>
          <small>{hasRequests ? (en ? "WORKSPACE OVERVIEW" : "ОБЗОР РАБОТЫ") : (en ? "START HERE" : "НАЧНИТЕ ЗДЕСЬ")}</small>
          <h2>
            {hasRequests ? (
              <>
                {en ? "Your content workflow" : "Весь контент-процесс —"}
                <br />
                <em>{en ? "at a glance." : "на одном экране."}</em>
              </>
            ) : (
              <>
                {en ? "Start with a content plan" : "Начните с контент-плана"}
                <br />
                <em>{en ? "for your site." : "для вашего сайта."}</em>
              </>
            )}
          </h2>
        </div>
        <p>
          {hasRequests
            ? (en ? "See what is being prepared, what needs your review, and what is already published. Open any material in one click." : "Здесь видно, что готовится, что ждёт вашей проверки и что уже опубликовано. Открывайте нужный материал в один клик.")
            : (en ? "Start with a topic linked to your business goal. Askwise will keep the research, draft, checks, and your decision in one visible route." : "Начните с темы, связанной с задачей бизнеса. Askwise соберёт исследование, черновик и проверки в один понятный маршрут — решение остаётся за вами.")}
        </p>
      </div>
      <section className="first-result-card">
        <div><small>{nextAction.eyebrow}</small><h2>{nextAction.title}</h2><p>{nextAction.text}</p><button className="cta" onClick={nextAction.action}>{nextAction.label}<ArrowRight/></button></div>
        <aside className="result-preview" aria-label={en ? "Example of an Askwise result" : "Пример результата Askwise"}>
          <div className="result-preview-top"><span className="result-preview-mark"><FileText size={15}/></span><div><small>{en ? "ARTICLE PREVIEW" : "ПРИМЕР РЕЗУЛЬТАТА"}</small><b>{en ? "Ready for your review" : "Материал готов к проверке"}</b></div><span className="result-preview-check"><Check size={14}/></span></div>
          <div className="result-preview-paper"><small>{en ? "GUIDE · 8 MIN READ" : "РУКОВОДСТВО · 8 МИН ЧТЕНИЯ"}</small><strong>{en ? "How to choose a solution for your business" : "Как выбрать решение для своей задачи"}</strong><span/><span/><span className="short"/><div><i><Check size={12}/></i>{en ? "Structure and sources checked" : "Структура и источники проверены"}</div></div>
        </aside>
      </section>
      <div className="control-stats">
        <article className="control-stat-link" onClick={() => setTab("requests", "", "in-progress")}>
          <div className="stat-top">
            <span className="stat-icon"><Clock3 size={17} /></span>
            <small>{en ? "IN PROGRESS" : "В РАБОТЕ"}</small>
            <StatSpark bars={[42, 66, 48, 84, 56, 94, 70]} />
          </div>
          <b>{loading ? "—" : <CountUp value={inWork} pad={2} />}</b>
          <span className="stat-caption">{en ? "materials in the workflow" : "материалов в конвейере"}</span>
          <button onClick={() => setTab("requests")}>
            {en ? "View articles" : "Открыть статьи"} <ArrowRight size={14} />
          </button>
        </article>
        <article className="control-stat-link" onClick={() => setTab("requests", "", "ready")}>
          <div className="stat-top">
            <span className="stat-icon"><FileCheck2 size={17} /></span>
            <small>{en ? "READY TO PUBLISH" : "ГОТОВО К ВЫПУСКУ"}</small>
            <StatSpark bars={[34, 52, 74, 58, 88, 66, 96]} />
          </div>
          <b>{loading ? "—" : <CountUp value={ready} pad={2} />}</b>
          <span className="stat-caption">{en ? "passed every check" : "прошли все проверки"}</span>
          <button onClick={() => setTab("requests")}>
            {en ? "View articles" : "Открыть статьи"} <ArrowRight size={14} />
          </button>
        </article>
        <article>
          <div className="stat-top">
            <span className="stat-icon"><Globe2 size={17} /></span>
            <small>{en ? "PUBLISHED" : "ОПУБЛИКОВАНО"}</small>
            <StatSpark bars={[48, 62, 44, 72, 64, 86, 100]} />
          </div>
          <b>{loading ? "—" : <CountUp value={published} pad={2} />}</b>
          <span className="stat-caption">{en ? "released and under monitoring" : "выпущено и на мониторинге"}</span>
          <button onClick={() => setTab("published")}>
            {en ? "View publications" : "Открыть публикации"} <ArrowRight size={14} />
          </button>
        </article>
      </div>
      <section className="user-route" aria-labelledby="user-route-title">
        <div className="user-route-head"><div><small>{en ? "YOUR ROUTE" : "ВАШ МАРШРУТ"}</small><h2 id="user-route-title">{en ? "From website to an article you approve" : "От сайта до статьи, которую вы утверждаете"}</h2></div></div>
        <ol>{(en ? [["Add your website", "Settings"], ["Get a content plan", "Plan"], ["Choose a topic", "Askwise prepares"], ["Review the material", "Your decision"]] : [["Добавьте сайт", "Настройки"], ["Получите план контента", "План"], ["Выберите тему", "Askwise подготовит"], ["Проверьте материал", "Ваше решение"]]).map(([title, note], index) => <li key={title} className={index === 1 ? "active" : ""}><span>{String(index + 1).padStart(2, "0")}</span><div><b>{title}</b><small>{note}</small></div></li>)}</ol>
      </section>
      <div className="control-grid">
        <section className="control-panel work-panel">
          <div className="panel-head">
            <div>
              <small>{en ? "IN PROGRESS NOW" : "СЕЙЧАС В РАБОТЕ"}</small>
              <h2>{en ? "Article workflow" : "Маршрут статей"}</h2>
            </div>
            <button onClick={() => setTab("requests")}>
              {en ? "All articles" : "Все статьи"} <ArrowRight size={15} />
            </button>
          </div>
          {active.length ? (
            active.map((row) => {
              const agent = activeAgentFor(row);
              return (
                <article className="work-item" key={row.id}>
                  <span>
                    {agent?.id === "writer"
                      ? "✎"
                      : agent?.id === "reviewer"
                        ? "◌"
                        : agent?.id === "search"
                          ? "⌕"
                          : "✦"}
                  </span>
                  <div>
                    <small>
                      {row.id} ·{" "}
                      {agent?.name ||
                        statusLabels[row.rawStatus || row.status] ||
                        (en ? "In progress" : "В работе")}
                    </small>
                    <b>{row.title}</b>
                    <p>
                      {statusLabels[row.rawStatus || row.status] || row.status}
                    </p>
                  </div>
                  <i />
                </article>
              );
            })
          ) : (
            <div className="control-empty">{en ? "No active articles." : "Нет активных статей."}</div>
          )}
        </section>
        <section className="control-panel agent-activity">
          <div className="panel-head">
            <div>
              <small>{en ? "HOW IT WORKS" : "КАК ЭТО РАБОТАЕТ"}</small>
              <h2>{en ? "What Askwise checks" : "Что проверяет Askwise"}</h2>
            </div>
            <button onClick={() => setTab("agents")}>
              <ArrowUpRight size={16} />
            </button>
          </div>
          {byAgent.length ? (
            byAgent.slice(0, 4).map((agent) => (
              <div className="agent-line" key={agent.id}>
                <span>{agent.name.slice(0, 1)}</span>
                <b>{agent.name}</b>
                <small>
                  {agent.items.length}{" "}
                  {en ? (agent.items.length === 1 ? "article" : "articles") : (agent.items.length === 1 ? "материал" : "материала")}
                </small>
              </div>
            ))
          ) : (
            <div className="control-empty">{en ? "Add a topic to start the first visible workflow." : "Добавьте тему, чтобы запустить первый понятный маршрут."}</div>
          )}
        </section>
        <section className="control-panel week-panel">
          <div className="panel-head">
            <div>
              <small>{en ? "WORKFLOW" : "ПОРЯДОК РАБОТЫ"}</small>
              <h2>{en ? "Three clear steps" : "Три понятных шага"}</h2>
            </div>
            <button onClick={() => setTab("plan")}>
              {en ? "Content plan" : "Контент-план"} <ArrowRight size={15} />
            </button>
          </div>
          <ol>
            <li>
              <span>01</span>
              <b>{en ? "Choose a useful topic" : "Выберите полезную тему"}</b>
              <small>{en ? "Content plan" : "План контента"}</small>
            </li>
            <li>
              <span>02</span>
              <b>{en ? "Askwise prepares the material" : "Askwise подготовит материал"}</b>
              <small>{en ? "Research, structure, draft" : "Исследование, структура, черновик"}</small>
            </li>
            <li>
              <span>03</span>
              <b>{en ? "Review and make the final decision" : "Проверьте и примите решение"}</b>
              <small>{en ? "Your approval" : "Ваше утверждение"}</small>
            </li>
          </ol>
        </section>
      </div>
      <section className="control-next">
        <div>
          <small>{en ? "NEXT STEP" : "СЛЕДУЮЩИЙ ШАГ"}</small>
          <b>{nextStep.text}</b>
        </div>
        <button className="cta" onClick={nextStep.action}>
          {nextStep.label} <ArrowRight />
        </button>
      </section>
      {demoMode && <p className="demo-caption">{en ? "Demo workspace: content is illustrative and no changes are sent to a website." : "Демо-кабинет: материалы показаны для примера и не публикуются на сайте."}</p>}
      {tourOpen && <div className="tour-layer" role="dialog" aria-modal="true" aria-labelledby="tour-title"><section className="tour-card"><button className="tour-close" aria-label={en ? "Close tour" : "Закрыть экскурсию"} onClick={finishTour}>×</button><small>{en ? `SERVICE TOUR · ${tourStep + 1}/${tour.length}` : `ЭКСКУРСИЯ ПО СЕРВИСУ · ${tourStep + 1}/${tour.length}`}</small><div className="tour-icon">{tourStep === 0 ? <Globe2/> : tourStep === 1 ? <Layers3/> : <FileCheck2/>}</div><h2 id="tour-title">{tour[tourStep][0]}</h2><p>{tour[tourStep][1]}</p><div><button className="ghost" onClick={finishTour}>{en ? "Skip" : "Пропустить"}</button><button className="cta" onClick={advanceTour}>{tour[tourStep][2]} <ArrowRight/></button></div></section></div>}
    </section>
  );
}
function AgentsBoard({ requests, loading: _loading }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const items = requests;
  return (
    <section className="agents-page reveal shown">
      <div className="agents-head">
        <div>
          <small>{en ? "HOW ASKWISE PREPARES A MATERIAL" : "КАК ASKWISE ГОТОВИТ МАТЕРИАЛ"}</small>
          <h2>
            {en ? "A visible preparation" : "Понятная подготовка"}
            <br />
            <em>{en ? "before your review." : "до вашей проверки."}</em>
          </h2>
          <p>
            {en ? "Askwise does the research, builds the structure, prepares the draft, and checks it. You see the result and make the final decision." : "Askwise исследует тему, собирает структуру, готовит черновик и проверяет его. Вы видите результат и принимаете финальное решение."}
          </p>
        </div>
      </div>
      <div className="workflow-legend" aria-label={en ? "Workflow stages" : "Этапы подготовки"}>
        <span><i/> {en ? "Research" : "Исследование"}</span><span><i/> {en ? "Creation" : "Подготовка"}</span><span><i/> {en ? "Review & release" : "Проверка и выпуск"}</span>
      </div>
      <div className="agent-board">
        {agentStages.map((agent, index) => {
          const assigned = items.filter((row) =>
            agent.statuses.includes(row.rawStatus || row.status),
          );
          const isActive = assigned.some(
            (row) =>
              !["published", "monitoring", "approved"].includes(
                row.rawStatus || row.status,
              ),
          );
          return (
            <article className={`phase-${Math.floor(index / 2) + 1}${isActive ? " active" : ""}`} key={agent.id}>
              <div className="agent-top">
                <span><em>{String(index + 1).padStart(2, "0")}</em>{index < 2 ? (en ? "DISCOVER" : "ИССЛЕДОВАНИЕ") : index < 5 ? (en ? "BUILD" : "ПОДГОТОВКА") : (en ? "CHECK" : "ПРОВЕРКА")}</span>
                <i className={isActive ? "online" : ""} />
              </div>
              <h3>{agent.name}</h3>
              <p>{agent.description}</p>
              <div>
                <b>{assigned.length}</b>
                <small>
                  {assigned.length === 1
                    ? (en ? "material at this stage" : "материал на этапе")
                    : (en ? "materials at this stage" : "материалов на этапе")}
                </small>
                <strong>{assigned.length ? (isActive ? (en ? "Working now" : "В работе сейчас") : (en ? "In queue" : "В очереди")) : (en ? "Waiting for a topic" : "Ждёт тему")}</strong>
              </div>
            </article>
          );
        })}
      </div>
      <section className="agent-route">
        <small>{en ? "WHAT HAPPENS TO YOUR ARTICLE" : "ЧТО ПРОИСХОДИТ С ВАШЕЙ СТАТЬЁЙ"}</small>
        <div>
          {[
            ...(en ? ["Demand & facts", "Structure", "Draft", "Quality control"] : ["Спрос и факты", "Структура", "Черновик", "Контроль"]),
            "AI‑ревью",
            en ? "Publication" : "Публикация",
          ].map((step, index) => (
            <span key={step}>
              <b>{String(index + 1).padStart(2, "0")}</b>
              {step}
            </span>
          ))}
        </div>
      </section>
    </section>
  );
}
function NewMaterial({ cancel, submit }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const [mode, setMode] = useState(null),
    [step, setStep] = useState(0),
    [value, setValue] = useState(""),
    [answers, setAnswers] = useState([]),
    [saving, setSaving] = useState(false),
    [error, setError] = useState("");
  const planned = en ? [
    ["Working title", "For example: How to build a content strategy for B2B"],
    ["Search cluster", "For example: B2B content strategy"],
    ["Material type", "guide"],
    ["Why does the business need this material?", "Describe the desired result"],
    ["What is already known?", "Facts, links, or “nothing yet”"],
    ["What must not be mentioned?", "Constraints, competitors, off-limit topics"],
    ["Preferred internal links", "/guides · /cases · /product"],
  ] : [
    ["Рабочее название", "Например: Как построить контент-стратегию для B2B"],
    ["Поисковый кластер", "Например: контент-стратегия B2B"],
    ["Тип материала", "guide"],
    ["Зачем этот материал бизнесу?", "Опишите желаемый результат"],
    ["Что уже известно?", "Факты, ссылки или «пока ничего»"],
    ["Что нельзя упоминать?", "Ограничения, конкуренты, стоп-темы"],
    ["Предпочтительные внутренние ссылки", "/guides · /cases · /product"],
  ];
  const news = en ? [
    ["News source URL", "https://"],
    ["What happened?", "Briefly describe the event"],
    ["Why does it matter to the audience?", "Sales, learning, hiring, or customer service"],
    ["Should competitors be mentioned?", "If yes, which ones"],
    ["Desired publication deadline", "For example: by 22 November"],
  ] : [
    ["Ссылка на источник новости", "https://"],
    ["Что произошло?", "Коротко опишите событие"],
    [
      "Почему это важно аудитории?",
      "Продажи, обучение, найм или клиентский сервис",
    ],
    ["Нужно ли упоминать конкурентов?", "Если да — кого именно"],
    ["Желаемый срок публикации", "Например: до 22 ноября"],
  ];
  const fields = mode === "news" ? news : planned;
  const current = fields[step];
  const materialKind = {
    Гайд: "guide",
    Сравнение: "compare",
    "SEO‑страница": "programmatic",
    "Не знаю": "unknown",
  };
  const next = async () => {
    const complete = [...answers, value];
    if (step < fields.length - 1) {
      setAnswers(complete);
      setStep((x) => x + 1);
      setValue("");
      return;
    }
    const brief =
      mode === "news"
        ? {
            inputType: "news",
            sourceUrl: complete[0],
            eventSummary: complete[1],
            relevance: complete[2],
            competitorMentions: complete[3],
            deadline: complete[4],
          }
        : {
            inputType: "planned_topic",
            title: complete[0],
            cluster: complete[1],
            materialKind: materialKind[complete[2]] || "unknown",
            goal: complete[3],
            knownFacts: complete[4],
            forbiddenMentions: complete[5],
            internalLinks: complete[6],
          };
    setSaving(true);
    setError("");
    try {
      await submit(brief);
    } catch (e) {
      setError(e.message || "Не удалось сохранить материал.");
    } finally {
      setSaving(false);
    }
  };
  if (!mode)
    return (
      <section className="new-material reveal shown">
        <button className="back-link" onClick={cancel}>
          <ChevronLeft /> {en ? "Back to overview" : "Назад к обзору"}
        </button>
        <small>{en ? "NEW MATERIAL" : "НОВЫЙ МАТЕРИАЛ"}</small>
        <h2>
          {en ? "What are we" : "Что сегодня"}
          <br />
          {en ? "launching today?" : "запускаем?"}
        </h2>
        <p>
          {en ? "Choose a starting point. Askwise will prepare the right brief and take the material through every stage." : "Выберите точку входа. Askwise соберёт правильный бриф и проведёт материал по этапам."}
        </p>
        <div className="start-types">
          <button onClick={() => setMode("planned")}>
            <PenTool />
            <span>
              <b>Тема из плана</b>
              <small>Готовая SEO‑тема, кластер и логика публикации</small>
            </span>
            <ArrowRight />
          </button>
          <button onClick={() => setMode("own")}>
            <Sparkles />
            <span>
              <b>Своя тема</b>
              <small>Материал по вашей задаче, аудитории и бизнес‑цели</small>
            </span>
            <ArrowRight />
          </button>
          <button onClick={() => setMode("news")}>
            <Zap />
            <span>
              <b>Новостной повод</b>
              <small>
                Событие, которое нужно быстро превратить в полезный материал
              </small>
            </span>
            <ArrowRight />
          </button>
        </div>
      </section>
    );
  return (
    <section className="brief-form reveal shown">
      <button
        className="back-link"
        onClick={() => {
          if (step) {
            setStep((x) => x - 1);
            setValue(answers[step - 1] || "");
            setAnswers((x) => x.slice(0, -1));
          } else setMode(null);
        }}
      >
        <ChevronLeft /> {step ? "Предыдущий вопрос" : "Изменить тип материала"}
      </button>
      <div className="form-progress">
        <span style={{ width: ((step + 1) / fields.length) * 100 + "%" }} />
      </div>
      <small>
        {mode === "news" ? "НОВОСТНОЙ МАТЕРИАЛ" : "БРИФ МАТЕРИАЛА"} ·{" "}
        {String(step + 1).padStart(2, "0")} /{" "}
        {String(fields.length).padStart(2, "0")}
      </small>
      <h2>{current[0]}</h2>
      <p>
        Это поле станет частью структурированного брифа для редакционного
        конвейера.
      </p>
      {current[1] === "guide" ? (
        <div className="kind-select">
          {["Гайд", "Сравнение", "SEO‑страница", "Не знаю"].map((x, i) => (
            <button
              className={value === x ? "picked" : ""}
              key={x}
              onClick={() => setValue(x)}
            >
              <b>{x}</b>
              <small>
                {i === 0
                  ? "Объясняет тему и помогает сделать выбор"
                  : "Askwise уточнит формат после проверки фактов"}
              </small>
              <i>{value === x && <Check />}</i>
            </button>
          ))}
        </div>
      ) : (
        <textarea
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={current[1]}
        />
      )}{" "}
      {error && <p className="form-error">{error}</p>}
      <div className="form-actions">
        <button className="ghost" onClick={cancel}>
          Сохранить и выйти
        </button>
        <button
          className="cta"
          disabled={!value.trim() || saving}
          onClick={next}
        >
          {saving
            ? "Сохраняем…"
            : step === fields.length - 1
              ? "Создать материал"
              : "Продолжить"}{" "}
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}
function ContentPlan({ addGenerated, demoMode }) {
  const limit = 50;
  const [plan, setPlan] = useState(null), [loading, setLoading] = useState(pipelineLiveEnabled), [mode, setMode] = useState("view"), [step, setStep] = useState(0), [saving, setSaving] = useState(false), [error, setError] = useState(""), [adding, setAdding] = useState("");
  const [form, setForm] = useState({ website: "", company: "", products: "", audience: "", goals: [], tone: "Экспертно и спокойно", restrictions: "", articleCount: 12 });
  useEffect(() => {
    if (!pipelineLiveEnabled) return;
    pipelineApi.getWorkspaceContentPlan().then((data) => {
      const item = data.item; setPlan(item); if (item.strategy) setForm(item.strategy);
    }).catch((e) => setError(e.message || "Не удалось загрузить контент-план.")).finally(() => setLoading(false));
  }, []);
  const steps = [
    ["О компании", "Расскажите, чем занимается компания и какой сайт развиваем.", ["company", "products", "website"]],
    ["Аудитория", "Кому должен помогать контент и на чьи вопросы отвечать?", ["audience"]],
    ["Цель контента", "Выберите задачи, которые должен поддерживать контент-поток.", ["goals"]],
    ["Редакционные рамки", "Тональность и ограничения помогут сохранить голос бренда.", ["tone", "restrictions"]],
    ["Объём плана", "Количество тем можно менять в пределах вашего тарифа.", ["articleCount"]],
  ];
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const generate = async () => {
    setSaving(true); setError("");
    try { const data = await pipelineApi.generateWorkspaceContentPlan(form); setPlan(data.item); setMode("view"); }
    catch (e) { setError(e.message || "Не удалось собрать контент-план."); }
    finally { setSaving(false); }
  };
  const queueItem = async (item) => {
    setAdding(item.id); setError("");
    try { await addGenerated(item); const data = await pipelineApi.updateWorkspacePlanItem(item.id, { status: "queued" }); setPlan((current) => ({ ...current, items: current.items.map((entry) => entry.id === item.id ? data.item : entry) })); }
    catch (e) { setError(e.message || "Не удалось добавить тему в очередь."); }
    finally { setAdding(""); }
  };
  if (loading && !demoMode) return <section className="plan-loading">Загружаем контент-план…</section>;
  if (demoMode) return <section className="generated-plan reveal shown demo-plan"><div className="generated-plan-head"><div><small>ВАШ ПЕРВЫЙ ПЛАН КОНТЕНТА</small><h2>{demoPlanTopics.length} тем для<br/><em>роста сайта.</em></h2><p>Темы связаны с задачами B2B-отдела продаж. Выберите одну — Askwise подготовит первый материал.</p></div><span className="demo-plan-note">ДЕМО</span></div><div className="plan-usage"><b>{demoPlanTopics.length}<span> готовых тем</span></b><b>01<span> материал в работе</span></b><b>01<span> ждёт проверки</span></b></div><div className="generated-plan-list">{demoPlanTopics.map((item,index)=><article key={item.id}><span className="plan-order">{String(index+1).padStart(2,"0")}</span><div><small>{item.cluster} · СВЯЗАННАЯ ТЕМА</small><h3>{item.title}</h3><p>{item.intent}</p></div><span className="plan-item-status">ГОТОВА</span><button className="ghost" onClick={() => addGenerated(item)}>{index === 0 ? "Подготовить статью" : "Выбрать тему"}<ArrowRight size={15}/></button></article>)}</div></section>;
  if (!pipelineLiveEnabled) return <LegacyContentPlan add={() => {}} queue={[]} />;
  const hasPlan = plan?.items?.length;
  const current = steps[step];
  if (mode === "setup") return <section className="plan-builder reveal shown">
    <button className="back-link" onClick={() => setMode("view")}> <ChevronLeft /> {hasPlan ? "Вернуться к плану" : "К контент-плану"}</button>
    <div className="builder-progress"><i style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
    <small>СТРАТЕГИЯ КОНТЕНТ-ПОТОКА · {String(step + 1).padStart(2, "0")} / {String(steps.length).padStart(2, "0")}</small>
    <h2>{current[0]}</h2><p>{current[1]}</p>
    {step === 0 && <div className="builder-fields">
      <label>Компания или продукт<textarea value={form.company} onChange={(e) => update("company", e.target.value)} placeholder="Например: Askwise — сервис для контент-команд" /></label>
      <label>Продукты и услуги<textarea value={form.products} onChange={(e) => update("products", e.target.value)} placeholder="Что предлагаете клиентам?" /></label>
      <label>Сайт <input value={form.website} onChange={(e) => update("website", e.target.value)} placeholder="https://example.ru" /></label>
    </div>}
    {step === 1 && <label className="builder-single">Аудитория<textarea value={form.audience} onChange={(e) => update("audience", e.target.value)} placeholder="Кто читатель, какую задачу он решает, что уже знает?" /></label>}
    {step === 2 && <div className="goal-options">{[["seo", "SEO-трафик"], ["leads", "Лиды и заявки"], ["trust", "Доверие к экспертизе"], ["enablement", "Поддержка продаж"]].map(([id, label]) => <button key={id} className={form.goals.includes(id) ? "picked" : ""} onClick={() => update("goals", form.goals.includes(id) ? form.goals.filter((value) => value !== id) : [...form.goals, id])}><Check size={16} />{label}</button>)}</div>}
    {step === 3 && <div className="builder-fields"><label>Тональность<select value={form.tone} onChange={(e) => update("tone", e.target.value)}><option>Экспертно и спокойно</option><option>Деловой стиль</option><option>Дружелюбно и доступно</option></select></label><label>Ограничения<textarea value={form.restrictions} onChange={(e) => update("restrictions", e.target.value)} placeholder="Стоп-темы, обязательные формулировки, правила бренда" /></label></div>}
    {step === 4 && <div className="volume-picker"><small>ДОСТУПНО ПО ТАРИФУ: ДО {limit} СТАТЕЙ</small><div><button onClick={() => update("articleCount", Math.max(1, form.articleCount - 1))}>−</button><b>{form.articleCount}</b><button onClick={() => update("articleCount", Math.min(limit, form.articleCount + 1))}>+</button></div><p>План — это черновик тем. Лимит расходуется, когда тема становится материалом и отправляется в работу.</p></div>}
    {error && <p className="form-error">{error}</p>}
    <div className="form-actions"><button className="ghost" onClick={() => step ? setStep(step - 1) : setMode("view")}>{step ? "Назад" : "Отмена"}</button><button className="cta" disabled={saving || (step === 0 && (!form.company.trim() || !form.products.trim())) || (step === 1 && !form.audience.trim()) || (step === 2 && !form.goals.length)} onClick={() => step === steps.length - 1 ? generate() : setStep(step + 1)}>{saving ? "Собираем план…" : step === steps.length - 1 ? "Сгенерировать план" : "Продолжить"} <ArrowRight /></button></div>
  </section>;
  if (!hasPlan) return <section className="plan-empty reveal shown"><small>КОНТЕНТ-СТРАТЕГИЯ</small><h2>Соберите первый<br /><em>контент-план.</em></h2><p>Расскажите о продукте и аудитории. Askwise подготовит структуру тем, распределит их по кластерам и предложит порядок выпуска.</p><div className="plan-empty-meta"><span>До {limit} статей</span><span>Редактируемый черновик</span><span>Без автозапуска</span></div>{error && <p className="form-error">{error}</p>}<button className="cta" onClick={() => { setStep(0); setMode("setup"); }}>Создать контент-план <ArrowRight /></button></section>;
  const queued = plan.items.filter((item) => item.status === "queued").length;
  const generationNote = plan.source === "ai-web-research" ? "План собран AI с исследованием сайта и открытого поискового контекста. Перед запуском проверьте формулировки тем." : "Локальный генератор использовал сведения из брифа. Подключите AI-модель, чтобы добавить исследование сайта и поискового контекста.";
  return <section className="generated-plan reveal shown"><div className="generated-plan-head"><div><small>ПЕРСОНАЛЬНЫЙ КОНТЕНТ-ПЛАН</small><h2>{plan.items.length} тем для<br /><em>{form.company}.</em></h2><p>Создан {new Date(plan.generatedAt).toLocaleDateString("ru-RU")} · {generationNote}</p></div><button className="ghost" onClick={() => { setStep(0); setMode("setup"); }}>Настроить стратегию</button></div><div className="plan-usage"><b>{plan.items.length} <span>запланировано</span></b><b>{queued} <span>в очереди</span></b><b>{plan.limit - queued} <span>доступно в тарифе</span></b></div>{error && <p className="form-error">{error}</p>}<div className="generated-plan-list">{plan.items.map((item, index) => <article key={item.id}><span className="plan-order">{String(index + 1).padStart(2, "0")}</span><div><small>{item.cluster} · ВОЛНА {item.wave}</small><h3>{item.title}</h3><p>{item.intent}</p></div><span className={"plan-item-status " + item.status}>{item.status === "queued" ? "В ОЧЕРЕДИ" : "ДОСТУПНА"}</span><button className="ghost" disabled={item.status === "queued" || adding === item.id} onClick={() => queueItem(item)}>{adding === item.id ? "Добавляем…" : item.status === "queued" ? "Добавлена" : "В очередь"} <ArrowRight size={15} /></button></article>)}</div></section>;
}

function LegacyContentPlan({ add, queue }) {
  const [q, setQ] = useState(""),
    [wave, setWave] = useState("all"),
    [selected, setSelected] = useState([]),
    [topics, setTopics] = useState([]),
    [loading, setLoading] = useState(pipelineLiveEnabled),
    [error, setError] = useState(""),
    [adding, setAdding] = useState("");
  useEffect(() => {
    if (!pipelineLiveEnabled) return;
    pipelineApi
      .listTopics()
      .then((data) => setTopics(data.items || []))
      .catch((e) =>
        setError(
          e.status === 401
            ? "Сессия истекла. Войдите снова."
            : "Не удалось загрузить контент‑план.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);
  const source = topics;
  const found = source.filter(
    (x) =>
      (wave === "all" || String(x.wave) === wave) &&
      [x.question, x.cluster, x.slug]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  const toggle = (s) =>
    setSelected((a) => (a.includes(s) ? a.filter((x) => x !== s) : [...a, s]));
  const addOne = async (topic) => {
    setAdding(topic.slug);
    setError("");
    try {
      await add(topic);
      setSelected((x) => x.filter((s) => s !== topic.slug));
    } catch (e) {
      setError(e.message || "Не удалось создать материал из темы.");
    } finally {
      setAdding("");
    }
  };
  const selectedTopics = source.filter((x) => selected.includes(x.slug));
  return (
    <section className="plan-page reveal shown">
      <div className="page-controls">
        <div className="search">
          <Search size={16} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Поиск по теме или кластеру"
          />
        </div>
        <div className="filters">
          <Filter size={15} />
          {["all", "1", "2", "3"].map((x) => (
            <button
              className={wave === x ? "on" : ""}
              onClick={() => setWave(x)}
              key={x}
            >
              {x === "all" ? "Все волны" : "Волна " + x}
            </button>
          ))}
        </div>
      </div>
      <div className="plan-intro">
        <div>
          <small>
            {loading ? "ЗАГРУЖАЕМ ТЕМЫ" : source.length + " ГОТОВЫХ ТЕМ"}
          </small>
          <h2>
            Контент‑план
            <br />
            <em>в движении.</em>
          </h2>
        </div>
        <p>
          Выбирайте темы по спросу и волне. Хабы публикуются раньше дочерних
          статей — так внутренняя структура сайта остаётся целой.
        </p>
      </div>
      {pipelineLiveEnabled && (
        <div className={error ? "api-state error" : "api-state"}>
          {error || "Контент‑план получен из защищённого конвейера"}
        </div>
      )}
      <div className="selection-bar">
        <span>
          Выбрано: <b>{selected.length}</b>
        </span>
        <button className="ghost" onClick={() => setSelected([])}>
          Сбросить
        </button>
        <button
          className="cta"
          disabled={!selected.length || Boolean(adding)}
          onClick={async () => {
            for (const topic of selectedTopics) await addOne(topic);
          }}
        >
          {adding ? "Добавляем…" : "Добавить выбранные"} <ArrowRight />
        </button>
      </div>
      <div className="topic-table">
        <div className="topic-head">
          <span />
          <span>ТЕМА</span>
          <span>СПРОС</span>
          <span>ВОЛНА</span>
          <span>СТАТУС</span>
          <span />
        </div>
        {found.map((topic) => (
          <div className="topic-row" key={topic.slug}>
            <button
              className={
                "select-box " + (selected.includes(topic.slug) ? "checked" : "")
              }
              onClick={() => toggle(topic.slug)}
            >
              {selected.includes(topic.slug) && <Check size={13} />}
            </button>
            <div>
              <b>{topic.question}</b>
              <small>
                {topic.slug.replace(/-/g, " ")} · {topic.kind || "гайд"} ·{" "}
                {topic.role === "hub" ? "Хаб" : "Статья"}
              </small>
            </div>
            <span>
              {topic.demand?.shows
                ? Number(topic.demand.shows).toLocaleString("ru-RU")
                : "—"}
            </span>
            <span>
              <i className={"wave w" + (topic.wave || 3)} /> {topic.wave || "—"}
            </span>
            <span className="topic-status">
              {queue.includes(topic.slug) ? "В очереди" : "Доступна"}
            </span>
            <button
              className="row-add"
              disabled={Boolean(adding)}
              onClick={() => addOne(topic)}
            >
              {adding === topic.slug ? (
                <Clock3 size={16} />
              ) : (
                <Plus size={16} />
              )}
            </button>
          </div>
        ))}
        {!loading && !found.length && (
          <div className="no-results">По этому запросу тем нет.</div>
        )}
      </div>
    </section>
  );
}
function ProductionQueue({ queue, refreshQueue }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const [error, setError] = useState(""),
    [busy, setBusy] = useState("");
  const shown = queue;
  const act = async (key, work) => {
    setBusy(key);
    setError("");
    try {
      await work();
      await refreshQueue?.();
    } catch (e) {
      setError(e.message || (en ? "Could not update the queue." : "Не удалось обновить очередь."));
    } finally {
      setBusy("");
    }
  };
  return (
    <section className="queue-page reveal shown">
      <div className="queue-intro">
        <div>
          <small>{en ? "SEQUENTIAL RUN" : "ПОСЛЕДОВАТЕЛЬНЫЙ ПРОГОН"}</small>
          <h2 className="queue-production-title">
            {en ? "Production" : "Очередь"}
            <br />
            <em>{en ? "queue." : "производства."}</em>
          </h2>
        </div>
        <p>
          {en ? "Manage material order and statuses. The run stops for approval: publication always requires a separate confirmation." : "Управляйте порядком и статусами материалов. Запуск останавливается на согласовании: публикация всегда требует отдельного подтверждения."}
        </p>
      </div>
      {pipelineLiveEnabled && (
        <div className={error ? "api-state error" : "api-state"}>
          {error || (en ? "Live workflow queue" : "Реальная очередь конвейера")}
        </div>
      )}
      <div className="queue-status">
        <span>
          <i /> {en ? "Manual control enabled" : "Ручное управление включено"}
        </span>
        <button
          className="ghost queue-run-next"
          disabled={
            !shown.some((item) => item.status === "pending") || Boolean(busy)
          }
          onClick={() => act("run", () => pipelineApi.runQueue(1))}
        >
          {busy === "run" ? (en ? "Starting…" : "Запускаем…") : (en ? "Run next material" : "Запустить следующий материал")} <Play />
        </button>
      </div>
      {shown.length ? (
        <div className="queue-list">
          {shown.map((item, i) => (
            <article
              key={item.requestId}
              className={item.status === "running" ? "now" : ""}
            >
              <div className="queue-number">
                {String(i + 1).padStart(2, "0")}
              </div>
              <div className="queue-title">
                <small>
                  {item.status === "running"
                    ? (en ? "IN PROGRESS" : "В РАБОТЕ")
                    : item.status === "blocked"
                      ? (en ? "BLOCKED" : "БЛОКИРОВКА")
                      : item.status === "done"
                        ? (en ? "DONE" : "ГОТОВО")
                        : (en ? "PENDING" : "ОЖИДАЕТ")}
                </small>
                <h3>{item.title}</h3>
                <p>
                  {item.slug} · {en ? "updated" : "обновлено"}{" "}
                  {item.updatedAt
                    ? new Date(item.updatedAt).toLocaleString(en ? "en-US" : "ru-RU")
                    : (en ? "time not specified" : "время не указано")}
                </p>
              </div>
              {item.status === "running" && (
                <div className="queue-progress">
                  <i />
                  <span>{en ? "The workflow is processing this item" : "Обработка выполняется конвейером"}</span>
                </div>
              )}
              <div className="queue-actions">
                {item.status === "pending" && (
                  <button
                    className="queue-pause"
                    disabled={Boolean(busy)}
                    onClick={() =>
                      act("pause-" + item.requestId, () =>
                        pipelineApi.updateQueue(item.requestId, {
                          status: "blocked",
                          note: en ? "Paused by editor." : "Приостановлено редактором.",
                        }),
                      )
                    }
                  >
                    {en ? "Pause" : "Пауза"}
                  </button>
                )}
                {item.status === "blocked" && (
                  <button
                    className="queue-resume"
                    disabled={Boolean(busy)}
                    onClick={() =>
                      act("resume-" + item.requestId, () =>
                        pipelineApi.updateQueue(item.requestId, {
                          status: "pending",
                          note: en ? "Resumed by editor." : "Возобновлено редактором.",
                        }),
                      )
                    }
                  >
                    {en ? "Resume" : "Возобновить"}
                  </button>
                )}
                {item.status !== "running" && item.status !== "done" && (
                  <button
                    className="queue-remove"
                    disabled={Boolean(busy)}
                    onClick={() =>
                      act("remove-" + item.requestId, () =>
                        pipelineApi.removeFromQueue(item.requestId),
                      )
                    }
                  >
                    {en ? "Remove" : "Убрать"}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-queue">
          <Layers3 />
          <h3>{en ? "The queue is empty" : "Очередь пока пуста"}</h3>
          <p>{en ? "There are currently no topics in the workflow queue." : "В настоящий момент в конвейере нет тем в очереди."}</p>
        </div>
      )}
      <div className="queue-note">
        <ShieldCheck />
        <p>
          {en ? "The queue does not publish articles automatically: it takes material to the “ready to publish” status, after which a separate confirmation is required." : "Очередь не публикует статьи автоматически: она доводит материал до статуса «готово к публикации», после чего нужно отдельное подтверждение."}
        </p>
      </div>
    </section>
  );
}
function Requests({ created, create, open, loading, error, initialFilter }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState(initialFilter || (en ? "All" : "Все"));
  const source = created;
  const rows = source.filter(
    (x) =>
      (filter === (en ? "All" : "Все") ||
        (filter === "in-progress" && !["published", "monitoring", "approved", "blocked"].includes(x.rawStatus || "")) ||
        (filter === "ready" && (x.rawStatus || "") === "approved") ||
        x.status === filter) &&
      x.title.toLowerCase().includes(query.toLowerCase()),
  );
  const groups = [
    [en ? "Needs your review" : "Нужно ваше решение", rows.filter((row) => row.rawStatus === "approved")],
    [en ? "Askwise is working" : "Askwise готовит", rows.filter((row) => !["approved", "published", "monitoring"].includes(row.rawStatus))],
    [en ? "Published & monitoring" : "Опубликовано и на мониторинге", rows.filter((row) => ["published", "monitoring"].includes(row.rawStatus))],
  ];
  return (
    <section className="requests-page reveal shown">
      <div className="request-filter">
        <div className="search">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={en ? "Search materials" : "Поиск по материалам"}
          />
        </div>
        <button className="ghost filter-trigger" onClick={() => setFilter(en ? "All" : "Все")}>
          <Filter size={15} /> {en ? "Filters" : "Фильтры"}
        </button>
        <button className="cta" onClick={create}>
          <Plus size={16} /> {en ? "Create material" : "Создать материал"}
        </button>
      </div>
      {pipelineLiveEnabled && (
        <div className={error ? "api-state error" : "api-state"}>
          {loading
            ? (en ? "Connecting to secure workflow…" : "Подключаемся к защищённому конвейеру…")
            : error || (en ? "Secure workflow connection is active" : "Защищённое подключение к конвейеру активно")}
        </div>
      )}
      <div className="status-filters">
        {[
          ...(en ? ["All", "Checking facts", "Writing draft"] : ["Все", "Проверяем факты", "Пишем черновик"]),
          en ? "AI review" : "AI‑ревью",
          ...(en ? ["Blocked", "Brief created"] : ["Заблокировано", "Бриф создан"]),
        ].map((x) => (
          <button
            className={filter === x ? "active" : ""}
            onClick={() => setFilter(x)}
            key={x}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="request-list friendly-materials">
        {groups.map(([label, group]) => group.length > 0 && <section key={label}><h2>{label}<span>{group.length}</span></h2>{group.map((row) => (
          <article key={row.id} onClick={() => open(row)}>
            <span className="doc-square">✦</span>
            <div>
              <b>{row.title}</b>
              <small>
                {row.id} · {row.type} ·{" "}
                {row.createdAt
                  ? new Date(row.createdAt).toLocaleString(en ? "en-US" : "ru-RU")
                  : (en ? "updated recently" : "обновлено недавно")}
              </small>
            </div>
            <span
              className={
                "req-status " + row.status.replaceAll(" ", "-").toLowerCase()
              }
            >
              {row.status}
            </span>
            <span className="material-next">{row.rawStatus === "approved" ? (en ? "Your review" : "Ваша проверка") : (en ? "Askwise is working" : "Askwise готовит")}</span>
            <button>
              <ChevronRight />
            </button>
          </article>))}</section>)}
        {!loading && !rows.length && (
          <div className="no-results">
            {en ? "There are no materials in the secure workflow yet. Create the first one." : "В защищённом конвейере пока нет материалов. Создайте первый."}
          </div>
        )}
      </div>
    </section>
  );
}
function publicationFromArtifacts(payload) {
  const root =
    payload?.publication ||
    payload?.publish ||
    payload?.artifacts?.publication ||
    payload?.artifacts?.publish ||
    payload ||
    {};
  return {
    url:
      root.url || root.publishedUrl || root.publicUrl || root.result?.url || "",
    publishedAt: root.publishedAt || root.createdAt || root.updatedAt || "",
    summary: root.summary || root.message || root.title || "",
    statusCode: root.statusCode || root.httpStatus || "",
  };
}
function PublicationTracker({ requests, loading, apiError }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const [reports, setReports] = useState({}),
    [loadingReports, setLoadingReports] = useState(false),
    [error, setError] = useState("");
  const published = requests
    .filter((row) =>
      ["published", "monitoring"].includes(row.rawStatus || row.raw?.status),
    )
    .sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt || 0) -
        new Date(a.updatedAt || a.createdAt || 0),
    );
  const publishedKey = published.map((row) => row.id).join(",");
  useEffect(() => {
    let active = true;
    if (!pipelineLiveEnabled || !publishedKey)
      return () => {
        active = false;
      };
    Promise.all(
      published.map(async (row) => {
        try {
          const data = await pipelineApi.getArtifacts(row.id);
          return [row.id, publicationFromArtifacts(data.item || data)];
        } catch {
          return [row.id, {}];
        }
      }),
    )
      .then((entries) => {
        if (active) setReports(Object.fromEntries(entries));
      })
      .catch(() => {
        if (active) setError("Не удалось загрузить отчёты о публикации.");
      })
      .finally(() => {
        if (active) setLoadingReports(false);
      });
    return () => {
      active = false;
    };
  }, [publishedKey, published]);
  const shown = published;
  return (
    <section className="publications-page reveal shown">
      <div className="publication-tracker-head">
        <div>
          <small>{en ? "PUBLICATION ARCHIVE" : "АРХИВ ПУБЛИКАЦИЙ"}</small>
          <h2>
            {en ? "Published" : "Вышедшие"}
            <br />
            {en ? "articles." : "статьи."}
          </h2>
          <p>
            {en ? "Only articles whose publication has been recorded or monitoring has begun are shown here. A link appears only after workflow confirmation." : "Здесь видны только статьи, для которых конвейер зафиксировал публикацию или начал мониторинг. Ссылка появляется только после подтверждения от конвейера."}
          </p>
        </div>
        <span className="topic-status">
          {loading || loadingReports ? (en ? "UPDATING" : "ОБНОВЛЯЕМ") : (en ? "CURRENT" : "АКТУАЛЬНО")}
        </span>
      </div>
      {pipelineLiveEnabled && (
        <div className={apiError || error ? "api-state error" : "api-state"}>
          {loading || loadingReports
            ? "Загружаем данные из конвейера…"
            : apiError ||
              error ||
              "Данные о публикациях получены из защищённого конвейера"}
        </div>
      )}
      <div className="publication-summary">
        <article>
          <small>{en ? "PUBLISHED MATERIALS" : "ВЫШЛО МАТЕРИАЛОВ"}</small>
          <b>{shown.length}</b>
          <span>{en ? "all time" : "за всё время"}</span>
        </article>
        <article>
          <small>{en ? "MONITORING" : "МОНИТОРИНГ"}</small>
          <b>
            {
              shown.filter(
                (row) => (row.rawStatus || row.raw?.status) === "monitoring",
              ).length
            }
          </b>
          <span>{en ? "after publication" : "после публикации"}</span>
        </article>
      </div>
      <div className="publication-feed">
        {shown.map((row) => {
          const report = reports[row.id] || {};
          const date = report.publishedAt || row.updatedAt || row.createdAt;
          const monitored = (row.rawStatus || row.raw?.status) === "monitoring";
          return (
            <article key={row.id}>
              <div className="publication-mark">
                <Check size={17} />
              </div>
              <div className="publication-info">
                <small>
                  {row.id} · {row.type?.toUpperCase() || "МАТЕРИАЛ"}
                </small>
                <h3>{row.title || "Материал без названия"}</h3>
                <p>
                  {report.summary ||
                    "Публикация подтверждена конвейером. Материал доступен для дальнейшего мониторинга."}
                </p>
                <span>
                  {date ? new Date(date).toLocaleString(en ? "en-US" : "ru-RU") : (en ? "Publication date pending" : "Дата публикации уточняется")}
                </span>
              </div>
              <div className="publication-state">
                <b>{monitored ? (en ? "MONITORING" : "НА МОНИТОРИНГЕ") : (en ? "PUBLISHED" : "ОПУБЛИКОВАНО")}</b>
                {report.statusCode && <small>HTTP {report.statusCode}</small>}
                {report.url ? (
                  <a href={report.url} target="_blank" rel="noreferrer">
                    {en ? "Open article" : "Открыть статью"} <ArrowUpRight size={14} />
                  </a>
                ) : (
                  <span>{en ? "The link will appear after the report" : "Ссылка появится после отчёта"}</span>
                )}
              </div>
            </article>
          );
        })}
      </div>
      {!loading && !loadingReports && !shown.length && (
        <div className="published-empty">
          <Globe2 />
          <h3>{en ? "No published materials yet" : "Пока нет опубликованных материалов"}</h3>
          <p>
            {en ? "Once the workflow confirms article publication, it will appear in this feed." : "Как только конвейер подтвердит публикацию статьи, она появится в этой ленте."}
          </p>
        </div>
      )}
    </section>
  );
}
function RequestDetail({ request, back, siteIntegration, onOpenSite }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const [view, setView] = useState("overview"),
    [live, setLive] = useState(request.raw || null),
    [artifacts, setArtifacts] = useState(null),
    [loading, setLoading] = useState(pipelineLiveEnabled && !request.raw),
    [error, setError] = useState(""),
    [running, setRunning] = useState(false),
    [confirming, setConfirming] = useState(false),
    [runningAll, setRunningAll] = useState(false),
    [publishing, setPublishing] = useState(false),
    [revisionOpen, setRevisionOpen] = useState(false),
    [revisionOwner, setRevisionOwner] = useState("writer"),
    [revisionNote, setRevisionNote] = useState(""),
    [routing, setRouting] = useState(false),
    [preview, setPreview] = useState(null),
    [previewLoading, setPreviewLoading] = useState(false),
    [notice, setNotice] = useState("");
  useEffect(() => {
    if (!pipelineLiveEnabled || request.raw) return;
    pipelineApi
      .getRequest(request.id)
      .then((data) => setLive(data.item))
      .catch(() => setError("Не удалось загрузить актуальные данные материала."))
      .finally(() => setLoading(false));
  }, [request]);
  useEffect(() => {
    if (!pipelineLiveEnabled) return;
    pipelineApi
      .getArtifacts(request.id)
      .then((data) => setArtifacts(data.item))
      .catch(() => setError("Не удалось загрузить артефакты материала."));
  }, [request.id]);
  const current = live ? requestRow(live) : request;
  const canRun =
    pipelineLiveEnabled &&
    live &&
    !["approved", "published", "monitoring", "blocked"].includes(live.status);
  const runNext = async () => {
    setRunning(true);
    setError("");
    try {
      const result = await pipelineApi.runNext(current.id);
      setLive(result.item);
      const latest = await pipelineApi.getArtifacts(current.id);
      setArtifacts(latest.item);
      setConfirming(false);
    } catch (e) {
      setError(e.message || "Не удалось запустить этап.");
    } finally {
      setRunning(false);
    }
  };
  const runAll = async () => {
    setRunningAll(true);
    setError("");
    try {
      const result = await pipelineApi.runUntilIdle(current.id);
      setLive(result.item);
      const latest = await pipelineApi.getArtifacts(current.id);
      setArtifacts(latest.item);
    } catch (e) {
      setError(e.message || "Не удалось выполнить полный прогон.");
    } finally {
      setRunningAll(false);
    }
  };
  const publish = async () => {
    setPublishing(true);
    setError("");
    try {
      const result = await pipelineApi.publish(current.id);
      setLive(result.item);
      const latest = await pipelineApi.getArtifacts(current.id);
      setArtifacts(latest.item);
      const report = latest.item?.publicationReport;
      if (report && !report.ok) {
        setNotice("");
        setError(
          (en ? "Publication failed: " : "Публикация не выполнена: ") +
            (report.summary ||
              (en
                ? "check the website connection in the Website section."
                : "проверьте подключение сайта в разделе «Сайт».")),
        );
      } else if (report?.ok) {
        setError("");
        setNotice(
          (en ? "Material published: " : "Материал опубликован: ") +
            (report.url || report.summary),
        );
      } else {
        setNotice(
          en
            ? "Publication started. The report will appear in the Publication tab."
            : "Публикация запущена. Отчёт появится во вкладке «Публикация».",
        );
      }
    } catch (e) {
      setError(e.message || "Не удалось опубликовать материал.");
    } finally {
      setPublishing(false);
    }
  };
  const refreshArtifacts = async () => {
    const latest = await pipelineApi.getArtifacts(current.id);
    setArtifacts(latest.item);
  };
  const routeRevision = async () => {
    if (!revisionNote.trim()) {
      setError(
        "Опишите, что нужно исправить, прежде чем отправлять материал на доработку.",
      );
      return;
    }
    setRouting(true);
    setError("");
    try {
      const result = await pipelineApi.routeRevision(current.id, {
        owner: revisionOwner,
        note: revisionNote.trim(),
      });
      setLive(result.item);
      await refreshArtifacts();
      setRevisionOpen(false);
      setRevisionNote("");
      setNotice(
        `Материал отправлен на доработку: ${revisionOwnerLabels[revisionOwner] || revisionOwner}.`,
      );
    } catch (e) {
      setError(e.message || "Не удалось направить материал на доработку.");
    } finally {
      setRouting(false);
    }
  };
  const openPreview = async () => {
    setPreviewLoading(true);
    setError("");
    try {
      setPreview(await pipelineApi.getPublicationPreview(current.id));
    } catch (e) {
      setError(e.message || "Не удалось подготовить предпросмотр публикации.");
    } finally {
      setPreviewLoading(false);
    }
  };
  const revisionOwners = live ? revisionOwnersForStatus(live.status) : [];
  const tabs = [
    ["overview", en ? "Overview" : "Обзор"],
    ["brief", en ? "Brief" : "Бриф"],
    ["facts", en ? "Facts" : "Факты"],
    ["structure", en ? "Structure" : "Структура"],
    ["draft", en ? "Draft" : "Черновик"],
    ["visual", en ? "Visuals" : "Инфографика"],
    ["validation", en ? "Validation" : "Проверка"],
    ["review", "AI‑ревью"],
    ["history", en ? "History" : "История"],
    ["publish", en ? "Publication" : "Публикация"],
  ];
  return (
    <section className="request-detail reveal shown">
      <button className="back-link" onClick={back}>
        <ChevronLeft /> {en ? "Back to materials" : "Ко всем материалам"}
      </button>
      <div className="detail-top">
        <div>
          <small>
            {current.id} · {current.type?.toUpperCase()}
          </small>
          <h2>{current.title}</h2>
          <div className="detail-tags">
            <span
              className={
                "req-status " +
                current.status.replaceAll(" ", "-").toLowerCase()
              }
            >
              {current.status}
            </span>
            <span className={"risk " + current.risk}>
              {current.risk === "high"
                ? (en ? "High risk" : "Высокий риск")
                : current.risk === "medium"
                  ? (en ? "Medium risk" : "Средний риск")
                  : (en ? "Low risk" : "Низкий риск")}
            </span>
            <span>
              {current.createdAt
                ? new Date(current.createdAt).toLocaleDateString(en ? "en-US" : "ru-RU")
                : (en ? "Created today" : "Создано сегодня")}
            </span>
          </div>
        </div>
        <div className="detail-actions">
          <button
            className="cta"
            disabled={!canRun || running}
            onClick={() => setConfirming(true)}
          >
            {running ? (en ? "Starting…" : "Запускаем…") : (en ? "Run next stage" : "Запустить следующий этап")} <ArrowRight />
          </button>
          {pipelineLiveEnabled && canRun && (
            <button
              className="ghost detail-secondary-action"
              disabled={runningAll || running}
              onClick={runAll}
            >
              {runningAll ? (en ? "Running…" : "Выполняем…") : (en ? "Run to approval" : "До согласования")}
            </button>
          )}
          {pipelineLiveEnabled && live?.status === "approved" && (
            <button className="cta" disabled={publishing} onClick={publish}>
              {publishing ? (en ? "Publishing…" : "Публикуем…") : (en ? "Publish" : "Опубликовать")} <ArrowRight />
            </button>
          )}
          {pipelineLiveEnabled && artifacts?.draft && (
            <button
              className="ghost detail-secondary-action"
              disabled={previewLoading}
              onClick={openPreview}
            >
              {previewLoading ? (en ? "Preparing…" : "Готовим…") : (en ? "Preview" : "Предпросмотр")}
            </button>
          )}
          {pipelineLiveEnabled && revisionOwners.length > 0 && (
            <button
              className="ghost detail-secondary-action"
              onClick={() => {
                setRevisionOwner(revisionOwners[0]);
                setRevisionOpen(true);
              }}
            >
              {en ? "Request revision" : "На доработку"}
            </button>
          )}
        </div>
      </div>
      {pipelineLiveEnabled && live?.status === "approved" && siteIntegration && (() => {
        const integration = siteIntegration.integration;
        const legacy = siteIntegration.legacyPublishing;
        if (!integration && !legacy) {
          return (
            <div className="publish-target-banner warn" role="status">
              <AlertCircle size={17} />
              <div>
                <b>{en ? "No website is connected yet" : "Сайт ещё не подключён"}</b>
                <span>
                  {en
                    ? "The material has nowhere to publish. Connect your website once and publishing will be available here."
                    : "Материалу некуда публиковаться. Подключите сайт — после этого публикация станет доступна прямо здесь."}
                </span>
              </div>
              <button className="ghost" onClick={onOpenSite}>
                <Globe2 size={15} /> {en ? "Connect website" : "Подключить сайт"}
              </button>
            </div>
          );
        }
        const providerLabel = integration
          ? integration.provider === "wordpress"
            ? "WordPress"
            : integration.provider === "webhook"
              ? "Webhook"
              : en
                ? "Publication feed"
                : "Лента публикаций"
          : "";
        return (
          <div className="publish-target-banner ready" role="status">
            <Globe2 size={17} />
            <div>
              <b>
                {integration
                  ? en
                    ? `Publishing to “${integration.name}”`
                    : `Публикация на сайт «${integration.name}»`
                  : en
                    ? "Publishing through the existing contour"
                    : "Публикация через подключённый контур"}
              </b>
              <span>
                {integration
                  ? `${providerLabel} · ${
                      integration.status === "connected"
                        ? en
                          ? "connection verified"
                          : "соединение проверено"
                        : en
                          ? "connection not verified yet"
                          : "соединение ещё не проверено"
                    }`
                  : en
                    ? "The current workspace already has an active publishing pipeline."
                    : "В текущем пространстве уже действует подключённый контур публикации."}
              </span>
            </div>
            <button className="ghost" onClick={onOpenSite}>
              {en ? "Manage" : "Настроить"}
            </button>
          </div>
        );
      })()}
      {confirming && (
        <div className="run-confirm">
          <div>
            <small>{en ? "RUN CONFIRMATION" : "ПОДТВЕРЖДЕНИЕ ЗАПУСКА"}</small>
            <b>{en ? `Run one next stage for ${current.id}?` : `Запустить один следующий этап для ${current.id}?`}</b>
            <p>
              {en ? "The run will create or update workflow artifacts. Publication is not available through this route." : "Запуск создаст или обновит артефакты конвейера. Публикация через этот маршрут недоступна."}
            </p>
          </div>
          <button className="ghost" onClick={() => setConfirming(false)}>
            {en ? "Cancel" : "Отмена"}
          </button>
          <button className="cta" disabled={running} onClick={runNext}>
            {en ? "Confirm run" : "Подтверждаю запуск"} <ArrowRight />
          </button>
        </div>
      )}
      {loading && (
        <div className="api-state">{en ? "Loading secure request card…" : "Загружаем защищённую карточку…"}</div>
      )}
      {error && <div className="api-state error">{error}</div>}
      {notice && (
        <div className="api-state success" role="status">
          {notice}
        </div>
      )}
      {revisionOpen && (
        <section className="revision-form" aria-label="Отправить на доработку">
          <div>
            <small>ВОЗВРАТ НА ДОРАБОТКУ</small>
            <b>Кому направить замечание</b>
            <p>
              Конвейер сохранит причину и переведёт статью на соответствующий
              этап.
            </p>
          </div>
          <label>
            Исполнитель
            <RevisionOwnerSelect value={revisionOwner} options={revisionOwners} onChange={setRevisionOwner} />
          </label>
          <label>
            Что исправить
            <textarea
              value={revisionNote}
              onChange={(event) => setRevisionNote(event.target.value)}
              placeholder="Например: уточнить источники в разделе о ценах"
            />
          </label>
          <div className="revision-actions">
            <button className="ghost" onClick={() => setRevisionOpen(false)}>
              Отмена
            </button>
            <button className="cta" disabled={routing} onClick={routeRevision}>
              {routing ? "Отправляем…" : "Отправить"}
            </button>
          </div>
        </section>
      )}
      <div className="detail-flow">
        <StatusFlow />
        <div className="flow-note">
          <span className="status-dot" />
          <b>Сейчас: {current.status}</b>
          <small>
            Запуск защищён подтверждением, токеном сессии и ограничением
            повторных вызовов.
          </small>
        </div>
      </div>
      <div className="detail-tabs">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            className={view === id ? "selected" : ""}
            onClick={() => setView(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="detail-content">
        {view === "overview" ? (
          <RequestOverview
            setView={setView}
            request={live}
            artifacts={artifacts}
          />
        ) : view === "brief" ? (
          <BriefView request={live} onSaved={setLive} />
        ) : (
          <ArtifactView
            type={view}
            artifacts={artifacts}
            requestId={current.id}
          />
        )}
      </div>
      {preview && (
        <PublicationPreview preview={preview} close={() => setPreview(null)} />
      )}
    </section>
  );
}
function RequestOverview({ setView, request, artifacts }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const facts = artifacts?.facts;
  const revision = artifacts?.revision;
  const nextStep = nextStepFor(request?.status, revision);
  const latestNote =
    request?.notes?.at(-1) || "Конвейер ещё не зафиксировал событий.";
  const artifactStates = [
    [en ? "Brief" : "Бриф", request ? "ready" : ""],
    [en ? "Facts" : "Факты", facts ? "ready" : ""],
    [en ? "Structure" : "Структура", artifacts?.structure ? "ready" : ""],
    [en ? "Draft" : "Черновик", artifacts?.draft ? "ready" : ""],
    [en ? "Validation" : "Проверка", artifacts?.validationReport ? "ready" : ""],
    [en ? "Review" : "Ревью", artifacts?.reviewReport ? "ready" : ""],
  ];
  return (
    <div className="detail-grid">
      <section className="detail-card large">
        <small>{en ? "CURRENT STATUS" : "ТЕКУЩЕЕ СОСТОЯНИЕ"}</small>
        <h3>
          {request?.status
            ? statusLabels[request.status] || request.status
            : (en ? "Loading request" : "Загружаем заявку")}
        </h3>
        <p>
          {revision
            ? revision.instructions?.join(" ")
            : (en ? "The workflow guides the material through stages and stores verifiable artifacts for every step." : "Конвейер ведёт материал по этапам и сохраняет проверяемые артефакты каждого шага.")}
        </p>
        <div className="source-chips">
          <span>{facts?.sources?.length || 0} {en ? "sources" : "источников"}</span>
          <span>{facts?.claims?.length || 0} {en ? "facts" : "фактов"}</span>
          <span>{facts?.gaps?.length || 0} {en ? "open questions" : "открытых вопросов"}</span>
        </div>
        <button className="text-button" onClick={() => setView("facts")}>
          {en ? "Open facts" : "Открыть факты"} <ArrowRight size={16} />
        </button>
      </section>
      <section className="detail-card">
        <small>{en ? "NEXT STEP" : "СЛЕДУЮЩИЙ ШАГ"}</small>
        <h3>{nextStep.title}</h3>
        <p>{nextStep.description}</p>
        <button className="text-button detail-open-stage" onClick={() => setView(nextStep.tab)}>
          {en ? "Open stage" : "Открыть этап"} <ArrowRight size={14} />
        </button>
      </section>
      {revision && (
        <section className="detail-card revision-card">
          <small>{en ? "REVISION REASON" : "ПРИЧИНА ДОРАБОТКИ"}</small>
          <h3>
            {en ? "Owner: " : "Владелец: "}
            {ownerLabels[revision.targetOwner] || revision.targetOwner}
          </h3>
          <p>
            {revision.issues?.map((issue) => issue.message).join(" · ") ||
              revision.instructions?.join(" ") ||
              (en ? "The reason is saved in the request history." : "Причина сохранена в истории заявки.")}
          </p>
          <button className="text-button" onClick={() => setView("history")}>
            {en ? "Open history" : "Открыть историю"} <ArrowRight size={16} />
          </button>
        </section>
      )}
      <section className="detail-card">
        <small>{en ? "LATEST EVENT" : "ПОСЛЕДНЕЕ СОБЫТИЕ"}</small>
        <h3>{en ? "Latest workflow action" : "Последнее действие конвейера"}</h3>
        <p>{latestNote}</p>
        <button className="text-button" onClick={() => setView("history")}>
          {en ? "History" : "История"} <ArrowRight size={16} />
        </button>
      </section>
      <section className="detail-card wide-card">
        <small>{en ? "REQUEST ARTIFACTS" : "АРТЕФАКТЫ ЗАЯВКИ"}</small>
        <div className="artifact-track">
          {artifactStates.map(([x, s]) => (
            <div key={x} className={s}>
              <i>
                {s === "ready" ? (
                  <Check size={11} />
                ) : s === "active" ? (
                  <span />
                ) : (
                  "·"
                )}
              </i>
              <b>{x}</b>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
function BriefView({ request, onSaved }) {
  const demo = {
    inputType: "planned_topic",
    title: "Как выстроить контент-стратегию для B2B-команды",
    cluster: "контент-стратегия B2B",
    materialKind: "guide",
    goal: "Создать понятный материал для руководителя отдела продаж.",
    knownFacts: "Есть интервью с руководителем продаж и данные по воронке.",
    forbiddenMentions: "Не упоминать непроверенные сервисы и метрики.",
    internalLinks: "/guides · /cases · /product/call-scoring",
  };
  const brief = request?.brief || demo;
  const [edit, setEdit] = useState(false),
    [saved, setSaved] = useState(false),
    [saving, setSaving] = useState(false),
    [error, setError] = useState("");
  const [form, setForm] = useState(() => briefToForm(brief));
  const editable = !pipelineLiveEnabled || request?.status === "brief_draft";
  const fields = [
    ["title", "Рабочее название"],
    ["cluster", "Поисковый кластер"],
    ["kind", "Тип материала"],
    ["goal", "Бизнес-цель"],
    ["facts", "Известные факты"],
    ["limits", "Ограничения"],
    ["links", "Внутренние ссылки"],
  ];
  const save = async () => {
    if (!edit) {
      setEdit(true);
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (pipelineLiveEnabled && request) {
        const result = await pipelineApi.updateBrief(
          request.id,
          formToBrief(form),
        );
        onSaved(result.item);
      }
      setSaved(true);
      setEdit(false);
    } catch (e) {
      setError(e.message || "Не удалось сохранить бриф.");
    } finally {
      setSaving(false);
    }
  };
  return (
    <section className="brief-view">
      <div className="artifact-head">
        <div>
          <small>STRUCTURED BRIEF</small>
          <h3>Бриф материала</h3>
        </div>
        <button
          className={edit ? "cta" : "ghost"}
          disabled={!editable || saving}
          onClick={save}
        >
          {saving
            ? "Сохраняем…"
            : edit
              ? "Сохранить изменения"
              : "Редактировать"}
        </button>
      </div>
      {!editable && (
        <div className="api-state">
          Редактирование закрыто: бриф можно менять только до запуска обработки.
        </div>
      )}
      {saved && (
        <div className="saved">
          <Check /> Бриф сохранён в защищённом конвейере
        </div>
      )}
      {error && <div className="form-error">{error}</div>}
      <div className="brief-fields">
        {fields.map(([id, label]) => (
          <label key={id}>
            <small>{label}</small>
            {edit ? (
              <textarea
                value={form[id]}
                onChange={(e) =>
                  setForm((x) => ({ ...x, [id]: e.target.value }))
                }
              />
            ) : (
              <p>{form[id]}</p>
            )}
          </label>
        ))}
      </div>
      <div className="brief-footer">
        <div>
          <ShieldCheck />
          <span>
            <b>Следующий этап — факты</b>
            <small>
              Сначала конвейер проверит источник и занятость кластера.
            </small>
          </span>
        </div>
        <button className="cta" disabled>
          Запуск этапа подключим после отдельной проверки безопасности{" "}
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}
function briefToForm(brief) {
  if (brief.inputType === "news")
    return {
      title: brief.eventSummary,
      cluster: "Новостной материал",
      kind: "Новость",
      goal: brief.relevance,
      facts: brief.sourceUrl,
      limits: brief.competitorMentions,
      links: brief.deadline,
    };
  return {
    title: brief.title,
    cluster: brief.cluster,
    kind: kindLabels[brief.materialKind] || "Материал",
    goal: brief.goal,
    facts: brief.knownFacts,
    limits: brief.forbiddenMentions,
    links: brief.internalLinks,
  };
}
function formToBrief(form) {
  const materialKind = {
    Гайд: "guide",
    Сравнение: "compare",
    "SEO‑страница": "programmatic",
    Материал: "unknown",
  };
  return {
    inputType: "planned_topic",
    title: form.title,
    cluster: form.cluster,
    materialKind: materialKind[form.kind] || "unknown",
    goal: form.goal,
    knownFacts: form.facts,
    forbiddenMentions: form.limits,
    internalLinks: form.links,
  };
}
function FactsView() {
  const [showBlocked, setShowBlocked] = useState(false);
  const facts = [
    [
      "F-01",
      "Стратегия связывает контент с этапами сделки, а не только с поисковыми запросами.",
      "Методика: sales enablement framework",
      "primary",
      "18.11.2026",
    ],
    [
      "F-02",
      "Команда должна измерять переход материала к следующему действию в воронке.",
      "Внутренний кейс проекта",
      "official",
      "18.11.2026",
    ],
    [
      "F-03",
      "Для B2B‑материалов важно определить владельца контента и цикл обновления.",
      "Интервью с руководителем продаж",
      "expert",
      "17.11.2026",
    ],
    [
      "F-04",
      "Нельзя заявлять конкретный рост конверсии без источника и условий кейса.",
      "Правило проверки фактов",
      "blocked",
      "—",
    ],
  ];
  return (
    <section className="facts-view">
      <div className="artifact-head">
        <div>
          <small>FACT PACKAGE · V1</small>
          <h3>Факты и источники</h3>
        </div>
        <button className="ghost" onClick={() => setShowBlocked(!showBlocked)}>
          {showBlocked ? "Все утверждения" : "Показать ограничения"}
        </button>
      </div>
      <div className="facts-summary">
        <div>
          <b>14</b>
          <small>утверждений</small>
        </div>
        <div>
          <b>06</b>
          <small>источников</small>
        </div>
        <div>
          <b className="violet-text">01</b>
          <small>открытый вопрос</small>
        </div>
        <div>
          <b className="aqua-text">✓</b>
          <small>кластер свободен</small>
        </div>
      </div>
      <div className="fact-tabs">
        <button className="selected">Утверждения</button>
        <button>Источники</button>
        <button>Открытые вопросы</button>
      </div>
      <div className="fact-list">
        {facts
          .filter((x) => showBlocked || x[3] !== "blocked")
          .map(([id, claim, source, quality, date]) => (
            <article
              className={quality === "blocked" ? "blocked" : ""}
              key={id}
            >
              <div className="fact-id">
                {quality === "blocked" ? <X size={14} /> : <Check size={14} />}
              </div>
              <div>
                <small>
                  {id} ·{" "}
                  {quality === "blocked"
                    ? "ЗАПРЕЩЕНО В ФИНАЛЕ"
                    : "РАЗРЕШЕНО К ИСПОЛЬЗОВАНИЮ"}
                </small>
                <p>{claim}</p>
                <span>
                  <b>{source}</b> · снимок {date}
                </span>
              </div>
              <button>
                Открыть источник <ArrowUpRight size={13} />
              </button>
            </article>
          ))}
      </div>
      <div className="open-question">
        <Sparkles />
        <div>
          <small>ОТКРЫТЫЙ ВОПРОС</small>
          <b>Нужны данные о частоте обновления стратегии в командах B2B.</b>
          <p>
            Поисковик продолжит сбор, но структура может быть построена без
            этого дополнительного факта.
          </p>
        </div>
        <button className="ghost">Добавить факт</button>
      </div>
      <div className="brief-footer">
        <div>
          <ShieldCheck />
          <span>
            <b>Фактура достаточно полная</b>
            <small>
              Можно перейти к построению структуры. Все использованные
              утверждения сохранят ссылки на источники.
            </small>
          </span>
        </div>
        <button className="cta">
          Построить структуру <ArrowRight />
        </button>
      </div>
    </section>
  );
}
function StructureView() {
  const [edit, setEdit] = useState(false);
  const blocks = [
    ["lead", "Лид", "Коротко отвечает на основной вопрос", "F-01"],
    [
      "prose",
      "Какие задачи решает контент-стратегия?",
      "Объясняет связь контента и воронки",
      "F-01 · F-02",
    ],
    [
      "steps",
      "Как выстроить процесс за 5 шагов?",
      "Практическая последовательность",
      "F-02 · F-03",
    ],
    [
      "cards",
      "Что нужно определить до запуска?",
      "Критерии готовности команды",
      "F-03",
    ],
    [
      "callout",
      "Где стратегия чаще всего ломается?",
      "Ограничение и риск",
      "F-03",
    ],
    ["faq", "Частые вопросы", "8 реальных вопросов аудитории", "F-01 · F-02"],
    ["cta", "Следующий шаг", "Тематический призыв к действию", "—"],
  ];
  return (
    <section className="structure-view">
      <div className="artifact-head">
        <div>
          <small>MATERIAL STRUCTURE · V1</small>
          <h3>Структура статьи</h3>
        </div>
        <button
          className={edit ? "cta" : "ghost"}
          onClick={() => setEdit((x) => !x)}
        >
          {edit ? "Сохранить" : "Редактировать"}
        </button>
      </div>
      <div className="seo-cards">
        <label>
          <small>SEO TITLE · 58 / 65</small>
          <input
            readOnly={!edit}
            defaultValue="Контент-стратегия B2B: как выстроить систему"
          />
        </label>
        <label>
          <small>DESCRIPTION · 143 / 160</small>
          <textarea
            readOnly={!edit}
            defaultValue="Как связать контент, этапы продаж и реальные задачи команды: структура работающей B2B-стратегии."
          />
        </label>
        <div>
          <small>ОЦЕНКА ОБЪЁМА</small>
          <b>
            1 640 <span>слов</span>
          </b>
          <p>6 смысловых блоков · FAQ 8</p>
        </div>
      </div>
      <div className="structure-list">
        {blocks.map(([kind, title, purpose, fact], i) => (
          <article key={title}>
            <span className="block-no">{String(i + 1).padStart(2, "0")}</span>
            <div className="block-type">{kind}</div>
            <div className="block-main">
              <b>{title}</b>
              <small>{purpose}</small>
            </div>
            <span className="block-facts">{fact}</span>
            {edit && (
              <button>
                <MoreHorizontal size={17} />
              </button>
            )}
          </article>
        ))}
      </div>
      <div className="structure-rule">
        <Check />
        <span>
          <b>Формат валиден</b>
          <small>
            Один лид первым, 6–8 смысловых блоков, SEO‑поля в лимитах, FAQ из 8
            вопросов.
          </small>
        </span>
      </div>
      <div className="brief-footer">
        <div>
          <PenTool />
          <span>
            <b>Структура привязана к 14 фактам</b>
            <small>
              Писатель сможет использовать только подтверждённые утверждения из
              пакета фактуры.
            </small>
          </span>
        </div>
        <button className="cta">
          Запустить написание <ArrowRight />
        </button>
      </div>
    </section>
  );
}
function DraftView() {
  const [edit, setEdit] = useState(false),
    [mode, setMode] = useState("read"),
    [saved, setSaved] = useState(false);
  const [lead, setLead] = useState(
    "Контент-стратегия B2B нужна не для того, чтобы выпускать больше статей. Она помогает связать каждую тему с задачей аудитории, этапом сделки и следующим действием команды.",
  );
  return (
    <section className="draft-view">
      <div className="artifact-head">
        <div>
          <small>DRAFT DOC · V1</small>
          <h3>Черновик материала</h3>
        </div>
        <div className="draft-actions">
          <button
            className={mode === "read" ? "selected" : ""}
            onClick={() => setMode("read")}
          >
            Статья
          </button>
          <button
            className={mode === "proof" ? "selected" : ""}
            onClick={() => setMode("proof")}
          >
            Данные и источники
          </button>
          <button
            className={edit ? "cta" : "ghost"}
            onClick={() => {
              if (edit) setSaved(true);
              setEdit((x) => !x);
            }}
          >
            {edit ? "Сохранить" : "Редактировать"}
          </button>
        </div>
      </div>
      {saved && (
        <div className="saved">
          <Check /> Версия сохранена. Следующая проверка увидит только эти
          изменения.
        </div>
      )}
      <div className="draft-layout">
        <article className="article-paper">
          <small>ГАЙД · 1 642 СЛОВА · 7 МИН ЧТЕНИЯ</small>
          <h1>Как выстроить контент‑стратегию для B2B‑команды</h1>
          {edit ? (
            <textarea
              className="lead-editor"
              value={lead}
              onChange={(e) => setLead(e.target.value)}
            />
          ) : (
            <p className="article-lead">{lead}</p>
          )}
          <div className="inline-source">
            <span>F-01</span>
            <p>
              Лид привязан к проверяемому утверждению о связи стратегии и этапов
              сделки.
            </p>
          </div>
          <h2>Какие задачи решает контент‑стратегия?</h2>
          <p>
            Она делает темы управляемыми: каждая отвечает на конкретный вопрос и
            подводит читателя к следующему действию. Для команды это ещё и
            способ увидеть, какие материалы действительно помогают сделке
            двигаться.
          </p>
          {mode === "proof" && (
            <div className="proof-callout">
              <Check /> Источники: F‑01, F‑02 · достоверность высокая
            </div>
          )}
          <h2>Как выстроить процесс за пять шагов?</h2>
          <ol>
            <li>Определить задачу аудитории, а не только ключевой запрос.</li>
            <li>Связать материал с этапом сделки и метрикой.</li>
            <li>Проверить факты до написания текста.</li>
          </ol>
          <div className="article-visual">
            <Layers3 />
            <div>
              <small>ВИЗУАЛЬНЫЙ СЛОТ</small>
              <b>Схема: тема → вопрос → действие → метрика</b>
            </div>
          </div>
          <h2>Что нужно определить до запуска?</h2>
          <p>
            Владельца процесса, источник фактов, правила обновления и допустимые
            внутренние ссылки. Без этих условий контент превращается в набор
            случайных публикаций.
          </p>
        </article>
        <aside className="draft-sidebar">
          <small>НАВИГАЦИЯ</small>
          {[
            "Лид",
            "Задачи стратегии",
            "5 шагов",
            "Визуальная схема",
            "Критерии готовности",
            "FAQ",
            "CTA",
          ].map((x, i) => (
            <button key={x} className={i === 0 ? "active" : ""}>
              {String(i + 1).padStart(2, "0")} {x}
            </button>
          ))}
          <hr />
          <small>СОСТОЯНИЕ</small>
          <p>
            <Check /> 14 фактов привязано
          </p>
          <p>
            <Check /> 3 внутренние ссылки
          </p>
          <p>
            <i /> 1 визуальный слот
          </p>
        </aside>
      </div>
      <div className="brief-footer">
        <div>
          <FileCheck2 />
          <span>
            <b>Черновик готов к машинной проверке</b>
            <small>
              Проверим факты, SEO, обязательные блоки, FAQ, внутренние ссылки и
              формат публикации.
            </small>
          </span>
        </div>
        <button className="cta">
          Проверить материал <ArrowRight />
        </button>
      </div>
    </section>
  );
}
function VisualView() {
  const [layout, setLayout] = useState("after");
  const [slots, setSlots] = useState([true, true, false]);
  const visual = [
    [
      "hero_compare",
      "Схема движения контента",
      "После лида",
      "Тема → вопрос → действие → метрика",
    ],
    [
      "howto_steps",
      "Пять шагов стратегии",
      "После блока «Как выстроить процесс»",
      "5 практических этапов",
    ],
    [
      "stats_strip",
      "Ритм обновления стратегии",
      "Перед CTA",
      "Не хватает проверенных данных",
    ],
  ];
  return (
    <section className="visual-view">
      <div className="artifact-head">
        <div>
          <small>INFOGRAPHICS SPEC · V1</small>
          <h3>Инфографика из данных</h3>
        </div>
        <button className="ghost">Открыть предпросмотр</button>
      </div>
      <div className="visual-principle">
        <Layers3 />
        <div>
          <b>Askwise не придумывает визуалы из воздуха.</b>
          <p>
            Каждая схема строится только из структурированных данных статьи и
            хранит ссылку на использованные факты.
          </p>
        </div>
      </div>
      <div className="visual-list">
        {visual.map(([kind, title, placement, data], i) => (
          <article className={!slots[i] ? "muted" : ""} key={kind}>
            <div className="visual-icon">
              {i === 0 ? "⌁" : i === 1 ? "↳" : "▥"}
            </div>
            <div className="visual-info">
              <small>
                {kind.toUpperCase()} ·{" "}
                {slots[i] ? "МОЖНО ПОСТРОИТЬ" : "НУЖНЫ ДАННЫЕ"}
              </small>
              <h3>{title}</h3>
              <p>
                <b>Расположение:</b> {placement}
              </p>
              <span>
                <Check size={12} /> {data}
              </span>
            </div>
            <div className="visual-controls">
              <button
                className={slots[i] ? "on" : ""}
                onClick={() =>
                  setSlots((s) => s.map((x, n) => (n === i ? !x : x)))
                }
              >
                {slots[i] ? "Использовать" : "Пропустить"}
              </button>
              {i === 0 && (
                <button
                  onClick={() =>
                    setLayout(layout === "after" ? "before" : "after")
                  }
                >
                  {layout === "after" ? "После лида" : "Перед CTA"}
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
      <div className="visual-preview">
        <div className="preview-paper">
          <small>ЛИД СТАТЬИ</small>
          <p>Контент-стратегия связывает темы с реальными задачами команды.</p>
          <div className="diagram">
            <span>Тема</span>
            <i>→</i>
            <span>Вопрос</span>
            <i>→</i>
            <span>Действие</span>
            <i>→</i>
            <span>Метрика</span>
          </div>
          <small>СЛЕДУЮЩИЙ БЛОК</small>
        </div>
        <aside>
          <small>ВИЗУАЛЬНЫЙ СЛОТ</small>
          <b>#{layout === "after" ? "01" : "03"}</b>
          <p>{layout === "after" ? "После лида" : "Перед CTA"}</p>
          <span>Данные: F‑01, F‑02</span>
        </aside>
      </div>
      <div className="brief-footer">
        <div>
          <Check />
          <span>
            <b>2 визуала готовы к сборке</b>
            <small>
              Третий слот остаётся выключенным: конвейер не добавит графику без
              подтверждённых данных.
            </small>
          </span>
        </div>
        <button className="cta">
          Сохранить спецификацию <ArrowRight />
        </button>
      </div>
    </section>
  );
}
function ValidationView() {
  const [fixed, setFixed] = useState(false);
  const issues = fixed
    ? [
        [
          "success",
          "Все обязательные проверки пройдены",
          "Можно отправить материал на AI‑ревью.",
        ],
      ]
    : [
        [
          "warning",
          "SEO description близок к лимиту",
          "156 из 160 символов. Рекомендуем сократить описание.",
        ],
        [
          "error",
          "Не хватает акцентов в двух абзацах",
          "Владелец: писатель · блок «5 шагов стратегии».",
        ],
        [
          "error",
          "Не подтверждён один визуальный слот",
          "Владелец: факты · нужны данные о частоте обновления.",
        ],
      ];
  return (
    <section className="validation-view">
      <div className="artifact-head">
        <div>
          <small>MACHINE VALIDATION · V1</small>
          <h3>Проверка качества</h3>
        </div>
        <button className="ghost" onClick={() => setFixed(!fixed)}>
          {fixed ? "Показать проблемы" : "Симулировать исправление"}
        </button>
      </div>
      <div className="validation-score">
        <div className={fixed ? "passed" : "needs"}>
          <span>{fixed ? <Check /> : "82"}</span>
          <div>
            <small>ГОТОВНОСТЬ МАТЕРИАЛА</small>
            <h3>{fixed ? "Проверка пройдена" : "Нужны адресные правки"}</h3>
            <p>
              {fixed
                ? "Машинные правила выполнены. Материал можно передать ревьюеру."
                : "2 ошибки и 1 предупреждение маршрутизированы правильным владельцам."}
            </p>
          </div>
        </div>
        <div className="checks-grid">
          {[
            ["Факты и источники", true],
            ["SEO-поля", true],
            ["Лид и структура", true],
            ["FAQ: 8 вопросов", true],
            ["Внутренние ссылки", true],
            ["Визуальные слоты", fixed],
            ["Акценты в тексте", fixed],
            ["Готовность публикации", fixed],
          ].map(([x, ok]) => (
            <span key={x} className={ok ? "ok" : "fail"}>
              {ok ? <Check /> : <X />}
              {x}
            </span>
          ))}
        </div>
      </div>
      <div className="issue-list">
        {issues.map(([level, title, desc], i) => (
          <article className={level} key={title}>
            <span>
              {level === "success" ? (
                <Check />
              ) : level === "warning" ? (
                "!"
              ) : (
                <X />
              )}
            </span>
            <div>
              <b>{title}</b>
              <p>{desc}</p>
            </div>
            {level !== "success" && (
              <button className="ghost">
                {i === 1 ? "Вернуть писателю" : "Вернуть поисковику"}{" "}
                <ArrowRight size={13} />
              </button>
            )}
          </article>
        ))}
      </div>
      <div className="validation-note">
        <ShieldCheck />
        <p>
          Машинная приемка всегда идёт до AI‑ревью. Она проверяет формат,
          источники, SEO, обязательные блоки, ссылки и правила публикации.
        </p>
      </div>
      <div className="brief-footer">
        <div>
          <FileCheck2 />
          <span>
            <b>
              {fixed
                ? "Можно запускать смысловое ревью"
                : "Сначала исправьте адресные проблемы"}
            </b>
            <small>
              Каждое замечание уже привязано к фактам, структуре, тексту или
              системе.
            </small>
          </span>
        </div>
        <button className="cta" disabled={!fixed}>
          Отправить на AI‑ревью <ArrowRight />
        </button>
      </div>
    </section>
  );
}
function ReviewView() {
  const [approved, setApproved] = useState(false);
  const notes = [
    [
      "writer",
      "Добавить границу применимости",
      "В блоке о пяти шагах уточнить: подход работает, когда у команды есть владелец процесса и доступ к данным звонков.",
    ],
    [
      "structure",
      "Усилить финальный вывод",
      "Вердикт должен помочь выбрать первый шаг, а не повторить предыдущие разделы.",
    ],
  ];
  return (
    <section className="review-view">
      <div className="artifact-head">
        <div>
          <small>SEMANTIC REVIEW · V1</small>
          <h3>AI‑ревью</h3>
        </div>
        <button className="ghost">История ревизий</button>
      </div>
      <div className={"review-decision " + (approved ? "approved" : "")}>
        <div className="review-orb">{approved ? <Check /> : "AI"}</div>
        <div>
          <small>РЕШЕНИЕ РЕВЬЮЕРА</small>
          <h3>
            {approved ? "Одобрено к публикации" : "Нужна адресная доработка"}
          </h3>
          <p>
            {approved
              ? "Материал отвечает на вопрос, опирается на проверенные факты и готов к публикационному контуру."
              : "Текст содержательно точен, но два замечания сделают вывод честнее и полезнее для читателя."}
          </p>
        </div>
        <button className="cta" onClick={() => setApproved((x) => !x)}>
          {approved ? "Вернуть замечания" : "Симулировать одобрение"}
        </button>
      </div>
      {!approved ? (
        <>
          <div className="review-summary">
            <span>
              <b>02</b> замечания
            </span>
            <span>
              <b>01</b> писатель
            </span>
            <span>
              <b>01</b> структура
            </span>
            <span>
              <b>00</b> факты
            </span>
          </div>
          <div className="review-notes">
            {notes.map(([owner, title, desc], i) => (
              <article key={title}>
                <span className={"owner " + owner}>
                  {owner === "writer" ? "ТЕКСТ" : "СТРУКТУРА"}
                </span>
                <div>
                  <small>
                    БЛОК {i === 0 ? "03 · ПЯТЬ ШАГОВ" : "06 · ВЫВОД"}
                  </small>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </div>
                <button className="ghost">
                  Открыть блок <ArrowRight size={13} />
                </button>
              </article>
            ))}
          </div>
          <div className="review-quote">
            «Материал не пытается обещать универсальный результат и опирается на
            фактологическую базу. После двух небольших правок будет готов к
            публикации.»
          </div>
        </>
      ) : (
        <div className="approval-card">
          <Check />
          <h3>Материал готов к публикации</h3>
          <p>
            Ревьюер не нашёл смысловых противоречий, неподтверждённых обещаний
            или пустых разделов.
          </p>
          <button className="cta">
            Перейти к публикации <ArrowRight />
          </button>
        </div>
      )}
      <div className="brief-footer">
        <div>
          <Sparkles />
          <span>
            <b>Ревью не переписывает статью за автора</b>
            <small>
              Оно указывает конкретный блок, проблему и владельца исправления —
              именно так устроен реальный конвейер.
            </small>
          </span>
        </div>
        <button className="ghost">Скачать отчёт</button>
      </div>
    </section>
  );
}
function PublishView() {
  const [confirmed, setConfirmed] = useState(false),
    [published, setPublished] = useState(false);
  return (
    <section className="publish-view">
      <div className="artifact-head">
        <div>
          <small>PUBLICATION CONTOUR · V1</small>
          <h3>Публикация</h3>
        </div>
        <span className={published ? "published-badge" : "ready-badge"}>
          {published ? (
            <>
              <Check /> ОПУБЛИКОВАНО
            </>
          ) : (
            "ГОТОВО К ПУБЛИКАЦИИ"
          )}
        </span>
      </div>
      {published ? (
        <div className="published-success">
          <Check />
          <div>
            <small>МАТЕРИАЛ ОПУБЛИКОВАН</small>
            <h3>Страница уже доступна</h3>
            <p>
              Публикационный контур сохранил URL, дату и provenance. Материал
              перешёл в мониторинг.
            </p>
            <a href="#published">
              example-site.ru/guides/content-strategy-b2b{" "}
              <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      ) : (
        <>
          <div className="publish-layout">
            <section>
              <small>БУДУЩИЙ АДРЕС</small>
              <div className="url-card">
                <span>example-site.ru</span>
                <b>/guides/content-strategy-b2b</b>
              </div>
              <div className="publish-grid">
                <div>
                  <small>ТИП МАТЕРИАЛА</small>
                  <b>Гайд</b>
                  <span>автопубликация доступна</span>
                </div>
                <div>
                  <small>РАЗДЕЛ</small>
                  <b>Техники</b>
                  <span>хаб опубликован</span>
                </div>
                <div>
                  <small>SEO‑КЛАСТЕР</small>
                  <b>Свободен</b>
                  <span>уникальность пройдена</span>
                </div>
                <div>
                  <small>ВНУТРЕННИЕ ССЫЛКИ</small>
                  <b>3 / 3</b>
                  <span>все существуют</span>
                </div>
              </div>
            </section>
            <aside>
              <small>ВОЛНА ПУБЛИКАЦИИ</small>
              <strong>
                03 <em>/ 12</em>
              </strong>
              <p>материала выпущено сегодня</p>
              <div>
                <i />
                <span>Лимит безопасной волны</span>
              </div>
            </aside>
          </div>
          <div className="publish-checks">
            {[
              ["Материал прошёл машинную проверку", true],
              ["AI‑ревью одобрило статью", true],
              ["Источники и provenance приложены", true],
              ["Визуальные слоты готовы", true],
              ["Все внутренние ссылки существуют", true],
              ["Сайт для публикации подключён", true],
            ].map(([x, ok]) => (
              <p key={x} className={ok ? "ok" : "pending"}>
                {ok ? <Check /> : <Clock3 />}
                {x}
              </p>
            ))}
          </div>
          <label className="publish-confirm">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
            />
            <span>
              Я проверила предпросмотр, заголовок, внутренние ссылки и понимаю,
              что после публикации материал перейдёт в мониторинг.
            </span>
          </label>
          <div className="brief-footer">
            <div>
              <ShieldCheck />
              <span>
                <b>Публикация не переписывает материал</b>
                <small>
                  Если Content API вернёт ошибку, конвейер создаст адресное
                  замечание и вернёт работу нужному агенту.
                </small>
              </span>
            </div>
            <button
              className="cta"
              disabled={!confirmed}
              onClick={() => setPublished(true)}
            >
              Опубликовать <ArrowRight />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
function HistoryView() {
  const events = [
    ["11:42", "Поисковик", "Добавлен первичный источник", "facts", "F‑04"],
    [
      "11:37",
      "Система",
      "Кластер проверен: свободен",
      "system",
      "content-strategy-b2b",
    ],
    [
      "11:26",
      "Оркестратор",
      "Заявка направлена поисковику",
      "orchestrator",
      "needs_facts",
    ],
    ["11:18", "Редактор", "Создан бриф материала", "user", "brief.v1.json"],
  ];
  return (
    <section className="history-view">
      <div className="artifact-head">
        <div>
          <small>PROVENANCE · AUDIT TRAIL</small>
          <h3>История материала</h3>
        </div>
        <button className="ghost">Скачать provenance</button>
      </div>
      <div className="provenance-card">
        <div>
          <small>REQUEST ID</small>
          <b>A‑0042</b>
        </div>
        <div>
          <small>МОДЕЛЬ</small>
          <b>gpt‑5.5</b>
        </div>
        <div>
          <small>ВЕРСИЯ БРИФА</small>
          <b>v1</b>
        </div>
        <div>
          <small>СОЗДАНО</small>
          <b>18.11.2026</b>
        </div>
      </div>
      <div className="timeline">
        {events.map(([time, actor, title, type, file], i) => (
          <article key={title}>
            <time>{time}</time>
            <i className={type} />
            <div>
              <small>
                {actor.toUpperCase()} · {file}
              </small>
              <b>{title}</b>
              {i === 0 && (
                <p>
                  Источник сохранён с датой снимка и привязан к утверждению,
                  которое может использовать писатель.
                </p>
              )}
            </div>
          </article>
        ))}
      </div>
      <div className="history-info">
        <FileCheck2 />
        <div>
          <b>Почему это важно</b>
          <p>
            Материалы конвейера не лежат в Git‑истории сайта. Provenance хранит
            ответ на вопрос: кто, когда, на каком основании и какой моделью
            создал каждую версию.
          </p>
        </div>
      </div>
    </section>
  );
}
function ArtifactView({ type, artifacts, requestId }) {
  const keyMap = {
    facts: "facts",
    structure: "structure",
    draft: "draft",
    visual: "infographics",
    validation: "validationReport",
    review: "reviewReport",
    history: "revision",
    publish: "publicationReport",
  };
  const artifact = artifacts?.[keyMap[type]];
  if (pipelineLiveEnabled)
    return (
      <LiveArtifactView type={type} artifact={artifact} requestId={requestId} />
    );
  if (type === "facts") return <FactsView />;
  if (type === "structure") return <StructureView />;
  if (type === "draft") return <DraftView />;
  if (type === "visual") return <VisualView />;
  if (type === "validation") return <ValidationView />;
  if (type === "review") return <ReviewView />;
  if (type === "publish") return <PublishView />;
  if (type === "history") return <HistoryView />;
  return (
    <section className="artifact-empty">
      <span>
        <FileText />
      </span>
      <small>АРТЕФАКТ КОНВЕЙЕРА</small>
      <h3>Артефакт</h3>
      <p>В работе.</p>
    </section>
  );
}
function PublicationPreview({ preview, close }) {
  const doc = preview.doc || {};
  const blocks = doc.blocks || doc.article?.blocks || [];
  return (
    <div
      className="preview-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Предпросмотр статьи"
    >
      <section className="publication-preview">
        <div className="artifact-head">
          <div>
            <small>ПРЕДПРОСМОТР ПУБЛИКАЦИИ</small>
            <h3>{doc.title || doc.meta?.title || "Статья"}</h3>
          </div>
          <button
            className="ghost"
            onClick={close}
            aria-label="Закрыть предпросмотр"
          >
            <X size={17} />
          </button>
        </div>
        <p className="preview-description">
          {doc.description ||
            doc.meta?.description ||
            "Содержимое, которое будет передано в CMS после публикации."}
        </p>
        {!preview.publishable && (
          <div className="api-state error">
            Материал пока нельзя публиковать: завершите обязательные этапы
            конвейера.
          </div>
        )}
        <article className="article-paper">
          {blocks.length ? (
            blocks.map((block, index) => (
              <section key={block.id || index}>
                {(block.title || block.heading) && (
                  <h2>{block.title || block.heading}</h2>
                )}
                {block.text && <p>{block.text}</p>}
                {block.paragraphs?.map((paragraph, paragraphIndex) => (
                  <p key={paragraphIndex}>{paragraph}</p>
                ))}
              </section>
            ))
          ) : (
            <p>
              Конвейер ещё не сформировал читабельное содержимое для
              предпросмотра.
            </p>
          )}
        </article>
      </section>
    </div>
  );
}
function LiveArtifactView({ type, artifact, requestId }) {
  const labels = {
    facts: "Факты и источники",
    structure: "Структура статьи",
    draft: "Черновик",
    visual: "Инфографика",
    validation: "Проверка качества",
    review: "AI‑ревью",
    history: "История ревизий",
    publish: "Публикация",
  };
  if (!artifact)
    return (
      <section className="artifact-empty">
        <span>
          <Clock3 />
        </span>
        <small>АРТЕФАКТ ЕЩЁ НЕ СОЗДАН</small>
        <h3>{labels[type]}</h3>
        <p>
          Конвейер создаст этот материал на соответствующем этапе. Автозапуск
          пока отключён для безопасности.
        </p>
      </section>
    );
  if (type === "facts") return <LiveFacts artifact={artifact} />;
  if (type === "structure") return <LiveStructure artifact={artifact} />;
  if (type === "draft") return <LiveDraft artifact={artifact} />;
  if (type === "visual") return <LiveVisuals artifact={artifact} />;
  if (type === "validation") return <LiveValidation artifact={artifact} />;
  if (type === "review") return <LiveReview artifact={artifact} />;
  if (type === "history")
    return <LiveHistory artifact={artifact} requestId={requestId} />;
  if (type === "publish") return <LivePublication artifact={artifact} />;
  const pretty = JSON.stringify(artifact, null, 2);
  return (
    <section className="live-artifact">
      <div className="artifact-head">
        <div>
          <small>PIPELINE ARTIFACT · READ ONLY</small>
          <h3>{labels[type]}</h3>
        </div>
        <span className="topic-status">Защищённый просмотр</span>
      </div>
      <p>
        Данные получены напрямую из конвейера. Редактирование этого артефакта
        пока намеренно отключено.
      </p>
      <pre>{pretty}</pre>
    </section>
  );
}
function LiveFacts({ artifact }) {
  const [sheet, setSheet] = useState("claims");
  const sources = new Map((artifact.sources || []).map((x) => [x.id, x]));
  const claims = artifact.claims || [];
  return (
    <section className="live-artifact">
      <div className="artifact-head">
        <div>
          <small>FACT PACKAGE · READ ONLY</small>
          <h3>Факты и источники</h3>
        </div>
        <span className="topic-status">Защищённый просмотр</span>
      </div>
      <div className="facts-summary">
        <div>
          <b>{claims.length}</b>
          <small>утверждений</small>
        </div>
        <div>
          <b>{(artifact.sources || []).length}</b>
          <small>источников</small>
        </div>
        <div>
          <b className="violet-text">{(artifact.gaps || []).length}</b>
          <small>открытых вопросов</small>
        </div>
        <div>
          <b className="aqua-text">{artifact.topicOccupied ? "!" : "✓"}</b>
          <small>
            {artifact.topicOccupied ? "тема занята" : "тема свободна"}
          </small>
        </div>
      </div>
      <div className="fact-tabs">
        <button
          className={sheet === "claims" ? "selected" : ""}
          onClick={() => setSheet("claims")}
        >
          Утверждения
        </button>
        <button
          className={sheet === "sources" ? "selected" : ""}
          onClick={() => setSheet("sources")}
        >
          Источники
        </button>
        <button
          className={sheet === "gaps" ? "selected" : ""}
          onClick={() => setSheet("gaps")}
        >
          Открытые вопросы
        </button>
      </div>
      {sheet === "claims" && (
        <div className="fact-list">
          {claims.map((claim) => {
            const linked = (claim.sourceIds || [])
              .map((id) => sources.get(id))
              .filter(Boolean);
            return (
              <article
                className={!claim.allowedInFinal ? "blocked" : ""}
                key={claim.id}
              >
                <div className="fact-id">
                  {claim.allowedInFinal ? <Check size={14} /> : <X size={14} />}
                </div>
                <div>
                  <small>
                    {claim.id} ·{" "}
                    {claim.allowedInFinal
                      ? "РАЗРЕШЕНО К ИСПОЛЬЗОВАНИЮ"
                      : "НЕ ИСПОЛЬЗОВАТЬ В ФИНАЛЕ"}
                  </small>
                  <p>{claim.claim}</p>
                  <span>
                    {linked.map((source) => source.title).join(" · ") ||
                      "Источник не привязан"}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {sheet === "sources" && (
        <div className="source-cards">
          {(artifact.sources || []).map((source) => (
            <article key={source.id}>
              <small>
                {source.id} · {source.reliability}
              </small>
              <b>{source.title}</b>
              <span>
                {source.publisher || "Источник"} · снимок{" "}
                {new Date(source.retrievedAt).toLocaleDateString("ru-RU")}
              </span>
              <a href={source.url} target="_blank" rel="noreferrer">
                Открыть источник <ArrowUpRight size={13} />
              </a>
            </article>
          ))}
        </div>
      )}
      {sheet === "gaps" && (
        <div className="gaps-list">
          {(artifact.gaps || []).map((gap) => (
            <p key={gap}>
              <Sparkles size={15} />
              {gap}
            </p>
          ))}
          {!(artifact.gaps || []).length && (
            <p>
              <Check size={15} />
              Открытых вопросов нет.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
function LiveStructure({ artifact }) {
  return (
    <section className="live-artifact">
      <div className="artifact-head">
        <div>
          <small>ARTICLE ARCHITECTURE · READ ONLY</small>
          <h3>Структура статьи</h3>
        </div>
        <span className="topic-status">Защищённый просмотр</span>
      </div>
      <div className="structure-meta">
        <div>
          <small>SEO TITLE</small>
          <b>{artifact.seoTitle}</b>
        </div>
        <div>
          <small>DESCRIPTION</small>
          <b>{artifact.description}</b>
        </div>
        <div>
          <small>МАТЕРИАЛ</small>
          <b>{kindLabels[artifact.materialKind] || artifact.materialKind}</b>
        </div>
      </div>
      <div className="structure-live-list">
        {(artifact.sections || []).map((section, i) => (
          <article key={section.id}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            <div>
              <small>
                {section.blockType} · {section.targetWords || "—"} слов
              </small>
              <h3>{section.title || section.purpose}</h3>
              <p>{section.purpose}</p>
              {section.requiredClaimIds?.length > 0 && (
                <em>Факты: {section.requiredClaimIds.join(", ")}</em>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
function LiveDraft({ artifact }) {
  return (
    <section className="live-artifact">
      <div className="artifact-head">
        <div>
          <small>DRAFT DOCUMENT · READ ONLY</small>
          <h3>{artifact.meta?.title || "Черновик"}</h3>
        </div>
        <span className="topic-status">Защищённый просмотр</span>
      </div>
      <div className="draft-meta-live">
        <span>SEO: {artifact.meta?.seoTitle}</span>
        <span>{artifact.meta?.description}</span>
      </div>
      <article className="article-paper">
        {(artifact.blocks || []).map((block) => (
          <section key={block.id}>
            <small>{block.type}</small>
            {(block.title || block.heading) && (
              <h2>{block.title || block.heading}</h2>
            )}
            {block.text && <p>{block.text}</p>}
            {block.paragraphs?.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </section>
        ))}
      </article>
    </section>
  );
}
function LiveVisuals({ artifact }) {
  return (
    <section className="live-artifact">
      <div className="artifact-head">
        <div>
          <small>INFOGRAPHIC SPECS · READ ONLY</small>
          <h3>Инфографика</h3>
        </div>
        <span className="topic-status">Защищённый просмотр</span>
      </div>
      <p>
        Каждый слот привязан к подтверждённым данным. Конвейер не создаёт
        декоративные визуалы без фактологической основы.
      </p>
      <div className="visual-spec-grid">
        {artifact.map((item, i) => (
          <article key={item.id}>
            <div>
              <span>0{String(i + 1)}</span>
              <small>
                {item.blockType} · {item.status || "готово"}
              </small>
            </div>
            <h3>{item.title}</h3>
            <p>
              {item.visualSlot?.brief ||
                item.missingData?.join(" ") ||
                "Спецификация на основе данных материала."}
            </p>
            <em>
              {item.sourceClaimIds?.length
                ? "Факты: " + item.sourceClaimIds.join(", ")
                : "Нет привязанных фактов"}
            </em>
            <div className={"visual-state " + (item.status || "derivable")}>
              {item.status === "needs_data"
                ? "Нужны данные"
                : item.status === "skip"
                  ? "Пропустить"
                  : "Готово к сборке"}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
function LiveValidation({ artifact }) {
  const issues = artifact.issues || [];
  const errors = issues.filter((x) => x.severity === "error");
  return (
    <section className="live-artifact">
      <div className="artifact-head">
        <div>
          <small>MACHINE VALIDATION · READ ONLY</small>
          <h3>Проверка качества</h3>
        </div>
        <span className={artifact.ok ? "ready-badge" : "published-badge"}>
          {artifact.ok ? (
            <>
              <Check /> ПРОЙДЕНА
            </>
          ) : (
            <>
              <X /> НУЖНЫ ПРАВКИ
            </>
          )}
        </span>
      </div>
      <div
        className={"validation-live-score " + (artifact.ok ? "ok" : "needs")}
      >
        <b>{artifact.ok ? "✓" : errors.length}</b>
        <div>
          <small>РЕЗУЛЬТАТ МАШИННОЙ ПРОВЕРКИ</small>
          <h3>
            {artifact.ok
              ? "Материал прошёл проверку"
              : "Есть адресные замечания"}
          </h3>
          <p>
            Проверено: {new Date(artifact.checkedAt).toLocaleString("ru-RU")}
          </p>
        </div>
      </div>
      <div className="issue-list">
        {issues.length ? (
          issues.map((issue) => (
            <article
              className={issue.severity}
              key={issue.code + issue.message}
            >
              <span>{issue.severity === "error" ? <X /> : "!"}</span>
              <div>
                <b>{issue.message}</b>
                <p>
                  Владелец исправления: {issue.owner}
                  {issue.path ? " · " + issue.path : ""}
                </p>
              </div>
            </article>
          ))
        ) : (
          <article className="success">
            <span>
              <Check />
            </span>
            <div>
              <b>Критичных замечаний нет</b>
              <p>Все правила этого этапа выполнены.</p>
            </div>
          </article>
        )}
      </div>
    </section>
  );
}
function LiveReview({ artifact }) {
  const issues = artifact.issues || [];
  return (
    <section className="live-artifact">
      <div className="artifact-head">
        <div>
          <small>SEMANTIC REVIEW · READ ONLY</small>
          <h3>AI‑ревью</h3>
        </div>
        <span className={artifact.approved ? "ready-badge" : "published-badge"}>
          {artifact.approved ? (
            <>
              <Check /> ОДОБРЕНО
            </>
          ) : (
            "НУЖНЫ ПРАВКИ"
          )}
        </span>
      </div>
      <div
        className={"review-decision " + (artifact.approved ? "approved" : "")}
      >
        <div className="review-orb">{artifact.approved ? <Check /> : "AI"}</div>
        <div>
          <small>ВЕРДИКТ РЕВЬЮЕРА</small>
          <h3>
            {artifact.approved
              ? "Материал одобрен"
              : "Есть замечания к материалу"}
          </h3>
          <p>{artifact.summary}</p>
        </div>
      </div>
      {issues.length > 0 && (
        <div className="review-notes">
          {issues.map((issue) => (
            <article key={issue.code + issue.message}>
              <span className={"owner " + issue.owner}>
                {issue.owner.toUpperCase()}
              </span>
              <div>
                <small>{issue.code}</small>
                <h3>{issue.message}</h3>
                <p>
                  {issue.path ||
                    "Замечание привязано к соответствующему этапу конвейера."}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
function LiveHistory({ artifact, requestId }) {
  const [events, setEvents] = useState([]);
  const [auditError, setAuditError] = useState("");
  useEffect(() => {
    if (!pipelineLiveEnabled || !requestId) return;
    pipelineApi
      .getAudit(requestId)
      .then((data) => setEvents(data.items || []))
      .catch(() => setAuditError("Журнал действий пока недоступен."));
  }, [requestId]);
  return (
    <section className="live-artifact">
      <div className="artifact-head">
        <div>
          <small>REVISION PROVENANCE · READ ONLY</small>
          <h3>История ревизии</h3>
        </div>
        <span className="topic-status">Защищённый просмотр</span>
      </div>
      <div className="provenance-card">
        <div>
          <small>ИСТОЧНИК</small>
          <b>{artifact.source}</b>
        </div>
        <div>
          <small>ПОПЫТКА</small>
          <b>{artifact.attempt}</b>
        </div>
        <div>
          <small>ВЛАДЕЛЕЦ</small>
          <b>{artifact.targetOwner}</b>
        </div>
        <div>
          <small>СТАТУС</small>
          <b>{artifact.targetStatus}</b>
        </div>
      </div>
      <div className="timeline">
        {events.map((event) => (
          <article key={event.id}>
            <time>
              {new Date(event.at).toLocaleString("ru-RU", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </time>
            <i className="system" />
            <div>
              <small>
                {event.actor.role} · {event.outcome}
              </small>
              <b>{event.action}</b>
              <p>
                {event.detail || "Действие выполнено в рабочем пространстве."}
              </p>
            </div>
          </article>
        ))}
        {(artifact.issues || []).map((issue, i) => (
          <article key={issue.code + issue.message}>
            <time>{String(i + 1).padStart(2, "0")}</time>
            <i className={issue.owner} />
            <div>
              <small>
                {issue.owner.toUpperCase()} · {issue.code}
              </small>
              <b>{issue.message}</b>
              <p>{issue.path || "Маршрут исправления создан конвейером."}</p>
            </div>
          </article>
        ))}
      </div>
      {auditError && <div className="api-state error">{auditError}</div>}
    </section>
  );
}
function LivePublication({ artifact }) {
  const channelLabels = {
    wordpress: "WordPress",
    webhook: "Webhook",
    feed: "Лента публикаций",
    content_api: "Content API",
  };
  const isSiteError = (issue) =>
    issue.owner === "system" &&
    (issue.code === "site_not_connected" ||
      String(issue.code || "").startsWith("site_integration"));
  return (
    <section className="live-artifact">
      <div className="artifact-head">
        <div>
          <small>PUBLICATION REPORT · READ ONLY</small>
          <h3>Публикация</h3>
        </div>
        <span className={artifact.ok ? "ready-badge" : "published-badge"}>
          {artifact.ok ? (
            <>
              <Check /> ОПУБЛИКОВАНО
            </>
          ) : (
            "НЕ ОПУБЛИКОВАНО"
          )}
        </span>
      </div>
      <div className="publication-live">
        <div>
          <small>РЕЗУЛЬТАТ</small>
          <h3>{artifact.summary}</h3>
          <p>
            Время: {new Date(artifact.publishedAt).toLocaleString("ru-RU")}
            {artifact.channel
              ? ` · ${channelLabels[artifact.channel] || artifact.channel}`
              : ""}
            {artifact.integrationName ? ` · ${artifact.integrationName}` : ""}
          </p>
          {artifact.url && (
            <a href={artifact.url} target="_blank" rel="noreferrer">
              {artifact.channel === "feed"
                ? "Открыть сайт"
                : "Открыть опубликованный материал"}{" "}
              <ArrowUpRight size={14} />
            </a>
          )}
        </div>
        <aside>
          <small>
            {artifact.channel === "feed" ? "ЛЕНТА" : "HTTP"}
          </small>
          <b>{artifact.statusCode || "—"}</b>
          <span>{artifact.updated ? "обновлено" : "новая публикация"}</span>
        </aside>
      </div>
      {artifact.issues?.length > 0 && (
        <div className="issue-list">
          {artifact.issues.map((issue) => (
            <article
              className={issue.severity}
              key={issue.code + issue.message}
            >
              <span>
                <X />
              </span>
              <div>
                <b>{issue.message}</b>
                <p>
                  {isSiteError(issue)
                    ? "Подключение сайта"
                    : issue.owner}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
      <div className="api-state">
        {artifact.ok
          ? "Материал передан на сайт и переведён в мониторинг."
          : "Материал остался готовым к публикации. Исправьте подключение в разделе «Сайт» и нажмите «Опубликовать» ещё раз — конвейер не отправит текст на доработку из-за ошибки сайта."}
      </div>
    </section>
  );
}
function Reports() {
  const [report, setReport] = useState(null),
    [loading, setLoading] = useState(pipelineLiveEnabled),
    [error, setError] = useState("");
  useEffect(() => {
    if (!pipelineLiveEnabled) return;
    pipelineApi
      .getReportSummary()
      .then(setReport)
      .catch((e) =>
        setError(
          e.status === 401
            ? "Сессия истекла. Войдите снова."
            : "Не удалось загрузить отчёт.",
        ),
      )
      .finally(() => setLoading(false));
  }, []);
  if (!pipelineLiveEnabled)
    return (
      <section className="empty-state reveal">
        <span>
          <BarChart3 />
        </span>
        <small>ДЕМО‑РЕЖИМ</small>
        <h2>
          Отчёты подключаются
          <br />к конвейеру.
        </h2>
        <p>
          В локальном режиме здесь будет видна динамика созданных, проверенных и
          заблокированных материалов.
        </p>
      </section>
    );
  const statuses = Object.entries(report?.byStatus || {});
  return (
    <section className="reports-page reveal shown">
      <div className="report-head">
        <div>
          <small>PIPELINE OBSERVABILITY</small>
          <h2 className="report-production-title">
            Состояние
            <br />
            <em>производства.</em>
          </h2>
          <p>
            Отчёт создаётся по данным защищённого хранилища конвейера и не
            показывает секреты или содержимое служебных журналов.
          </p>
        </div>
        <span className="topic-status">
          {loading ? "ОБНОВЛЯЕМ" : "АКТУАЛЬНО"}
        </span>
      </div>
      {error && <div className="api-state error">{error}</div>}
      {report && (
        <>
          <div className="report-stats">
            <article>
              <small>ВСЕГО ЗАЯВОК</small>
              <b>{report.totalRequests}</b>
              <span>в защищённом хранилище</span>
            </article>
            <article>
              <small>СОЗДАНО СЕГОДНЯ</small>
              <b>{report.createdToday}</b>
              <span>по времени сервера</span>
            </article>
            <article>
              <small>В ОЧЕРЕДИ</small>
              <b>{report.queue.total}</b>
              <span>
                {report.queue.running} в работе · {report.queue.blocked}{" "}
                заблокировано
              </span>
            </article>
          </div>
          <section className="report-panel report-status-panel">
            <div className="panel-head">
              <div>
                <small>РАСПРЕДЕЛЕНИЕ СТАТУСОВ</small>
                <h2>Материалы по этапам</h2>
              </div>
            </div>
            <div className="status-bars">
              {statuses.length ? (
                statuses.map(([status, count]) => (
                  <article key={status}>
                    <div>
                      <b>{statusLabels[status] || status}</b>
                      <span>{count}</span>
                    </div>
                    <i
                      style={{
                        width:
                          Math.max(
                            8,
                            Math.round(
                              (count / Math.max(report.totalRequests, 1)) * 100,
                            ),
                          ) + "%",
                      }}
                    />
                  </article>
                ))
              ) : (
                <p>Пока нет заявок для отчёта.</p>
              )}
            </div>
          </section>
          <small className="report-time">
            Отчёт сформирован:{" "}
            {new Date(report.generatedAt).toLocaleString("ru-RU")}
          </small>
        </>
      )}
    </section>
  );
}
function LeadsInbox({ en, demoMode }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(pipelineLiveEnabled && !demoMode);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!pipelineLiveEnabled || demoMode) return undefined;
    let cancelled = false;
    pipelineApi
      .getLeads()
      .then((data) => {
        if (!cancelled) setItems(data.items || []);
      })
      .catch((reason) => {
        if (cancelled) return;
        setError(
          reason.status === 403
            ? en
              ? "Only a workspace administrator can view requests."
              : "Заявки доступны только администратору рабочего пространства."
            : reason.message ||
                (en ? "Could not load requests." : "Не удалось загрузить заявки."),
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [demoMode, en, reloadKey]);

  const retryLoad = () => {
    setLoading(true);
    setError("");
    setReloadKey((key) => key + 1);
  };

  const contactHref = (contact) => {
    const value = String(contact || "").trim();
    if (!value) return null;
    if (value.includes("@")) return `mailto:${value}`;
    if (value.startsWith("@")) return `https://t.me/${value.slice(1)}`;
    return null;
  };

  const formatDate = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString(en ? "en-US" : "ru-RU", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <section className="workspace-settings leads-page reveal shown">
      <header className="workspace-settings-head">
        <div>
          <small>{en ? "INCOMING REQUESTS" : "ЗАЯВКИ С САЙТА"}</small>
          <h2>
            {en ? (
              <>
                Client
                <br />
                <em>requests.</em>
              </>
            ) : (
              <>
                Заявки
                <br />
                <em>клиентов.</em>
              </>
            )}
          </h2>
        </div>
        <span className="workspace-isolated">
          <Inbox size={15} /> {en ? "Administrator only" : "Только для администратора"}
        </span>
      </header>
      <div className="workspace-settings-intro">
        <p>
          {en
            ? "Requests submitted through the Custom plan calculator and website forms. Contact the client by e-mail or Telegram and confirm the final price and terms."
            : "Заявки, отправленные через калькулятор «По выбору» и формы сайта. Свяжитесь с клиентом по e-mail или в Telegram и подтвердите итоговую стоимость и условия."}
        </p>
      </div>

      {demoMode && (
        <div className="site-info-banner">
          <ShieldCheck size={17} />
          <div>
            <b>{en ? "Demo mode" : "Демо-режим"}</b>
            <span>
              {en
                ? "Real requests are shown in the live workspace."
                : "Реальные заявки отображаются в рабочем пространстве после входа."}
            </span>
          </div>
        </div>
      )}

      {error && (
        <div className="site-info-banner site-info-banner-error" role="alert">
          <AlertCircle size={17} />
          <div>
            <b>{en ? "Could not load requests" : "Не удалось загрузить заявки"}</b>
            <span>{error}</span>
          </div>
          <button type="button" className="ghost" onClick={retryLoad}>
            {en ? "Retry" : "Повторить"}
          </button>
        </div>
      )}

      {loading ? (
        <div className="api-state">
          <Loader2 size={16} className="site-spin" />{" "}
          {en ? "Loading requests…" : "Загружаем заявки…"}
        </div>
      ) : !error && items.length === 0 && !demoMode ? (
        <div className="leads-empty">
          <span>
            <Inbox size={22} />
          </span>
          <small>{en ? "NO REQUESTS YET" : "ЗАЯВОК ПОКА НЕТ"}</small>
          <h3>{en ? "New requests will appear here" : "Здесь появятся новые заявки"}</h3>
          <p>
            {en
              ? "When a visitor submits the Custom plan calculator or a contact form, the request is saved here and sent to the Telegram chat configured for notifications."
              : "Когда посетитель отправит калькулятор «По выбору» или контактную форму, заявка сохранится здесь и придёт в Telegram-чат, настроенный для уведомлений."}
          </p>
        </div>
      ) : (
        <div className="leads-grid">
          {items.map((item) => {
            const plan = item.plan && typeof item.plan === "object" ? item.plan : null;
            const href = contactHref(item.contact);
            const total = Number(plan?.total);
            return (
              <article className="workspace-card leads-card" key={item.id}>
                <div className="lead-card-top">
                  <span className={`lead-type ${item.type === "custom_plan" ? "plan" : "site"}`}>
                    {item.type === "custom_plan"
                      ? en ? "Custom plan" : "Тариф «По выбору»"
                      : en ? "Website request" : "Заявка с сайта"}
                  </span>
                  <time dateTime={item.createdAt}>{formatDate(item.createdAt)}</time>
                </div>
                <h3>{item.name}</h3>
                {href ? (
                  <a className="lead-contact" href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
                    {item.contact} <ArrowUpRight size={13} />
                  </a>
                ) : (
                  <span className="lead-contact plain">{item.contact}</span>
                )}
                {(item.company || item.site) && (
                  <p className="lead-company">
                    {[item.company, item.site].filter(Boolean).join(" · ")}
                  </p>
                )}
                {plan?.summary && (
                  <div className="lead-plan">
                    <small>{en ? "Configuration" : "Конфигурация"}</small>
                    <p>{String(plan.summary)}</p>
                    {Number.isFinite(total) && total > 0 && (
                      <b>
                        {en ? "from " : "от "}
                        {formatRub(total)}
                        {en ? "/mo" : "/мес"}
                      </b>
                    )}
                  </div>
                )}
                {item.comment && <p className="lead-comment">«{item.comment}»</p>}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

function Placeholder({ tab, setTab }) {
  if (tab === "reports") return <Reports />;
  const data = {
    requests: [
      "Заявки",
      "Здесь появится полный список материалов, фильтры по статусу и карточки каждого этапа.",
    ],
    plan: [
      "Контент-план",
      "104 темы, кластеры, спрос, волны публикации и связанные статьи уже ждут своего интерфейса.",
    ],
    queue: [
      "Очередь производства",
      "Последовательность тем, управление запуском и прозрачные статусы.",
    ],
  }[tab] || ["Раздел", "В работе"];
  return (
    <section className="empty-state reveal">
      <span>
        {tab === "plan" ? (
          <Layers3 />
        ) : tab === "queue" ? (
          <Clock3 />
        ) : (
          <FileText />
        )}
      </span>
      <small>СКОРО В ASKWISE</small>
      <h2>{data[0]}</h2>
      <p>{data[1]}</p>
      <button className="cta" onClick={() => setTab("overview")}>
        Вернуться к обзору <ArrowRight />
      </button>
    </section>
  );
}
function Auth({ mode, go }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const signup = mode === "signup";
  const [data, setData] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [forgotPassword, setForgotPassword] = useState(false);
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryNotice, setRecoveryNotice] = useState("");
  const [checkingSession, setCheckingSession] = useState(
    () => pipelineLiveEnabled && hasAuthSession(),
  );
  const update = (key, value) => { setError(""); setData((current) => ({ ...current, [key]: value })); };
  useEffect(() => {
    if (!pipelineLiveEnabled || !hasAuthSession()) return;
    let active = true;
    pipelineApi.me()
      .then(() => { if (active) go("app"); })
      .catch((error) => {
        if (!active) return;
        if (error?.status === 401) clearLocalSession();
        setCheckingSession(false);
      });
    return () => { active = false; };
  }, [go]);
  if (checkingSession) {
    return (
      <main className="auth-page auth-page-light">
        <div className="auth-top">
          <Logo go={go} />
          <button className="auth-back" onClick={() => go("home")}>← {en ? "Back to home" : "На главную"}</button>
        </div>
        <section className="auth-card auth-card-light">
          <div className="api-state">{en ? "Checking your session…" : "Проверяем доступ…"}</div>
        </section>
      </main>
    );
  }
  const openDemoWorkspace = () => {
    try { window.sessionStorage.setItem("askwise-demo-workspace", "true"); } catch {}
    go("app");
  };
  const submitAuth = async (event) => {
    event.preventDefault();
    if (!pipelineLiveEnabled) return go(signup ? "onboarding" : "app");
    setLoading(true); setError("");
    try {
      if (signup) { await pipelineApi.register(data); go("onboarding"); }
      else { await pipelineApi.login(data.email, data.password); go("app"); }
    } catch (reason) {
      const message = reason.status === 401
        ? (en ? "Incorrect e-mail or password." : "Неверный e-mail или пароль.")
        : reason.status
          ? (reason.message || (en ? "Could not sign in." : "Не удалось войти."))
          : (en ? "Could not reach the server. Check your connection and try again." : "Не удалось связаться с сервером. Проверьте подключение к интернету и попробуйте ещё раз.");
      setError(message);
    } finally { setLoading(false); }
  };
  const requestPasswordReset = async () => {
    setLoading(true); setError("");
    try {
      const result = await pipelineApi.requestPasswordReset(recoveryEmail);
      setRecoveryNotice(result.resetUrl ? (en ? "Your reset link is ready. Open it to set a new password." : "Ссылка подготовлена. Откройте её, чтобы задать новый пароль.") : result.message || (en ? "If this account exists, a reset link has been sent." : "Если аккаунт существует, ссылка для смены пароля уже отправлена."));
      if (result.resetUrl) window.location.hash = result.resetUrl.split("#")[1];
    } catch (reason) { setError(reason.message || (en ? "Could not request a password reset." : "Не удалось запросить смену пароля.")); }
    finally { setLoading(false); }
  };
  return <main className="auth-page auth-page-light">
    <div className="auth-top"><Logo go={go} /><button className="auth-back" onClick={() => go("home")}>← {en ? "Back to home" : "На главную"}</button></div>
    <section className="auth-card auth-card-light">
      <div className="auth-orbit"><i/><i/><b>✦</b></div>
      <small>{signup ? (en ? "START WITH YOUR FIRST RESULT" : "НАЧНИТЕ С ПЕРВОГО РЕЗУЛЬТАТА") : (en ? "YOUR ASKWISE WORKSPACE" : "ВАШЕ РАБОЧЕЕ ПРОСТРАНСТВО")}</small>
      <h1>{signup ? (en ? "Create your Askwise account." : "Создайте аккаунт Askwise.") : (en ? "Welcome back." : "С возвращением.")}</h1>
      <p>{signup ? (en ? "10 articles free · 7 days of access · no card required." : "10 статей бесплатно · 7 дней доступа · без привязки карты.") : (en ? "Sign in to continue working with your content plan and materials." : "Войдите, чтобы продолжить работу с планом контента и материалами.")}</p>
      {forgotPassword ? <div className="auth-recovery" role="status">
        <strong>{en ? "Password recovery" : "Восстановление пароля"}</strong>
        <p>{en ? "Enter your email and we will prepare a secure reset link." : "Укажите e-mail — мы подготовим безопасную ссылку для смены пароля."}</p>
        <label><span>Email</span><input type="email" autoComplete="email" value={recoveryEmail} onChange={(event) => setRecoveryEmail(event.target.value)} placeholder="name@company.com" /></label>
        <button className="cta wide" disabled={!recoveryEmail.trim() || loading} onClick={requestPasswordReset}>{loading ? (en ? "Preparing link…" : "Готовим ссылку…") : (en ? "Reset password" : "Восстановить пароль")} <ArrowRight /></button>
        {recoveryNotice && <p className="auth-notice">{recoveryNotice}</p>}{error && <p className="auth-error" role="alert">{error}</p>}
        <button className="auth-text" onClick={() => setForgotPassword(false)}>{en ? "Back to sign in" : "Вернуться ко входу"}</button>
      </div> : <form className="auth-form" onSubmit={submitAuth}>
        {signup && <label><span>{en ? "Name" : "Имя"}</span><input autoFocus required autoComplete="name" value={data.name} onChange={(event) => update("name", event.target.value)} placeholder={en ? "Enter your name" : "Введите имя"} /></label>}
        <label><span>{en ? "Email" : "E-mail"}</span><input autoFocus={!signup} required type="email" autoComplete="email" value={data.email} onChange={(event) => update("email", event.target.value)} placeholder="name@company.com" /></label>
        <label><span>{en ? "Password" : "Пароль"}</span><input required minLength={signup ? 12 : undefined} type="password" autoComplete={signup ? "new-password" : "current-password"} value={data.password} onChange={(event) => update("password", event.target.value)} placeholder={signup ? (en ? "At least 12 characters" : "Не менее 12 символов") : "••••••••••••"} /></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="cta wide" type="submit" disabled={!data.email.trim() || !data.password.trim() || (signup && !data.name.trim()) || loading}>{loading ? (en ? "Checking access…" : "Проверяем доступ…") : signup ? (en ? "Create account" : "Создать аккаунт") : (en ? "Sign in" : "Войти")} <ArrowRight /></button>
        {!signup && <button className="auth-text" type="button" onClick={() => setForgotPassword(true)}>{en ? "Forgot password?" : "Не помню пароль"}</button>}
        {!signup && <button className="demo-workspace-button" type="button" onClick={openDemoWorkspace}><Play size={15}/>{en ? "View the demo workspace" : "Посмотреть демо-кабинет"}</button>}
      </form>}
      <div className="auth-switch">{signup ? (en ? "Already have an account?" : "Уже есть аккаунт?") : (en ? "New to Askwise?" : "Впервые в Askwise?")} <button onClick={() => go(signup ? "login" : "signup")}>{signup ? (en ? "Sign in" : "Войти") : (en ? "Try for free" : "Попробовать бесплатно")}</button><a className="auth-support" href="https://t.me/romrss" target="_blank" rel="noreferrer">{en ? "Need help? Write to support" : "Нужна помощь? Напишите в поддержку"}</a></div>
    </section>
  </main>;
}
function PasswordReset({ token, go }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    if (password.length < 12) return setError(en ? "Password must contain at least 12 characters." : "Пароль должен содержать не менее 12 символов.");
    if (password !== confirmation) return setError(en ? "Passwords do not match." : "Пароли не совпадают.");
    setLoading(true);
    setError("");
    try {
      await pipelineApi.confirmPasswordReset(token, password);
      setComplete(true);
    } catch (reason) {
      setError(reason.message || (en ? "Could not change password." : "Не удалось изменить пароль."));
    } finally {
      setLoading(false);
    }
  };
  return <main className="auth-page"><div className="auth-top"><Logo go={go} /><button className="auth-back" onClick={() => go("login")}>← {en ? "Back to sign in" : "Ко входу"}</button></div><section className="auth-card"><div className="auth-orbit"><i /><i /><b>⌁</b></div><small>ASKWISE ACCOUNT</small><h1>{complete ? (en ? "Password updated." : "Пароль обновлён.") : (en ? "Set a new password." : "Задайте новый пароль.")}</h1>{complete ? <><p>{en ? "All active sessions were ended for security. Sign in with your new password." : "Все активные сессии завершены для безопасности. Войдите с новым паролем."}</p><button className="cta wide" onClick={() => go("login")}>{en ? "Go to sign in" : "Перейти ко входу"} <ArrowRight /></button></> : <form onSubmit={submit}><p>{en ? "Create a password with at least 12 characters." : "Придумайте пароль длиной не менее 12 символов."}</p><label><span>{en ? "New password" : "Новый пароль"}</span><input required minLength={12} autoFocus type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label><label><span>{en ? "Repeat password" : "Повторите пароль"}</span><input required minLength={12} type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></label>{error && <p className="auth-error" role="alert">{error}</p>}<button className="cta wide" disabled={loading}>{loading ? (en ? "Saving password…" : "Сохраняем пароль…") : (en ? "Save new password" : "Сохранить новый пароль")} <ArrowRight /></button></form>}</section></main>;
}
function Onboarding({ go }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const [step, setStep] = useState(0);
  const [data, setData] = useState({ website: "", context: "" });
  const update = (key, value) => setData((current) => ({ ...current, [key]: value }));
  const screens = en ? [
    { key: "website", eyebrow: "STEP 1 OF 2 · FIRST RESULT", title: "Add the website you want to grow.", lead: "Askwise will use it as the context for your first content plan: pages, offers, and the questions your future articles should answer.", label: "Website address", placeholder: "https://example.com", hint: "You can add a single important page instead." },
    { key: "context", eyebrow: "STEP 2 OF 2 · GIVE US A DIRECTION", title: "What should the first articles help with?", lead: "One short answer is enough. You can add competitors, brand rules, and a detailed brief later in Settings.", label: "Business or goal", placeholder: "For example: we implement CRM systems for B2B sales teams and want more qualified demo requests.", hint: "The clearer the goal, the more relevant the first topics will be." },
  ] : [
    { key: "website", eyebrow: "ШАГ 1 ИЗ 2 · ПЕРВЫЙ РЕЗУЛЬТАТ", title: "Добавьте сайт, который хотите развивать.", lead: "Askwise возьмёт его как контекст для первого контент-плана: страницы, продукты и вопросы, на которые должны отвечать будущие статьи.", label: "Адрес сайта", placeholder: "https://example.ru", hint: "Можно указать одну важную страницу, если сайт ещё не готов." },
    { key: "context", eyebrow: "ШАГ 2 ИЗ 2 · ЗАДАЙТЕ НАПРАВЛЕНИЕ", title: "Чему должны помочь первые статьи?", lead: "Достаточно одного короткого ответа. Конкурентов, правила бренда и подробный бриф вы добавите позже в настройках.", label: "О бизнесе или цели", placeholder: "Например: внедряем CRM для B2B-отделов продаж и хотим получать больше заявок на демо.", hint: "Чем яснее цель, тем точнее будут первые темы." },
  ];
  const screen = screens[step];
  const canContinue = Boolean(data[screen.key].trim());
  const finish = () => {
    try { window.sessionStorage.setItem("askwise-first-context", JSON.stringify(data)); } catch {}
    go("app");
  };
  return <main className="auth-page onboarding onboarding-first-result">
    <div className="auth-top"><Logo go={go} /><small>{en ? "YOUR FIRST RESULT" : "ВАШ ПЕРВЫЙ РЕЗУЛЬТАТ"}</small></div>
    <section className="onboarding-card" aria-labelledby="onboarding-title">
      <div className="onboarding-progress" aria-label={screen.eyebrow}>{screens.map((item, index) => <i className={index <= step ? "active" : ""} key={item.key} />)}</div>
      <small>{screen.eyebrow}</small>
      <h1 id="onboarding-title">{screen.title}</h1>
      <p>{screen.lead}</p>
      <div className="onboarding-result-preview" aria-label={en ? "What happens next" : "Что будет дальше"}>
        <span>{step === 0 ? <Globe2 size={17} /> : <Sparkles size={17} />}</span>
        <p><b>{step === 0 ? (en ? "Then: a first content map" : "Дальше: первая карта контента") : (en ? "Then: topics tied to your goal" : "Дальше: темы, связанные с целью")}</b><em>{step === 0 ? (en ? "We connect the site context with content opportunities." : "Свяжем контекст сайта с возможностями для контента.") : (en ? "You will review the direction before any article is created." : "Вы увидите направление до создания первой статьи.")}</em></p>
      </div>
      <label className="onboarding-field"><span>{screen.label}</span>{step === 0 ? <input autoFocus type="url" value={data.website} placeholder={screen.placeholder} onChange={(event) => update("website", event.target.value)} /> : <textarea autoFocus value={data.context} placeholder={screen.placeholder} onChange={(event) => update("context", event.target.value)} />}</label>
      <small className="onboarding-hint">{screen.hint}</small>
      <div className="onboarding-actions">
        {step === 0 ? <button className="ghost" onClick={() => go("app")}>{en ? "Set up later" : "Настроить позже"}</button> : <button className="ghost" onClick={() => setStep(0)}>{en ? "Back" : "Назад"}</button>}
        <button className="cta" disabled={!canContinue} onClick={() => step === 0 ? setStep(1) : finish()}>{step === 0 ? (en ? "Continue" : "Продолжить") : (en ? "See my workspace" : "Открыть рабочее пространство")} <ArrowRight /></button>
      </div>
      <a className="onboarding-support" href="https://t.me/romrss" target="_blank" rel="noreferrer">✦ {en ? "Questions? Write to support" : "Есть вопрос? Напишите в поддержку"}</a>
    </section>
  </main>;
}
const calculatorArticleOptions = [
  { id: "300", articles: 300, ru: "300 статей", en: "300 articles" },
  { id: "500", articles: 500, ru: "500 статей", en: "500 articles" },
  { id: "750", articles: 750, ru: "750 статей", en: "750 articles" },
  { id: "1000", articles: 1000, ru: "1 000 статей", en: "1,000 articles" },
  { id: "more", articles: null, ru: "Больше 1 000", en: "Over 1,000" },
];
const calculatorSiteOptions = [
  { id: "10", sites: 10, ru: "до 10 сайтов", en: "up to 10 websites", price: 0 },
  { id: "20", sites: 20, ru: "до 20 сайтов", en: "up to 20 websites", price: 4900 },
  { id: "unlimited", sites: null, ru: "без ограничения сайтов", en: "unlimited websites", price: 8900 },
];
const calculatorSeatOptions = [
  { id: "5", seats: 5, ru: "5 участников", en: "5 seats", price: 0 },
  { id: "10", seats: 10, ru: "10 участников", en: "10 seats", price: 2900 },
  { id: "20", seats: 20, ru: "20 участников", en: "20 seats", price: 4900 },
];
const calculatorExtras = [
  { id: "sla", ru: "Приоритетная поддержка · SLA 4 часа", en: "Priority support · 4-hour SLA", price: 7900 },
  { id: "strategy", ru: "Ежемесячная сессия по контент-стратегии", en: "Monthly content strategy session", price: 5900 },
];

function calculatorArticlesPrice(articles) {
  if (articles <= 300) return 44900;
  if (articles <= 500) return 44900 + (articles - 300) * 100;
  return 44900 + 200 * 100 + (articles - 500) * 90;
}

function formatRub(value) {
  return new Intl.NumberFormat("ru-RU").format(Math.round(value)) + " ₽";
}

function PricingCalculator({ open, onClose, en }) {
  const t = (ru, enText) => (en ? enText : ru);
  const [articleId, setArticleId] = useState("300");
  const [siteId, setSiteId] = useState("10");
  const [seatId, setSeatId] = useState("5");
  const [extras, setExtras] = useState([]);
  const [form, setForm] = useState({
    name: "",
    contact: "",
    company: "",
    site: "",
    comment: "",
    website: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [rippleAt, setRippleAt] = useState(null);
  const backdropRef = useRef(null);

  const close = () => {
    setSubmitted(false);
    setError("");
    setSubmitting(false);
    setToastOpen(false);
    setRippleAt(null);
    onClose?.();
  };

  useEffect(() => {
    if (!toastOpen) return undefined;
    const timer = window.setTimeout(() => setToastOpen(false), 6500);
    return () => window.clearTimeout(timer);
  }, [toastOpen]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") {
        setSubmitted(false);
        setError("");
        setSubmitting(false);
        setToastOpen(false);
        setRippleAt(null);
        onClose?.();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Mobile browsers shrink the visual viewport when the keyboard opens or the
  // address bar collapses. Pin the calculator sheet to that visible box and
  // lock the page behind it, so the sheet never slides or clips.
  useEffect(() => {
    if (!open) return undefined;
    const vv = window.visualViewport;
    const syncViewport = () => {
      const node = backdropRef.current;
      if (!node) return;
      const width = vv?.width || window.innerWidth;
      const height = vv?.height || window.innerHeight;
      const left = vv?.offsetLeft || 0;
      const top = vv?.offsetTop || 0;
      node.style.setProperty("--aw-calc-vv-width", `${Math.round(width)}px`);
      node.style.setProperty("--aw-calc-vv-height", `${Math.round(height)}px`);
      node.style.setProperty("--aw-calc-vv-left", `${Math.round(left)}px`);
      node.style.setProperty("--aw-calc-vv-top", `${Math.round(top)}px`);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    syncViewport();
    const backdrop = backdropRef.current;
    const onFocusIn = (event) => {
      const target = event.target;
      if (
        !(target instanceof HTMLElement) ||
        !target.matches('input:not([type="checkbox"]):not([type="radio"]), textarea, select')
      ) {
        return;
      }
      window.setTimeout(() => {
        if (document.contains(target)) {
          target.scrollIntoView({ block: "center", behavior: "smooth" });
        }
      }, 300);
    };
    window.addEventListener("resize", syncViewport);
    window.addEventListener("orientationchange", syncViewport);
    vv?.addEventListener("resize", syncViewport);
    vv?.addEventListener("scroll", syncViewport);
    backdrop?.addEventListener("focusin", onFocusIn);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("resize", syncViewport);
      window.removeEventListener("orientationchange", syncViewport);
      vv?.removeEventListener("resize", syncViewport);
      vv?.removeEventListener("scroll", syncViewport);
      backdrop?.removeEventListener("focusin", onFocusIn);
    };
  }, [open]);

  const articleOption =
    calculatorArticleOptions.find((item) => item.id === articleId) ||
    calculatorArticleOptions[0];
  const siteOption =
    calculatorSiteOptions.find((item) => item.id === siteId) ||
    calculatorSiteOptions[0];
  const seatOption =
    calculatorSeatOptions.find((item) => item.id === seatId) ||
    calculatorSeatOptions[0];
  const selectedExtras = calculatorExtras.filter((item) => extras.includes(item.id));
  const extrasSum = selectedExtras.reduce((sum, item) => sum + item.price, 0);
  const basePrice =
    articleOption.articles !== null ? calculatorArticlesPrice(articleOption.articles) : null;
  const total =
    basePrice !== null ? basePrice + siteOption.price + seatOption.price + extrasSum : null;
  const perArticle =
    total !== null && articleOption.articles
      ? Math.round(total / articleOption.articles)
      : null;
  const summaryText = [
    articleOption.articles !== null
      ? t(articleOption.ru, articleOption.en)
      : t("более 1 000 статей", "over 1,000 articles"),
    t(siteOption.ru, siteOption.en),
    t(seatOption.ru, seatOption.en),
    ...selectedExtras.map((item) => t(item.ru, item.en)),
  ].join(" · ");

  const toggleExtra = (id) => {
    setExtras((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  };

  const submitLead = async (event) => {
    event.preventDefault();
    const name = form.name.trim();
    const contact = form.contact.trim();
    if (!name) {
      setError(t("Укажите имя.", "Enter your name."));
      return;
    }
    if (!contact) {
      setError(t("Укажите e-mail или Telegram для связи.", "Enter an e-mail or Telegram contact."));
      return;
    }
    if (contact.includes("@") && !/^\S+@\S+\.\S+$/.test(contact)) {
      setError(t("Укажите корректный e-mail или Telegram.", "Enter a valid e-mail or Telegram."));
      return;
    }
    const submitter = event.nativeEvent?.submitter || event.currentTarget?.querySelector?.('button[type="submit"]');
    const submitterRect = submitter?.getBoundingClientRect?.();
    if (submitterRect) {
      setRippleAt({ x: submitterRect.left + submitterRect.width / 2, y: submitterRect.top + submitterRect.height / 2 });
    }
    setSubmitting(true);
    setError("");
    try {
      if (pipelineLiveEnabled) {
        await pipelineApi.submitLead({
          type: "custom_plan",
          name,
          contact,
          company: form.company.trim(),
          site: form.site.trim(),
          comment: form.comment.trim(),
          website: form.website,
          plan: {
            articles: articleOption.articles,
            articlesLabel: articleOption.articles !== null ? articleOption.ru : "более 1000",
            sites: siteOption.id,
            sitesLabel: siteOption.ru,
            seats: seatOption.seats,
            seatsLabel: seatOption.ru,
            extras: selectedExtras.map((item) => item.ru),
            extrasIds: extras,
            total,
            perArticle,
            summary: summaryText,
          },
        });
      }
      setSubmitted(true);
      setToastOpen(true);
    } catch (reason) {
      setError(
        reason.message ||
          t(
            "Не удалось отправить заявку. Попробуйте ещё раз или напишите в Telegram.",
            "Could not send the request. Try again or message us on Telegram.",
          ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <>
    <div className="calculator-backdrop" role="presentation" ref={backdropRef} onMouseDown={close}>
      <section
        className={"calculator-dialog" + (submitted ? " is-success" : "") + (toastOpen ? " has-toast" : "")}
        role="dialog"
        aria-modal="true"
        aria-labelledby="calculator-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <span className="calculator-grabber" aria-hidden="true" />
        <button
          type="button"
          className="pricing-dialog-close"
          onClick={close}
          aria-label={t("Закрыть", "Close")}
        >
          <X size={18} />
        </button>
        <div className="calculator-scroll">
        {submitted ? (
          <div className="calculator-success">
            <span>
              <Check size={24} />
            </span>
            <small>{t("ЗАЯВКА ПРИНЯТА", "REQUEST RECEIVED")}</small>
            <h2 id="calculator-title">
              {t("Спасибо! Заявка отправлена.", "Thank you! Your request has been sent.")}
            </h2>
            <p>
              {t(
                "Мы свяжемся с вами в течение рабочего дня, уточним детали и подтвердим стоимость.",
                "We will contact you within one business day to confirm the details and final price.",
              )}
            </p>
            <div className="calculator-success-summary">
              <b>{t("Ваша конфигурация", "Your configuration")}</b>
              <span>{summaryText}</span>
              {total !== null && (
                <strong>
                  {t("Предварительно: ", "Estimated: ")}от {formatRub(total)}/{t("мес", "mo")}
                </strong>
              )}
            </div>
            <div className="calculator-success-actions">
              <a className="ghost" href="https://t.me/romrss" target="_blank" rel="noreferrer">
                {t("Написать в Telegram", "Message us on Telegram")}
              </a>
              <button type="button" className="cta" onClick={close}>
                {t("Готово", "Done")} <ArrowRight size={15} />
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="calculator-head">
              <small>{t("ТАРИФ «ПО ВЫБОРУ»", "CUSTOM PLAN")}</small>
              <h2 id="calculator-title">
                {t("Соберите тариф под свой объём", "Build a plan for your volume")}
              </h2>
              <p>
                {t(
                  "Выберите объём статей, количество сайтов и участников — стоимость пересчитается сразу. Для агентств и сетей с несколькими проектами.",
                  "Choose the article volume, number of websites and team seats — the price updates instantly. Built for agencies and multi-site networks.",
                )}
              </p>
            </div>

            <div className="calculator-layout">
              <div className="calculator-controls">
                <fieldset>
                  <legend>{t("Статей в месяц", "Articles per month")}</legend>
                  <div className="calculator-pills">
                    {calculatorArticleOptions.map((option) => (
                      <button
                        type="button"
                        key={option.id}
                        className={articleId === option.id ? "active" : ""}
                        aria-pressed={articleId === option.id}
                        onClick={() => setArticleId(option.id)}
                      >
                        {t(option.ru, option.en)}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend>{t("Сайтов в одном кабинете", "Websites in one workspace")}</legend>
                  <div className="calculator-pills">
                    {calculatorSiteOptions.map((option) => (
                      <button
                        type="button"
                        key={option.id}
                        className={siteId === option.id ? "active" : ""}
                        aria-pressed={siteId === option.id}
                        onClick={() => setSiteId(option.id)}
                      >
                        {t(option.ru, option.en)}
                        {option.price > 0 && <em>+{formatRub(option.price)}</em>}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend>{t("Участников команды", "Team seats")}</legend>
                  <div className="calculator-pills">
                    {calculatorSeatOptions.map((option) => (
                      <button
                        type="button"
                        key={option.id}
                        className={seatId === option.id ? "active" : ""}
                        aria-pressed={seatId === option.id}
                        onClick={() => setSeatId(option.id)}
                      >
                        {t(option.ru, option.en)}
                        {option.price > 0 && <em>+{formatRub(option.price)}</em>}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <fieldset>
                  <legend>{t("Дополнительные опции", "Optional add-ons")}</legend>
                  <div className="calculator-extras">
                    {calculatorExtras.map((option) => (
                      <label
                        key={option.id}
                        className={extras.includes(option.id) ? "checked" : ""}
                      >
                        <input
                          type="checkbox"
                          checked={extras.includes(option.id)}
                          onChange={() => toggleExtra(option.id)}
                        />
                        <span>{t(option.ru, option.en)}</span>
                        <b>+{formatRub(option.price)}</b>
                      </label>
                    ))}
                  </div>
                </fieldset>

                <div className="calculator-included">
                  <small>{t("ВО ВСЕ ПАКЕТЫ ВХОДИТ", "INCLUDED IN EVERY PACKAGE")}</small>
                  <ul>
                    {[
                      t("Все возможности тарифа «Масштаб»", "Everything in Scale"),
                      t("Единый пул статей на все сайты", "Shared article pool for all websites"),
                      t("Подключение WordPress, webhook и лент", "WordPress, webhook and feed connections"),
                      t("Приоритетная очередь и API", "Priority queue and API"),
                      t("Расширенные отчёты и экспорт данных", "Advanced reports and data export"),
                      t("Помощь с запуском и обучение команды", "Onboarding and team training"),
                    ].map((item) => (
                      <li key={item}>
                        <Check size={14} /> {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <aside className="calculator-summary">
                <small>{t("ПРЕДВАРИТЕЛЬНЫЙ РАСЧЁТ", "ESTIMATE")}</small>
                {total !== null ? (
                  <>
                    <strong>
                      {formatRub(total)}
                      <em>{t("/мес", "/mo")}</em>
                    </strong>
                    <span>
                      {t(`≈ ${perArticle} ₽ за статью`, `≈ ${perArticle} ₽ per article`)}
                    </span>
                  </>
                ) : (
                  <>
                    <strong className="custom">{t("Индивидуальный расчёт", "Custom quote")}</strong>
                    <span>
                      {t(
                        "Для объёмов больше 1 000 статей подготовим предложение под ваш поток.",
                        "We will prepare a proposal for volumes above 1,000 articles.",
                      )}
                    </span>
                  </>
                )}
                <ul>
                  <li>
                    <span>{t("Статьи", "Articles")}</span>
                    <b>
                      {articleOption.articles !== null
                        ? t(articleOption.ru, articleOption.en)
                        : t("более 1 000", "over 1,000")}
                    </b>
                  </li>
                  <li>
                    <span>{t("Сайты", "Websites")}</span>
                    <b>{t(siteOption.ru, siteOption.en)}</b>
                  </li>
                  <li>
                    <span>{t("Участники", "Seats")}</span>
                    <b>{t(seatOption.ru, seatOption.en)}</b>
                  </li>
                  {selectedExtras.map((option) => (
                    <li key={option.id}>
                      <span>{t(option.ru, option.en)}</span>
                      <b>+{formatRub(option.price)}</b>
                    </li>
                  ))}
                </ul>
                <p>
                  {t(
                    "Это предварительная оценка. Итоговую стоимость и условия подтвердим после получения заявки; заявка ничего не списывает.",
                    "This is a preliminary estimate. We will confirm the final price and terms after receiving your request; the request does not charge anything.",
                  )}
                </p>
              </aside>
            </div>

            <form className="calculator-form" onSubmit={submitLead}>
              <div className="calculator-form-head">
                <small>{t("ЗАЯВКА НА ТАРИФ", "REQUEST THIS PLAN")}</small>
                <b>{t("Куда отправить расчёт и договор", "Where should we send the quote")}</b>
              </div>
              {error && (
                <p className="calculator-error" role="alert">
                  <AlertCircle size={15} /> {error}
                </p>
              )}
              <div className="calculator-form-grid">
                <label>
                  <span>{t("Имя", "Name")} *</span>
                  <input
                    required
                    value={form.name}
                    autoComplete="name"
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    placeholder={t("Введите имя", "Enter your name")}
                  />
                </label>
                <label>
                  <span>{t("E-mail или Telegram", "E-mail or Telegram")} *</span>
                  <input
                    required
                    value={form.contact}
                    onChange={(event) => setForm({ ...form, contact: event.target.value })}
                    placeholder={t("E-mail или @username", "E-mail or @username")}
                  />
                </label>
                <label>
                  <span>{t("Компания", "Company")}</span>
                  <input
                    value={form.company}
                    autoComplete="organization"
                    onChange={(event) => setForm({ ...form, company: event.target.value })}
                    placeholder={t("Компания или агентство", "Company or agency")}
                  />
                </label>
                <label>
                  <span>{t("Сайт", "Website")}</span>
                  <input
                    value={form.site}
                    onChange={(event) => setForm({ ...form, site: event.target.value })}
                    placeholder="https://example.com"
                  />
                </label>
                <label className="calculator-form-wide">
                  <span>{t("Комментарий", "Comment")}</span>
                  <textarea
                    rows={2}
                    value={form.comment}
                    onChange={(event) => setForm({ ...form, comment: event.target.value })}
                    placeholder={t(
                      "Сколько проектов, сроки запуска, особые требования",
                      "Number of projects, launch timeline, special requirements",
                    )}
                  />
                </label>
                <label className="calculator-honeypot" aria-hidden="true">
                  Website
                  <input
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(event) => setForm({ ...form, website: event.target.value })}
                  />
                </label>
              </div>
              <div className="calculator-form-actions">
                <small>
                  {t(
                    "Заявка поступит команде Askwise. Ответим в течение рабочего дня; заявка не обязывает к оплате.",
                    "Your request goes to the Askwise team. We reply within one business day; the request is not binding.",
                  )}
                </small>
                <button type="submit" className="cta" disabled={submitting}>
                  {submitting ? <Loader2 size={15} className="site-spin" /> : <ArrowRight size={15} />}{" "}
                  {submitting ? t("Отправляем…", "Sending…") : t("Оставить заявку", "Send request")}
                </button>
              </div>
            </form>
          </>
        )}
        </div>
      </section>
    </div>
    {toastOpen && (
      <div className="aw-glass-toast-layer" role="status" aria-live="polite">
        {rippleAt && (
          <>
            <span className="aw-toast-ripple" style={{ left: `${rippleAt.x}px`, top: `${rippleAt.y}px` }} aria-hidden="true" />
            <span className="aw-toast-ripple is-second" style={{ left: `${rippleAt.x}px`, top: `${rippleAt.y}px` }} aria-hidden="true" />
          </>
        )}
        <div className="aw-glass-toast">
          <span className="aw-glass-toast-icon"><Check size={18} /></span>
          <div className="aw-glass-toast-copy">
            <small>{t("ЗАЯВКА ОТПРАВЛЕНА", "REQUEST SENT")}</small>
            <b>{t("Спасибо! Мы получили заявку.", "Thank you! We received your request.")}</b>
            <p>{t("Свяжемся в течение рабочего дня и подтвердим расчёт.", "We will contact you within one business day to confirm the quote.")}</p>
          </div>
          <button type="button" className="aw-glass-toast-close" onClick={() => setToastOpen(false)} aria-label={t("Закрыть уведомление", "Dismiss notification")}>
            <X size={14} />
          </button>
        </div>
      </div>
    )}
    </>
  );
}

export default function App() {
  const initialLocation = pageFromLocation();
  const [page, setPage] = useState(initialLocation.page),
    [menu, setMenu] = useState(false),
    [sessionActive, setSessionActive] = useState(() => pipelineLiveEnabled && hasAuthSession()),
    [accessChecked, setAccessChecked] = useState(!pipelineLiveEnabled);
  useEffect(() => {
    const onScroll = () =>
      document.querySelectorAll(".reveal").forEach((el) => {
        if (el.getBoundingClientRect().top < innerHeight * 0.88)
          el.classList.add("shown");
      });
    onScroll();
    addEventListener("scroll", onScroll);
    return () => removeEventListener("scroll", onScroll);
  }, [page]);
  useEffect(() => {
    const onLocationChange = () => {
      const nextLocation = pageFromLocation();
      if (pipelineLiveEnabled && nextLocation.page === "app") setAccessChecked(false);
      setPage(nextLocation.page);
      setMenu(false);
    };
    addEventListener("hashchange", onLocationChange);
    addEventListener("popstate", onLocationChange);
    return () => {
      removeEventListener("hashchange", onLocationChange);
      removeEventListener("popstate", onLocationChange);
    };
  }, []);
  useEffect(() => {
    if (!menu) return undefined;
    const panel = document.getElementById("mobile-menu");
    const previous = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel?.querySelector("button:not([disabled]), a[href]")?.focus({ preventScroll: true });
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setMenu(false);
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const items = [...panel.querySelectorAll('button:not([disabled]), a[href]')].filter(
        (el) => el.offsetParent !== null,
      );
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const desktop = window.matchMedia("(min-width: 801px)");
    const closeOnDesktop = () => {
      if (desktop.matches) setMenu(false);
    };
    window.addEventListener("keydown", onKey);
    desktop.addEventListener?.("change", closeOnDesktop);
    return () => {
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener?.("change", closeOnDesktop);
      document.body.style.overflow = previousOverflow;
      if (previous instanceof HTMLElement) previous.focus?.({ preventScroll: true });
    };
  }, [menu]);
  const go = (x) => {
    const targetUrl = urlForPage(x);
    if (window.location.pathname + window.location.hash !== targetUrl)
      window.history.pushState({}, "", targetUrl);
    if (pipelineLiveEnabled && x === "app") setAccessChecked(false);
    setPage(x);
    setMenu(false);
    scrollTo({ top: 0, behavior: "smooth" });
  };
  useEffect(() => {
    if (!pipelineLiveEnabled) return;
    let active = true;
    const sync = (value) => queueMicrotask(() => { if (active) setSessionActive(value); });
    if (!hasAuthSession()) {
      sync(false);
      return () => { active = false; };
    }
    // Sign-in / sign-up pages verify the session themselves and redirect to
    // the workspace when it is still valid.
    if (page === "login" || page === "signup") return;
    if (page === "app" || page === "onboarding" || isDemoWorkspace()) {
      sync(true);
      return () => { active = false; };
    }
    sync(true);
    pipelineApi.me().catch((error) => {
      if (!active) return;
      if (error?.status === 401) {
        clearLocalSession();
        setSessionActive(false);
      }
    });
    return () => { active = false; };
  }, [page]);
  useEffect(() => {
    if (!pipelineLiveEnabled || isDemoWorkspace() || page !== "app" || accessChecked) return;
    let active = true;
    pipelineApi.me()
      .catch(() => { if (active) go("login"); })
      .finally(() => { if (active) setAccessChecked(true); });
    return () => { active = false; };
  }, [page, accessChecked]);
  if (page === "app") return (
    <LanguageContext.Provider value={{ lang: "ru" }}>
      {(!pipelineLiveEnabled || isDemoWorkspace() || accessChecked) ? <AppShell go={go} /> : <main className="auth-page" />}
    </LanguageContext.Provider>
  );
  if (page === "login" || page === "signup") return (
    <LanguageContext.Provider value={{ lang: "ru" }}><Auth mode={page} go={go} /></LanguageContext.Provider>
  );
  const invitation = page.match(/^invite\/(.+)$/);
  if (invitation) return (
    <LanguageContext.Provider value={{ lang: "ru" }}><InvitationAcceptance token={invitation[1]} go={go} /></LanguageContext.Provider>
  );
  const passwordReset = page.match(/^reset-password\/(.+)$/);
  if (passwordReset) return (
    <LanguageContext.Provider value={{ lang: "ru" }}><PasswordReset token={passwordReset[1]} go={go} /></LanguageContext.Provider>
  );
  if (page === "onboarding") return (
    <LanguageContext.Provider value={{ lang: "ru" }}><Onboarding go={go} /></LanguageContext.Provider>
  );
  if (legalPages[page]) return (
    <LanguageContext.Provider value={{ lang: "ru" }}><LegalPage kind={page} go={go} sessionActive={sessionActive} /></LanguageContext.Provider>
  );
  const articleMatch = page.match(/^journal\/(\d+)$/);
  const article = articleMatch ? journalArticles[Number(articleMatch[1])] : null;
  const menuActiveId = page === "home"
    ? "home"
    : ["product", "how", "quality", "pricing"].includes(page)
      ? page
      : typeof page === "string" && page.startsWith("journal")
        ? "journal"
        : "";
  return (
    <LanguageContext.Provider value={{ lang: "ru" }}>
    <div className="public-theme">
      <SeoMeta page={page} />
      <a className="skip-link" href="#main-content">Перейти к содержимому</a>
      <div className="ambient a" />
      <div className="ambient b" />
      <Header go={go} setMenu={setMenu} menuOpen={menu} sessionActive={sessionActive} page={page} />
      {menu && (
        <>
          <div className="mobile-menu-backdrop" onClick={() => setMenu(false)} aria-hidden="true" />
          <div
            className="mobile-menu"
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-menu-title"
          >
            <span className="mobile-menu-grabber" aria-hidden="true" />
            <div className="mobile-menu-head">
              <b id="mobile-menu-title">Меню</b>
              <button
                type="button"
                className="mobile-menu-close"
                onClick={() => setMenu(false)}
                aria-label="Закрыть меню"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="mobile-menu-list">
              {MOBILE_MENU_ITEMS.map(([label, id, Icon]) => {
                const active = menuActiveId === id;
                return (
                  <button
                    type="button"
                    key={id}
                    className={"mobile-menu-item" + (active ? " is-active" : "")}
                    aria-current={active ? "page" : undefined}
                    onClick={() => { setMenu(false); go(id); }}
                  >
                    <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
                    <span>{label}</span>
                    {active
                      ? <span className="mobile-menu-current">Вы здесь</span>
                      : <ChevronRight size={17} aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            <div className="mobile-menu-actions">
              {sessionActive ? (
                <button type="button" className="cta" onClick={() => { setMenu(false); go("app"); }}>
                  Открыть кабинет <ArrowRight size={16} aria-hidden="true" />
                </button>
              ) : (
                <>
                  <button type="button" className="cta" onClick={() => { setMenu(false); go("signup"); }}>
                    Получить 10 статей бесплатно <ArrowRight size={16} aria-hidden="true" />
                  </button>
                  <button type="button" className="mobile-menu-login" onClick={() => { setMenu(false); go("login"); }}>
                    Войти
                  </button>
                </>
              )}
            </div>
          </div>
        </>
      )}
      {article ? (
        <div id="main-content"><JournalArticle article={article} go={go} /></div>
      ) : page === "home" ? (
        <div id="main-content"><Landing go={go} /></div>
      ) : (
        <div id="main-content"><PublicPage kind={page} go={go} /></div>
      )}
      <MobileDock page={page} go={go} hidden={menu} />
      <footer className="site-footer">
        <div className="site-footer-bg" aria-hidden="true"><i /><i /><i /></div>
        <div className="site-footer-main">
          <div className="footer-brand sf-brand">
            <Logo go={go} />
            <p>Понятный редакционный процесс для регулярного SEO-контента: от анализа ниши до проверенной статьи.</p>
            <button className="cta sf-cta" onClick={() => go(sessionActive ? "app" : "signup")}>
              {sessionActive ? "Открыть кабинет" : "Получить 10 статей бесплатно"}<ArrowRight size={15} />
            </button>
          </div>

          <nav className="footer-links sf-col" aria-label="Навигация">
            <small>НАВИГАЦИЯ</small>
            <button onClick={() => go("product")}>Продукт</button>
            <button onClick={() => go("how")}>Как это работает</button>
            <button onClick={() => go("quality")}>Качество</button>
            <button onClick={() => go("pricing")}>Тарифы</button>
            <button onClick={() => go("journal")}>Журнал</button>
          </nav>

          <nav className="footer-legal sf-col" aria-label="Документы">
            <small>ДОКУМЕНТЫ</small>
            <button onClick={() => go("privacy")}>Конфиденциальность</button>
            <button onClick={() => go("terms")}>Условия использования</button>
            <button onClick={() => go("payments")}>Правила оплаты</button>
          </nav>

          <div className="sf-support">
            <small>ПОДДЕРЖКА</small>
            <p>Ответим на вопросы о процессе, тарифах и подключении сайта.</p>
            <a className="ghost sf-support-link" href="https://t.me/romrss" target="_blank" rel="noreferrer">
              Telegram · Написать <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
        <div className="site-footer-bottom">
          <span>© 2026 Askwise</span>
          <span>Публикацию утверждает человек</span>
        </div>
      </footer>
    </div>
    </LanguageContext.Provider>
  );
}
