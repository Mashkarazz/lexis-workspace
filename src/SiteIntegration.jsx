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
  Plus,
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

const planNames = {
  explore: { ru: "Знакомство", en: "Explore" },
  start: { ru: "Старт", en: "Start" },
  growth: { ru: "Рост", en: "Growth" },
  scale: { ru: "Масштаб", en: "Scale" },
  custom: { ru: "По выбору", en: "Custom" },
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

function siteWord(value) {
  const mod10 = value % 10;
  const mod100 = value % 100;
  if (mod10 === 1 && mod100 !== 11) return "сайт";
  if ([2, 3, 4].includes(mod10) && ![12, 13, 14].includes(mod100))
    return "сайта";
  return "сайтов";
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

function CopyField({ label, value, hint, en }) {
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
  return (
    <label className="site-copy-field">
      <span>{label}</span>
      <div>
        <input
          readOnly
          value={value}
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
  const [editingId, setEditingId] = useState(null);
  const [provider, setProvider] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState({ text: "", kind: "ok" });
  const [credentials, setCredentials] = useState(null);
  const [testResults, setTestResults] = useState({});
  const [testingId, setTestingId] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [busyError, setBusyError] = useState("");
  const [loadingRetry, setLoadingRetry] = useState(false);
  const [guideId, setGuideId] = useState(null);

  const integrationList = data?.integrations || (data?.integration ? [data.integration] : []);
  const deliveries = data?.deliveries || [];
  const canManage = Boolean(data?.canManage);
  const legacyPublishing = Boolean(data?.legacyPublishing);
  const siteLimit = data?.siteLimit || 1;
  const plan = data?.plan || "explore";
  const atLimit = integrationList.length >= siteLimit;
  const planName = text(en, planNames[plan]?.ru || planNames.explore.ru, planNames[plan]?.en || planNames.explore.en);
  const guideIntegration =
    integrationList.find((item) => item.id === guideId) || integrationList[0] || null;
  const editedIntegration = editingId
    ? integrationList.find((item) => item.id === editingId) || null
    : null;

  const setMessage = (value, kind = "ok") => setNotice({ text: value, kind });

  const applyIntegrations = (nextIntegrations, extra = {}) => {
    if (!data) return;
    const list = Array.isArray(nextIntegrations) ? nextIntegrations : [];
    onChange({
      ...data,
      ...extra,
      integrations: list,
      integration: list[0] || null,
    });
  };

  const reload = async () => {
    setLoadingRetry(true);
    try {
      await refresh?.();
    } finally {
      setLoadingRetry(false);
    }
  };

  const startCreate = (nextProvider = null) => {
    setEditing(true);
    setEditingId(null);
    setProvider(nextProvider);
    setForm(emptyForm);
    setFormError("");
    setBusyError("");
    setConfirm(null);
    setCredentials(null);
  };

  const startEdit = (current) => {
    setEditing(true);
    setEditingId(current.id);
    setProvider(current.provider);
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
    setConfirm(null);
    setCredentials(null);
    setGuideId(current.id);
  };

  const cancelEdit = () => {
    setEditing(false);
    setEditingId(null);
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
    const payload = {
      provider,
      name: form.name.trim(),
      siteUrl: form.siteUrl.trim(),
      endpointUrl: provider === "webhook" ? form.endpointUrl.trim() : undefined,
      postStatus: provider === "wordpress" ? form.postStatus : "publish",
      category: provider === "wordpress" ? form.category.trim() : "",
      authorName: provider === "wordpress" ? form.authorName.trim() : "",
    };
    try {
      const result = editingId
        ? await pipelineApi.updateSiteIntegration(editingId, payload)
        : await pipelineApi.createSiteIntegration(payload);
      if (result.integrations) applyIntegrations(result.integrations);
      setEditing(false);
      setEditingId(null);
      setProvider(null);
      setCredentials(
        result.credentials ? { integration: result.integration, credentials: result.credentials } : null,
      );
      setGuideId(result.integration.id);
      if (result.credentials) {
        setMessage(
          text(
            en,
            "Сайт подключён. Сохраните данные подключения — они показываются только сейчас.",
            "Website connected. Save the connection details — they are shown only now.",
          ),
        );
      } else {
        setMessage(text(en, "Настройки сайта сохранены.", "Website settings saved."));
      }
      await refresh?.();
    } catch (error) {
      setFormError(
        error.message ||
          text(en, "Не удалось сохранить подключение.", "Could not save the connection."),
      );
      // If the backend rejected the save because of a plan limit, refresh
      // the list so the limit banner and disabled button stay in sync.
      if (error.status === 403) await refresh?.();
    } finally {
      setSaving(false);
    }
  };

  const testConnection = async (id) => {
    setTestingId(id);
    setBusyError("");
    setTestResults((previous) => {
      const next = { ...previous };
      delete next[id];
      return next;
    });
    try {
      const result = await pipelineApi.testSiteIntegration(id);
      setTestResults((previous) => ({
        ...previous,
        [id]: { ok: result.ok, summary: result.summary },
      }));
      if (result.integrations) applyIntegrations(result.integrations);
      if (result.ok) {
        setMessage(
          text(en, "Соединение проверено — сайт доступен.", "Connection checked — the site is reachable."),
        );
      } else {
        setMessage(
          text(
            en,
            "Проверка не прошла. Посмотрите причину в карточке сайта и исправьте настройки.",
            "The check failed. See the reason in the website card and fix the settings.",
          ),
          "error",
        );
      }
      await refresh?.();
    } catch (error) {
      setTestResults((previous) => ({
        ...previous,
        [id]: {
          ok: false,
          summary:
            error.message ||
            text(en, "Не удалось проверить соединение.", "Could not test the connection."),
        },
      }));
    } finally {
      setTestingId("");
    }
  };

  const rotateSecret = async (id) => {
    setConfirmBusy(true);
    setBusyError("");
    try {
      const result = await pipelineApi.rotateSiteIntegrationSecret(id);
      if (result.integrations) applyIntegrations(result.integrations);
      setCredentials({ integration: result.integration, credentials: result.credentials });
      setConfirm(null);
      setGuideId(id);
      setTestResults((previous) => {
        const next = { ...previous };
        delete next[id];
        return next;
      });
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
      setConfirmBusy(false);
    }
  };

  const disconnect = async (id) => {
    setConfirmBusy(true);
    setBusyError("");
    try {
      const result = await pipelineApi.deleteSiteIntegration(id);
      applyIntegrations(result.integrations || []);
      if (credentials?.integration?.id === id) setCredentials(null);
      setConfirm(null);
      if (guideId === id) setGuideId(null);
      setMessage(
        text(
          en,
          "Сайт отключён. Материалы больше не отправляются на него до нового подключения.",
          "The website is disconnected. Materials will not be sent to it until you connect it again.",
        ),
      );
      await refresh?.();
    } catch (error) {
      setBusyError(
        error.message ||
          text(en, "Не удалось отключить сайт.", "Could not disconnect the website."),
      );
    } finally {
      setConfirmBusy(false);
    }
  };

  const makePrimary = async (id) => {
    setBusyError("");
    try {
      const result = await pipelineApi.setPrimarySiteIntegration(id);
      if (result.integrations) applyIntegrations(result.integrations);
      const target = result.integrations?.find((item) => item.id === id);
      setMessage(
        target
          ? text(
              en,
              `Основной сайт для публикации: «${target.name}».`,
              `Primary website for publishing: “${target.name}”.`,
            )
          : text(en, "Основной сайт изменён.", "Primary website changed."),
      );
      await refresh?.();
    } catch (error) {
      setBusyError(
        error.message ||
          text(en, "Не удалось выбрать основной сайт.", "Could not set the primary website."),
      );
    }
  };

  const header = (
    <>
      <header className="workspace-settings-head">
        <div>
          <small>{text(en, "ИНТЕГРАЦИЯ С САЙТАМИ", "WEBSITE INTEGRATIONS")}</small>
          <h2>
            {en ? (
              <>
                Publish articles
                <br />
                <em>to your sites.</em>
              </>
            ) : (
              <>
                Публикация статей
                <br />
                <em>на ваши сайты.</em>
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
            "Подключите один или несколько сайтов: WordPress, собственный webhook или ленту публикаций. Одобренные материалы уходят на основной сайт по кнопке «Опубликовать» — без ручного копирования.",
            "Connect one or several websites: WordPress, your own webhook or a publication feed. Approved materials go to the primary website with the Publish button — no manual copy-paste.",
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
                "Подключение сайтов доступно в рабочем пространстве",
                "Website connections are available in the live workspace",
              )}
            </b>
            <span>
              {text(
                en,
                "Сейчас открыт демо-режим: настройки не сохраняются. Войдите в рабочее пространство, чтобы подключить сайты и публиковать материалы.",
                "You are viewing demo mode, so settings are not saved. Sign in to your workspace to connect websites and publish materials.",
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

  const FormIcon = provider ? providerInfo[provider].icon : Globe2;

  const providerCards = (onSelect, selected) => (
    <div
      className="site-provider-grid"
      role="radiogroup"
      aria-label={text(en, "Способ подключения", "Connection method")}
    >
      {Object.entries(providerInfo).map(([id, info]) => {
        const Icon = info.icon;
        const isSelected = selected === id;
        return (
          <button
            type="button"
            role="radio"
            aria-checked={isSelected}
            key={id}
            className={`site-provider-card ${isSelected ? "selected" : ""}`}
            onClick={() => onSelect(id)}
          >
            <span className="site-provider-icon">
              <Icon size={20} />
            </span>
            <small>{text(en, info.ruBadge, info.enBadge)}</small>
            <h3>{text(en, info.ru, info.en)}</h3>
            <p>{text(en, info.ruDescription, info.enDescription)}</p>
            <span className="site-provider-check">{isSelected ? <Check size={14} /> : null}</span>
          </button>
        );
      })}
    </div>
  );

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

      {legacyPublishing && integrationList.length === 0 && (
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

      {!editing && (
        <>
          {credentials && (
            <CredentialsPanel
              en={en}
              integration={credentials.integration}
              credentials={credentials.credentials}
              testing={testingId === credentials.integration.id}
              onTest={() => testConnection(credentials.integration.id)}
              onDismiss={() => setCredentials(null)}
            />
          )}

          {integrationList.length === 0 ? (
            <>
              <div className="site-section-head">
                <small>{text(en, "НОВОЕ ПОДКЛЮЧЕНИЕ", "NEW CONNECTION")}</small>
                <h3>{text(en, "Выберите, как публиковать статьи", "Choose how to publish articles")}</h3>
                <p className="site-section-sub">
                  {text(
                    en,
                    `На тарифе «${planName}» можно подключить до ${siteLimit} ${siteLimit === 1 ? "сайта" : "сайтов"}.`,
                    `Your ${planName} plan includes up to ${siteLimit} ${siteLimit === 1 ? "website" : "websites"}.`,
                  )}
                </p>
              </div>
              {providerCards((id) => startCreate(id), null)}
            </>
          ) : (
            <>
              <div className="site-list-head">
                <div>
                  <small>{text(en, "ПОДКЛЮЧЁННЫЕ САЙТЫ", "CONNECTED WEBSITES")}</small>
                  <h3>
                    {text(en, "Ваши сайты", "Your websites")}{" "}
                    <span className="site-list-count">
                      {integrationList.length} / {siteLimit}
                    </span>
                  </h3>
                  <p>
                    {text(
                      en,
                      "Новые публикации уходят на основной сайт. Его можно сменить в любой момент.",
                      "New publications go to the primary website. You can change it at any time.",
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  className="cta site-add-button"
                  onClick={() => startCreate(null)}
                  disabled={!canManage || atLimit}
                  title={
                    atLimit
                      ? text(en, "Достигнут лимит сайтов на тарифе", "Website limit for your plan reached")
                      : undefined
                  }
                >
                  <Plus size={16} /> {text(en, "Добавить сайт", "Add website")}
                </button>
              </div>

              {atLimit && (
                <div className="site-limit-note">
                  <ShieldCheck size={16} />
                  <span>
                    {text(
                      en,
                      `Достигнут лимит тарифа «${planName}»: ${siteLimit} ${siteWord(siteLimit)}. Чтобы подключить больше, выберите тариф выше или отключите лишний сайт.`,
                      `Your ${planName} plan limit is reached: ${siteLimit} ${siteLimit === 1 ? "website" : "websites"}. Upgrade your plan or disconnect an extra website to add more.`,
                    )}
                  </span>
                </div>
              )}

              {!canManage && (
                <p className="site-readonly-note">
                  <ShieldCheck size={14} />{" "}
                  {text(
                    en,
                    "Изменять подключения может только администратор рабочего пространства.",
                    "Only a workspace administrator can change these connections.",
                  )}
                </p>
              )}

              <div className="site-list">
                {integrationList.map((item, index) => (
                  <SiteCard
                    key={item.id}
                    en={en}
                    integration={item}
                    isPrimary={index === 0}
                    canManage={canManage}
                    testing={testingId === item.id}
                    testResult={testResults[item.id]}
                    confirm={confirm && confirm.id === item.id ? confirm.type : null}
                    confirmBusy={confirmBusy}
                    onTest={() => testConnection(item.id)}
                    onEdit={() => startEdit(item)}
                    onRotate={() => {
                      setBusyError("");
                      setConfirm({ type: "rotate", id: item.id });
                    }}
                    onDelete={() => {
                      setBusyError("");
                      setConfirm({ type: "delete", id: item.id });
                    }}
                    onCancelConfirm={() => setConfirm(null)}
                    onConfirmRotate={() => rotateSecret(item.id)}
                    onConfirmDelete={() => disconnect(item.id)}
                    onMakePrimary={() => makePrimary(item.id)}
                    onGuide={() => {
                      setGuideId(item.id);
                      window.setTimeout(() => {
                        document.querySelector(".site-help-card")?.scrollIntoView({
                          behavior: "smooth",
                          block: "start",
                        });
                      }, 30);
                    }}
                  />
                ))}
              </div>

              {busyError && (
                <div className="site-error site-list-error" role="alert">
                  <AlertCircle size={16} />
                  <div>
                    <b>{text(en, "Не получилось", "Something went wrong")}</b>
                    <span>{busyError}</span>
                  </div>
                </div>
              )}

              {guideIntegration && <HelpCard en={en} integration={guideIntegration} />}
              <HistoryCard en={en} deliveries={deliveries} integrations={integrationList} />
            </>
          )}
        </>
      )}

      {editing && (
        <div className="site-editor">
          <div className="site-edit-return">
            <button type="button" className="back-link" onClick={cancelEdit}>
              ←{" "}
              {integrationList.length > 0
                ? text(en, "Вернуться к списку сайтов", "Back to the website list")
                : text(en, "Отмена", "Cancel")}
            </button>
          </div>
          <div className="site-section-head">
            <small>
              {editingId
                ? text(en, "НАСТРОЙКИ САЙТА", "WEBSITE SETTINGS")
                : text(en, "НОВЫЙ САЙТ", "NEW WEBSITE")}
            </small>
            <h3>
              {editedIntegration
                ? text(
                    en,
                    `Редактирование: ${editedIntegration.name}`,
                    `Edit: ${editedIntegration.name}`,
                  )
                : text(en, "Выберите, как публиковать статьи", "Choose how to publish articles")}
            </h3>
          </div>

          {providerCards((id) => {
            setProvider(id);
            setFormError("");
          }, provider)}

          {provider && (
            <form className="site-card site-form" onSubmit={submit}>
              <div className="site-form-head">
                <span className={`site-provider-mark ${provider}`}>
                  <FormIcon size={19} />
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
                  {saving ? <Loader2 size={15} className="site-spin" /> : <ArrowRight size={15} />}{" "}
                  {saving
                    ? text(en, "Сохраняем…", "Saving…")
                    : editingId
                      ? text(en, "Сохранить настройки", "Save settings")
                      : provider === "feed"
                        ? text(en, "Создать ленту", "Create feed")
                        : text(en, "Подключить сайт", "Connect website")}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </section>
  );
}

function SiteCard({
  en,
  integration,
  isPrimary,
  canManage,
  testing,
  testResult,
  confirm,
  confirmBusy,
  onTest,
  onEdit,
  onRotate,
  onDelete,
  onCancelConfirm,
  onConfirmRotate,
  onConfirmDelete,
  onMakePrimary,
  onGuide,
}) {
  const provider = integration.provider;
  const info = providerInfo[provider] || providerInfo.wordpress;
  const Icon = info.icon;
  return (
    <article className="site-card site-status-card" id={`site-card-${integration.id}`}>
      <div className="site-status-main">
        <span className={`site-provider-mark ${provider}`}>
          <Icon size={21} />
        </span>
        <div className="site-status-title">
          <small>{text(en, providerNames[provider]?.ru, providerNames[provider]?.en)}</small>
          <h3>{integration.name}</h3>
          <a href={integration.siteUrl} target="_blank" rel="noreferrer">
            {displayHost(integration.siteUrl)} <ArrowUpRight size={13} />
          </a>
        </div>
        <span className={`site-status-pill ${integration.status}`}>
          <i /> {text(en, statusLabels[integration.status]?.ru, statusLabels[integration.status]?.en)}
        </span>
      </div>

      {isPrimary && (
        <div className="site-primary-badge">
          <Check size={13} /> {text(en, "Основной сайт для публикации", "Primary website for publishing")}
        </div>
      )}

      <dl className="site-meta">
        <div>
          <dt>{text(en, "Способ подключения", "Connection method")}</dt>
          <dd>{text(en, providerNames[provider]?.ru, providerNames[provider]?.en)}</dd>
        </div>
        {provider === "wordpress" && (
          <div>
            <dt>{text(en, "Статус новых записей", "Status for new posts")}</dt>
            <dd>
              {integration.postStatus === "draft"
                ? text(en, "Черновик", "Draft")
                : text(en, "Опубликовать сразу", "Publish immediately")}
            </dd>
          </div>
        )}
        {provider === "wordpress" && integration.category && (
          <div>
            <dt>{text(en, "Рубрика", "Category")}</dt>
            <dd>{integration.category}</dd>
          </div>
        )}
        {provider === "wordpress" && integration.authorName && (
          <div>
            <dt>{text(en, "Автор", "Author")}</dt>
            <dd>{integration.authorName}</dd>
          </div>
        )}
        {provider === "webhook" && integration.endpointUrl && (
          <div className="site-meta-wide">
            <dt>{text(en, "URL приёмника", "Receiver URL")}</dt>
            <dd>{displayHost(integration.endpointUrl)}</dd>
          </div>
        )}
        {["wordpress", "webhook"].includes(provider) && (
          <div>
            <dt>{text(en, "Токен", "Secret")}</dt>
            <dd className="site-mono">••••••{integration.secretHint}</dd>
          </div>
        )}
        {provider === "feed" && (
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
        <button type="button" className="cta" disabled={!canManage || testing} onClick={onTest}>
          {testing ? <Loader2 size={15} className="site-spin" /> : <RefreshCw size={15} />}{" "}
          {testing
            ? text(en, "Проверяем…", "Checking…")
            : text(en, "Проверить соединение", "Test connection")}
        </button>
        <button type="button" className="ghost" disabled={!canManage} onClick={onEdit}>
          {text(en, "Изменить настройки", "Edit settings")}
        </button>
        {!isPrimary && (
          <button type="button" className="ghost" disabled={!canManage} onClick={onMakePrimary}>
            {text(en, "Сделать основным", "Make primary")}
          </button>
        )}
        <button
          type="button"
          className="ghost"
          disabled={!canManage || testing}
          onClick={onRotate}
        >
          {provider === "feed"
            ? text(en, "Перевыпустить ссылку", "Reissue feed link")
            : text(en, "Сменить токен", "Rotate secret")}
        </button>
        <button type="button" className="ghost" onClick={onGuide}>
          <Cable size={15} /> {text(en, "Инструкция", "Setup guide")}
        </button>
        <button type="button" className="ghost site-danger" disabled={!canManage} onClick={onDelete}>
          <Trash2 size={15} /> {text(en, "Отключить", "Disconnect")}
        </button>
      </div>

      {testResult && (
        <div className={`site-test-result ${testResult.ok ? "ok" : "fail"}`} role="status">
          {testResult.ok ? <CircleCheck size={17} /> : <AlertCircle size={17} />}
          <span>{testResult.summary}</span>
        </div>
      )}

      {confirm === "rotate" && (
        <div className="site-confirm">
          <div>
            <b>
              {provider === "feed"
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
          <button type="button" className="ghost" onClick={onCancelConfirm} disabled={confirmBusy}>
            {text(en, "Отмена", "Cancel")}
          </button>
          <button type="button" className="cta" disabled={confirmBusy} onClick={onConfirmRotate}>
            {confirmBusy ? text(en, "Выпускаем…", "Issuing…") : text(en, "Подтвердить", "Confirm")}
          </button>
        </div>
      )}

      {confirm === "delete" && (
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
          <button type="button" className="ghost" onClick={onCancelConfirm} disabled={confirmBusy}>
            {text(en, "Отмена", "Cancel")}
          </button>
          <button
            type="button"
            className="cta site-danger-solid"
            disabled={confirmBusy}
            onClick={onConfirmDelete}
          >
            {confirmBusy
              ? text(en, "Отключаем…", "Disconnecting…")
              : text(en, "Да, отключить", "Yes, disconnect")}
          </button>
        </div>
      )}
    </article>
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
          <small>
            {text(en, "ТОЛЬКО СЕЙЧАС", "SHOWN ONLY NOW")} · {integration.name}
          </small>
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
              .getElementById(`site-card-${integration.id}`)
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          }}
          disabled={testing}
        >
          {testing ? <Loader2 size={15} className="site-spin" /> : <ArrowRight size={15} />}{" "}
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
          <small>
            {text(en, "ИНСТРУКЦИЯ", "SETUP GUIDE")} · {integration.name}
          </small>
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
                    "Нажмите «Проверить соединение» в карточке сайта — статус сменится на «Подключено».",
                    "Click “Test connection” in the website card — the status will switch to “Connected”.",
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
                    "Лента каждого сайта содержит только статьи, опубликованные на этот сайт; поддерживается ETag для экономии трафика.",
                    "Each website feed contains only articles published to that website; ETag is supported to save traffic.",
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

function HistoryCard({ en, deliveries, integrations }) {
  const nameById = new Map(integrations.map((item) => [item.id, item.name]));
  const actionLabel = (item) => {
    const siteName = nameById.get(item.integrationId);
    if (item.action === "test") {
      return siteName
        ? `${text(en, "Проверка соединения", "Connection test")} · ${siteName}`
        : text(en, "Проверка соединения", "Connection test");
    }
    const base = item.requestId
      ? `${text(en, "Публикация", "Publication")} · ${item.requestId}`
      : text(en, "Публикация", "Publication");
    return siteName ? `${base} · ${siteName}` : base;
  };
  return (
    <article className="site-card site-history-card">
      <div className="site-card-heading">
        <div>
          <small>{text(en, "ЖУРНАЛ ОТПРАВОК", "DELIVERY LOG")}</small>
          <h3>{text(en, "Последние события подключений", "Recent connection events")}</h3>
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
