import { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Cable,
  Check,
  CircleCheck,
  Code2,
  Copy,
  Download,
  FileJson,
  Globe2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { pipelineApi, pipelineLiveEnabled } from "./pipeline-api";

const providerInfo = {
  wordpress: {
    ru: "WordPress",
    en: "WordPress",
    icon: Globe2,
    ruDescription:
      "Плагин Askwise Publisher сам создаст или обновит запись: рубрика, статус и автор настраиваются здесь.",
    enDescription:
      "The Askwise Publisher plugin creates or updates posts for you; category, status and author are configured here.",
    ruBadge: "Плагин в комплекте",
    enBadge: "Plugin included",
  },
  webhook: {
    ru: "Свой сайт · Webhook",
    en: "Custom site · Webhook",
    icon: Code2,
    ruDescription:
      "Для сайтов на Next.js, Laravel, Django, Bitrix или через Make и Zapier. Подписанные запросы с проверкой подписи.",
    enDescription:
      "For sites on Next.js, Laravel, Django, Bitrix or via Make and Zapier. Signed requests with signature verification.",
    ruBadge: "Любая CMS",
    enBadge: "Any CMS",
  },
  feed: {
    ru: "Лента публикаций",
    en: "Publication feed",
    icon: FileJson,
    ruDescription:
      "Для статических сайтов и конструкторов: защищённая JSON-лента опубликованных статей для сборки или cron-задачи.",
    enDescription:
      "For static sites and website builders: a protected JSON feed of published articles for builds or cron jobs.",
    ruBadge: "Без входящих запросов",
    enBadge: "No inbound endpoint",
  },
};

const providerNames = {
  wordpress: { ru: "WordPress", en: "WordPress" },
  webhook: { ru: "Webhook", en: "Webhook" },
  feed: { ru: "Лента публикаций", en: "Publication feed" },
};

const statusLabels = {
  connected: { ru: "Подключено", en: "Connected" },
  pending: { ru: "Ждёт проверки", en: "Pending check" },
  error: { ru: "Ошибка подключения", en: "Connection error" },
};

const emptyForm = {
  name: "",
  siteUrl: "",
  endpointUrl: "",
  postStatus: "publish",
  category: "",
  authorName: "",
};

function text(en, ru, enText) {
  return en ? enText : ru;
}

function formatDateTime(value, en) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(en ? "en-US" : "ru-RU", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function displayHost(url) {
  return String(url || "").replace(/^https?:\/\//i, "").replace(/\/+$/, "");
}

async function copyValue(value) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = value;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.append(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

function CopyField({ label, value, hint, en, masked = false }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  const copy = async () => {
    const ok = await copyValue(value);
    setCopied(ok);
    setFailed(!ok);
    if (ok) {
      window.setTimeout(() => setCopied(false), 1800);
    }
  };
  const shown =
    masked && !copied ? "•".repeat(Math.max(12, value.length - 4)) + value.slice(-4) : value;
  return (
    <label className="site-copy-field">
      <span>{label}</span>
      <div>
        <input
          readOnly
          value={shown}
          onFocus={(event) => event.target.select()}
          spellCheck="false"
          aria-label={label}
        />
        <button type="button" className="ghost" onClick={copy}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied
            ? text(en, "Скопировано", "Copied")
            : failed
              ? text(en, "Выделите вручную", "Select manually")
              : text(en, "Копировать", "Copy")}
        </button>
      </div>
      {hint && <small>{hint}</small>}
    </label>
  );
}

export default function SiteIntegration({ data, loading, en, demoMode, onChange, refresh }) {
  const live = pipelineLiveEnabled && !demoMode;
  const [editing, setEditing] = useState(false);
  const [provider, setProvider] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState({ text: "", kind: "ok" });
  const [credentials, setCredentials] = useState(null);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [rotateOpen, setRotateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [rotating, setRotating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [busyError, setBusyError] = useState("");
  const [loadingRetry, setLoadingRetry] = useState(false);

  const integration = data?.integration || null;
  const deliveries = data?.deliveries || [];
  const canManage = Boolean(data?.canManage);
  const legacyPublishing = Boolean(data?.legacyPublishing);

  const setMessage = (value, kind = "ok") => setNotice({ text: value, kind });

  const updateIntegration = (nextIntegration) => {
    if (!data) return;
    onChange({ ...data, integration: nextIntegration });
  };

  const reload = async () => {
    setLoadingRetry(true);
    try {
      await refresh?.();
    } finally {
      setLoadingRetry(false);
    }
  };

  const startEdit = (current) => {
    setEditing(true);
    setProvider(current.provider);
    setCredentials(null);
    setForm({
      name: current.name || "",
      siteUrl: current.siteUrl || "",
      endpointUrl: current.endpointUrl || "",
      postStatus: current.postStatus || "publish",
      category: current.category || "",
      authorName: current.authorName || "",
    });
    setFormError("");
    setBusyError("");
    setTestResult(null);
    setRotateOpen(false);
    setDeleteOpen(false);
  };

  const cancelEdit = () => {
    setEditing(false);
    setProvider(null);
    setFormError("");
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!provider) {
      setFormError(text(en, "Сначала выберите способ подключения.", "Choose a connection method first."));
      return;
    }
    if (!form.siteUrl.trim()) {
      setFormError(text(en, "Укажите адрес сайта.", "Enter your website address."));
      return;
    }
    if (provider === "webhook" && !form.endpointUrl.trim()) {
      setFormError(text(en, "Укажите URL приёмника webhook.", "Enter the webhook receiver URL."));
      return;
    }
    setSaving(true);
    setFormError("");
    setBusyError("");
    try {
      const result = await pipelineApi.saveSiteIntegration({
        provider,
        name: form.name.trim(),
        siteUrl: form.siteUrl.trim(),
        endpointUrl: provider === "webhook" ? form.endpointUrl.trim() : undefined,
        postStatus: provider === "wordpress" ? form.postStatus : "publish",
        category: provider === "wordpress" ? form.category.trim() : "",
        authorName: provider === "wordpress" ? form.authorName.trim() : "",
      });
      updateIntegration(result.integration);
      setCredentials(result.credentials || null);
      setEditing(false);
      setProvider(null);
      setTestResult(null);
      // If an edit keeps the existing secret, the previous one-time panel is
      // no longer relevant; a new one appears only when credentials changed.
      if (result.credentials) {
        setMessage(
          text(
            en,
            "Сайт подключён. Сохраните данные подключения — они показываются только сейчас.",
            "Website connected. Save the connection details — they are shown only now.",
          ),
        );
      } else {
        setMessage(text(en, "Настройки подключения сохранены.", "Connection settings saved."));
      }
      await refresh?.();
    } catch (error) {
      setFormError(
        error.message ||
          text(en, "Не удалось сохранить подключение.", "Could not save the connection."),
      );
    } finally {
      setSaving(false);
    }
  };

  const testConnection = async () => {
    setTesting(true);
    setBusyError("");
    setTestResult(null);
    try {
      const result = await pipelineApi.testSiteIntegration();
      setTestResult({ ok: result.ok, summary: result.summary });
      if (result.integration) updateIntegration(result.integration);
      if (result.ok) {
        setMessage(
          text(en, "Соединение проверено — сайт доступен.", "Connection checked — the site is reachable."),
        );
      } else {
        setMessage(
          text(
            en,
            "Проверка не прошла. Посмотрите причину ниже и исправьте настройки.",
            "The check failed. See the reason below and fix the settings.",
          ),
          "error",
        );
      }
      await refresh?.();
    } catch (error) {
      setTestResult({
        ok: false,
        summary:
          error.message ||
          text(en, "Не удалось проверить соединение.", "Could not test the connection."),
      });
    } finally {
      setTesting(false);
    }
  };

  const rotateSecret = async () => {
    setRotating(true);
    setBusyError("");
    try {
      const result = await pipelineApi.rotateSiteIntegrationSecret();
      updateIntegration(result.integration);
      setCredentials(result.credentials || null);
      setRotateOpen(false);
      setTestResult(null);
      setMessage(
        text(
          en,
          "Новый токен выпущен. Старые данные подключения больше не действуют.",
          "A new secret has been issued. The previous connection details no longer work.",
        ),
      );
      await refresh?.();
    } catch (error) {
      setBusyError(
        error.message ||
          text(en, "Не удалось сменить токен.", "Could not rotate the secret."),
      );
    } finally {
      setRotating(false);
    }
  };

  const disconnect = async () => {
    setDeleting(true);
    setBusyError("");
    try {
      await pipelineApi.deleteSiteIntegration();
      onChange({ ...(data || {}), integration: null, deliveries: [] });
      setCredentials(null);
      setDeleteOpen(false);
      setEditing(false);
      setProvider(null);
      setTestResult(null);
      setMessage(
        text(
          en,
          "Сайт отключён. Материалы больше не отправляются на него до нового подключения.",
          "The website is disconnected. Materials will not be sent to it until you connect a site again.",
        ),
      );
      await refresh?.();
    } catch (error) {
      setBusyError(
        error.message ||
          text(en, "Не удалось отключить сайт.", "Could not disconnect the website."),
      );
    } finally {
      setDeleting(false);
    }
  };

  const header = (
    <>
      <header className="workspace-settings-head">
        <div>
          <small>{text(en, "ИНТЕГРАЦИЯ С САЙТОМ", "WEBSITE INTEGRATION")}</small>
          <h2>
            {en ? (
              <>
                Publish articles
                <br />
                <em>to your site.</em>
              </>
            ) : (
              <>
                Публикация статей
                <br />
                <em>на ваш сайт.</em>
              </>
            )}
          </h2>
        </div>
        <span className="workspace-isolated">
          <ShieldCheck size={15} /> {text(en, "Только HTTPS", "HTTPS only")}
        </span>
      </header>
      <div className="workspace-settings-intro">
        <p>
          {text(
            en,
            "Подключите WordPress, собственный webhook или ленту публикаций. После этого одобренные материалы будут уходить на ваш сайт по кнопке «Опубликовать» — без ручного копирования.",
            "Connect WordPress, your own webhook or a publication feed. Approved materials will then go to your site with the Publish button — no manual copy-paste.",
          )}
        </p>
      </div>
    </>
  );

  if (!live) {
    return (
      <section className="workspace-settings site-page reveal shown">
        {header}
        <div className="site-info-banner">
          <ShieldCheck size={17} />
          <div>
            <b>
              {text(
                en,
                "Подключение сайта доступно в рабочем пространстве",
                "Website connection is available in the live workspace",
              )}
            </b>
            <span>
              {text(
                en,
                "Сейчас открыт демо-режим: настройки не сохраняются. Войдите в рабочее пространство, чтобы подключить сайт и публиковать материалы.",
                "You are viewing demo mode, so settings are not saved. Sign in to your workspace to connect a site and publish materials.",
              )}
            </span>
          </div>
        </div>
        <div className="site-provider-grid site-provider-grid-static">
          {Object.entries(providerInfo).map(([id, info]) => {
            const Icon = info.icon;
            return (
              <article className="site-provider-card" key={id}>
                <span className="site-provider-icon">
                  <Icon size={20} />
                </span>
                <small>{text(en, info.ruBadge, info.enBadge)}</small>
                <h3>{text(en, info.ru, info.en)}</h3>
                <p>{text(en, info.ruDescription, info.enDescription)}</p>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  if (loading && !data) {
    return (
      <section className="workspace-settings site-page reveal shown">
        {header}
        <div className="api-state">
          <Loader2 size={16} className="site-spin" />{" "}
          {text(en, "Загружаем настройки подключения…", "Loading connection settings…")}
        </div>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="workspace-settings site-page reveal shown">
        {header}
        <div className="site-info-banner site-info-banner-error">
          <AlertCircle size={17} />
          <div>
            <b>{text(en, "Не удалось загрузить настройки подключения", "Could not load connection settings")}</b>
            <span>
              {text(
                en,
                "Проверьте соединение с сервером и попробуйте ещё раз.",
                "Check your connection to the server and try again.",
              )}
            </span>
          </div>
          <button type="button" className="ghost" onClick={reload} disabled={loadingRetry}>
            <RefreshCw size={15} /> {text(en, "Повторить", "Retry")}
          </button>
        </div>
      </section>
    );
  }

  const InfoIcon = provider ? providerInfo[provider].icon : Globe2;
  const activeProvider = integration ? providerInfo[integration.provider] : null;
  const ActiveIcon = activeProvider?.icon || Globe2;

  return (
    <section className="workspace-settings site-page reveal shown">
      {header}

      {notice.text && (
        <div className={`site-notice ${notice.kind}`} role="status">
          {notice.kind === "error" ? <AlertCircle size={16} /> : <CircleCheck size={16} />}
          <span>{notice.text}</span>
          <button
            type="button"
            aria-label={text(en, "Закрыть уведомление", "Dismiss notification")}
            onClick={() => setMessage("")}
          >
            ×
          </button>
        </div>
      )}

      {legacyPublishing && !integration && (
        <div className="site-info-banner">
          <ShieldCheck size={17} />
          <div>
            <b>
              {text(
                en,
                "Публикации уже работают через прежний контур",
                "Publishing already works through the legacy pipeline",
              )}
            </b>
            <span>
              {text(
                en,
                "Вы можете подключить собственный сайт: после этого новые публикации будут уходить на него.",
                "You can connect your own website; after that new publications will be sent there.",
              )}
            </span>
          </div>
        </div>
      )}

      {integration && !editing && (
        <>
          <article className="site-card site-status-card">
            <div className="site-status-main">
              <span className={`site-provider-mark ${integration.provider}`}>
                <ActiveIcon size={21} />
              </span>
              <div className="site-status-title">
                <small>{text(en, activeProvider?.ru, activeProvider?.en)}</small>
                <h3>{integration.name}</h3>
                <a href={integration.siteUrl} target="_blank" rel="noreferrer">
                  {displayHost(integration.siteUrl)} <ArrowUpRight size={13} />
                </a>
              </div>
              <span className={`site-status-pill ${integration.status}`}>
                <i /> {text(en, statusLabels[integration.status]?.ru, statusLabels[integration.status]?.en)}
              </span>
            </div>

            <dl className="site-meta">
              <div>
                <dt>{text(en, "Способ подключения", "Connection method")}</dt>
                <dd>{text(en, providerNames[integration.provider]?.ru, providerNames[integration.provider]?.en)}</dd>
              </div>
              {integration.provider === "wordpress" && (
                <div>
                  <dt>{text(en, "Статус новых записей", "Status for new posts")}</dt>
                  <dd>
                    {integration.postStatus === "draft"
                      ? text(en, "Черновик", "Draft")
                      : text(en, "Опубликовать сразу", "Publish immediately")}
                  </dd>
                </div>
              )}
              {integration.provider === "wordpress" && integration.category && (
                <div>
                  <dt>{text(en, "Рубрика", "Category")}</dt>
                  <dd>{integration.category}</dd>
                </div>
              )}
              {integration.provider === "wordpress" && integration.authorName && (
                <div>
                  <dt>{text(en, "Автор", "Author")}</dt>
                  <dd>{integration.authorName}</dd>
                </div>
              )}
              {integration.provider === "webhook" && integration.endpointUrl && (
                <div className="site-meta-wide">
                  <dt>{text(en, "URL приёмника", "Receiver URL")}</dt>
                  <dd>{displayHost(integration.endpointUrl)}</dd>
                </div>
              )}
              {["wordpress", "webhook"].includes(integration.provider) && (
                <div>
                  <dt>{text(en, "Токен", "Secret")}</dt>
                  <dd className="site-mono">••••••{integration.secretHint}</dd>
                </div>
              )}
              {integration.provider === "feed" && (
                <div>
                  <dt>{text(en, "Ключ ленты", "Feed key")}</dt>
                  <dd className="site-mono">••••••{integration.secretHint}</dd>
                </div>
              )}
              <div>
                <dt>{text(en, "Последняя проверка", "Last check")}</dt>
                <dd>
                  {integration.lastCheckedAt
                    ? formatDateTime(integration.lastCheckedAt, en)
                    : text(en, "ещё не проверялось", "not checked yet")}
                </dd>
              </div>
              <div>
                <dt>{text(en, "Последняя публикация", "Last publication")}</dt>
                <dd>
                  {integration.lastPublishedAt
                    ? formatDateTime(integration.lastPublishedAt, en)
                    : text(en, "ещё не было", "none yet")}
                </dd>
              </div>
            </dl>

            {integration.lastError && (
              <div className="site-error" role="alert">
                <AlertCircle size={16} />
                <div>
                  <b>{text(en, "Последняя ошибка", "Last error")}</b>
                  <span>{integration.lastError}</span>
                </div>
              </div>
            )}

            <div className="site-status-actions">
              <button
                type="button"
                className="cta"
                disabled={!canManage || testing}
                onClick={testConnection}
              >
                {testing ? (
                  <Loader2 size={15} className="site-spin" />
                ) : (
                  <RefreshCw size={15} />
                )}{" "}
                {testing
                  ? text(en, "Проверяем…", "Checking…")
                  : text(en, "Проверить соединение", "Test connection")}
              </button>
              <button
                type="button"
                className="ghost"
                disabled={!canManage}
                onClick={() => startEdit(integration)}
              >
                {text(en, "Изменить настройки", "Edit settings")}
              </button>
              <button
                type="button"
                className="ghost"
                disabled={!canManage || testing}
                onClick={() => {
                  setRotateOpen(true);
                  setDeleteOpen(false);
                  setTestResult(null);
                }}
              >
                {integration.provider === "feed"
                  ? text(en, "Перевыпустить ссылку", "Reissue feed link")
                  : text(en, "Сменить токен", "Rotate secret")}
              </button>
              <button
                type="button"
                className="ghost site-danger"
                disabled={!canManage}
                onClick={() => {
                  setDeleteOpen(true);
                  setRotateOpen(false);
                  setTestResult(null);
                }}
              >
                <Trash2 size={15} /> {text(en, "Отключить", "Disconnect")}
              </button>
            </div>

            {!canManage && (
              <p className="site-readonly-note">
                <ShieldCheck size={14} />{" "}
                {text(
                  en,
                  "Изменять подключение может только администратор рабочего пространства.",
                  "Only a workspace administrator can change this connection.",
                )}
              </p>
            )}

            {testResult && (
              <div className={`site-test-result ${testResult.ok ? "ok" : "fail"}`} role="status">
                {testResult.ok ? <CircleCheck size={17} /> : <AlertCircle size={17} />}
                <span>{testResult.summary}</span>
              </div>
            )}

            {rotateOpen && (
              <div className="site-confirm">
                <div>
                  <b>
                    {integration.provider === "feed"
                      ? text(en, "Выпустить новую ссылку на ленту?", "Issue a new feed link?")
                      : text(en, "Сменить токен подключения?", "Rotate the connection secret?")}
                  </b>
                  <p>
                    {text(
                      en,
                      "Старые данные подключения сразу перестанут работать. Новые нужно будет сохранить и обновить в настройках сайта или плагина.",
                      "The old connection details will stop working immediately. Save the new ones and update them in your site or plugin settings.",
                    )}
                  </p>
                </div>
                <button type="button" className="ghost" onClick={() => setRotateOpen(false)}>
                  {text(en, "Отмена", "Cancel")}
                </button>
                <button type="button" className="cta" disabled={rotating} onClick={rotateSecret}>
                  {rotating ? text(en, "Выпускаем…", "Issuing…") : text(en, "Подтвердить", "Confirm")}
                </button>
              </div>
            )}

            {deleteOpen && (
              <div className="site-confirm">
                <div>
                  <b>{text(en, "Отключить сайт?", "Disconnect the website?")}</b>
                  <p>
                    {text(
                      en,
                      `Материалы больше не будут отправляться на «${integration.name}». Уже опубликованные статьи останутся на сайте.`,
                      `Materials will no longer be sent to “${integration.name}”. Already published articles will stay on your site.`,
                    )}
                  </p>
                </div>
                <button type="button" className="ghost" onClick={() => setDeleteOpen(false)}>
                  {text(en, "Отмена", "Cancel")}
                </button>
                <button
                  type="button"
                  className="cta site-danger-solid"
                  disabled={deleting}
                  onClick={disconnect}
                >
                  {deleting
                    ? text(en, "Отключаем…", "Disconnecting…")
                    : text(en, "Да, отключить", "Yes, disconnect")}
                </button>
              </div>
            )}
            {busyError && (
              <div className="site-error" role="alert">
                <AlertCircle size={16} />
                <div>
                  <b>{text(en, "Не получилось", "Something went wrong")}</b>
                  <span>{busyError}</span>
                </div>
              </div>
            )}
          </article>

          {credentials && (
            <CredentialsPanel
              en={en}
              integration={integration}
              credentials={credentials}
              testing={testing}
              onTest={testConnection}
              onDismiss={() => setCredentials(null)}
            />
          )}

          <HelpCard en={en} integration={integration} />
          <HistoryCard en={en} deliveries={deliveries} />
        </>
      )}

      {(!integration || editing) && (
        <>
          {integration && editing && (
            <div className="site-edit-return">
              <button type="button" className="back-link" onClick={cancelEdit}>
                ← {text(en, "Вернуться к подключённому сайту", "Back to the connected website")}
              </button>
            </div>
          )}
          {!editing && (
            <div className="site-section-head">
              <small>{text(en, "НОВОЕ ПОДКЛЮЧЕНИЕ", "NEW CONNECTION")}</small>
              <h3>{text(en, "Выберите, как публиковать статьи", "Choose how to publish articles")}</h3>
            </div>
          )}
          {(!integration || editing) && (
            <div className="site-provider-grid" role="radiogroup" aria-label={text(en, "Способ подключения", "Connection method")}>
              {Object.entries(providerInfo).map(([id, info]) => {
                const Icon = info.icon;
                const selected = provider === id;
                return (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    key={id}
                    className={`site-provider-card ${selected ? "selected" : ""}`}
                    onClick={() => {
                      setProvider(id);
                      setFormError("");
                    }}
                  >
                    <span className="site-provider-icon">
                      <Icon size={20} />
                    </span>
                    <small>{text(en, info.ruBadge, info.enBadge)}</small>
                    <h3>{text(en, info.ru, info.en)}</h3>
                    <p>{text(en, info.ruDescription, info.enDescription)}</p>
                    <span className="site-provider-check">
                      {selected ? <Check size={14} /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {provider && (
            <form className="site-card site-form" onSubmit={submit}>
              <div className="site-form-head">
                <span className={`site-provider-mark ${provider}`}>
                  <InfoIcon size={19} />
                </span>
                <div>
                  <small>{text(en, "НАСТРОЙКИ ПОДКЛЮЧЕНИЯ", "CONNECTION SETTINGS")}</small>
                  <h3>{text(en, providerInfo[provider].ru, providerInfo[provider].en)}</h3>
                </div>
              </div>

              {formError && (
                <div className="site-error" role="alert">
                  <AlertCircle size={16} />
                  <div>
                    <b>{text(en, "Проверьте данные", "Check the details")}</b>
                    <span>{formError}</span>
                  </div>
                </div>
              )}

              <div className="site-form-grid">
                <label>
                  <span>
                    {text(en, "Название сайта", "Website name")}{" "}
                    <em>{text(en, "необязательно", "optional")}</em>
                  </span>
                  <input
                    value={form.name}
                    maxLength={120}
                    onChange={(event) => setForm({ ...form, name: event.target.value })}
                    placeholder={text(en, "Например, Блог компании", "For example, Company blog")}
                  />
                </label>
                <label>
                  <span>{text(en, "Адрес сайта", "Website URL")}</span>
                  <input
                    value={form.siteUrl}
                    required
                    inputMode="url"
                    onChange={(event) => setForm({ ...form, siteUrl: event.target.value })}
                    placeholder="https://example.com"
                  />
                  <small>
                    {provider === "wordpress"
                      ? text(
                          en,
                          "Корневой адрес сайта, на котором установлен WordPress.",
                          "The root URL of the site where WordPress is installed.",
                        )
                      : provider === "webhook"
                        ? text(
                            en,
                            "Публичный адрес сайта — он попадёт в отчёт и ссылку на материал.",
                            "The public website URL used in reports and article links.",
                          )
                        : text(
                            en,
                            "Адрес сайта, в сборку которого вы добавите ленту.",
                            "The website URL whose build or cron job will fetch the feed.",
                          )}
                  </small>
                </label>
                {provider === "webhook" && (
                  <label className="site-form-wide">
                    <span>{text(en, "URL приёмника webhook", "Webhook receiver URL")}</span>
                    <input
                      value={form.endpointUrl}
                      required
                      inputMode="url"
                      onChange={(event) => setForm({ ...form, endpointUrl: event.target.value })}
                      placeholder="https://example.com/api/askwise/publish"
                    />
                    <small>
                      {text(
                        en,
                        "HTTPS-адрес на вашем сайте, который принимает POST-запросы с подписью X-Askwise-Signature.",
                        "An HTTPS endpoint on your site that accepts POST requests signed with X-Askwise-Signature.",
                      )}
                    </small>
                  </label>
                )}
                {provider === "wordpress" && (
                  <>
                    <label>
                      <span>{text(en, "Статус новых записей", "Status for new posts")}</span>
                      <select
                        value={form.postStatus}
                        onChange={(event) => setForm({ ...form, postStatus: event.target.value })}
                      >
                        <option value="publish">{text(en, "Опубликовать сразу", "Publish immediately")}</option>
                        <option value="draft">{text(en, "Сохранить черновиком", "Save as draft")}</option>
                      </select>
                      <small>
                        {text(
                          en,
                          "Черновик удобно проверить в WordPress перед публикацией.",
                          "A draft lets you review the post in WordPress before publishing.",
                        )}
                      </small>
                    </label>
                    <label>
                      <span>
                        {text(en, "Рубрика", "Category")}{" "}
                        <em>{text(en, "необязательно", "optional")}</em>
                      </span>
                      <input
                        value={form.category}
                        maxLength={80}
                        onChange={(event) => setForm({ ...form, category: event.target.value })}
                        placeholder={text(en, "Например, Маркетинг", "For example, Marketing")}
                      />
                      <small>
                        {text(
                          en,
                          "Если рубрики ещё нет, плагин создаст её автоматически.",
                          "If the category does not exist yet, the plugin will create it.",
                        )}
                      </small>
                    </label>
                    <label className="site-form-wide">
                      <span>
                        {text(en, "Имя автора", "Author name")}{" "}
                        <em>{text(en, "необязательно", "optional")}</em>
                      </span>
                      <input
                        value={form.authorName}
                        maxLength={120}
                        onChange={(event) => setForm({ ...form, authorName: event.target.value })}
                        placeholder={text(en, "Например, Редакция", "For example, Editorial team")}
                      />
                      <small>
                        {text(
                          en,
                          "Если в WordPress есть пользователь с таким логином, он станет автором записи.",
                          "If a WordPress user with this login exists, they will be set as the post author.",
                        )}
                      </small>
                    </label>
                  </>
                )}
              </div>

              <p className="site-form-privacy">
                <ShieldCheck size={15} />{" "}
                {text(
                  en,
                  "Токен шифруется на сервере Askwise и не возвращается в открытом виде после подключения.",
                  "The secret is encrypted on the Askwise server and is never returned in plain text after setup.",
                )}
              </p>

              <div className="site-form-actions">
                <button type="button" className="ghost" onClick={cancelEdit} disabled={saving}>
                  {text(en, "Отмена", "Cancel")}
                </button>
                <button type="submit" className="cta" disabled={saving}>
                  {saving ? (
                    <Loader2 size={15} className="site-spin" />
                  ) : (
                    <ArrowRight size={15} />
                  )}{" "}
                  {saving
                    ? text(en, "Подключаем…", "Connecting…")
                    : editing && integration
                      ? text(en, "Сохранить настройки", "Save settings")
                      : provider === "feed"
                        ? text(en, "Создать ленту", "Create feed")
                        : text(en, "Подключить сайт", "Connect website")}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  );
}

function CredentialsPanel({ en, integration, credentials, onDismiss, onTest, testing }) {
  const provider = integration.provider;
  return (
    <article className="site-card site-credentials" aria-live="polite">
      <div className="site-credentials-head">
        <span>
          <ShieldCheck size={19} />
        </span>
        <div>
          <small>{text(en, "ТОЛЬКО СЕЙЧАС", "SHOWN ONLY NOW")}</small>
          <h3>{text(en, "Сохраните данные подключения", "Save your connection details")}</h3>
          <p>
            {text(
              en,
              "Эти данные показываются один раз. Если закрыть страницу, понадобится сменить токен, чтобы получить новые.",
              "These details are shown once. If you close the page, you will need to rotate the secret to get new ones.",
            )}
          </p>
        </div>
      </div>

      {provider === "wordpress" && (
        <>
          <CopyField
            en={en}
            label={text(en, "Токен для плагина Askwise Publisher", "Token for the Askwise Publisher plugin")}
            value={credentials.secret}
            hint={text(
              en,
              "Вставьте в WordPress: Настройки → Askwise Publisher → Токен подключения.",
              "Paste it into WordPress: Settings → Askwise Publisher → Connection token.",
            )}
          />
          <a className="cta site-download" href="/downloads/askwise-wordpress.zip" download>
            <Download size={16} /> {text(en, "Скачать плагин askwise-wordpress.zip", "Download askwise-wordpress.zip")}
          </a>
        </>
      )}

      {provider === "webhook" && (
        <>
          <CopyField
            en={en}
            label={text(en, "Секрет для проверки подписи (whsec_)", "Webhook signing secret (whsec_)")}
            value={credentials.secret}
            hint={text(
              en,
              "Используйте его для проверки заголовка X-Askwise-Signature на вашем сервере.",
              "Use it to verify the X-Askwise-Signature header on your server.",
            )}
          />
          <div className="site-code-block">
            <small>{text(en, "Как проверить подпись", "How to verify the signature")}</small>
            <code>expected = "sha256=" + hmac_sha256(secret, timestamp + "." + rawBody)</code>
            <code>X-Askwise-Signature: sha256=… · X-Askwise-Timestamp: unix seconds</code>
          </div>
        </>
      )}

      {provider === "feed" && (
        <CopyField
          en={en}
          label={text(en, "Ссылка на JSON-ленту публикаций", "JSON publication feed URL")}
          value={credentials.feedUrl || credentials.secret}
          hint={text(
            en,
            "Ссылка содержит секретный ключ. Добавьте её в сборку сайта или cron-задачу и не публикуйте в открытом доступе.",
            "The URL contains a secret key. Add it to your site build or cron job and do not share it publicly.",
          )}
        />
      )}

      <div className="site-credentials-actions">
        <button type="button" className="ghost" onClick={onDismiss}>
          {text(en, "Я сохранил(а) данные", "I have saved the details")}
        </button>
        <button
          type="button"
          className="cta"
          onClick={() => {
            onTest?.();
            document
              .querySelector(".site-status-card")
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
          disabled={testing}
        >
          {testing ? (
            <Loader2 size={15} className="site-spin" />
          ) : (
            <ArrowRight size={15} />
          )}{" "}
          {testing
            ? text(en, "Проверяем…", "Checking…")
            : text(en, "Проверить соединение", "Test connection")}
        </button>
      </div>
    </article>
  );
}

function HelpCard({ en, integration }) {
  const provider = integration.provider;
  return (
    <article className="site-card site-help-card">
      <div className="site-card-heading">
        <div>
          <small>{text(en, "ИНСТРУКЦИЯ", "SETUP GUIDE")}</small>
          <h3>
            {provider === "wordpress"
              ? text(en, "Как подключить WordPress", "How to connect WordPress")
              : provider === "webhook"
                ? text(en, "Как принимать публикации", "How to receive publications")
                : text(en, "Как подключить ленту", "How to use the feed")}
          </h3>
        </div>
        <Cable size={19} />
      </div>

      {provider === "wordpress" && (
        <>
          <ol className="site-steps">
            <li>
              <span>01</span>
              <p>
                <b>{text(en, "Скачайте и установите плагин", "Download and install the plugin")}</b>
                <em>
                  {text(
                    en,
                    "Плагины → Добавить новый → Загрузить плагин → активировать Askwise Publisher.",
                    "Plugins → Add New → Upload Plugin → activate Askwise Publisher.",
                  )}
                </em>
              </p>
            </li>
            <li>
              <span>02</span>
              <p>
                <b>{text(en, "Вставьте токен в настройках плагина", "Paste the token in the plugin settings")}</b>
                <em>
                  {text(
                    en,
                    `Настройки → Askwise Publisher. Текущий токен заканчивается на ${integration.secretHint}.`,
                    `Settings → Askwise Publisher. The current token ends with ${integration.secretHint}.`,
                  )}
                </em>
              </p>
            </li>
            <li>
              <span>03</span>
              <p>
                <b>{text(en, "Проверьте соединение", "Test the connection")}</b>
                <em>
                  {text(
                    en,
                    "Нажмите «Проверить соединение» выше — статус сменится на «Подключено».",
                    "Click “Test connection” above — the status will switch to “Connected”.",
                  )}
                </em>
              </p>
            </li>
          </ol>
          <div className="site-help-actions">
            <a className="ghost site-download" href="/downloads/askwise-wordpress.zip" download>
              <Download size={15} /> {text(en, "Скачать плагин .zip", "Download plugin .zip")}
            </a>
            {integration.endpointUrl && (
              <code className="site-inline-code">{displayHost(integration.endpointUrl)}</code>
            )}
          </div>
          <p className="site-help-note">
            {text(
              en,
              "Токен не хранится в открытом виде в интерфейсе. Если вы его потеряли, нажмите «Сменить токен», вставьте новый в плагин и снова проверьте соединение.",
              "The token is not shown again in the interface. If you lost it, click “Rotate secret”, paste the new token into the plugin and test the connection again.",
            )}
          </p>
        </>
      )}

      {provider === "webhook" && (
        <>
          <p className="site-help-lead">
            {text(
              en,
              "Askwise отправляет на ваш URL POST-запрос в JSON. Проверьте подпись, обработайте материал и верните 2xx с ссылкой на опубликованную статью.",
              "Askwise sends a JSON POST request to your URL. Verify the signature, process the article and return 2xx with the published article URL.",
            )}
          </p>
          <div className="site-webhook-grid">
            <div className="site-code-block">
              <small>{text(en, "Заголовки запроса", "Request headers")}</small>
              <code>Content-Type: application/json</code>
              <code>X-Askwise-Event: article.publish</code>
              <code>X-Askwise-Timestamp: 1766000000</code>
              <code>X-Askwise-Signature: sha256=…</code>
              <code>Idempotency-Key: askwise:A-0001:slug</code>
            </div>
            <div className="site-code-block">
              <small>{text(en, "Тело запроса", "Request body")}</small>
              <code>{`{ "event": "article.publish", "idempotencyKey": "…", "requestId": "A-0001", "mode": "publish", "site": { "name": "…", "url": "…" }, "article": { "meta": { … }, "blocks": [ … ] } }`}</code>
              <code>{`Ответ: 2xx, { "ok": true, "url": "https://…", "id": "…", "updated": false }`}</code>
            </div>
          </div>
          <p className="site-help-note">
            {text(
              en,
              "Проверка соединения отправляет событие ping. Повторная отправка с тем же Idempotency-Key должна обновлять статью, а не создавать дубликат.",
              "The connection test sends a ping event. Repeated deliveries with the same Idempotency-Key should update the article rather than create a duplicate.",
            )}
          </p>
        </>
      )}

      {provider === "feed" && (
        <>
          <ol className="site-steps">
            <li>
              <span>01</span>
              <p>
                <b>{text(en, "Добавьте ссылку на ленту в сборку сайта", "Add the feed URL to your site build")}</b>
                <em>
                  {text(
                    en,
                    "Например, шаг сборки или cron-задача раз в 10–15 минут забирает JSON и создаёт страницы статей.",
                    "For example, a build step or cron job every 10–15 minutes fetches the JSON and generates article pages.",
                  )}
                </em>
              </p>
            </li>
            <li>
              <span>02</span>
              <p>
                <b>{text(en, "Используйте поля items", "Use the items array")}</b>
                <em>
                  {text(
                    en,
                    "Каждый элемент содержит id, slug, title, url, даты и готовый документ doc с блоками статьи.",
                    "Each item contains id, slug, title, url, dates and a ready doc with the article blocks.",
                  )}
                </em>
              </p>
            </li>
            <li>
              <span>03</span>
              <p>
                <b>{text(en, "Обновляйте материалы по slug или id", "Update materials by slug or id")}</b>
                <em>
                  {text(
                    en,
                    "Лента отдаёт опубликованные статьи и материалы на мониторинге; поддерживается ETag для экономии трафика.",
                    "The feed lists published and monitored articles; ETag is supported to save traffic.",
                  )}
                </em>
              </p>
            </li>
          </ol>
          <p className="site-help-note">
            {text(
              en,
              "Ссылка ленты — секретная. Она показывается только при создании и после перевыпуска. Если ссылка попала к посторонним, нажмите «Перевыпустить ссылку».",
              "The feed URL is a secret. It is shown only on creation and after reissuing. If it leaks, click “Reissue feed link”.",
            )}
          </p>
        </>
      )}
    </article>
  );
}

function HistoryCard({ en, deliveries }) {
  const actionLabel = (item) => {
    if (item.action === "test") return text(en, "Проверка соединения", "Connection test");
    return item.requestId
      ? `${text(en, "Публикация", "Publication")} · ${item.requestId}`
      : text(en, "Публикация", "Publication");
  };
  return (
    <article className="site-card site-history-card">
      <div className="site-card-heading">
        <div>
          <small>{text(en, "ЖУРНАЛ ОТПРАВОК", "DELIVERY LOG")}</small>
          <h3>{text(en, "Последние события подключения", "Recent connection events")}</h3>
        </div>
        <span className="site-history-count">{deliveries.length}</span>
      </div>
      {deliveries.length === 0 ? (
        <p className="site-empty-note">
          {text(
            en,
            "Пока нет проверок и публикаций. Нажмите «Проверить соединение», чтобы начать.",
            "No checks or publications yet. Click “Test connection” to start.",
          )}
        </p>
      ) : (
        <ul className="site-delivery-list">
          {deliveries.map((item) => (
            <li key={item.id} className={item.ok ? "ok" : "fail"}>
              <span className="site-delivery-dot" aria-hidden="true" />
              <div>
                <b>{actionLabel(item)}</b>
                <span>{item.summary}</span>
                {item.url && (
                  <a href={item.url} target="_blank" rel="noreferrer">
                    {displayHost(item.url)} <ArrowUpRight size={12} />
                  </a>
                )}
              </div>
              <time dateTime={item.createdAt}>
                {formatDateTime(item.createdAt, en)}
                {item.statusCode ? ` · HTTP ${item.statusCode}` : ""}
              </time>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
