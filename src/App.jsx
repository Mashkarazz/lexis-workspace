import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FileCheck2,
  FileText,
  Filter,
  Globe2,
  LayoutDashboard,
  Layers3,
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
import { pipelineApi, pipelineLiveEnabled } from "./pipeline-api";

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
    eyebrow: "01 — ПРОДУКТ",
    title: "ИИ-конвейер|статей для|роста сайта.",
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
    eyebrow: "02 — КАК ЭТО РАБОТАЕТ",
    title: "От задачи бизнеса|к потоку статей.",
    lead: "Команда ИИ-агентов ведёт каждый материал по понятному маршруту: от темы и фактов до проверки. Вы видите текущий этап, результат и следующий шаг.",
  },
  quality: {
    eyebrow: "03 — КАЧЕСТВО",
    title: "Полезно людям.|Понятно поиску.",
    lead: "Регулярный выпуск не должен снижать качество. Поэтому ИИ-команда проверяет факты, ясность текста, структуру, поисковую логику и готовность материала к публикации.",
  },
  pricing: {
    eyebrow: "04 — ТАРИФЫ",
    title: "Платите за объём|готовых материалов.",
    lead: "Стоимость зависит от того, сколько статей вам нужно выпускать в месяц. Начните с первого потока и оцените, как работает система на вашей нише.",
  },
  journal: {
    eyebrow: "05 — JOURNAL",
    title: "Как создавать контент,|который находят.",
    lead: "Практичные заметки о SEO-анализе, выборе тем, контент-плане и качестве материалов для сайта.",
  },
};
const pagesEn = {
  product: { eyebrow: "01 — PRODUCT", title: "AI workflow|for SEO content|that grows your site.", lead: "Askwise helps you publish articles in series: an AI team researches topics, works with evidence, builds structure, writes the draft, and reviews it before publication. You see the entire process in one workspace.", cards: [["Topics with evidence", "Demand research shows what your audience is looking for, the questions they ask, and where your site can give a useful answer."], ["A plan instead of chaos", "Topics become a content plan: every article has a purpose, a place in the series, and links to related materials."], ["A team, not one prompt", "Specialised AI agents create and review articles in stages, so you can publish consistently without losing quality."]] },
  how: { eyebrow: "02 — HOW IT WORKS", title: "From a business goal|to a flow of articles.", lead: "An AI team takes each article through a clear path: from topic and evidence to review. You see the current stage, the outcome, and the next step." },
  quality: { eyebrow: "03 — QUALITY", title: "Useful to people.|Clear to search.", lead: "Publishing regularly should not reduce quality. That is why the AI team checks facts, clarity, structure, search logic, and publication readiness." },
  pricing: { eyebrow: "04 — PRICING", title: "Pay for the volume|of finished articles.", lead: "Pricing depends on how many articles you need to publish every month. Start with your first workflow and see how the system works for your niche." },
  journal: { eyebrow: "05 — JOURNAL", title: "How to create content|people can find.", lead: "Practical notes on SEO research, topic selection, content planning, and article quality for your site." },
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
const LanguageContext = createContext({ lang: "ru", setLang: () => {} });
const useLanguage = () => useContext(LanguageContext);
const savedLanguage = () => {
  try {
    return window.localStorage.getItem("askwise-language");
  } catch {
    return null;
  }
};
const persistLanguage = (language) => {
  try {
    window.localStorage.setItem("askwise-language", language);
  } catch {}
};

const seoPagesEn = {
  home: { title: "Askwise — AI-powered SEO content workflow for business", description: "Askwise helps businesses research topics, build content plans, and produce SEO articles with fact checking and quality control." },
  product: { title: "AI workflow for creating SEO articles — Askwise", description: "See how Askwise turns demand research into a content plan and a series of SEO articles, from evidence to pre-publication review." },
  how: { title: "How the AI content team works — Askwise", description: "Eight stages of producing an article in Askwise: topic, facts, structure, draft, visuals, validation, AI review, and publication." },
  quality: { title: "SEO article quality control — Askwise", description: "Askwise checks facts, clarity, structure, SEO fields, and internal links so articles are useful to readers and clear to search engines." },
  pricing: { title: "Askwise pricing — SEO articles for business", description: "Compare Askwise plans for producing SEO articles, from a first free article to a content workflow for teams and agencies." },
  journal: { title: "Askwise Journal — SEO, content planning, and article quality", description: "Three Askwise editorial notes on working with facts, building a content plan, and checking article quality before publication." },
  privacy: { title: "Privacy policy — Askwise", description: "Working version of the Askwise privacy policy: what data is processed and how a client workspace is protected." },
  terms: { title: "Terms of use — Askwise", description: "Working version of Askwise terms of use ahead of the final offer and legal details." },
  payments: { title: "Payment and refund policy — Askwise", description: "Working version of Askwise payment, cancellation, and refund rules before a payment provider is connected." },
};
const seoPages = {
  home: {
    title: "Askwise — ИИ-конвейер SEO-статей для бизнеса",
    description: "Askwise помогает бизнесу исследовать темы, собирать контент-план и выпускать SEO-статьи с контролем фактов и качества.",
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
  const { lang } = useLanguage();
  useEffect(() => {
    const article = page.match(/^journal\/(\d+)$/);
    const articles = lang === "en" ? journalArticlesEn : journalArticles;
    const base = article
      ? {
          title: `${articles[Number(article[1])].title} — Askwise Journal`,
          description: articles[Number(article[1])].lead,
        }
      : (lang === "en" ? seoPagesEn[page] : seoPages[page]) || (lang === "en" ? seoPagesEn.home : seoPages.home);
    const url = new URL(urlForPage(page, lang), siteOrigin).toString();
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
    document.documentElement.lang = lang === "en" ? "en" : "ru";
    const alternatePages = ["home", "product", "how", "quality", "pricing", "journal", "privacy", "terms", "payments"];
    if (alternatePages.includes(page) || article) {
      ["ru", "en"].forEach((alternateLang) => {
        let alternate = document.head.querySelector(`link[rel="alternate"][hreflang="${alternateLang}"]`);
        if (!alternate) {
          alternate = document.createElement("link");
          alternate.rel = "alternate";
          alternate.hreflang = alternateLang;
          document.head.append(alternate);
        }
        alternate.href = new URL(urlForPage(page, alternateLang), siteOrigin).toString();
      });
    }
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
      inLanguage: lang === "en" ? "en-US" : "ru-RU",
    };
    const articleIndex = article ? Number(article[1]) : -1;
    const structuredData = articleIndex >= 0
      ? [
          organization,
          {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            headline: articles[articleIndex].title,
            description: articles[articleIndex].lead,
            url,
            inLanguage: lang === "en" ? "en-US" : "ru-RU",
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
              { "@type": "ListItem", position: 1, name: lang === "en" ? "Home" : "Главная", item: siteOrigin },
              { "@type": "ListItem", position: 2, name: lang === "en" ? "Journal" : "Журнал", item: new URL(urlForPage("journal", lang), siteOrigin).toString() },
              { "@type": "ListItem", position: 3, name: articles[articleIndex].title, item: url },
            ],
          },
        ]
      : [organization, website, ...(page === "product" ? [{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          name: "Askwise",
          applicationCategory: "BusinessApplication",
          operatingSystem: "Web",
          inLanguage: lang === "en" ? "en-US" : "ru-RU",
          description: base.description,
          url,
        }] : [])];
    const script = document.createElement("script");
    script.id = schemaId;
    script.type = "application/ld+json";
    script.text = JSON.stringify(structuredData);
    document.head.append(script);
  }, [page, lang]);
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
const appTabs = new Set(["overview", "requests", "plan", "queue", "published", "agents", "reports", "subscription", "workspace"]);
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
  const language = path === "/en" || path.startsWith("/en/") ? "en" : "ru";
  const localizedPath = language === "en" ? (path.replace(/^\/en/, "") || "/") : path;
  const hash = decodeURIComponent(window.location.hash.slice(1));
  if (internalPages.includes(hash) || /^app(?:\/|$)/.test(hash) || /^invite\/.+/.test(hash) || /^reset-password\/.+/.test(hash))
    return { page: hash.startsWith("app") ? "app" : hash, lang: language };
  const match = Object.entries(publicPaths).find(([, url]) =>
    localizedPath === (url.replace(/\/+$/, "") || "/"),
  );
  if (match) return { page: match[0], lang: language };
  const articleIndex = journalSlugs.findIndex((slug) => localizedPath === `/journal/${slug}`);
  if (articleIndex >= 0) return { page: `journal/${articleIndex}`, lang: language };
  return { page: legacyPagePaths[hash] || "home", lang: language };
}
function urlForPage(page, lang = "ru") {
  const prefix = lang === "en" ? "/en" : "";
  if (publicPaths[page]) return `${prefix}${publicPaths[page]}`;
  const article = page.match(/^journal\/(\d+)$/);
  if (article && journalSlugs[Number(article[1])])
    return `${prefix}/journal/${journalSlugs[Number(article[1])]}/`;
  return `${prefix}/#${page}`;
}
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
      <span className="logo-mark">
        <i />
        <i />
        <i />
      </span>
      Askwise<span className="logo-dot">.</span>
    </button>
  );
}
function LanguageSwitcher() {
  const { lang, setLang } = useLanguage();
  return (
    <button className="lang" type="button" onClick={() => setLang(lang === "ru" ? "en" : "ru")} aria-label={lang === "ru" ? "Switch site language to English" : "Переключить сайт на русский язык"}>
      {lang === "ru" ? "EN" : "RU"}
    </button>
  );
}
function Header({ go, setMenu }) {
  const { lang } = useLanguage();
  const nav = lang === "ru"
    ? ["Продукт", "Как это работает", "Качество", "Тарифы", "Журнал"]
    : ["Product", "How it works", "Quality", "Pricing", "Journal"];
  const pagesByLanguage = ["product", "how", "quality", "pricing", "journal"];
  return (
    <header>
      <Logo go={go} />
      <nav>
        {nav.map((label, index) => <button key={label} onClick={() => go(pagesByLanguage[index])}>{label}</button>)}
      </nav>
      <div className="head-actions">
        <LanguageSwitcher />
        <button className="login" onClick={() => go("login")}>
          {lang === "ru" ? "Войти" : "Sign in"}
        </button>
        <button className="mini cta" onClick={() => go("signup")}>
          {lang === "ru" ? "Попробовать бесплатно" : "Try for free"} <ArrowRight size={14} />
        </button>
      </div>
      <button className="hamb" onClick={() => setMenu((x) => !x)}>
        <Menu />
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
  return (
    <>
      <section className="hero">
        <div className="herocopy reveal">
          <div className="eyebrow">
            <b /> {en ? "AI CONTENT TEAM" : "КОМАНДА ИИ-АГЕНТОВ ДЛЯ КОНТЕНТА"}
          </div>
          <h1>{split(en ? "SEO articles|that grow your site" : "SEO-статьи|для роста сайта")}</h1>
          <p>{en ? "Askwise helps you publish articles in series. A team of AI agents researches topics, works with evidence, builds structure, writes the draft, and checks it before publication. You see the whole process in one workspace." : "Askwise помогает выпускать статьи сериями: команда ИИ-агентов исследует темы, работает с фактами, строит структуру, пишет материал и проверяет его перед публикацией. Вы видите весь процесс в одном кабинете."}</p>
          <div className="actions">
            <button className="cta" onClick={() => go("signup")}>
              {en ? "Launch your first article workflow" : "Запустить первый поток статей"} <ArrowRight />
            </button>
            <button
              className="watch"
              onClick={() =>
                document
                  .querySelector("#flow")
                  .scrollIntoView({ behavior: "smooth" })
              }
            >
              <span>
                <Play size={15} />
              </span>
              {en ? "See how the agents work" : "Посмотреть, как работают агенты"}
            </button>
          </div>
          <small>{en ? "7 days of access · start with niche research and a content plan" : "7 дней доступа · начните с анализа ниши и контент-плана"}</small>
        </div>
        <div className="orbital">
          <div className="orbit o1" />
          <div className="orbit o2" />
          <i className="star s1" />
          <i className="star s2" />
          <div className="core">
            <div className="coretop">
              <b /> ASKWISE FLOW <span>⌁</span>
            </div>
            <div className="numbers">
              <b>01</b>
              <i />
              <b>02</b>
              <i />
              <b>03</b>
            </div>
            <div>
              Search demand.
              <br />
              <em>Useful articles.</em>
            </div>
          </div>
          <div className="float f1">
            <Search size={16} />
            <div>
              <b>{en ? "Research agent" : "Агент-исследователь"}</b>
              <span>{en ? "Demand and topics for your content plan" : "Спрос и темы для контент-плана"}</span>
            </div>
          </div>
          <div className="float f2">
            <FileCheck2 size={16} />
            <div>
              <b>{en ? "Quality control agent" : "Агент контроля качества"}</b>
              <span>{en ? "Facts · clarity · SEO" : "Факты · ясность · SEO"}</span>
            </div>
            <Check size={15} />
          </div>
        </div>
      </section>
      <section className="ticker">
        AI RESEARCH <i /> AI EDITOR <i /> AI WRITER <i /> QUALITY CHECK <i />
        HUMAN CONTROL <i /> AI RESEARCH
      </section>
      <section className="intro reveal">
        <p>{en ? "Not a text generator. An AI editorial team that turns a content plan into a manageable flow of articles." : "Не генератор текста. ИИ-редакция, которая превращает контент-план в управляемый поток статей."}</p>
        <div>
          {(en ? ["research", "editing", "drafting", "review", "control"] : ["исследование", "редактура", "текст", "проверка", "контроль"]).map((item) => <span key={item}>{item}</span>)}
        </div>
      </section>
      <section className="flow reveal" id="flow">
        <div className="section-head">
          <div>
            <small>{en ? "01 — HOW THE AI TEAM WORKS" : "01 — КАК РАБОТАЕТ ИИ-КОМАНДА"}</small>
            <h2>{split(en ? "Agents take an article|from task to outcome." : "Агенты ведут статью|от задачи до результата.")}</h2>
          </div>
          <p>{en ? "A researcher works with the topic and evidence, an editor builds the article logic, a writer prepares the draft, and quality agents review the result before publication." : "Исследователь работает с темой и фактами, редактор строит логику материала, автор готовит текст, а агенты контроля качества проверяют результат перед публикацией."}</p>
        </div>
        <StatusFlow />
        <button className="text-button" onClick={() => go("how")}>
          {en ? "See the full workflow" : "Посмотреть весь процесс"} <ArrowRight size={17} />
        </button>
      </section>
      <section className="demo reveal">
        <div className="demo-copy">
          <small>{en ? "02 — WORKSPACE" : "02 — РАБОЧЕЕ ПРОСТРАНСТВО"}</small>
          <h2>{split(en ? "Manage your article workflow|in one workspace." : "Управляйте потоком|статей в одном кабинете.")}</h2>
          <p>{en ? "Your content plan becomes a live queue: see what agents are working on, where review is needed, which comments have appeared, and what is ready to publish." : "Контент-план становится живой очередью: видно, над чем работают агенты, где нужна проверка, какие замечания появились и что уже готово к публикации."}</p>
          <button className="text-button" onClick={() => go("app")}>
            {en ? "Open workspace demo" : "Открыть демо-кабинет"} <ArrowRight size={17} />
          </button>
        </div>
        <RequestPreview go={go} />
      </section>
      <section className="agent-team reveal">
        <div className="agent-team-head">
          <small>{en ? "03 — AI EDITORIAL TEAM" : "03 — ИИ-РЕДАКЦИЯ"}</small>
          <h2>{split(en ? "Not one AI writer,|but a team for every article." : "Не один ИИ-автор,|а команда для каждой статьи.")}</h2>
          <p>{en ? "Agents hand results to one another. That means an article is not made from one random prompt: it follows an editorial route with clear roles and outcomes." : "Агенты передают результаты друг другу. Поэтому статья создаётся не одним случайным запросом, а проходит редакционный маршрут с понятными ролями и результатами."}</p>
        </div>
        <div className="agent-team-grid">
          {(en ? [
            ["01", "Research agent", "Collects facts, sources, and topic context."],
            ["02", "Editorial agent", "Builds structure and the reader’s path through the material."],
            ["03", "Writing agent", "Prepares a clear draft from evidence and approved structure."],
            ["04", "Quality agents", "Check clarity, SEO, links, and publication readiness."],
          ] : [
            ["01", "Агент-исследователь", "Собирает факты, источники и контекст темы."],
            ["02", "Агент-редактор", "Выстраивает структуру и путь читателя по материалу."],
            ["03", "Агент-автор", "Готовит понятный черновик по фактам и утверждённой структуре."],
            ["04", "Агенты качества", "Проверяют ясность, SEO, ссылки и готовность к публикации."],
          ]).map(([number, title, text]) => (
            <article key={number}>
              <span>{number}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="quality-strip reveal">
        <ShieldCheck />
        <div>
          <small>{en ? "CLEAR TO PEOPLE · USEFUL FOR SEARCH" : "ПОНЯТНО ЛЮДЯМ · ПОЛЕЗНО ДЛЯ ПОИСКА"}</small>
          <h3>{en ? "Facts · clarity · structure · SEO fields · internal links" : "Факты · ясность · структура · SEO-поля · внутренние ссылки"}</h3>
        </div>
        <button
          aria-label={en ? "Open quality page" : "Открыть страницу качества"}
          onClick={() => go("quality")}
        >
          <ArrowUpRight />
        </button>
      </section>
      <section className="quote">
        <span>“</span>
        <blockquote>
          {en ? "AI does the work." : "ИИ делает работу."}
          <br />
          {en ? "You set the " : "Вы управляете "}<em>{en ? "direction." : "направлением."}</em>
        </blockquote>
        <p>{en ? "You set the goal and add company knowledge. The AI team handles repeatable editorial stages and helps you run many articles in parallel." : "Вы задаёте цель и добавляете знания о компании. ИИ-команда берёт на себя повторяющиеся редакционные этапы и помогает вести много статей параллельно."}</p>
      </section>
      <section className="plans reveal">
        <div>
          <small>{en ? "04 — PRICING & LIMITS" : "04 — ТАРИФЫ И ЛИМИТЫ"}</small>
          <h2 className="queue-production-title">
            {en ? "Choose the pace" : "Выберите темп"}
            <br />
            {en ? "for site growth." : "для роста сайта."}
          </h2>
        </div>
        <div className="plan-cards">
          <article>
            <small>{en ? "START" : "СТАРТ"}</small>
            <strong>
              4 950 ₽ <em>{en ? "/ month" : "/ месяц"}</em>
            </strong>
            <p>
              {en ? "Up to 30 articles per month for your first regular content workflow." : "До 30 статей в месяц для первого регулярного контент-потока."}
            </p>
            <ul>
              <li>
                <Check /> {en ? "Niche SEO research" : "SEO-анализ ниши"}
              </li>
              <li>
                <Check /> {en ? "Content plan and queue" : "Контент-план и очередь"}
              </li>
              <li>
                <Check /> {en ? "Full AI-agent workflow" : "Полный цикл ИИ-агентов"}
              </li>
            </ul>
            <button className="cta" onClick={() => go("pricing")}>
              {en ? "View pricing" : "Посмотреть тарифы"} <ArrowRight />
            </button>
          </article>
          <article className="coming-plan">
            <small>{en ? "GROWTH · MOST POPULAR" : "РОСТ · ОСНОВНОЙ ВЫБОР"}</small>
            <strong>
              12 450 ₽ <em>{en ? "/ month" : "/ месяц"}</em>
            </strong>
            <p>
              {en ? "Up to 50 articles per month for steady SEO growth." : "До 50 статей в месяц для стабильного SEO-продвижения."}
            </p>
            <button className="ghost" onClick={() => go("pricing")}>
              {en ? "Compare all plans" : "Сравнить все тарифы"} <ArrowRight size={15} />
            </button>
          </article>
        </div>
      </section>
    </>
  );
}
function RequestPreview({ go }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  return (
    <div className="request-preview">
      <div className="request-top">
        <span className="status-dot" /> <small>A-0042 · {en ? "IN PROGRESS" : "В РАБОТЕ"}</small>
        <button onClick={() => go("app")}>
          <ArrowUpRight size={16} />
        </button>
      </div>
      <h3>{en ? "How to build a content strategy for a B2B team" : "Как выстроить контент-стратегию для B2B-команды"}</h3>
      <div className="request-meta">
        <span>{en ? "Guide" : "Гайд"}</span>
        <span>{en ? "Medium risk" : "Средний риск"}</span>
        <span>{en ? "updated 2 min ago" : "обновлено 2 мин назад"}</span>
      </div>
      <StatusFlow compact />
      <div className="request-bottom">
        <div>
          <small>{en ? "CURRENT STAGE" : "ТЕКУЩИЙ ЭТАП"}</small>
          <b>{en ? "Checking facts and sources" : "Проверяем факты и источники"}</b>
        </div>
        <button onClick={() => go("app")}>
          {en ? "Open request" : "Открыть заявку"} <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
function PageArt({ kind }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  if (kind === "product")
    return (
      <section className="page-art product-art reveal">
        <div className="art-kicker">{en ? "HOW THE AI EDITORIAL TEAM WORKS / 04 ROLES" : "КАК РАБОТАЕТ ИИ-РЕДАКЦИЯ / 04 РОЛИ"}</div>
        <div className="product-map">
          {(en ? ["Research the topic", "Build the structure", "Prepare the draft", "Check quality"] : [
            "Исследуем тему",
            "Строим структуру",
            "Готовим текст",
            "Проверяем качество",
          ]).map((x, i) => (
            <div key={x}>
              <span>0{i + 1}</span>
              <b>{x}</b>
              <i />
            </div>
          ))}
        </div>
        <p>{en ? "Every agent owns a stage and hands its result to the next one — turning a content plan into a series of manageable materials." : "Каждый агент отвечает за свой этап и передаёт результат следующему — так контент-план превращается в серию управляемых материалов."}</p>
      </section>
    );
  if (kind === "how")
    return (
      <section className="page-art how-art reveal">
        <div className="art-kicker">{en ? "MATERIAL ROUTE / STEP BY STEP" : "МАРШРУТ МАТЕРИАЛА / ПОШАГОВО"}</div>
        <div className="route-line">
          {(en ? ["Demand", "Topics", "Plan", "Article", "Review"] : ["Спрос", "Темы", "План", "Статья", "Проверка"]).map((x, i) => (
            <div key={x}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <b>{x}</b>
            </div>
          ))}
        </div>
        <p>{en ? "Every stage has a clear outcome, so an article moves forward after review, not by guesswork." : "На каждом этапе есть понятный результат — поэтому статья движется дальше не «на глаз», а после проверки."}</p>
      </section>
    );
  if (kind === "quality")
    return (
      <section className="page-art quality-art reveal">
        <div className="art-kicker">{en ? "PRE-PUBLICATION CONTROL" : "КОНТРОЛЬ ПЕРЕД ПУБЛИКАЦИЕЙ"}</div>
        <div className="quality-radar">
          <i />
          <i />
          <i />
          <b>
            <strong>4</strong>
            <small>{en ? "checks before release" : "проверки перед выпуском"}</small>
          </b>
        </div>
        <div>
          <span>{en ? "Facts" : "Факты"}</span>
          <span>{en ? "Structure" : "Структура"}</span>
          <span>SEO</span>
          <span>{en ? "Usefulness" : "Польза"}</span>
        </div>
      </section>
    );
  if (kind === "pricing")
    return (
      <section className="page-art pricing-art reveal">
        <div>
          <small>{en ? "TRIAL PERIOD" : "ТЕСТОВЫЙ ПЕРИОД"}</small>
          <b>07</b>
          <span>
            {en ? "days to complete" : "дней, чтобы пройти"}
            <br />
            {en ? "your first workflow cycle." : "первый цикл работы."}
          </span>
        </div>
        <aside>
          <div className="pricing-signal">
            <i />
            <i />
            <i />
          </div>
          <p>
            {en ? "Volume is based on" : "Объём — по числу"}
            <br />
            <em>{en ? "articles per month." : "статей в месяц."}</em>
          </p>
        </aside>
      </section>
    );
  return (
    <section className="page-art journal-art reveal">
      <div className="art-kicker">ИЗ РЕДАКЦИИ ASKWISE</div>
      <div className="journal-line">
        <span>Спрос</span>
        <i />
        <span>Польза</span>
        <i />
        <span>Результат</span>
      </div>
      <p>
        Короткие заметки о том, как планировать контент и делать материалы
        полезными для людей и поиска.
      </p>
    </section>
  );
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
  const articleIndex = (en ? journalArticlesEn : journalArticles).indexOf(article);
  const related = [
    { page: "product", label: en ? "AI workflow for SEO articles" : "ИИ-конвейер SEO-статей" },
    { page: articleIndex === 2 ? "quality" : "how", label: en ? (articleIndex === 2 ? "Article quality control" : "How the workflow works") : (articleIndex === 2 ? "Контроль качества материалов" : "Как работает процесс") },
    { page: "pricing", label: en ? "Askwise pricing" : "Тарифы Askwise" },
  ];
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
      <section className="article-end reveal">
        <small>ASKWISE WORKSPACE</small>
        <b>{en ? "Systematic content starts with a clear next step." : "Системный контент начинается с ясного следующего шага."}</b>
        <button className="cta" onClick={() => go("signup")}>
          {en ? "Try Askwise" : "Попробовать Askwise"} <ArrowRight />
        </button>
      </section>
      <nav className="article-related reveal" aria-label={en ? "Related Askwise pages" : "Связанные страницы Askwise"}>
        <small>{en ? "RELATED PAGES" : "СВЯЗАННЫЕ СТРАНИЦЫ"}</small>
        <div>{related.map((item) => <button key={item.page} onClick={() => go(item.page)}>{item.label} <ArrowRight size={15} /></button>)}</div>
      </nav>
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

function LegalPage({ kind, go }) {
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
      <a className="skip-link" href="#main-content">{lang === "en" ? "Skip to content" : "Перейти к содержимому"}</a>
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
    </>
  );
}

function PublicPage({ kind, go }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  let p = (en ? pagesEn : pages)[kind];
  const [activeFeature, setActiveFeature] = useState(0);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const featureDetails = [
    {
      label: "SEO-АНАЛИЗ НИШИ",
      title: "Статьи начинаются не с нейросети, а с понимания ниши.",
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
      title: "Объём растёт, а качество остаётся под контролем.",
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
  const details = {
    product: {
      label: "ЕДИНАЯ СИСТЕМА ПРОИЗВОДСТВА",
      title: "От поиска темы до готовой статьи — с понятными ролями.",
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
      title: "Сначала польза и ясность. Затем масштаб.",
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
    quality: { label: "QUALITY PRINCIPLE", title: "Usefulness and clarity first. Scale second.", items: [["01", "Demand", "A topic comes from demand research, not a random idea."], ["02", "Answer", "Structure and language help readers find a clear, complete answer quickly."], ["03", "Control", "Checks maintain the quality of every article in the series."]] },
    pricing: { label: "WHAT THE WORKFLOW INCLUDES", title: "Choose your monthly content volume.", items: [["7 days", "Trial access to see the process with your niche."], ["5 articles", "Your first series: from topic research to material review."], ["Volume", "The next plan depends on the number of articles per month."]] },
    journal: { label: "EDITORIAL PRACTICE", title: "Good content starts|with understanding the reader.", items: [["Demand", "How to choose topics your audience searches for."], ["System", "How a content plan becomes connected materials."], ["Quality", "What to check before an article goes live."]] },
  }[kind];
  const detail = (en ? featureDetailsEn : featureDetails)[activeFeature];
  const pageDetails = en ? detailsEn : details;
  const selectFeature = (i) => setActiveFeature(i);
  const onFeatureKey = (event, i) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectFeature(i);
    }
  };
  return (
    <main className={"public-page public-" + kind}>
      <section className="page-hero reveal">
        <small>{p.eyebrow}</small>
        <h1>{split(p.title)}</h1>
        <p>{p.lead}</p>
        {kind === "how" ? (
          <StatusFlow />
        ) : (
          <button className="cta" onClick={() => go("app")}>
            {en ? "Explore Askwise" : "Посмотреть Askwise"} <ArrowRight />
          </button>
        )}
        {kind === "product" && (
          <div className="agent-pulse" aria-hidden="true">
            <div className="agent-pulse-grid" />
            <div className="agent-pulse-route">
              <span>01</span><i /><span>02</span><i /><span>03</span><i /><span>04</span>
            </div>
            <div className="agent-pulse-copy">
              <small>AI EDITORIAL FLOW</small>
              <b>{en ? "Research → draft → review" : "Исследование → текст → проверка"}</b>
            </div>
          </div>
        )}
      </section>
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
                <ArrowUpRight aria-hidden="true" />
              </article>
            ))}
          </section>
          <section
            className="feature-detail reveal shown"
            id="feature-detail"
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
        </section>
      )}
      {kind === "pricing" && (
        <>
          <section className="pricing-intro reveal">
            <span>{en ? "EVERY PLAN INCLUDES NICHE SEO RESEARCH" : "ВСЕ ТАРИФЫ ВКЛЮЧАЮТ SEO-АНАЛИЗ НИШИ"}</span>
            <p>{en ? "Topics, a content plan, AI-team work, quality control, and a workspace. The limit renews monthly after access is renewed." : "Темы, контент-план, работа команды ИИ-агентов, контроль качества и личный кабинет. Лимит обновляется каждый месяц после продления."}</p>
          </section>
          <section className="pricing-cards reveal" aria-label={en ? "Askwise plans" : "Тарифы Askwise"}>
            {(en ? [
              { id: "explore", name: "Explore", price: "Free", volume: "1 free article", text: "Create a first material, experience the full route, and see whether Askwise works for you.", points: ["One article from brief to result", "Workspace access", "No card required"] },
              { id: "start", name: "Start", price: "4,950 ₽", volume: "up to 30 articles per month", text: "For launching regular SEO content for one website.", points: ["Niche SEO research", "Content plan and queue", "Full AI-agent workflow"] },
              { id: "growth", name: "Growth", price: "12,450 ₽", volume: "up to 50 articles per month", text: "For businesses that need a stable flow of materials.", points: ["Everything in Start", "Queue priority", "Article statuses and history"], featured: true },
              { id: "scale", name: "Scale", price: "24,950 ₽", volume: "up to 150 articles per month", text: "For teams and agencies managing several directions.", points: ["Everything in Growth", "Multiple content directions", "Extended team roles"] },
              { id: "custom", name: "Custom", price: "On request", volume: "from 300 articles per month", text: "For enterprise teams, agencies, and non-standard processes.", points: ["Multiple websites and projects", "Custom rules", "Integrations and support"], custom: true },
            ] : [
              { id: "explore", name: "Знакомство", price: "Бесплатно", volume: "1 статья без оплаты", text: "Чтобы создать первый материал, пройти весь путь и понять, подходит ли вам Askwise.", points: ["Одна статья от брифа до результата", "Доступ к личному кабинету", "Без привязки карты"] },
              { id: "start", name: "Старт", price: "4 950 ₽", volume: "до 30 статей в месяц", text: "Чтобы запустить регулярный SEO-контент для одного сайта.", points: ["SEO-анализ ниши", "Контент-план и очередь", "Полный цикл ИИ-агентов"] },
              { id: "growth", name: "Рост", price: "12 450 ₽", volume: "до 50 статей в месяц", text: "Для бизнеса, которому нужен стабильный поток материалов.", points: ["Всё из тарифа «Старт»", "Приоритет в очереди", "Статусы и история статей"], featured: true },
              { id: "scale", name: "Масштаб", price: "24 950 ₽", volume: "до 150 статей в месяц", text: "Для команд и агентств, которые ведут несколько направлений.", points: ["Всё из тарифа «Рост»", "Несколько контент-направлений", "Расширенные роли команды"] },
              { id: "custom", name: "Индивидуальный", price: "По запросу", volume: "от 300 статей в месяц", text: "Для корпоративных команд, агентств и нестандартных процессов.", points: ["Несколько сайтов и проектов", "Индивидуальные правила", "Интеграции и сопровождение"], custom: true },
            ]).map((plan) => (
              <article className={(plan.featured ? "featured " : "") + (plan.custom ? "custom-plan" : "")} key={plan.id}>
                {plan.featured && <b className="pricing-badge">{en ? "MOST POPULAR" : "ОСНОВНОЙ ВЫБОР"}</b>}
                <small>{plan.name.toUpperCase()}</small>
                <h2>{plan.price}<em>{plan.custom ? "" : (en ? " / month" : " / месяц")}</em></h2>
                <strong>{plan.volume}</strong>
                <p>{plan.text}</p>
                <ul>{plan.points.map((point) => <li key={point}><Check size={15} />{point}</li>)}</ul>
                <button className={plan.featured ? "cta" : "ghost"} onClick={() => setSelectedPlan(plan)}>
                  {plan.custom ? (en ? "Discuss a plan" : "Обсудить тариф") : plan.id === "explore" ? (en ? "Start for free" : "Начать бесплатно") : (en ? "Choose plan" : "Выбрать тариф")} <ArrowRight size={16} />
                </button>
              </article>
            ))}
          </section>
          <p className="pricing-note reveal">{en ? "No recurring charges: you renew access yourself each month. Card and Faster Payments System payments through YooKassa will be available after the payment flow is launched." : "Без автосписаний: вы самостоятельно продлеваете доступ каждый месяц. Оплата картой и СБП через ЮKassa будет доступна после запуска платёжного контура."}</p>
          {selectedPlan && (
            <div className="pricing-dialog-backdrop" role="presentation" onMouseDown={() => setSelectedPlan(null)}>
              <section className="pricing-dialog" role="dialog" aria-modal="true" aria-labelledby="plan-dialog-title" onMouseDown={(event) => event.stopPropagation()}>
                <button className="pricing-dialog-close" onClick={() => setSelectedPlan(null)} aria-label="Закрыть"><X size={18} /></button>
                <small>ВЫБРАН ТАРИФ</small>
                <h2 id="plan-dialog-title">{selectedPlan.name}</h2>
                <p>{selectedPlan.custom ? "Оставьте заявку — подготовим тариф под ваш объём и процессы." : selectedPlan.id === "explore" ? "Создайте аккаунт и выпустите одну статью без оплаты и без привязки карты." : `${selectedPlan.price} в месяц · ${selectedPlan.volume}.`}</p>
                {selectedPlan.id !== "explore" && <div className="payment-preview"><span>ЮKassa</span><b>Карты · СБП</b><em>Подключаем оплату</em></div>}
                <button className="cta" onClick={() => go("signup")}>Продолжить к заявке <ArrowRight /></button>
                <p className="dialog-note">{selectedPlan.id === "explore" ? "После первой статьи вы сможете выбрать платный тариф." : "Сейчас это предварительное оформление: доступ не будет списан автоматически."}</p>
              </section>
            </div>
          )}
        </>
      )}
      {kind === "journal" && (
        <section className="journal-grid reveal">
          {(en ? journalArticlesEn : journalArticles).map((article, i) => (
            <article key={article.title}>
              <small>{article.label} · {en ? "EDITORIAL PRACTICE" : "ПРАКТИКА РЕДАКЦИИ"}</small>
              <h3>{article.title}</h3>
              <button onClick={() => go("journal/" + i)}>
                {en ? "Read" : "Читать"} <ArrowRight size={15} />
              </button>
            </article>
          ))}
        </section>
      )}
      <section className="page-deep-dive reveal">
        <div className="deep-head">
          <small>{pageDetails.label}</small>
          <h2>{pageDetails.title}</h2>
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
              {en ? "Launch your first series of materials and see how the system works with topics from your niche." : "Запустите первую серию материалов и посмотрите, как система работает на темах вашей ниши."}
            </b>
          </div>
          <button className="cta" onClick={() => go("signup")}>
            {en ? "Try for free" : "Попробовать бесплатно"} <ArrowRight />
          </button>
        </div>
      </section>
      {["product", "how", "quality", "pricing"].includes(kind) && (
        <nav className="seo-page-links reveal" aria-label={en ? "Useful Askwise sections" : "Полезные разделы Askwise"}>
          <small>{en ? "CONTINUE EXPLORING ASKWISE" : "ПРОДОЛЖИТЬ ЗНАКОМСТВО С ASKWISE"}</small>
          <div>
            {kind !== "product" && <button onClick={() => go("product")}>{en ? "AI workflow for SEO articles" : "ИИ-конвейер SEO-статей"} <ArrowRight size={15} /></button>}
            {kind !== "how" && <button onClick={() => go("how")}>{en ? "How the AI team works" : "Как работает ИИ-команда"} <ArrowRight size={15} /></button>}
            {kind !== "quality" && <button onClick={() => go("quality")}>{en ? "Article quality control" : "Контроль качества статей"} <ArrowRight size={15} /></button>}
            {kind !== "pricing" && <button onClick={() => go("pricing")}>{en ? "Plans and work volume" : "Тарифы и объём работ"} <ArrowRight size={15} /></button>}
          </div>
        </nav>
      )}
    </main>
  );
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
function AppShell({ go }) {
  const { lang } = useLanguage();
  const en = lang === "en";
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
    [loading, setLoading] = useState(pipelineLiveEnabled),
    [queue, setQueue] = useState([]),
    [selected, setSelected] = useState(null),
    [liveState, setLiveState] = useState(
      pipelineLiveEnabled ? "connecting" : "offline",
    ),
    [lastSync, setLastSync] = useState(null),
    [notification, setNotification] = useState(""),
    [user, setUser] = useState(null),
    [workspace, setWorkspace] = useState(null),
    [profileOpen, setProfileOpen] = useState(false);
  const navigate = (nextTab = "overview", requestId = "", filter = "") => {
    const safeTab = appTabs.has(nextTab) ? nextTab : "overview";
    const suffix = filter ? `?filter=${encodeURIComponent(filter)}` : "";
    window.history.pushState({}, "", `#app/${safeTab}${requestId ? `/${encodeURIComponent(requestId)}` : ""}${suffix}`);
    setCreate(false);
    setSelected(null);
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
    if (!pipelineLiveEnabled) return;
    let active = true;
    let refreshing = false;
    const refresh = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const [data, queueData, account] = await Promise.all([
          pipelineApi.listRequests({ pageSize: 100 }),
          pipelineApi.listQueue(),
          pipelineApi.me(),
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
  }, [go, en]);
  const menu = [
    ["overview", LayoutDashboard, en ? "Overview" : "Обзор"],
    ["requests", FileText, en ? "Requests" : "Заявки"],
    ["plan", Layers3, en ? "Content plan" : "Контент-план"],
    ["queue", Clock3, en ? "Queue" : "Очередь"],
    ["published", Globe2, en ? "Publications" : "Публикации"],
    ["agents", Sparkles, en ? "AI agents" : "ИИ-агенты"],
    ["reports", BarChart3, en ? "Analytics" : "Аналитика"],
    ["subscription", ShieldCheck, en ? "Subscription" : "Подписка"],
    ["workspace", Users, en ? "Company & team" : "Компания и команда"],
  ];
  const addRequest = async (brief, options = {}) => {
    try {
      const result = pipelineLiveEnabled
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
      if (pipelineLiveEnabled) setLiveRequests((x) => [row, ...x]);
      else setRequests((x) => [row, ...x]);
      if (options.navigate !== false) {
        setCreate(false);
        setTab("requests");
      }
      return row;
    } catch (e) {
      throw new Error(e.message || (en ? "Could not create the request." : "Не удалось создать заявку."));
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
  const allRequests = pipelineLiveEnabled ? liveRequests : requests;
  const initials = (user?.name || (en ? "Guest" : "Гость")).split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const workspaceName = workspace?.name || user?.company || (en ? "Workspace" : "Рабочее пространство");
  const logout = async () => {
    if (pipelineLiveEnabled) await pipelineApi.logout();
    go("login");
  };
  const title = create
    ? (en ? "New material" : "Новый материал")
    : selected
      ? selected.title
      : tab === "overview"
        ? (en ? "Good morning, Maria." : "Доброе утро, Мария.")
        : menu.find((x) => x[0] === tab)?.[2];
  return (
    <main className="app-shell">
      <aside className="app-nav">
        <Logo go={go} />
        <small>WORKSPACE</small>
        {menu.map(([id, I, label]) => (
          <button
            className={tab === id && !create && !selected ? "selected" : ""}
            key={id}
            onClick={() => navigate(id)}
          >
            <I size={16} />
            {label}
            {id === "requests" && <em>{4 + allRequests.length}</em>}
          </button>
        ))}
        <div className="nav-bottom">
          {user && <div className="profile-wrap">
            <button className="profile-trigger" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen}>
              <span className="profile-avatar" aria-hidden="true">{initials}</span>
              <span><b>{user.name}</b><em>{workspaceName}</em></span>
            </button>
            {profileOpen && <div className="profile-menu">
              <div><b>{user.name}</b><small>{user.email}</small></div>
              <button onClick={() => { navigate("workspace"); setProfileOpen(false); }}><Users size={14} /> {en ? "Company & team" : "Компания и команда"}</button>
              <button onClick={() => { navigate("subscription"); setProfileOpen(false); }}><ShieldCheck size={14} /> {en ? "Subscription & limits" : "Подписка и лимиты"}</button>
              <button onClick={logout}><LogOut size={14} /> {en ? "Sign out" : "Выйти"}</button>
            </div>}
          </div>}
          <button>
            <Globe2 size={16} /> {en ? "English" : "Русский"}
          </button>
          <button onClick={() => go("home")}>← {en ? "Website" : "На сайт"}</button>
        </div>
      </aside>
      <section className="dashboard">
        <div className="dash-head">
          <div>
            <small>ASKWISE / WORKSPACE</small>
            <h1>{title}</h1>
            {pipelineLiveEnabled && (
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
          {!create && !selected && (
            <button className="cta" onClick={() => setCreate(true)}>
              <Plus size={17} /> {en ? "Create material" : "Создать материал"}
            </button>
          )}
        </div>
        {create ? (
          <NewMaterial cancel={() => setCreate(false)} submit={addRequest} />
        ) : selected ? (
          <RequestDetail request={selected} back={() => setSelected(null)} />
        ) : tab === "overview" ? (
          <Overview setTab={navigate} requests={allRequests} loading={loading} />
        ) : tab === "plan" ? (
          <ContentPlan add={addTopic} addGenerated={addGeneratedPlanItem} queue={queue.map((item) => item.slug)} />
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
          />
        ) : tab === "published" ? (
          <PublicationTracker
            requests={allRequests}
            loading={loading}
            apiError={loadError}
          />
        ) : tab === "agents" ? (
          <AgentsBoard requests={allRequests} loading={loading} />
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
      </section>
    </main>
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
          <p>{en ? `Created for ${user?.name || "your account"}. Requests, plans, and queues from other companies are never mixed here.` : `Создано для ${user?.name || "вашего аккаунта"}. Здесь не смешиваются заявки, планы и очередь других компаний.`}</p>
          {isAdmin ? <form onSubmit={saveName} className="workspace-form"><label>{en ? "Company name" : "Название компании"}<input value={name} maxLength={120} onChange={(event) => setName(event.target.value)} placeholder={en ? "For example, Askwise Studio" : "Например, Askwise Studio"} /></label><button className="ghost" disabled={busy}><span>{en ? "Save name" : "Сохранить название"}</span><ArrowRight size={15} /></button></form> : <p className="workspace-access-note">{en ? "Only the workspace administrator can change the company name." : "Название компании может изменить администратор пространства."}</p>}
        </article>
        <article className="workspace-card access-card">
          <small>{en ? "YOUR ACCESS" : "ВАШ ДОСТУП"}</small><div className="workspace-user"><span>{(user?.name || "G").slice(0, 1).toUpperCase()}</span><div><b>{user?.name}</b><em>{roleLabel[user?.role] || (en ? "Member" : "Участник")}</em></div></div>
          <ul><li><Check size={14} /> {en ? "Can view only this company’s materials" : "Видит только материалы этой компании"}</li><li><Check size={14} /> {en ? "The queue and content plan are shared by the team" : "Очередь и контент‑план общие для команды"}</li><li><Check size={14} /> {en ? "Access is managed by the administrator" : "Доступы регулирует администратор"}</li></ul>
        </article>
        <article className="workspace-card team-card">
          <div className="workspace-card-title"><div><small>{en ? "TEAM" : "КОМАНДА"}</small><h3>{isAdmin ? (en ? `${members.length || 1} member${(members.length || 1) === 1 ? "" : "s"}` : `${members.length || 1} участник${(members.length || 1) === 1 ? "" : "а"}`) : (en ? "Workspace members" : "Участники пространства")}</h3></div><Users size={19} /></div>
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
    explore: { name: "Explore", limit: 1, price: "Free", description: "One article to experience the workflow and evaluate Askwise." },
    start: { name: "Start", limit: 30, price: "4,950 ₽", description: "For one site and your first regular workflow." },
    growth: { name: "Growth", limit: 50, price: "12,450 ₽", description: "For stable monthly content production." },
    scale: { name: "Scale", limit: 150, price: "24,950 ₽", description: "For multiple directions and a larger editorial workload." },
  } : {
    explore: { name: "Знакомство", limit: 1, price: "Бесплатно", description: "Одна статья, чтобы пройти путь материала и оценить Askwise." },
    start: { name: "Старт", limit: 30, price: "4 950 ₽", description: "Для одного сайта и первого регулярного потока." },
    growth: { name: "Рост", limit: 50, price: "12 450 ₽", description: "Для стабильного выпуска материалов каждый месяц." },
    scale: { name: "Масштаб", limit: 150, price: "24 950 ₽", description: "Для нескольких направлений и большой редакционной нагрузки." },
  };
  const plan = plans[selectedPlan];
  const used = Math.min(plan.limit, selectedPlan === "explore" ? createdCount : 18 + createdCount);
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
        <p><b>{en ? "The Explore plan includes one article." : "Тариф «Знакомство» включает одну статью."}</b> {en ? "After that, you can continue on a suitable paid plan. Payments will be connected as a separate secure stage." : "После неё вы сможете продолжить работу на подходящем платном тарифе. Оплата подключится отдельным безопасным этапом."}</p>
      </section>
      <div className="subscription-grid">
        <article className="subscription-card plan-card">
          <small>{en ? "CURRENT PLAN" : "ТЕКУЩИЙ ТАРИФ"}</small>
          <div className="plan-card-title"><b>{plan.name}</b><span>{plan.price} {en ? "/ month" : "/ месяц"}</span></div>
          <p>{plan.description}</p>
          <div className="period-line"><span><i /> {en ? "Available now" : "Доступно сейчас"}</span><b>{plan.limit} {en ? (plan.limit === 1 ? "article" : "articles") : (plan.limit === 1 ? "статья" : "статей")}</b></div>
          <div className="period-line"><span><i /> {en ? "Next step" : "Следующий шаг"}</span><b>{selectedPlan === "explore" ? (en ? "Choose a plan after your first article" : "Выбрать тариф после первой статьи") : (en ? "Renew access" : "Продлить доступ")}</b></div>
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
        <div><small>{en ? "PLANS" : "ТАРИФЫ"}</small><h3>{en ? "Start with one article or choose your volume." : "Начните с одной статьи или выберите объём."}</h3></div>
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
function Overview({ setTab, requests, loading }) {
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
  return (
    <section className="control-center reveal shown">
      <div className="control-intro">
        <div>
          <small>{en ? "CONTROL CENTER" : "ПАНЕЛЬ УПРАВЛЕНИЯ"}</small>
          <h2>
            {en ? "Content operations" : "Контент-производство"}
            <br />
            <em>{en ? "in one place." : "на одной панели."}</em>
          </h2>
        </div>
        <p>
          {en ? "Follow this week’s topics, active contributors, and publications. Every article follows one route — from demand research to a publication report." : "Следите за темами недели, текущими исполнителями и публикациями. Каждая статья проходит один маршрут — от спроса до отчёта о выходе на сайт."}
        </p>
      </div>
      <div className="control-stats">
        <article className="control-stat-link" onClick={() => setTab("requests", "", "in-progress")}>
          <small>{en ? "IN PROGRESS" : "В РАБОТЕ"}</small>
          <b>{loading ? "—" : String(inWork).padStart(2, "0")}</b>
          <span>{en ? "materials in the workflow" : "материалов в конвейере"}</span>
          <button onClick={() => setTab("requests")}>
            {en ? "View articles" : "Открыть статьи"} <ArrowRight size={14} />
          </button>
        </article>
        <article className="control-stat-link" onClick={() => setTab("requests", "", "ready")}>
          <small>{en ? "READY TO PUBLISH" : "ГОТОВО К ВЫПУСКУ"}</small>
          <b>{loading ? "—" : String(ready).padStart(2, "0")}</b>
          <span>{en ? "passed every check" : "прошли все проверки"}</span>
          <button onClick={() => setTab("requests")}>
            {en ? "View articles" : "Открыть статьи"} <ArrowRight size={14} />
          </button>
        </article>
        <article>
          <small>{en ? "PUBLISHED" : "ОПУБЛИКОВАНО"}</small>
          <b>{loading ? "—" : String(published).padStart(2, "0")}</b>
          <button onClick={() => setTab("published")}>
            {en ? "View publications" : "Открыть публикации"} <ArrowRight size={14} />
          </button>
        </article>
      </div>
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
              <small>{en ? "AI AGENTS" : "ИИ-АГЕНТЫ"}</small>
              <h2>{en ? "Who is working now" : "Кто сейчас занят"}</h2>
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
            <div className="control-empty">{en ? "Agents are waiting for new topics." : "Агенты ждут новые темы."}</div>
          )}
        </section>
        <section className="control-panel week-panel">
          <div className="panel-head">
            <div>
              <small>{en ? "PLAN FOR THE WEEK" : "ПЛАН НА НЕДЕЛЮ"}</small>
              <h2>{en ? "What comes next" : "Что пойдёт дальше"}</h2>
            </div>
            <button onClick={() => setTab("plan")}>
              {en ? "Content plan" : "Контент-план"} <ArrowRight size={15} />
            </button>
          </div>
          <ol>
            <li>
              <span>01</span>
              <b>{en ? "Review topics by demand" : "Проверить темы по спросу"}</b>
              <small>{en ? "Content plan" : "Контент-план"}</small>
            </li>
            <li>
              <span>02</span>
              <b>{en ? "Start the first wave" : "Запустить первую волну"}</b>
              <small>{en ? "Queue" : "Очередь"}</small>
            </li>
            <li>
              <span>03</span>
              <b>{en ? "Review materials before release" : "Проверить материалы перед выпуском"}</b>
              <small>{en ? "Quality" : "Качество"}</small>
            </li>
          </ol>
        </section>
      </div>
      <section className="control-next">
        <div>
          <small>{en ? "NEXT STEP" : "СЛЕДУЮЩИЙ ШАГ"}</small>
          <b>
            {en ? "Add a topic from the content plan — the workflow will create a request and record its route." : <>Добавьте тему из контент-плана — конвейер создаст заявку и зафиксирует маршрут статьи.</>}
          </b>
        </div>
        <button className="cta" onClick={() => setTab("plan")}>
          {en ? "Open content plan" : "Открыть контент-план"} <ArrowRight />
        </button>
      </section>
    </section>
  );
}
function AgentsBoard({ requests, loading }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const items = requests;
  return (
    <section className="agents-page reveal shown">
      <div className="agents-head">
        <div>
          <small>{en ? "WORKFLOW MAP" : "КАРТА КОНВЕЙЕРА"}</small>
          <h2>
            {en ? "AI agents" : "ИИ-агенты"}
            <br />
            <em>{en ? "and their responsibilities." : "и их зона ответственности."}</em>
          </h2>
          <p>
            {en ? "Agents do not write in isolation: each receives the previous stage’s result and returns material for revision when a check is not passed." : "Агенты не пишут текст изолированно: каждый получает результат предыдущего этапа и возвращает материал на доработку, если проверка не пройдена."}
          </p>
        </div>
        <span className="topic-status">
          {loading ? (en ? "UPDATING" : "ОБНОВЛЯЕМ") : (en ? "STATUS ONLINE" : "СОСТОЯНИЕ ОНЛАЙН")}
        </span>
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
            <article className={isActive ? "active" : ""} key={agent.id}>
              <div className="agent-top">
                <span>{String(index + 1).padStart(2, "0")}</span>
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
              </div>
            </article>
          );
        })}
      </div>
      <section className="agent-route">
        <small>{en ? "HOW AN ARTICLE MOVES THROUGH THE SYSTEM" : "КАК СТАТЬЯ ДВИЖЕТСЯ ПО СИСТЕМЕ"}</small>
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
      setError(e.message || "Не удалось сохранить заявку.");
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
        <small>{en ? "NEW REQUEST" : "НОВАЯ ЗАЯВКА"}</small>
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
        <ChevronLeft /> {step ? "Предыдущий вопрос" : "Изменить тип заявки"}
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
              ? "Создать заявку"
              : "Продолжить"}{" "}
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}
function ContentPlan({ addGenerated }) {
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
  if (loading) return <section className="plan-loading">Загружаем контент-план…</section>;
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
    {step === 4 && <div className="volume-picker"><small>ДОСТУПНО ПО ТАРИФУ: ДО {limit} СТАТЕЙ</small><div><button onClick={() => update("articleCount", Math.max(1, form.articleCount - 1))}>−</button><b>{form.articleCount}</b><button onClick={() => update("articleCount", Math.min(limit, form.articleCount + 1))}>+</button></div><p>План — это черновик тем. Лимит расходуется, когда тема становится заявкой и отправляется в работу.</p></div>}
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
      setError(e.message || "Не удалось создать заявку из темы.");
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
          {en ? "Manage request order and statuses. The run stops for approval: publication always requires a separate confirmation." : "Управляйте порядком и статусами заявок. Запуск останавливается на согласовании: публикация всегда требует отдельного подтверждения."}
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
          {busy === "run" ? (en ? "Starting…" : "Запускаем…") : (en ? "Run next" : "Запустить следующую")} <Play />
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
  return (
    <section className="requests-page reveal shown">
      <div className="request-filter">
        <div className="search">
          <Search size={16} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={en ? "Find a request" : "Найти заявку"}
          />
        </div>
        <button className="ghost filter-trigger" onClick={() => setFilter(en ? "All" : "Все")}>
          <Filter size={15} /> {en ? "Filters" : "Фильтры"}
        </button>
        <button className="cta" onClick={create}>
          <Plus size={16} /> {en ? "New request" : "Новая заявка"}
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
      <div className="request-list">
        <div className="request-list-head">
          <span>{en ? "MATERIAL" : "МАТЕРИАЛ"}</span>
          <span>{en ? "STATUS" : "СТАТУС"}</span>
          <span>{en ? "RISK" : "РИСК"}</span>
          <span />
        </div>
        {rows.map((row) => (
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
            <span className={"risk " + row.risk}>
              {row.risk === "high"
                ? (en ? "High" : "Высокий")
                : row.risk === "medium"
                  ? (en ? "Medium" : "Средний")
                  : (en ? "Low" : "Низкий")}
            </span>
            <button>
              <ChevronRight />
            </button>
          </article>
        ))}
        {!loading && !rows.length && (
          <div className="no-results">
            {en ? "There are no requests in the secure workflow yet. Create the first one." : "В защищённом конвейере пока нет заявок. Создайте первую."}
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
          <small>{en ? "PUBLICATIONS / READ ONLY" : "ПУБЛИКАЦИИ / READ ONLY"}</small>
          <h2>
            {en ? "Published" : "Вышедшие"}
            <br />
            {en ? "materials." : "материалы."}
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
function RequestDetail({ request, back }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const [view, setView] = useState("overview"),
    [live, setLive] = useState(request.raw || null),
    [artifacts, setArtifacts] = useState(null),
    [loading, setLoading] = useState(pipelineLiveEnabled),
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
      .catch(() => setError("Не удалось загрузить актуальные данные заявки."))
      .finally(() => setLoading(false));
  }, [request]);
  useEffect(() => {
    if (!pipelineLiveEnabled) return;
    pipelineApi
      .getArtifacts(request.id)
      .then((data) => setArtifacts(data.item))
      .catch(() => setError("Не удалось загрузить артефакты заявки."));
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
      setNotice("Публикация запущена. Отчёт появится во вкладке «Публикация».");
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
        `Материал отправлен на доработку: ${ownerLabels[revisionOwner] || revisionOwner}.`,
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
        <ChevronLeft /> {en ? "Back to requests" : "К списку заявок"}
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
            <select
              value={revisionOwner}
              onChange={(event) => setRevisionOwner(event.target.value)}
            >
              {revisionOwners.map((owner) => (
                <option key={owner} value={owner}>
                  {ownerLabels[owner] || owner}
                </option>
              ))}
            </select>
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
              ["Публикационный API подключён", false],
            ].map(([x, ok]) => (
              <p key={x} className={ok ? "ok" : "pending"}>
                {ok ? <Check /> : <Clock3 />}
                {x}
                {!ok && <span>подключим при интеграции</span>}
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
    ["11:18", "Мария", "Создан бриф материала", "user", "brief.v1.json"],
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
          <p>Время: {new Date(artifact.publishedAt).toLocaleString("ru-RU")}</p>
          {artifact.url && (
            <a href={artifact.url} target="_blank" rel="noreferrer">
              Открыть опубликованный материал <ArrowUpRight size={14} />
            </a>
          )}
        </div>
        <aside>
          <small>HTTP</small>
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
                <p>{issue.owner}</p>
              </div>
            </article>
          ))}
        </div>
      )}
      <div className="api-state">
        Запуск публикации через веб‑интерфейс намеренно закрыт. Этот экран
        показывает только отчёт конвейера.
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
  const [step, setStep] = useState(0),
    [data, setData] = useState({
      name: "",
      email: "",
      password: "",
      company: "",
    }),
    [loading, setLoading] = useState(false),
    [error, setError] = useState(""),
    [forgotPassword, setForgotPassword] = useState(false),
    [recoveryEmail, setRecoveryEmail] = useState(""),
    [recoveryNotice, setRecoveryNotice] = useState("");
  const field =
    signup && step === 0
      ? ["name", en ? "What is your name?" : "Как вас зовут?", en ? "For example: Maria" : "Например: Мария"]
      : signup && step === 1
        ? ["email", en ? "Your work email" : "Ваш рабочий email", "name@company.com"]
        : signup && step === 2
          ? [
              "company",
              en ? "What is your team called?" : "Как называется ваша команда?",
              en ? "For example: Askwise Studio" : "Например: Askwise Studio",
            ]
          : !signup && step === 0
            ? ["email", en ? "Your email" : "Ваш e-mail", "name@company.com"]
            : [
                "password",
                signup ? (en ? "Create a password" : "Создайте пароль") : (en ? "Welcome back." : "С возвращением."),
                en ? "At least 12 characters" : "Не менее 12 символов",
              ];
  const final = signup ? step === 3 : step === 1;
  const continueAuth = async () => {
    if (!final) {
      setStep((x) => x + 1);
      return;
    }
    if (!pipelineLiveEnabled) {
      go(signup ? "onboarding" : "app");
      return;
    }
    setLoading(true);
    setError("");
    try {
      if (signup) {
        await pipelineApi.register(data);
        go("onboarding");
      } else {
        await pipelineApi.login(data.email, data.password);
        go("app");
      }
    } catch (e) {
      setError(
        e.status === 401
          ? (en ? "Incorrect e-mail or password." : "Неверный e-mail или пароль.")
          : e.message ||
            (en ? "Could not sign in. Check the API connection." : "Не удалось войти. Проверьте подключение к API."),
      );
    } finally {
      setLoading(false);
    }
  };
  const useLocalTestAccount = async () => {
    setLoading(true);
    setError("");
    try {
      await pipelineApi.loginWithLocalTestAccount();
      go("app");
    } catch (reason) {
      setError(reason.message || (en ? "Could not open the local test workspace." : "Не удалось открыть локальный тестовый кабинет."));
    } finally {
      setLoading(false);
    }
  };
  const requestPasswordReset = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await pipelineApi.requestPasswordReset(recoveryEmail);
      setRecoveryNotice(result.resetUrl
        ? (en ? "Your reset link is ready. Open it to set a new password." : "Ссылка подготовлена. Откройте её, чтобы задать новый пароль.")
        : result.deliveryConfigured
          ? result.message || (en ? "If this account exists, a reset link has been sent." : "Если аккаунт существует, ссылка для смены пароля уже отправлена.")
          : result.message || (en ? "Password recovery by email is temporarily unavailable. Contact your workspace administrator." : "Восстановление пароля по e-mail временно недоступно. Обратитесь к администратору рабочего пространства."));
      if (result.resetUrl) window.location.hash = result.resetUrl.split("#")[1];
    } catch (reason) {
      setError(reason.message || (en ? "Could not request a password reset." : "Не удалось запросить смену пароля."));
    } finally {
      setLoading(false);
    }
  };
  return (
    <main className="auth-page">
      <div className="auth-top">
        <Logo go={go} />
        <button onClick={() => go("home")}>← {en ? "Back to home" : "На главную"}</button>
      </div>
      <section className="auth-card">
        <div className="auth-orbit">
          <i />
          <i />
          <b>⌁</b>
        </div>
        <small>{signup ? (en ? "CREATE AN ACCOUNT" : "СОЗДАЙТЕ АККАУНТ") : "ASKWISE ACCOUNT"}</small>
        <h1>{field[1]}</h1>
        <p>
          {signup
            ? (en ? "Create an account: the Explore plan gives you one article to experience the workflow and evaluate Askwise." : "Создайте аккаунт: тариф «Знакомство» даст одну статью, чтобы пройти путь материала и оценить Askwise.")
            : pipelineLiveEnabled
              ? (en ? "Sign in to your secure Askwise workspace." : "Войдите в защищённое рабочее пространство Askwise.")
              : (en ? "Sign in to explore the workspace demo." : "Войдите, чтобы посмотреть демонстрацию рабочего пространства.")}
        </p>
        {!signup && !pipelineLiveEnabled && (
          <div className="auth-notice">
            {en ? "Demo mode · local API is not enabled yet" : "Демо-режим · локальный API ещё не включён"}
          </div>
        )}
        {signup && (
          <div className="auth-progress">
            {[0, 1, 2, 3].map((i) => (
              <i className={i <= step ? "active" : ""} key={i} />
            ))}
          </div>
        )}
        {forgotPassword ? (
          <div className="auth-recovery" role="status">
            <strong>{en ? "Password recovery" : "Восстановление пароля"}</strong>
            <p>
              {en ? "Enter your email. We will send a secure reset link when email recovery is available for this workspace." : "Укажите e-mail. Мы отправим безопасную ссылку, когда восстановление по e-mail будет подключено для этого рабочего пространства."}
            </p>
            <label>
              <span>Email</span>
              <input type="email" autoComplete="email" value={recoveryEmail} onChange={(event) => { setRecoveryEmail(event.target.value); setError(""); }} placeholder="name@company.com" />
            </label>
            <button className="cta wide" disabled={!recoveryEmail.trim() || loading} onClick={requestPasswordReset}>
              {loading ? (en ? "Preparing link…" : "Готовим ссылку…") : (en ? "Reset password" : "Восстановить пароль")} <ArrowRight />
            </button>
            {recoveryNotice && <p className="auth-notice">{recoveryNotice}</p>}
            {error && <p className="auth-error" role="alert">{error}</p>}
            {!pipelineLiveEnabled && <>
              <p className="auth-recovery-hint">{en ? "Local check: you can also open an isolated workspace without exposing credentials." : "Локальная проверка: можно также открыть изолированный кабинет без показа реквизитов."}</p>
              <button className="auth-text" disabled={loading} onClick={useLocalTestAccount}>{en ? "Open test workspace" : "Открыть тестовый кабинет"}</button>
            </>}
            <button className="auth-text" onClick={() => setForgotPassword(false)}>
              {en ? "Back to sign in" : "Вернуться ко входу"}
            </button>
          </div>
        ) : (
          <>
            <label>
              {!signup && final && (
                <span className="auth-account">{en ? "Signing in as" : "Вход для"}: <b>{data.email}</b></span>
              )}
              <span>
                {field[0] === "password"
                  ? (en ? "Password" : "Пароль")
                  : field[0] === "email"
                    ? "Email"
                    : field[0] === "company"
                      ? (en ? "Team" : "Команда")
                      : (en ? "Name" : "Имя")}
              </span>
              <input
                autoFocus
                autoComplete={
                  field[0] === "password"
                    ? "current-password"
                    : field[0] === "email"
                      ? "email"
                      : "off"
                }
                type={field[0] === "password" ? "password" : "text"}
                value={data[field[0]]}
                onChange={(e) => {
                  setError("");
                  setData((x) => ({ ...x, [field[0]]: e.target.value }));
                }}
                placeholder={field[2]}
              />
            </label>
            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}
            <button
              className="cta wide"
              disabled={!data[field[0]].trim() || loading}
              onClick={continueAuth}
            >
              {loading
                ? (en ? "Checking access…" : "Проверяем доступ…")
                : final
                  ? signup
                    ? (en ? "Create workspace" : "Создать пространство")
                    : (en ? "Continue" : "Продолжить")
                  : (en ? "Continue" : "Продолжить")}{" "}
              <ArrowRight />
            </button>
            {!signup && pipelineLiveEnabled && (
              <button className="auth-text" onClick={() => setForgotPassword(true)}>
                {en ? "Forgot password" : "Не помню пароль"}
              </button>
            )}
          </>
        )}
        <div className="auth-switch">
          {signup ? (en ? "Already have an account?" : "Уже есть аккаунт?") : (en ? "New to Askwise?" : "Впервые в Askwise?")}{" "}
          <button onClick={() => go(signup ? "login" : "signup")}>
            {signup ? (en ? "Sign in" : "Войти") : (en ? "Try for free" : "Попробовать бесплатно")}
          </button>
        </div>
      </section>
    </main>
  );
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
  return <main className="auth-page"><div className="auth-top"><Logo go={go} /><button onClick={() => go("login")}>← {en ? "Back to sign in" : "Ко входу"}</button></div><section className="auth-card"><div className="auth-orbit"><i /><i /><b>⌁</b></div><small>ASKWISE ACCOUNT</small><h1>{complete ? (en ? "Password updated." : "Пароль обновлён.") : (en ? "Set a new password." : "Задайте новый пароль.")}</h1>{complete ? <><p>{en ? "All active sessions were ended for security. Sign in with your new password." : "Все активные сессии завершены для безопасности. Войдите с новым паролем."}</p><button className="cta wide" onClick={() => go("login")}>{en ? "Go to sign in" : "Перейти ко входу"} <ArrowRight /></button></> : <form onSubmit={submit}><p>{en ? "Create a password with at least 12 characters." : "Придумайте пароль длиной не менее 12 символов."}</p><label><span>{en ? "New password" : "Новый пароль"}</span><input required minLength={12} autoFocus type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label><label><span>{en ? "Repeat password" : "Повторите пароль"}</span><input required minLength={12} type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} /></label>{error && <p className="auth-error" role="alert">{error}</p>}<button className="cta wide" disabled={loading}>{loading ? (en ? "Saving password…" : "Сохраняем пароль…") : (en ? "Save new password" : "Сохранить новый пароль")} <ArrowRight /></button></form>}</section></main>;
}
function Onboarding({ go }) {
  const { lang } = useLanguage();
  const en = lang === "en";
  const [step, setStep] = useState(0);
  const [data, setData] = useState({
    website: "", niche: "", products: "", audience: "", competitors: "",
    style: "expert", restrictions: "", objective: "leads",
  });
  const screens = en ? [
    { key: "website", title: "Let’s start with your website.", lead: "Enter the website or page this content will support. It helps build the first brief and connect future articles to your product.", label: "Website address", placeholder: "https://example.com", type: "input", optional: true },
    { key: "niche", title: "Which niche do you work in?", lead: "Describe your field in plain language. For example: voice AI agents for sales teams, dentistry, or accounting for small businesses.", label: "Niche and specialisation", placeholder: "What does your company do?", type: "textarea" },
    { key: "products", title: "What do you offer customers?", lead: "List your main products, services, or directions. Later this becomes the basis for topic clusters and internal links.", label: "Products and services", placeholder: "For example: AI agent implementation, call analytics, CRM integrations", type: "textarea" },
    { key: "audience", title: "Who are you writing for?", lead: "Describe the future reader and their task. The more precise the context, the more useful the topics and article language will be.", label: "Audience", placeholder: "For example: B2B sales leaders who need to process more leads", type: "textarea" },
    { key: "competitors", title: "Who should be included in the analysis?", lead: "Add competitors or sites your audience looks to. You can skip this and return later.", label: "Competitors and references", placeholder: "example-competitor.com, another site", type: "textarea", optional: true },
    { key: "style", title: "How should the content sound?", lead: "Choose a starting tone. At the next stage, you can add examples, terms, and editorial rules.", type: "options", options: [["expert", "Expert and calm", "Explain complex things clearly, without corporate jargon"], ["business", "Business style", "Brief, specific, and focused on the decision"], ["friendly", "Friendly and accessible", "Speak to readers in plain language"]] },
    { key: "restrictions", title: "Any important constraints?", lead: "Specify unwanted topics, prohibited promises, sensitive wording, or required brand rules. This protects content quality before the workflow starts.", label: "Constraints and editorial rules", placeholder: "For example: do not promise guaranteed results", type: "textarea", optional: true },
  ] : [
    { key: "website", title: "Начнём с вашего сайта.", lead: "Укажите адрес сайта или страницы, для которой будет работать контент. Это поможет собрать первый бриф и связать будущие статьи с вашим продуктом.", label: "Адрес сайта", placeholder: "https://example.ru", type: "input", optional: true },
    { key: "niche", title: "В какой нише вы работаете?", lead: "Опишите сферу простыми словами. Например: голосовые AI-агенты для отдела продаж, стоматология, бухгалтерия для малого бизнеса.", label: "Ниша и специализация", placeholder: "Чем занимается ваша компания?", type: "textarea" },
    { key: "products", title: "Что вы предлагаете клиентам?", lead: "Перечислите основные продукты, услуги или направления. В будущем это станет основой для тематических кластеров и внутренних ссылок.", label: "Продукты и услуги", placeholder: "Например: внедрение AI-агентов, аналитика звонков, интеграции с CRM", type: "textarea" },
    { key: "audience", title: "Для кого вы пишете?", lead: "Опишите будущего читателя и его задачу. Чем точнее контекст, тем полезнее будут темы и язык статей.", label: "Аудитория", placeholder: "Например: руководители отделов продаж в B2B-компаниях, которым нужно обработать больше заявок", type: "textarea" },
    { key: "competitors", title: "Кого стоит учитывать в анализе?", lead: "Добавьте конкурентов или сайты, на которые ориентируется ваша аудитория. Можно пропустить и вернуться к этому позже.", label: "Конкуренты и ориентиры", placeholder: "example-competitor.ru, ещё один сайт", type: "textarea", optional: true },
    { key: "style", title: "Как должен звучать контент?", lead: "Выберите исходную тональность. На следующем этапе вы сможете добавить примеры, термины и редакционные правила.", type: "options", options: [["expert", "Экспертно и спокойно", "Понятно объясняем сложное без канцелярита"], ["business", "Деловой стиль", "Коротко, предметно, с фокусом на решение"], ["friendly", "Дружелюбно и доступно", "Разговариваем с читателем на понятном языке"]] },
    { key: "restrictions", title: "Есть важные ограничения?", lead: "Укажите нежелательные темы, запрещённые обещания, чувствительные формулировки или обязательные правила бренда. Это защищает качество контента до запуска потока.", label: "Ограничения и редакционные правила", placeholder: "Например: не обещать гарантированный результат, не сравнивать с конкретными конкурентами", type: "textarea", optional: true },
  ];
  const screen = screens[step];
  const required = !screen.optional && (screen.type === "options" ? Boolean(data[screen.key]) : Boolean(data[screen.key].trim()));
  const update = (key, value) => setData((current) => ({ ...current, [key]: value }));
  const summary = en ? [
    ["Website", data.website || "Add later"], ["Niche", data.niche], ["Products", data.products],
    ["Audience", data.audience], ["Competitors", data.competitors || "Add later"],
    ["Tone", { expert: "Expert and calm", business: "Business style", friendly: "Friendly and accessible" }[data.style]],
    ["Constraints", data.restrictions || "Not specified"],
  ] : [
    ["Сайт", data.website || "Добавите позже"], ["Ниша", data.niche], ["Продукты", data.products],
    ["Аудитория", data.audience], ["Конкуренты", data.competitors || "Добавите позже"],
    ["Тональность", { expert: "Экспертно и спокойно", business: "Деловой стиль", friendly: "Дружелюбно и доступно" }[data.style]],
    ["Ограничения", data.restrictions || "Не указаны"],
  ];
  return (
    <main className="auth-page onboarding">
      <div className="auth-top">
        <Logo go={go} />
        <small>ONBOARDING · {step + 1}/{screens.length}</small>
      </div>
      {step < screens.length && <section className="onboarding-card" aria-labelledby="onboarding-title">
        <div className="onboarding-progress" aria-label={en ? `Step ${step + 1} of ${screens.length}` : `Шаг ${step + 1} из ${screens.length}`}>
          {screens.map((item, index) => <i className={index <= step ? "active" : ""} key={item.key} />)}
        </div>
        <small>{en ? "YOUR FIRST CONTENT PLAN" : "ПЕРВЫЙ КОНТЕНТ-ПЛАН"}</small>
        <h1 id="onboarding-title">{screen.title}</h1>
        <p>{screen.lead}</p>
        {screen.type === "options" ? (
          <div className="onboarding-options">
            {screen.options.map(([id, label, description]) => (
              <button className={data.style === id ? "picked" : ""} key={id} onClick={() => update("style", id)}>
                <span><b>{label}</b><em>{description}</em></span>{data.style === id && <Check />}
              </button>
            ))}
          </div>
        ) : (
          <label className="onboarding-field">
            <span>{screen.label}{screen.optional && <em>{en ? "optional" : "необязательно"}</em>}</span>
            {screen.type === "textarea" ? <textarea autoFocus value={data[screen.key]} placeholder={screen.placeholder} onChange={(event) => update(screen.key, event.target.value)} /> : <input autoFocus type="url" value={data[screen.key]} placeholder={screen.placeholder} onChange={(event) => update(screen.key, event.target.value)} />}
          </label>
        )}
        <div className="onboarding-actions">
          {step > 0 ? <button className="ghost" onClick={() => setStep((current) => current - 1)}>{en ? "Back" : "Назад"}</button> : <button className="ghost" onClick={() => go("app")}>{en ? "Skip" : "Пропустить"}</button>}
          <button
            className="cta"
            disabled={!required}
            onClick={() => step === screens.length - 1 ? setStep(screens.length) : setStep((current) => current + 1)}
          >
            {en ? "Continue" : "Продолжить"} <ArrowRight />
          </button>
        </div>
      </section>}
      {step === screens.length && (
        <section className="onboarding-card onboarding-summary">
          <small>{en ? "REVIEW THE FOUNDATION" : "ПРОВЕРЬТЕ ОСНОВУ"}</small><h1>{en ? "Your first workflow context is ready." : "Контекст для первого потока готов."}</h1>
          <p>{en ? "This is a demo summary. In the public beta, it is not stored on a server and does not create a separate company workspace." : "Это демонстрационная сводка. В публичной beta-версии она не сохраняет данные на сервере и не создаёт отдельное рабочее пространство компании."}</p>
          <dl>{summary.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <div className="onboarding-actions"><button className="ghost" onClick={() => setStep(screens.length - 1)}>{en ? "Edit" : "Изменить"}</button><button className="cta" onClick={() => go("app")}>{en ? "Open demo workspace" : "Открыть демо-кабинет"} <ArrowRight /></button></div>
        </section>
      )}
    </main>
  );
}
export default function App() {
  const initialLocation = pageFromLocation();
  const [page, setPage] = useState(initialLocation.page),
    [lang, setLangState] = useState(() => savedLanguage() || initialLocation.lang),
    [menu, setMenu] = useState(false),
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
      setLangState(nextLocation.lang);
    };
    addEventListener("hashchange", onLocationChange);
    addEventListener("popstate", onLocationChange);
    return () => {
      removeEventListener("hashchange", onLocationChange);
      removeEventListener("popstate", onLocationChange);
    };
  }, []);
  const go = (x, language = lang) => {
    const targetUrl = urlForPage(x, language);
    if (window.location.pathname + window.location.hash !== targetUrl)
      window.history.pushState({}, "", targetUrl);
    if (pipelineLiveEnabled && x === "app") setAccessChecked(false);
    setPage(x);
    setMenu(false);
    scrollTo({ top: 0, behavior: "smooth" });
  };
  const setLang = (nextLang) => {
    persistLanguage(nextLang);
    setLangState(nextLang);
    go(page, nextLang);
  };
  useEffect(() => {
    if (!pipelineLiveEnabled || page !== "app" || accessChecked) return;
    let active = true;
    pipelineApi.me()
      .catch(() => { if (active) go("login"); })
      .finally(() => { if (active) setAccessChecked(true); });
    return () => { active = false; };
  }, [page, accessChecked]);
  if (page === "app") return (
    <LanguageContext.Provider value={{ lang, setLang }}>
      {(!pipelineLiveEnabled || accessChecked) ? <AppShell go={go} /> : <main className="auth-page" />}
    </LanguageContext.Provider>
  );
  if (page === "login" || page === "signup") return (
    <LanguageContext.Provider value={{ lang, setLang }}><Auth mode={page} go={go} /></LanguageContext.Provider>
  );
  const invitation = page.match(/^invite\/(.+)$/);
  if (invitation) return (
    <LanguageContext.Provider value={{ lang, setLang }}><InvitationAcceptance token={invitation[1]} go={go} /></LanguageContext.Provider>
  );
  const passwordReset = page.match(/^reset-password\/(.+)$/);
  if (passwordReset) return (
    <LanguageContext.Provider value={{ lang, setLang }}><PasswordReset token={passwordReset[1]} go={go} /></LanguageContext.Provider>
  );
  if (page === "onboarding") return (
    <LanguageContext.Provider value={{ lang, setLang }}><Onboarding go={go} /></LanguageContext.Provider>
  );
  if (legalPages[page]) return (
    <LanguageContext.Provider value={{ lang, setLang }}><LegalPage kind={page} go={go} /></LanguageContext.Provider>
  );
  const articleMatch = page.match(/^journal\/(\d+)$/);
  const article = articleMatch
    ? (lang === "en" ? journalArticlesEn : journalArticles)[Number(articleMatch[1])]
    : null;
  return (
    <LanguageContext.Provider value={{ lang, setLang }}>
    <>
      <SeoMeta page={page} />
      <a className="skip-link" href="#main-content">{lang === "en" ? "Skip to content" : "Перейти к содержимому"}</a>
      <div className="ambient a" />
      <div className="ambient b" />
      <Header go={go} setMenu={setMenu} />
      {menu && (
        <div className="mobile-menu">
          {(lang === "en" ? ["Product", "How it works", "Quality", "Pricing", "Journal"] : ["Продукт", "Как это работает", "Качество", "Тарифы", "Журнал"]).map(
            (n, i) => (
              <button
                key={n}
                onClick={() =>
                  go(["product", "how", "quality", "pricing", "journal"][i])
                }
              >
                {n}
              </button>
            ),
          )}
          <button className="cta" onClick={() => go("signup")}>
            {lang === "en" ? "Try for free" : "Попробовать бесплатно"} <ArrowRight />
          </button>
        </div>
      )}
      {article ? (
        <div id="main-content"><JournalArticle article={article} go={go} /></div>
      ) : page === "home" ? (
        <div id="main-content"><Landing go={go} /></div>
      ) : (
        <div id="main-content"><PublicPage kind={page} go={go} /></div>
      )}
      <footer>
        <Logo go={go} />
        <div className="footer-cta">
          <small>{lang === "en" ? "CONTENT IS A MOVEMENT OF THOUGHT" : "КОНТЕНТ — ЭТО ДВИЖЕНИЕ МЫСЛИ"}</small>
          <b>
            {lang === "en" ? "Give every idea" : "Дайте идее"}
            <br />
            <em>{lang === "en" ? "a clear path." : "ясный маршрут."}</em>
          </b>
          <button onClick={() => go("signup")}>
            {lang === "en" ? "Start with Askwise" : "Начать с Askwise"} <ArrowRight size={15} />
          </button>
        </div>
        <div className="footer-links">
          <button onClick={() => go("product")}>{lang === "en" ? "Product" : "Продукт"}</button>
          <button onClick={() => go("journal")}>{lang === "en" ? "Journal" : "Журнал"}</button>
          <a href="https://t.me/askwisee" target="_blank" rel="noreferrer">Telegram</a>
        </div>
        <div className="footer-legal" aria-label={lang === "en" ? "Legal information" : "Юридическая информация"}>
          <button onClick={() => go("privacy")}>{lang === "en" ? "Privacy" : "Конфиденциальность"}</button>
          <button onClick={() => go("terms")}>{lang === "en" ? "Terms of use" : "Условия использования"}</button>
          <button onClick={() => go("payments")}>{lang === "en" ? "Payment policy" : "Правила оплаты"}</button>
        </div>
        <small>© 2026 Askwise</small>
      </footer>
    </>
    </LanguageContext.Provider>
  );
}
