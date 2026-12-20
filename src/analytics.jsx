import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  BarChart3,
  Download,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { pipelineApi, pipelineLiveEnabled } from "./pipeline-api";

const DEFAULT_TIMEZONE = "Europe/Moscow";

const MONTHS = {
  ru: {
    short: ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"],
    full: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
    nom: ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"],
  },
  en: {
    short: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    full: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    nom: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  },
};

const KIND_LABELS = {
  ru: { guide: "Гайд", compare: "Сравнение", news: "Новость", programmatic: "SEO-страница", unknown: "Материал" },
  en: { guide: "Guide", compare: "Comparison", news: "News", programmatic: "SEO page", unknown: "Article" },
};

const STATUS_LABELS = {
  ru: {
    published: "ОПУБЛИКОВАНО",
    monitoring: "НА МОНИТОРИНГЕ",
    approved: "ГОТОВО К ПУБЛИКАЦИИ",
    blocked: "ЗАБЛОКИРОВАНО",
  },
  en: {
    published: "PUBLISHED",
    monitoring: "MONITORING",
    approved: "READY TO PUBLISH",
    blocked: "BLOCKED",
  },
};

const pad2 = (value) => String(value).padStart(2, "0");
const dateKeyToUtc = (key) => {
  const [year, month, day] = String(key || "").split("-").map(Number);
  if (!year || !month || !day) return NaN;
  return Date.UTC(year, month - 1, day);
};
const utcToDateKey = (ms) => {
  const date = new Date(ms);
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
};
const addDays = (key, amount) => utcToDateKey(dateKeyToUtc(key) + amount * 86_400_000);
const weekdayMon0 = (key) => (new Date(dateKeyToUtc(key)).getUTCDay() + 6) % 7;
const dateParts = (key) => {
  const [year, month, day] = String(key || "").split("-").map(Number);
  return { year, month, day };
};
const keyInZone = (iso, timeZone, reference) => {
  const date = reference || new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: timeZone || DEFAULT_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date);
    const part = (type) => parts.find((item) => item.type === type)?.value || "";
    return `${part("year")}-${part("month")}-${part("day")}`;
  } catch {
    return utcToDateKey(date.getTime());
  }
};
const formatTime = (iso, timeZone, lang) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "ru-RU", {
      timeZone: timeZone || DEFAULT_TIMEZONE,
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  } catch {
    return "";
  }
};
const formatDateKey = (key, lang, options = {}) => {
  const { year = true, short = false } = options;
  const { year: y, month, day } = dateParts(key);
  if (!y || !month || !day) return "";
  const names = MONTHS[lang === "en" ? "en" : "ru"];
  const monthName = short ? names.short[month - 1] : names.full[month - 1];
  if (lang === "en") return `${monthName} ${day}${year ? `, ${y}` : ""}`;
  return `${day} ${monthName}${year ? ` ${y}` : ""}`;
};
const formatDateTime = (iso, timeZone, lang) => {
  const key = keyInZone(iso, timeZone);
  if (!key) return "";
  return `${formatDateKey(key, lang, { year: true })}, ${formatTime(iso, timeZone, lang)}`;
};
const formatMonthLabel = (key, lang, fullYear) => {
  const { year, month } = dateParts(key);
  const names = MONTHS[lang === "en" ? "en" : "ru"];
  return fullYear ? `${names.nom[month - 1]} ${year}` : names.short[month - 1];
};
const pluralRu = (value, forms) => {
  const abs = Math.abs(value) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (last > 1 && last < 5) return forms[1];
  if (last === 1) return forms[0];
  return forms[2];
};
const publicationWord = (count, en) =>
  en ? (count === 1 ? "publication" : "publications") : pluralRu(count, ["публикация", "публикации", "публикаций"]);
const updateWord = (count, en) =>
  en ? (count === 1 ? "update" : "updates") : pluralRu(count, ["обновление", "обновления", "обновлений"]);
const kindLabel = (type, lang) => KIND_LABELS[lang][type] || KIND_LABELS[lang].unknown;
const statusLabel = (status, lang) =>
  STATUS_LABELS[lang][status] || String(status || "").replace(/_/g, " ").toUpperCase();

function buildDemoAnalytics(now = new Date()) {
  const timezone = DEFAULT_TIMEZONE;
  const today = keyInZone(now.toISOString(), timezone, now);
  const isoAt = (daysAgo, time) => {
    const [hours, minutes] = String(time).split(":").map(Number);
    const dayMs = dateKeyToUtc(addDays(today, -daysAgo));
    return new Date(dayMs + ((hours - 3) * 60 + (minutes || 0)) * 60_000).toISOString();
  };
  const specs = [
    {
      id: "DEMO-111",
      title: "Как выбрать CRM для отдела продаж",
      cluster: "CRM для B2B",
      type: "guide",
      status: "monitoring",
      url: "https://example.ru/blog/vybor-crm",
      events: [["publish", 2, "10:30"], ["update", 1, "15:10"]],
    },
    {
      id: "DEMO-110",
      title: "Внедрение CRM: план без остановки продаж",
      cluster: "CRM для B2B",
      type: "guide",
      status: "monitoring",
      url: "https://example.ru/blog/vnedrenie-crm",
      events: [["publish", 2, "14:00"]],
    },
    {
      id: "DEMO-109",
      title: "Как автоматизировать обработку лидов в B2B",
      cluster: "Продажи",
      type: "guide",
      status: "published",
      url: "",
      events: [["publish", 0, "09:40"]],
    },
    {
      id: "DEMO-108",
      title: "Какие отчёты CRM нужны руководителю продаж",
      cluster: "Аналитика",
      type: "compare",
      status: "published",
      url: "https://example.ru/blog/otchety-crm",
      events: [["publish", 0, "11:20"]],
    },
    {
      id: "DEMO-107",
      title: "CRM и телефония: что даёт интеграция",
      cluster: "Интеграции",
      type: "guide",
      status: "monitoring",
      url: "https://example.ru/blog/crm-telefoniya",
      events: [["publish", 4, "12:15"], ["update", 2, "09:50"]],
    },
    {
      id: "DEMO-106",
      title: "Чек-лист: подготовка компании к внедрению CRM",
      cluster: "CRM для B2B",
      type: "guide",
      status: "monitoring",
      url: "https://example.ru/blog/checklist-crm",
      events: [["publish", 7, "16:05"]],
    },
    {
      id: "DEMO-105",
      title: "Сравнение CRM для малого бизнеса: 5 систем",
      cluster: "CRM для B2B",
      type: "compare",
      status: "monitoring",
      url: "https://example.ru/blog/sravnenie-crm",
      events: [["publish", 11, "10:00"], ["update", 5, "13:30"]],
    },
    {
      id: "DEMO-104",
      title: "Сколько стоит внедрение CRM в 2026 году",
      cluster: "Аналитика",
      type: "guide",
      status: "monitoring",
      url: "https://example.ru/blog/skolko-stoit-crm",
      events: [["publish", 16, "09:20"]],
    },
    {
      id: "DEMO-103",
      title: "CRM для производства: особенности выбора",
      cluster: "Отрасль",
      type: "guide",
      status: "monitoring",
      url: "https://example.ru/blog/crm-proizvodstvo",
      events: [["publish", 24, "11:45"]],
    },
    {
      id: "DEMO-102",
      title: "Ошибки при внедрении CRM и как их избежать",
      cluster: "CRM для B2B",
      type: "guide",
      status: "monitoring",
      url: "https://example.ru/blog/oshibki-crm",
      events: [["publish", 40, "10:10"], ["update", 18, "17:00"]],
    },
    {
      id: "DEMO-101",
      title: "Как считать окупаемость CRM",
      cluster: "CRM для B2B",
      type: "guide",
      status: "monitoring",
      url: "https://example.ru/blog/okupaemost-crm",
      events: [["publish", 63, "12:30"]],
    },
  ];

  const daily = new Map();
  const articles = specs.map((spec) => {
    const events = spec.events
      .map(([type, daysAgo, time]) => {
        const date = addDays(today, -daysAgo);
        const publishedAt = isoAt(daysAgo, time);
        return {
          type,
          publishedAt,
          date,
          url: spec.url,
          summary: type === "publish" ? "Публикация подтверждена конвейером." : "Материал обновлён после публикации.",
        };
      })
      .sort((a, b) => a.publishedAt.localeCompare(b.publishedAt));
    events.forEach((event) => {
      const point = daily.get(event.date) || { date: event.date, published: 0, updates: 0 };
      if (event.type === "publish") point.published += 1;
      else point.updates += 1;
      daily.set(event.date, point);
    });
    const publishes = events.filter((event) => event.type === "publish");
    const firstPublishedAt = publishes[0]?.publishedAt || events[0].publishedAt;
    const lastPublishedAt = publishes.at(-1)?.publishedAt || firstPublishedAt;
    return {
      id: spec.id,
      title: spec.title,
      url: spec.url,
      slug: spec.id.toLowerCase(),
      cluster: spec.cluster,
      type: spec.type,
      status: spec.status,
      createdAt: new Date(new Date(firstPublishedAt).getTime() - 4 * 86_400_000).toISOString(),
      updatedAt: events.at(-1).publishedAt,
      firstPublishedAt,
      lastPublishedAt,
      lastActivityAt: events.at(-1).publishedAt,
      updatesCount: events.filter((event) => event.type === "update").length,
      events,
    };
  });
  articles.sort(
    (a, b) => new Date(b.lastPublishedAt).getTime() - new Date(a.lastPublishedAt).getTime(),
  );

  const publishRecords = articles.flatMap((article) =>
    article.events
      .filter((event) => event.type === "publish")
      .map((event) => ({ articleId: article.id, event })),
  );
  const updateEvents = articles.flatMap((article) =>
    article.events.filter((event) => event.type === "update"),
  );
  const monthKey = today.slice(0, 7);
  return {
    timezone,
    generatedAt: now.toISOString(),
    summary: {
      totalPublished: articles.length,
      publishedToday: publishRecords.filter((record) => record.event.date === today).length,
      publishedLast30Days: publishRecords.filter((record) => {
        const diff = Math.round((dateKeyToUtc(today) - dateKeyToUtc(record.event.date)) / 86_400_000);
        return diff >= 0 && diff < 30;
      }).length,
      publishedThisMonth: publishRecords.filter(
        (record) => record.event.date.slice(0, 7) === monthKey,
      ).length,
      totalUpdates: updateEvents.length,
      monitoringCount: articles.filter((article) => article.status === "monitoring").length,
      withLinks: articles.filter((article) => Boolean(article.url)).length,
      lastPublishedAt:
        publishRecords
          .map((record) => record.event.publishedAt)
          .sort((a, b) => b.localeCompare(a))[0] || null,
    },
    articles,
    daily: [...daily.values()].sort((a, b) => a.date.localeCompare(b.date)),
  };
}

function buildBuckets(daily, period, grouping, today, lang) {
  const map = new Map((daily || []).map((point) => [point.date, point]));
  const dates = (daily || []).map((point) => point.date).filter(Boolean).sort();
  let end = today;
  let start;
  if (period === "all") {
    start = dates[0] || addDays(today, -29);
    if (dates.length && dates[dates.length - 1] > end) end = dates[dates.length - 1];
  } else {
    const days = Math.max(1, Number(period) || 30);
    start = addDays(today, -(days - 1));
  }
  if (!start || start > end) start = end;

  const addPoint = (bucket, dayKey) => {
    const point = map.get(dayKey);
    if (!point) return;
    bucket.published += point.published || 0;
    bucket.updates += point.updates || 0;
  };
  const buckets = [];

  if (grouping === "day") {
    for (let cursor = start; cursor <= end; cursor = addDays(cursor, 1)) {
      const bucket = {
        key: cursor,
        start: cursor,
        end: cursor,
        label: String(dateParts(cursor).day),
        fullLabel: formatDateKey(cursor, lang, { year: true }),
        published: 0,
        updates: 0,
      };
      addPoint(bucket, cursor);
      buckets.push(bucket);
    }
  } else if (grouping === "week") {
    let cursor = addDays(start, -weekdayMon0(start));
    while (cursor <= end) {
      const bucketEnd = addDays(cursor, 6);
      const shownStart = cursor < start ? start : cursor;
      const shownEnd = bucketEnd > end ? end : bucketEnd;
      const startDay = dateParts(shownStart).day;
      const endDay = dateParts(shownEnd).day;
      const bucket = {
        key: cursor,
        start: cursor,
        end: bucketEnd,
        label: startDay === endDay ? `${startDay}` : `${startDay}–${endDay}`,
        fullLabel: `${formatDateKey(shownStart, lang, { year: true })} — ${formatDateKey(shownEnd, lang, { year: true })}`,
        published: 0,
        updates: 0,
      };
      for (let dayKey = cursor; dayKey <= bucketEnd; dayKey = addDays(dayKey, 1)) {
        if (dayKey >= start && dayKey <= end) addPoint(bucket, dayKey);
      }
      buckets.push(bucket);
      cursor = addDays(cursor, 7);
    }
  } else {
    let { year, month } = dateParts(start);
    let cursor = `${year}-${pad2(month)}-01`;
    while (cursor <= end) {
      const nextYear = month === 12 ? year + 1 : year;
      const nextMonth = month === 12 ? 1 : month + 1;
      const nextCursor = `${nextYear}-${pad2(nextMonth)}-01`;
      const bucketEnd = addDays(nextCursor, -1);
      const shownStart = cursor < start ? start : cursor;
      const shownEnd = bucketEnd > end ? end : bucketEnd;
      const bucket = {
        key: cursor.slice(0, 7),
        start: cursor,
        end: bucketEnd,
        label: formatMonthLabel(cursor, lang, false),
        fullLabel: formatMonthLabel(cursor, lang, true),
        published: 0,
        updates: 0,
      };
      for (let dayKey = shownStart; dayKey <= shownEnd; dayKey = addDays(dayKey, 1)) {
        addPoint(bucket, dayKey);
      }
      buckets.push(bucket);
      cursor = nextCursor;
      year = nextYear;
      month = nextMonth;
    }
  }

  const step = buckets.length <= 12 ? 1 : Math.ceil(buckets.length / 9);
  return buckets.map((bucket, index) => ({
    ...bucket,
    total: bucket.published + bucket.updates,
    showLabel: step === 1 || index % step === 0 || index === buckets.length - 1,
  }));
}

function csvEscape(value) {
  const text = value === null || value === undefined ? "" : String(value);
  return /[";\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function exportAnalyticsCsv(articles, lang, timeZone) {
  const headers =
    lang === "en"
      ? [
          "ID",
          "Title",
          "Cluster",
          "Type",
          "Status",
          "First published (ISO)",
          "First published (local)",
          "Last activity (ISO)",
          "Last activity (local)",
          "Updates",
          "URL",
          "Slug",
          "Events",
        ]
      : [
          "ID",
          "Название",
          "Кластер",
          "Тип",
          "Статус",
          "Первая публикация (ISO)",
          "Первая публикация (местное время)",
          "Последняя активность (ISO)",
          "Последняя активность (местное время)",
          "Обновлений",
          "URL",
          "Slug",
          "События",
        ];
  const rows = articles.map((article) => {
    const publish = article.events.find((event) => event.type === "publish") || article.events[0];
    const events = article.events
      .map((event) => {
        const label = event.type === "publish" ? (lang === "en" ? "publish" : "публикация") : (lang === "en" ? "update" : "обновление");
        return `${label} ${formatDateTime(event.publishedAt, timeZone, lang)}${event.url ? ` ${event.url}` : ""}`;
      })
      .join(" | ");
    return [
      article.id,
      article.title,
      article.cluster,
      kindLabel(article.type, lang),
      statusLabel(article.status, lang),
      article.firstPublishedAt,
      formatDateTime(publish?.publishedAt || article.firstPublishedAt, timeZone, lang),
      article.lastActivityAt,
      formatDateTime(article.lastActivityAt, timeZone, lang),
      article.updatesCount,
      article.url,
      article.slug,
      events,
    ];
  });
  const csv = "\uFEFF" + [headers, ...rows].map((row) => row.map(csvEscape).join(";")).join("\r\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `askwise-analytics-${keyInZone(new Date().toISOString(), timeZone)}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
}

export default function Analytics({
  en = false,
  demoMode = false,
  apiError = "",
  refreshKey = "",
  onNavigate,
  onOpenMaterial,
  onUnauthorized,
}) {
  const lang = en ? "en" : "ru";
  const [data, setData] = useState(() => (demoMode ? buildDemoAnalytics() : null));
  const [loading, setLoading] = useState(pipelineLiveEnabled && !demoMode);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState("30");
  const [grouping, setGrouping] = useState("day");
  const [activeKey, setActiveKey] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [visibleCount, setVisibleCount] = useState(10);
  const alive = useRef(true);
  const unauthorizedRef = useRef(onUnauthorized);
  unauthorizedRef.current = onUnauthorized;

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const fetchAnalytics = async (silent = false) => {
    if (demoMode || !pipelineLiveEnabled) return;
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const result = await pipelineApi.getPublicationAnalytics();
      if (alive.current) setData(result);
    } catch (e) {
      if (!alive.current) return;
      if (e.status === 401) {
        unauthorizedRef.current?.();
        return;
      }
      setError(
        e.status === 404
          ? en
            ? "Publication analytics is not connected on the server yet. Try again a little later."
            : "Серверная часть аналитики публикаций ещё не обновлена. Попробуйте чуть позже."
          : en
            ? "Could not load publication analytics. Check the connection and try again."
            : "Не удалось загрузить аналитику публикаций. Проверьте соединение и попробуйте ещё раз.",
      );
    } finally {
      if (alive.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  };

  useEffect(() => {
    if (demoMode || !pipelineLiveEnabled) return;
    void fetchAnalytics(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demoMode]);

  const previousKey = useRef(refreshKey);
  useEffect(() => {
    if (demoMode || !pipelineLiveEnabled) return;
    if (previousKey.current === refreshKey) return;
    previousKey.current = refreshKey;
    void fetchAnalytics(Boolean(data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey, demoMode]);

  useEffect(() => {
    setVisibleCount(10);
  }, [query, statusFilter, period, grouping]);

  const timeZone = data?.timezone || DEFAULT_TIMEZONE;
  const today = data?.generatedAt
    ? keyInZone(data.generatedAt, timeZone, new Date(data.generatedAt))
    : keyInZone(new Date().toISOString(), timeZone);
  const summary = data?.summary || {
    totalPublished: 0,
    publishedToday: 0,
    publishedLast30Days: 0,
    publishedThisMonth: 0,
    totalUpdates: 0,
    monitoringCount: 0,
    withLinks: 0,
    lastPublishedAt: null,
  };
  const articles = data?.articles || [];
  const buckets = buildBuckets(data?.daily || [], period, grouping, today, lang);
  const maxTotal = buckets.reduce((max, bucket) => Math.max(max, bucket.total), 0);
  const yMax = maxTotal <= 4 ? 4 : Math.ceil(maxTotal / 4) * 4;
  const ticks = [yMax, (yMax * 3) / 4, yMax / 2, yMax / 4, 0];
  const periodPublished = buckets.reduce((total, bucket) => total + bucket.published, 0);
  const periodUpdates = buckets.reduce((total, bucket) => total + bucket.updates, 0);
  const activeBucket = buckets.find((bucket) => bucket.key === activeKey) || null;
  const historyTotal = summary.totalPublished + summary.totalUpdates;
  const listTotal = data?.articles?.length || 0;

  const normalizedQuery = query.trim().toLowerCase();
  const filteredArticles = articles.filter((article) => {
    if (statusFilter === "monitoring" && article.status !== "monitoring") return false;
    if (statusFilter === "published" && article.status === "monitoring") return false;
    if (!normalizedQuery) return true;
    return [article.title, article.id, article.cluster, article.url, article.slug, kindLabel(article.type, lang)]
      .some((value) => String(value || "").toLowerCase().includes(normalizedQuery));
  });
  const visibleArticles = filteredArticles.slice(0, visibleCount);
  const lastPublishKey = summary.lastPublishedAt ? keyInZone(summary.lastPublishedAt, timeZone) : "";
  const remainingArticles = Math.min(10, Math.max(0, filteredArticles.length - visibleArticles.length));
  const statusOptions = [
    ["all", en ? "All" : "Все"],
    ["published", en ? "Published" : "Опубликованы"],
    ["monitoring", en ? "Monitoring" : "Мониторинг"],
  ];
  const periodOptions = [
    ["7", en ? "7 days" : "7 дней"],
    ["30", en ? "30 days" : "30 дней"],
    ["90", en ? "90 days" : "90 дней"],
    ["all", en ? "All time" : "Всё время"],
  ];
  const groupingOptions = [
    ["day", en ? "Days" : "Дни"],
    ["week", en ? "Weeks" : "Недели"],
    ["month", en ? "Months" : "Месяцы"],
  ];

  const changePeriod = (value) => {
    setPeriod(value);
    setActiveKey("");
  };
  const changeGrouping = (value) => {
    setGrouping(value);
    setActiveKey("");
  };

  const chipText = demoMode
    ? en
      ? "DEMO DATA"
      : "ДЕМО-ДАННЫЕ"
    : data?.generatedAt
      ? `${en ? "UPDATED" : "ОБНОВЛЕНО"} ${formatTime(data.generatedAt, timeZone, lang)}`
      : loading
        ? en
          ? "LOADING"
          : "ЗАГРУЗКА"
        : en
          ? "OFFLINE"
          : "ОФФЛАЙН";
  const displayError = error || (data ? "" : apiError);
  const unavailableHeading =
    !pipelineLiveEnabled && !demoMode
      ? en
        ? "Analytics will appear once the workflow is connected"
        : "Аналитика появится после подключения конвейера"
      : displayError
        ? en
          ? "Could not load publication analytics"
          : "Не удалось загрузить аналитику публикаций"
        : en
          ? "Publication analytics is not available yet"
          : "Аналитика публикаций пока недоступна";
  const gridStatusClass = (status) =>
    status === "monitoring" ? "is-monitoring" : status === "published" ? "is-published" : "is-other";

  return (
    <section className="analytics-page reveal shown">
      <div className="analytics-head">
        <div>
          <span className="analytics-eyebrow">
            {en ? "PUBLICATION ANALYTICS" : "АНАЛИТИКА ПУБЛИКАЦИЙ"}
          </span>
          <h2>
            {en ? "Publishing" : "Публикации"}
            <br />
            <em>{en ? "at a glance." : "в динамике."}</em>
          </h2>
          <p>
            {en
              ? "See how many articles went live each day, when they were updated, and where to open each publication. First releases and later updates are counted separately; one workspace covers one site. Days are grouped by Moscow time."
              : "Сколько статей вышло по дням, когда они обновлялись и где открыть каждую публикацию. Первые выпуски и доработки считаются отдельно: одно рабочее пространство — один сайт. Дни сгруппированы по московскому времени."}
          </p>
        </div>
        <div className="analytics-head-side">
          <span className="analytics-status-chip">
            <i />
            {chipText}
          </span>
          <button
            type="button"
            className="analytics-refresh"
            onClick={() => void fetchAnalytics(Boolean(data))}
            disabled={demoMode || !pipelineLiveEnabled || loading || refreshing}
            title={en ? "Refresh analytics" : "Обновить аналитику"}
          >
            <RefreshCw size={14} className={loading || refreshing ? "is-spinning" : ""} />
            {en ? "Refresh" : "Обновить"}
          </button>
        </div>
      </div>

      {data && error && (
        <div className="analytics-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => void fetchAnalytics(true)}>
            {en ? "Try again" : "Повторить"}
          </button>
        </div>
      )}

      {!data && loading && (
        <div className="analytics-panel">
          <div className="analytics-skeleton">
            {en ? "Loading publication analytics…" : "Собираем аналитику публикаций…"}
          </div>
        </div>
      )}

      {!data && !loading && (
        <div className="analytics-panel">
          <div className="analytics-empty">
            <BarChart3 />
            <h3>{unavailableHeading}</h3>
            <p>
              {displayError ||
                (en
                  ? "Once the workflow connection is enabled, this tab will show publication rhythm, updates, and links to released articles."
                  : "Как только подключение к конвейеру включено, здесь появятся ритм публикаций, обновления и ссылки на вышедшие статьи.")}
            </p>
            <div className="analytics-empty-actions">
              {pipelineLiveEnabled && !demoMode && (
                <button type="button" onClick={() => void fetchAnalytics(false)}>
                  {en ? "Try again" : "Повторить"}
                </button>
              )}
              {onNavigate && (
                <button type="button" onClick={() => onNavigate("requests")}>
                  {en ? "Open materials" : "Открыть материалы"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {data && (
        <>
          <div className="analytics-kpis">
            <article className="analytics-kpi">
              <small>{en ? "TOTAL PUBLISHED" : "ВСЕГО ОПУБЛИКОВАНО"}</small>
              <b>{summary.totalPublished}</b>
              <span>
                {en
                  ? `${summary.withLinks} with links · all time`
                  : `${summary.withLinks} ${pluralRu(summary.withLinks, ["со ссылкой", "со ссылками", "со ссылками"])} · за всё время`}
              </span>
            </article>
            <article className="analytics-kpi">
              <small>{en ? "LAST 30 DAYS" : "ЗА 30 ДНЕЙ"}</small>
              <b>{summary.publishedLast30Days}</b>
              <span>
                {en
                  ? `today ${summary.publishedToday} · this month ${summary.publishedThisMonth}`
                  : `сегодня ${summary.publishedToday} · в этом месяце ${summary.publishedThisMonth}`}
              </span>
            </article>
            <article className="analytics-kpi">
              <small>{en ? "UPDATES" : "ОБНОВЛЕНИЯ"}</small>
              <b>{summary.totalUpdates}</b>
              <span>
                {en
                  ? "revisions to released articles — not new releases"
                  : "доработки вышедших статей — не новые выпуски"}
              </span>
            </article>
            <article className="analytics-kpi">
              <small>{en ? "MONITORING" : "НА МОНИТОРИНГЕ"}</small>
              <b>{summary.monitoringCount}</b>
              <span>
                {lastPublishKey
                  ? `${en ? "last release" : "последний выпуск"} ${formatDateKey(lastPublishKey, lang, { short: true, year: false })}`
                  : en
                    ? "no releases yet"
                    : "выпусков пока нет"}
              </span>
            </article>
          </div>

          {listTotal === 0 && historyTotal === 0 ? (
            <div className="analytics-panel">
              <div className="analytics-empty">
                <BarChart3 />
                <h3>{en ? "No published articles yet" : "Пока нет опубликованных статей"}</h3>
                <p>
                  {en
                    ? "As soon as the workflow publishes its first article, this tab will show KPI cards, a daily chart, and a list of releases with links. Later updates will be counted separately."
                    : "Как только конвейер опубликует первую статью, здесь появятся KPI, график по дням и реестр выпусков со ссылками. Обновления вышедших статей будут учитываться отдельно."}
                </p>
                <div className="analytics-empty-actions">
                  {onNavigate && (
                    <button type="button" onClick={() => onNavigate("requests")}>
                      {en ? "Open materials" : "Открыть материалы"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="analytics-panel">
                <div className="analytics-panel-head">
                  <div>
                    <small>{en ? "PUBLICATION DYNAMICS" : "ДИНАМИКА ПУБЛИКАЦИЙ"}</small>
                    <h3>
                      {grouping === "week"
                        ? en
                          ? "Releases and updates by week"
                          : "Публикации и обновления по неделям"
                        : grouping === "month"
                          ? en
                            ? "Releases and updates by month"
                            : "Публикации и обновления по месяцам"
                          : en
                            ? "Releases and updates by day"
                            : "Публикации и обновления по дням"}
                    </h3>
                    <p>
                      {en
                        ? "Blue bars are first publications; teal bars are updates to already published articles."
                        : "Синие столбцы — первые публикации, бирюзовые — обновления уже вышедших статей."}
                    </p>
                  </div>
                  <div className="analytics-controls">
                    <div className="analytics-seg" role="group" aria-label={en ? "Chart period" : "Период графика"}>
                      {periodOptions.map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          className={period === value ? "active" : ""}
                          aria-pressed={period === value}
                          onClick={() => changePeriod(value)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <div className="analytics-seg" role="group" aria-label={en ? "Group by" : "Группировка"}>
                      {groupingOptions.map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          className={grouping === value ? "active" : ""}
                          aria-pressed={grouping === value}
                          onClick={() => changeGrouping(value)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="analytics-chart-meta">
                  <div className="analytics-legend">
                    <span>
                      <i className="published" /> {en ? "First publications" : "Первые публикации"}
                    </span>
                    <span>
                      <i className="updates" /> {en ? "Updates" : "Обновления"}
                    </span>
                  </div>
                  <div className="analytics-chart-readout" aria-live="polite">
                    {activeBucket ? (
                      <>
                        <span>{activeBucket.fullLabel}:</span>{" "}
                        <b>
                          {activeBucket.published} {publicationWord(activeBucket.published, en)}
                        </b>
                        {activeBucket.updates > 0 && (
                          <>
                            {" · "}
                            <em>
                              {activeBucket.updates} {updateWord(activeBucket.updates, en)}
                            </em>
                          </>
                        )}
                      </>
                    ) : (
                      <>
                        {en ? "On chart:" : "На графике:"}{" "}
                        <b>
                          {periodPublished} {publicationWord(periodPublished, en)}
                        </b>
                        {" · "}
                        <em>
                          {periodUpdates} {updateWord(periodUpdates, en)}
                        </em>
                      </>
                    )}
                  </div>
                </div>

                <div className="analytics-chart" style={{ "--bar-count": buckets.length }}>
                  <div className="analytics-chart-y" aria-hidden="true">
                    {ticks.map((value, index) => (
                      <span key={index}>{Number.isInteger(value) ? value : value.toFixed(1)}</span>
                    ))}
                  </div>
                  <div className="analytics-chart-scroll">
                    <div
                      className="analytics-chart-inner"
                      data-grouping={grouping}
                      style={{ "--bar-count": buckets.length }}
                    >
                      <div className="analytics-chart-plot">
                        <div className="analytics-chart-lines" aria-hidden="true">
                          {ticks.map((_, index) => (
                            <i key={index} />
                          ))}
                        </div>
                        <div
                          className="analytics-bars"
                          role="group"
                          aria-label={en ? "Publications by period" : "Публикации по периодам"}
                        >
                          {buckets.map((bucket) => {
                            const height = Math.max(0, Math.min(100, (bucket.total / yMax) * 100));
                            const isActive = activeBucket?.key === bucket.key;
                            const ariaLabel = `${bucket.fullLabel}: ${bucket.published} ${publicationWord(bucket.published, en)}, ${bucket.updates} ${updateWord(bucket.updates, en)}`;
                            return (
                              <button
                                key={bucket.key}
                                type="button"
                                className={
                                  "analytics-bar-col" +
                                  (bucket.total > 0 ? " has-data" : "") +
                                  (isActive ? " is-active" : "")
                                }
                                tabIndex={bucket.total > 0 ? 0 : -1}
                                aria-label={ariaLabel}
                                title={ariaLabel}
                                onMouseEnter={() => setActiveKey(bucket.key)}
                                onMouseLeave={() =>
                                  setActiveKey((current) => (current === bucket.key ? "" : current))
                                }
                                onFocus={() => setActiveKey(bucket.key)}
                                onBlur={() =>
                                  setActiveKey((current) => (current === bucket.key ? "" : current))
                                }
                                onClick={() => setActiveKey(bucket.key)}
                              >
                                <span className="analytics-bar-track">
                                  {bucket.total > 0 && (
                                    <span
                                      className="analytics-bar-stack"
                                      style={{ height: `${height}%` }}
                                    >
                                      {bucket.published > 0 && (
                                        <i
                                          className="published"
                                          style={{ flexGrow: bucket.published, flexBasis: 0 }}
                                        />
                                      )}
                                      {bucket.updates > 0 && (
                                        <i
                                          className="updates"
                                          style={{ flexGrow: bucket.updates, flexBasis: 0 }}
                                        />
                                      )}
                                    </span>
                                  )}
                                </span>
                                <span
                                  className={
                                    "analytics-bar-label" + (bucket.showLabel ? "" : " is-empty")
                                  }
                                >
                                  {bucket.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {period !== "all" && periodPublished + periodUpdates === 0 && historyTotal > 0 && (
                  <div className="analytics-period-empty">
                    <span>
                      {en
                        ? `No publications or updates in the selected period. Total history: ${summary.totalPublished} ${publicationWord(summary.totalPublished, en)} and ${summary.totalUpdates} ${updateWord(summary.totalUpdates, en)}.`
                        : `За выбранный период публикаций и обновлений нет. Всего в истории: ${summary.totalPublished} ${publicationWord(summary.totalPublished, en)}, ${summary.totalUpdates} ${updateWord(summary.totalUpdates, en)}.`}
                    </span>
                    <button type="button" onClick={() => changePeriod("all")}>
                      {en ? "Show all time" : "Показать всё время"}
                    </button>
                  </div>
                )}
              </div>

              <div className="analytics-panel">
                <div className="analytics-panel-head">
                  <div>
                    <small>{en ? "PUBLICATION REGISTER" : "РЕЕСТР ПУБЛИКАЦИЙ"}</small>
                    <h3>{en ? "Published articles" : "Вышедшие статьи"}</h3>
                    <p>
                      {en
                        ? "The date column shows the first publication. Later updates are counted separately; time is Moscow time."
                        : "В колонке даты — первая публикация. Последующие обновления считаются отдельно; время — московское."}
                    </p>
                  </div>
                  <div className="analytics-list-tools">
                    <label className="analytics-search">
                      <Search size={14} />
                      <input
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={en ? "Search title, ID, cluster…" : "Поиск по названию, ID, кластеру…"}
                        aria-label={en ? "Search published articles" : "Поиск по опубликованным статьям"}
                      />
                      {query && (
                        <button
                          type="button"
                          className="analytics-search-clear"
                          onClick={() => setQuery("")}
                          aria-label={en ? "Clear search" : "Очистить поиск"}
                        >
                          <X size={13} />
                        </button>
                      )}
                    </label>
                    <div
                      className="analytics-seg analytics-status-filter"
                      role="group"
                      aria-label={en ? "Filter by status" : "Фильтр по статусу"}
                    >
                      {statusOptions.map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          className={statusFilter === value ? "active" : ""}
                          aria-pressed={statusFilter === value}
                          onClick={() => setStatusFilter(value)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="analytics-export"
                      onClick={() => exportAnalyticsCsv(filteredArticles, lang, timeZone)}
                      disabled={!filteredArticles.length}
                      title={
                        en
                          ? "Download the filtered publication register as CSV"
                          : "Скачать отфильтрованный реестр публикаций в CSV"
                      }
                    >
                      <Download size={14} /> CSV
                    </button>
                  </div>
                </div>

                <div className="analytics-table" role="table" aria-label={en ? "Published articles" : "Вышедшие статьи"}>
                  <div className="analytics-table-head" role="row">
                    <span role="columnheader">{en ? "DATE" : "ДАТА"}</span>
                    <span role="columnheader">{en ? "ARTICLE" : "СТАТЬЯ"}</span>
                    <span role="columnheader">{en ? "UPDATES" : "ОБНОВЛЕНИЯ"}</span>
                    <span role="columnheader">{en ? "STATUS" : "СТАТУС"}</span>
                    <span role="columnheader">{en ? "LINK" : "ССЫЛКА"}</span>
                  </div>
                  {visibleArticles.map((article) => {
                    const publishEvent =
                      article.events.find((event) => event.type === "publish") || article.events[0];
                    const publishDateKey =
                      publishEvent?.date || keyInZone(article.firstPublishedAt, timeZone);
                    const publishTime = formatTime(
                      publishEvent?.publishedAt || article.firstPublishedAt,
                      timeZone,
                      lang,
                    );
                    const lastUpdate = [...article.events].reverse().find((event) => event.type === "update");
                    const historyTitle = article.events
                      .map((event) => {
                        const label =
                          event.type === "publish"
                            ? en
                              ? "Published"
                              : "Публикация"
                            : en
                              ? "Updated"
                              : "Обновление";
                        return `${label}: ${formatDateTime(event.publishedAt, timeZone, lang)}`;
                      })
                      .join("\n");
                    return (
                      <div className="analytics-row" role="row" key={article.id}>
                        <div className="analytics-date" role="cell">
                          <b>{formatDateKey(publishDateKey, lang, { year: true }) || "—"}</b>
                          <small>
                            {publishTime ? `${publishTime} · ` : ""}
                            {en ? "first publish" : "первая публикация"}
                          </small>
                        </div>
                        <div className="analytics-article" role="cell">
                          <button
                            type="button"
                            className={"analytics-article-title" + (!onOpenMaterial ? " is-static" : "")}
                            onClick={() => onOpenMaterial?.(article.id)}
                            disabled={!onOpenMaterial}
                            title={en ? "Open material card" : "Открыть карточку материала"}
                          >
                            {article.title || (en ? "Untitled article" : "Статья без названия")}
                          </button>
                          <div className="analytics-article-meta">
                            <span>{article.id}</span>
                            <i />
                            <span>{article.cluster || (en ? "No cluster" : "Без кластера")}</span>
                            <i />
                            <span>{kindLabel(article.type, lang)}</span>
                          </div>
                        </div>
                        <div
                          className={"analytics-updates" + (article.updatesCount === 0 ? " is-empty" : "")}
                          role="cell"
                          title={historyTitle}
                        >
                          {article.updatesCount > 0 ? (
                            <>
                              <b>
                                {article.updatesCount} {updateWord(article.updatesCount, en)}
                              </b>
                              {lastUpdate && (
                                <small>
                                  {en ? "last " : "последнее "}
                                  {formatDateKey(lastUpdate.date || keyInZone(lastUpdate.publishedAt, timeZone), lang, {
                                    short: true,
                                    year: false,
                                  })}
                                </small>
                              )}
                            </>
                          ) : (
                            <>
                              <b>—</b>
                              <small>{en ? "no updates" : "без обновлений"}</small>
                            </>
                          )}
                        </div>
                        <div role="cell">
                          <span className={"analytics-status-pill " + gridStatusClass(article.status)}>
                            <i />
                            {statusLabel(article.status, lang)}
                          </span>
                        </div>
                        <div className="analytics-row-actions" role="cell">
                          {article.url ? (
                            <a
                              className="analytics-open-link"
                              href={article.url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              {en ? "Open article" : "Открыть статью"} <ArrowUpRight size={14} />
                            </a>
                          ) : (
                            <span className="analytics-open-link is-muted">
                              {en ? "Link pending" : "Ссылка пока не получена"}
                            </span>
                          )}
                          {onOpenMaterial && (
                            <button type="button" onClick={() => onOpenMaterial(article.id)}>
                              {en ? "Material card" : "Карточка материала"}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  {!filteredArticles.length && (
                    <div className="analytics-list-empty">
                      <b>{en ? "Nothing found" : "Ничего не найдено"}</b>
                      {en
                        ? "Try another search query or reset the status filter."
                        : "Измените поисковый запрос или сбросьте фильтр по статусу."}
                      {(query || statusFilter !== "all") && (
                        <div>
                          <button
                            type="button"
                            onClick={() => {
                              setQuery("");
                              setStatusFilter("all");
                            }}
                          >
                            {en ? "Reset filters" : "Сбросить фильтры"}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {filteredArticles.length > 0 && (
                  <div className="analytics-table-foot">
                    <span>
                      {en
                        ? `Showing ${visibleArticles.length} of ${filteredArticles.length}`
                        : `Показано ${visibleArticles.length} из ${filteredArticles.length}`}
                      {filteredArticles.length !== articles.length &&
                        (en
                          ? ` · total ${articles.length}`
                          : ` · всего ${articles.length}`)}
                    </span>
                    {remainingArticles > 0 && (
                      <button type="button" onClick={() => setVisibleCount((count) => count + 10)}>
                        {en ? `Show ${remainingArticles} more` : `Показать ещё ${remainingArticles}`}
                      </button>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </>
      )}
    </section>
  );
}
