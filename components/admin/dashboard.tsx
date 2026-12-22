"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  LoaderCircle,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  Localized,
  ProjectSize,
  SiteContent,
  SiteImage,
} from "@/lib/content";
import { cn } from "@/lib/utils";
import { resizeImageFile } from "@/lib/image-resize";
import { SKILL_ICONS, skillIconKey } from "@/components/ui/skill-icons";

const PROJECT_SIZE_OPTIONS: { value: ProjectSize; label: string }[] = [
  { value: "post", label: "بوست سوشيال ميديا (4:5)" },
  { value: "story", label: "ستوري (9:16)" },
  { value: "small", label: "مربع (1:1)" },
  { value: "tall", label: "طويل / إنفوجراف" },
  { value: "wide", label: "عريض (عمودين)" },
  { value: "large", label: "كبير (عمودين)" },
];

/* ---------- small form primitives ---------- */

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-semibold">{label}</label>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {children}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-input bg-card px-3 py-2 text-sm outline-none transition-colors focus:border-accent";

function LocalizedInput({
  value,
  onChange,
  multiline = false,
}: {
  value: Localized;
  onChange: (next: Localized) => void;
  multiline?: boolean;
}) {
  return (
    <div className="grid gap-2 md:grid-cols-2">
      {(["ar", "en"] as const).map((lang) =>
        multiline ? (
          <textarea
            key={lang}
            dir={lang === "ar" ? "rtl" : "ltr"}
            rows={4}
            value={value[lang]}
            placeholder={lang === "ar" ? "بالعربية" : "In English"}
            onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
            className={inputClass}
          />
        ) : (
          <input
            key={lang}
            dir={lang === "ar" ? "rtl" : "ltr"}
            value={value[lang]}
            placeholder={lang === "ar" ? "بالعربية" : "In English"}
            onChange={(e) => onChange({ ...value, [lang]: e.target.value })}
            className={inputClass}
          />
        )
      )}
    </div>
  );
}

/** URL field with an "upload from device" option — files are resized and
    stored as data URLs, so no separate file host is needed. */
function ImageInput({
  value,
  onChange,
  urlPlaceholder = "https://...",
  maxDimension,
  forceJpeg,
}: {
  value: string;
  onChange: (next: string) => void;
  urlPlaceholder?: string;
  /** Uploads are shrunk to this. */
  maxDimension?: number;
  /** Store uploads as JPEG, which keeps very tall screenshots small. */
  forceJpeg?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const isUploaded = value.startsWith("data:");

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("لازم تختاري ملف صورة");
      return;
    }
    setError("");
    try {
      onChange(await resizeImageFile(file, { maxDimension, forceJpeg }));
    } catch {
      setError("تعذّر تحميل الصورة، جربي صورة تانية");
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        {isUploaded ? (
          <div className="flex-1 rounded-xl border border-input bg-muted px-3 py-2 text-sm text-muted-foreground">
            صورة مرفوعة من جهازك
          </div>
        ) : (
          <input
            dir="ltr"
            value={value}
            placeholder={urlPlaceholder}
            onChange={(e) => onChange(e.target.value)}
            className={cn(inputClass, "flex-1")}
          />
        )}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-dashed border-accent/60 px-3 py-2 text-sm font-semibold text-accent transition-colors hover:bg-accent/10"
        >
          <Upload className="h-4 w-4" /> رفع صورة
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </div>
      {error ? <p className="text-xs text-red-500">{error}</p> : null}
      {value ? (
        <div className="relative inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt=""
            className="h-20 w-32 rounded-lg border border-border object-cover"
          />
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="حذف الصورة"
            className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}
    </div>
  );
}

function SectionCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-5 rounded-3xl border border-border bg-card/60 p-6 shadow-sm">
      <h2 className="text-lg font-extrabold">
        {title}
        <span className="text-accent">.</span>
      </h2>
      {children}
    </section>
  );
}

function AddButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-accent/60 px-4 py-1.5 text-sm font-semibold text-accent transition-colors hover:bg-accent/10"
    >
      <Plus className="h-4 w-4" /> {label}
    </button>
  );
}

function RemoveButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="حذف"
      className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-500"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  );
}

/* ---------- image lists ---------- */

const MAX_GALLERY_IMAGES = 12;

const GALLERY_SLIDERS = [
  { key: "speed", label: "سرعة الحركة", min: 0, max: 150, step: 5 },
  { key: "cellSize", label: "حجم المربعات", min: 6, max: 40, step: 1 },
  { key: "scatter", label: "قوة التفتت", min: 0, max: 320, step: 10 },
] as const;

const TRAIL_SLIDERS = [
  { key: "size", label: "حجم الصور", min: 80, max: 280, step: 10 },
  { key: "spacing", label: "المسافة بين الصور", min: 40, max: 240, step: 10 },
  { key: "gravity", label: "سرعة السقوط", min: 600, max: 5000, step: 100 },
] as const;

function Sliders<K extends string>({
  sliders,
  values,
  onChange,
}: {
  sliders: readonly {
    key: K;
    label: string;
    min: number;
    max: number;
    step: number;
  }[];
  values: Record<K, number>;
  onChange: (key: K, value: number) => void;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {sliders.map(({ key, label, min, max, step }) => (
        <Field key={key} label={`${label}: ${values[key]}`}>
          <input
            type="range"
            aria-label={label}
            min={min}
            max={max}
            step={step}
            value={values[key]}
            onChange={(e) => onChange(key, Number(e.target.value))}
            className="w-full accent-[var(--accent)]"
          />
        </Field>
      ))}
    </div>
  );
}

/** Thumbnail loaded the way the hero gallery loads it (CORS), so a link that would
    not show up on the site is flagged here first. */
function GalleryThumb({ url }: { url: string }) {
  const [blocked, setBlocked] = useState(false);

  if (blocked) {
    return (
      <p className="flex h-28 w-24 shrink-0 items-center rounded-lg bg-red-500/10 p-2 text-xs leading-relaxed text-red-500">
        الرابط ده مش هيظهر في الموقع، ارفعي الصورة من جهازك
      </p>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt=""
      crossOrigin={url.startsWith("data:") ? undefined : "anonymous"}
      onError={() => setBlocked(true)}
      className="h-28 w-24 shrink-0 rounded-lg border border-border object-cover"
    />
  );
}

function ImageListEditor({
  label,
  images,
  maxDimension,
  onChange,
}: {
  label: string;
  images: SiteImage[];
  /** Uploads are shrunk to this, since they are saved inside the content. */
  maxDimension: number;
  onChange: (mutate: (draft: SiteImage[]) => void) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const room = MAX_GALLERY_IMAGES - images.length;

  function add(urls: string[]) {
    onChange((d) => {
      d.push(...urls.map((url) => ({ url, alt: { ar: "", en: "" } })));
    });
  }

  function move(from: number, to: number) {
    onChange((d) => {
      const [image] = d.splice(from, 1);
      d.splice(to, 0, image);
    });
  }

  async function handleFiles(files: File[]) {
    if (files.length === 0) return;
    setBusy(true);
    const results = await Promise.allSettled(
      files
        .slice(0, room)
        .map((file) =>
          resizeImageFile(file, { maxDimension, forceJpeg: true })
        )
    );
    const urls = results.flatMap((r) =>
      r.status === "fulfilled" ? [r.value] : []
    );
    add(urls);
    setError(
      files.length > room
        ? `الحد الأقصى ${MAX_GALLERY_IMAGES} صورة، فباقي الصور ماتضافتش`
        : urls.length < files.length
          ? "في صور ماقدرناش نقراها، جربي ترفعيها JPG أو PNG"
          : ""
    );
    setBusy(false);
  }

  function addLink() {
    const url = link.trim();
    if (!/^https:\/\//i.test(url)) {
      setError("الرابط لازم يبدأ بـ https://");
      return;
    }
    add([url]);
    setLink("");
    setError("");
  }

  return (
      <Field
        label={`${label} (${images.length} من ${MAX_GALLERY_IMAGES})`}
        hint="تقدري تختاري كذا صورة مرة واحدة. الصور الطولية بتظهر أحسن، والباقي بيتقص من الأطراف."
      >
        <div className="space-y-3">
          {images.map((image, i) => (
            <div
              key={i}
              className="flex items-center gap-3 rounded-2xl border border-border p-3"
            >
              <GalleryThumb key={image.url} url={image.url} />
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="text-xs text-muted-foreground">
                  وصف الصورة (اختياري، لقارئات الشاشة)
                </p>
                <LocalizedInput
                  value={image.alt}
                  onChange={(v) => onChange((d) => (d[i].alt = v))}
                />
              </div>
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  aria-label="تقديم الصورة"
                  disabled={i === 0}
                  onClick={() => move(i, i - 1)}
                  className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="تأخير الصورة"
                  disabled={i === images.length - 1}
                  onClick={() => move(i, i + 1)}
                  className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <RemoveButton
                  onClick={() => onChange((d) => d.splice(i, 1))}
                />
              </div>
            </div>
          ))}

          {room > 0 ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {busy ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                رفع صور
              </button>
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                  handleFiles(Array.from(e.target.files ?? []));
                  e.target.value = "";
                }}
              />
              <input
                dir="ltr"
                value={link}
                placeholder="https://..."
                aria-label="رابط صورة"
                onChange={(e) => setLink(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") addLink();
                }}
                className={cn(inputClass, "min-w-48 flex-1")}
              />
              <AddButton label="إضافة رابط" onClick={addLink} />
            </div>
          ) : null}
          {error ? <p className="text-xs text-red-500">{error}</p> : null}
        </div>
      </Field>
  );
}

/* ---------- dashboard ---------- */

const TABS = [
  { id: "hero", label: "الهيرو" },
  { id: "trail", label: "الجملة" },
  { id: "skills", label: "المهارات" },
  { id: "compare", label: "قبل وبعد" },
  { id: "projects", label: "الأعمال" },
  { id: "sites", label: "المواقع" },
  { id: "reels", label: "الريلز" },
  { id: "contact", label: "التواصل" },
  { id: "game", label: "الألعاب" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export function Dashboard({ initialContent }: { initialContent: SiteContent }) {
  const router = useRouter();
  const [content, setContent] = useState<SiteContent>(initialContent);
  const [tab, setTab] = useState<TabId>("hero");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "saved" | "error" | "too-large"
  >("idle");

  function update(mutate: (draft: SiteContent) => void) {
    setContent((prev) => {
      const draft = structuredClone(prev);
      mutate(draft);
      return draft;
    });
    setStatus("idle");
  }

  async function handleSave() {
    setSaving(true);
    setStatus("idle");
    try {
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(content),
      });
      setStatus(res.ok ? "saved" : res.status === 413 ? "too-large" : "error");
      if (res.ok) router.refresh();
    } catch {
      setStatus("error");
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div dir="rtl" className="min-h-screen bg-background text-foreground">
      {/* top bar */}
      <header className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4">
          <h1 className="text-lg font-extrabold">
            لوحة التحكم<span className="text-accent">.</span>
          </h1>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-1.5 text-sm font-medium transition-colors hover:border-accent"
            >
              <ExternalLink className="h-4 w-4" /> عرض الموقع
            </Link>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-1.5 text-sm font-semibold text-accent-foreground transition-all hover:opacity-90 disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : status === "saved" ? (
                <Check className="h-4 w-4" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving ? "جارٍ الحفظ..." : status === "saved" ? "تم الحفظ" : "حفظ"}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="تسجيل الخروج"
              className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-red-500/10 hover:text-red-500"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
        {/* tabs */}
        <div className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-4 pb-3">
          {TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors",
                tab === item.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </header>

      {status === "error" || status === "too-large" ? (
        <div className="mx-auto mt-4 max-w-5xl px-4">
          <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm font-medium text-red-500">
            {status === "too-large"
              ? "لم يتم الحفظ — حجم الصور المرفوعة كبير. احذفي بعض الصور وحاولي مرة أخرى."
              : "لم يتم الحفظ — تأكدي أنك مسجلة الدخول وحاولي مرة أخرى."}
          </p>
        </div>
      ) : null}

      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        {tab === "hero" ? (
          <SectionCard title="قسم الهيرو">
            <Field label="اسم الموقع (يظهر في الشريط العلوي)">
              <LocalizedInput
                value={content.siteName}
                onChange={(v) => update((d) => (d.siteName = v))}
              />
            </Field>
            <Field label="التحية">
              <LocalizedInput
                value={content.hero.greeting}
                onChange={(v) => update((d) => (d.hero.greeting = v))}
              />
            </Field>
            <Field label="الاسم">
              <LocalizedInput
                value={content.hero.name}
                onChange={(v) => update((d) => (d.hero.name = v))}
              />
            </Field>
            <Field label="الوصف المختصر">
              <LocalizedInput
                value={content.hero.tagline}
                onChange={(v) => update((d) => (d.hero.tagline = v))}
              />
            </Field>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="الزر الأساسي">
                <LocalizedInput
                  value={content.hero.ctaPrimary}
                  onChange={(v) => update((d) => (d.hero.ctaPrimary = v))}
                />
              </Field>
              <Field label="الزر الثانوي">
                <LocalizedInput
                  value={content.hero.ctaSecondary}
                  onChange={(v) => update((d) => (d.hero.ctaSecondary = v))}
                />
              </Field>
            </div>
            <ImageListEditor
              label="صور الهيرو"
              images={content.hero.gallery.images}
              maxDimension={900}
              onChange={(mutate) =>
                update((d) => mutate(d.hero.gallery.images))
              }
            />
            <Sliders
              sliders={GALLERY_SLIDERS}
              values={content.hero.gallery}
              onChange={(key, value) =>
                update((d) => (d.hero.gallery[key] = value))
              }
            />
          </SectionCard>
        ) : null}

        {tab === "trail" ? (
          <SectionCard title="سكشن الجملة">
            <Field
              label="الجملة"
              hint="ضعي الكلمة بين نجمتين *هكذا* لتظهر داخل إطار. لو الجملة فاضية السكشن بيختفي."
            >
              <LocalizedInput
                multiline
                value={content.trail.sentence}
                onChange={(v) => update((d) => (d.trail.sentence = v))}
              />
            </Field>
            <ImageListEditor
              label="الصور اللي بتخرج مع الماوس"
              images={content.trail.images}
              maxDimension={480}
              onChange={(mutate) => update((d) => mutate(d.trail.images))}
            />
            <Sliders
              sliders={TRAIL_SLIDERS}
              values={content.trail}
              onChange={(key, value) => update((d) => (d.trail[key] = value))}
            />
          </SectionCard>
        ) : null}

        {tab === "skills" ? (
          <SectionCard title="قسم المهارات">
            <Field label="العنوان">
              <LocalizedInput
                value={content.skills.heading}
                onChange={(v) => update((d) => (d.skills.heading = v))}
              />
            </Field>
            <div className="space-y-4">
              {content.skills.items.map((skill, i) => (
                <div
                  key={i}
                  className="flex flex-wrap items-center gap-3 rounded-2xl border border-border p-4"
                >
                  <div className="min-w-64 flex-1">
                    <LocalizedInput
                      value={skill.name}
                      onChange={(v) =>
                        update((d) => (d.skills.items[i].name = v))
                      }
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={skill.level}
                      onChange={(e) =>
                        update(
                          (d) =>
                            (d.skills.items[i].level = Number(e.target.value))
                        )
                      }
                      className="w-32 accent-[var(--accent)]"
                    />
                    <span className="w-10 text-sm font-semibold">
                      {skill.level}%
                    </span>
                  </div>
                  <RemoveButton
                    onClick={() => update((d) => d.skills.items.splice(i, 1))}
                  />
                  <div className="grid w-full gap-4 md:grid-cols-2">
                    <Field label="أيقونة المهارة">
                      <div className="flex flex-wrap gap-1.5">
                        {Object.entries(SKILL_ICONS).map(
                          ([key, { icon: Icon, label }]) => {
                            const selected =
                              !skill.image && skillIconKey(skill, i) === key;
                            return (
                              <button
                                key={key}
                                type="button"
                                title={label}
                                aria-label={label}
                                aria-pressed={selected}
                                onClick={() =>
                                  update((d) => {
                                    d.skills.items[i].icon = key;
                                    d.skills.items[i].image = "";
                                  })
                                }
                                className={cn(
                                  "rounded-lg border p-2 transition-colors",
                                  selected
                                    ? "border-accent! bg-accent text-accent-foreground"
                                    : "border-border text-muted-foreground hover:border-accent"
                                )}
                              >
                                <Icon className="h-4 w-4" />
                              </button>
                            );
                          }
                        )}
                      </div>
                    </Field>
                    <Field label="أو صورة / لوجو من عندك (اختياري)">
                      <ImageInput
                        value={skill.image ?? ""}
                        maxDimension={256}
                        onChange={(v) =>
                          update((d) => (d.skills.items[i].image = v))
                        }
                      />
                    </Field>
                  </div>
                </div>
              ))}
              <AddButton
                label="إضافة مهارة"
                onClick={() =>
                  update((d) =>
                    d.skills.items.push({
                      name: { ar: "", en: "" },
                      level: 70,
                    })
                  )
                }
              />
            </div>
          </SectionCard>
        ) : null}

        {tab === "compare" ? (
          <SectionCard title="سكشن قبل وبعد">
            <Field label="العنوان">
              <LocalizedInput
                value={content.compare.heading}
                onChange={(v) => update((d) => (d.compare.heading = v))}
              />
            </Field>
            <Field label="العنوان الفرعي">
              <LocalizedInput
                value={content.compare.subheading}
                onChange={(v) => update((d) => (d.compare.subheading = v))}
              />
            </Field>
            <Field label="كلمة «قبل»">
              <LocalizedInput
                value={content.compare.before}
                onChange={(v) => update((d) => (d.compare.before = v))}
              />
            </Field>
            <Field label="كلمة «بعد»">
              <LocalizedInput
                value={content.compare.after}
                onChange={(v) => update((d) => (d.compare.after = v))}
              />
            </Field>
          </SectionCard>
        ) : null}

        {tab === "projects" ? (
          <SectionCard title="قسم الأعمال">
            <Field label="العنوان">
              <LocalizedInput
                value={content.projects.heading}
                onChange={(v) => update((d) => (d.projects.heading = v))}
              />
            </Field>
            <Field label="العنوان الفرعي">
              <LocalizedInput
                value={content.projects.subheading}
                onChange={(v) => update((d) => (d.projects.subheading = v))}
              />
            </Field>
            <div className="space-y-4">
              {content.projects.items.map((project, i) => (
                <div
                  key={i}
                  className="space-y-4 rounded-2xl border border-border p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-muted-foreground">
                      مشروع {i + 1}
                    </span>
                    <RemoveButton
                      onClick={() =>
                        update((d) => d.projects.items.splice(i, 1))
                      }
                    />
                  </div>
                  <Field label="اسم المشروع">
                    <LocalizedInput
                      value={project.title}
                      onChange={(v) =>
                        update((d) => (d.projects.items[i].title = v))
                      }
                    />
                  </Field>
                  <Field label="الوصف">
                    <LocalizedInput
                      multiline
                      value={project.description}
                      onChange={(v) =>
                        update((d) => (d.projects.items[i].description = v))
                      }
                    />
                  </Field>
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field
                      label="صورة / فيديو المشروع"
                      hint="ارفعي صورة من جهازك، أو الصقي رابط صورة أو رابط .mp4 لفيديو يتشغّل تلقائيًا"
                    >
                      <ImageInput
                        value={project.image}
                        onChange={(v) =>
                          update((d) => (d.projects.items[i].image = v))
                        }
                      />
                    </Field>
                    <Field
                      label="مقاس القطعة في الجاليري"
                      hint="الطول بيتظبط لوحده على أبعاد الملف، فالتصميم بيظهر كامل"
                    >
                      <select
                        value={project.size}
                        onChange={(e) =>
                          update(
                            (d) =>
                              (d.projects.items[i].size = e.target
                                .value as ProjectSize)
                          )
                        }
                        className={inputClass}
                      >
                        {PROJECT_SIZE_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field label="رابط المشروع">
                      <input
                        dir="ltr"
                        value={project.link}
                        placeholder="https://..."
                        onChange={(e) =>
                          update(
                            (d) => (d.projects.items[i].link = e.target.value)
                          )
                        }
                        className={inputClass}
                      />
                    </Field>
                    <Field label="الوسوم (مفصولة بفاصلة)">
                      <input
                        dir="ltr"
                        value={project.tags.join(", ")}
                        placeholder="UI, Web"
                        onChange={(e) =>
                          update(
                            (d) =>
                              (d.projects.items[i].tags = e.target.value
                                .split(",")
                                .map((tag) => tag.trim())
                                .filter(Boolean))
                          )
                        }
                        className={inputClass}
                      />
                    </Field>
                  </div>
                </div>
              ))}
              <AddButton
                label="إضافة مشروع"
                onClick={() =>
                  update((d) =>
                    d.projects.items.push({
                      title: { ar: "", en: "" },
                      description: { ar: "", en: "" },
                      tags: [],
                      link: "",
                      image: "",
                      size: "small",
                    })
                  )
                }
              />
            </div>
          </SectionCard>
        ) : null}

        {tab === "sites" ? (
          <SectionCard title="قسم واجهات المواقع">
            <Field label="العنوان">
              <LocalizedInput
                value={content.sites.heading}
                onChange={(v) => update((d) => (d.sites.heading = v))}
              />
            </Field>
            <Field label="العنوان الفرعي">
              <LocalizedInput
                value={content.sites.subheading}
                onChange={(v) => update((d) => (d.sites.subheading = v))}
              />
            </Field>
            <div className="space-y-4">
              {content.sites.items.map((site, i) => (
                <div
                  key={i}
                  className="space-y-4 rounded-2xl border border-border p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-muted-foreground">
                      موقع {i + 1}
                    </span>
                    <RemoveButton
                      onClick={() => update((d) => d.sites.items.splice(i, 1))}
                    />
                  </div>
                  <Field label="اسم الموقع">
                    <LocalizedInput
                      value={site.title}
                      onChange={(v) =>
                        update((d) => (d.sites.items[i].title = v))
                      }
                    />
                  </Field>
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field
                      label="صورة الموقع كامل"
                      hint="لقطة طويلة للصفحة من أولها لآخرها، وهي بتتحرك لوحدها جوه الإطار"
                    >
                      <ImageInput
                        value={site.image}
                        maxDimension={4000}
                        forceJpeg
                        onChange={(v) =>
                          update((d) => (d.sites.items[i].image = v))
                        }
                      />
                    </Field>
                    <Field label="رابط الموقع" hint="اختياري">
                      <input
                        dir="ltr"
                        value={site.link}
                        placeholder="https://..."
                        onChange={(e) =>
                          update(
                            (d) =>
                              (d.sites.items[i].link = e.target.value.trim())
                          )
                        }
                        className={inputClass}
                      />
                    </Field>
                  </div>
                </div>
              ))}
              <AddButton
                label="إضافة موقع"
                onClick={() =>
                  update((d) =>
                    d.sites.items.push({
                      title: { ar: "", en: "" },
                      image: "",
                      link: "",
                    })
                  )
                }
              />
            </div>
          </SectionCard>
        ) : null}

        {tab === "reels" ? (
          <SectionCard title="قسم الريلز">
            <Field label="العنوان">
              <LocalizedInput
                value={content.reels.heading}
                onChange={(v) => update((d) => (d.reels.heading = v))}
              />
            </Field>
            <Field label="العنوان الفرعي">
              <LocalizedInput
                value={content.reels.subheading}
                onChange={(v) => update((d) => (d.reels.subheading = v))}
              />
            </Field>
            <div className="space-y-4">
              {content.reels.items.map((reel, i) => (
                <div
                  key={i}
                  className="space-y-4 rounded-2xl border border-border p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-muted-foreground">
                      ريل {i + 1}
                    </span>
                    <RemoveButton
                      onClick={() => update((d) => d.reels.items.splice(i, 1))}
                    />
                  </div>
                  <Field label="اسم الريل">
                    <LocalizedInput
                      value={reel.title}
                      onChange={(v) =>
                        update((d) => (d.reels.items[i].title = v))
                      }
                    />
                  </Field>
                  <div className="grid gap-4 md:grid-cols-2">
                    <Field
                      label="رابط الفيديو"
                      hint="رابط ريل إنستجرام، أو يوتيوب شورتس، أو فيديو على جوجل درايف متاح لأي حد معاه الرابط، أو رابط .mp4 مباشر"
                    >
                      <input
                        dir="ltr"
                        value={reel.video}
                        placeholder="https://www.instagram.com/reel/..."
                        onChange={(e) =>
                          update(
                            (d) =>
                              (d.reels.items[i].video = e.target.value.trim())
                          )
                        }
                        className={inputClass}
                      />
                    </Field>
                    <Field
                      label="صورة الغلاف"
                      hint="بتظهر قبل ما الريل يشتغل، والأفضل مقاس 9:16"
                    >
                      <ImageInput
                        value={reel.poster}
                        onChange={(v) =>
                          update((d) => (d.reels.items[i].poster = v))
                        }
                      />
                    </Field>
                  </div>
                </div>
              ))}
              <AddButton
                label="إضافة ريل"
                onClick={() =>
                  update((d) =>
                    d.reels.items.push({
                      title: { ar: "", en: "" },
                      video: "",
                      poster: "",
                    })
                  )
                }
              />
            </div>
          </SectionCard>
        ) : null}

        {tab === "contact" ? (
          <SectionCard title="قسم التواصل">
            <Field label="العنوان">
              <LocalizedInput
                value={content.contact.heading}
                onChange={(v) => update((d) => (d.contact.heading = v))}
              />
            </Field>
            <Field label="العنوان الفرعي">
              <LocalizedInput
                value={content.contact.subheading}
                onChange={(v) => update((d) => (d.contact.subheading = v))}
              />
            </Field>
            <Field label="البريد الإلكتروني">
              <input
                dir="ltr"
                type="email"
                value={content.contact.email}
                onChange={(e) =>
                  update((d) => (d.contact.email = e.target.value))
                }
                className={inputClass}
              />
            </Field>
            <Field label="روابط التواصل الاجتماعي">
              <div className="space-y-3">
                {content.contact.socials.map((social, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      dir="ltr"
                      value={social.label}
                      placeholder="LinkedIn"
                      onChange={(e) =>
                        update(
                          (d) => (d.contact.socials[i].label = e.target.value)
                        )
                      }
                      className={cn(inputClass, "max-w-40")}
                    />
                    <input
                      dir="ltr"
                      value={social.url}
                      placeholder="https://..."
                      onChange={(e) =>
                        update(
                          (d) => (d.contact.socials[i].url = e.target.value)
                        )
                      }
                      className={inputClass}
                    />
                    <RemoveButton
                      onClick={() =>
                        update((d) => d.contact.socials.splice(i, 1))
                      }
                    />
                  </div>
                ))}
                <AddButton
                  label="إضافة رابط"
                  onClick={() =>
                    update((d) =>
                      d.contact.socials.push({ label: "", url: "" })
                    )
                  }
                />
              </div>
            </Field>
            <Field label="نص الفوتر">
              <LocalizedInput
                value={content.footer.text}
                onChange={(v) => update((d) => (d.footer.text = v))}
              />
            </Field>
          </SectionCard>
        ) : null}

        {tab === "game" ? (
          <div className="space-y-6">
            <SectionCard title="لعبة العميل (بعد الأعمال)">
              <label className="flex cursor-pointer items-center gap-3 font-medium">
                <input
                  type="checkbox"
                  checked={content.clientGame.enabled}
                  onChange={(e) =>
                    update((d) => (d.clientGame.enabled = e.target.checked))
                  }
                  className="h-5 w-5 accent-[#f599c6]"
                />
                إظهار اللعبة في الموقع
              </label>
              <Field label="العنوان">
                <LocalizedInput
                  value={content.clientGame.heading}
                  onChange={(v) => update((d) => (d.clientGame.heading = v))}
                />
              </Field>
              <Field label="العنوان الفرعي">
                <LocalizedInput
                  value={content.clientGame.subheading}
                  onChange={(v) => update((d) => (d.clientGame.subheading = v))}
                />
              </Field>
            </SectionCard>
            <SectionCard title="اللعبة في آخر الصفحة">
              <label className="flex cursor-pointer items-center gap-3 font-medium">
                <input
                  type="checkbox"
                  checked={content.game.enabled}
                  onChange={(e) =>
                    update((d) => (d.game.enabled = e.target.checked))
                  }
                  className="h-5 w-5 accent-[#f599c6]"
                />
                إظهار اللعبة في الموقع
              </label>
              <Field label="العنوان">
                <LocalizedInput
                  value={content.game.heading}
                  onChange={(v) => update((d) => (d.game.heading = v))}
                />
              </Field>
              <Field label="العنوان الفرعي">
                <LocalizedInput
                  value={content.game.subheading}
                  onChange={(v) => update((d) => (d.game.subheading = v))}
                />
              </Field>
            </SectionCard>
          </div>
        ) : null}
      </main>
    </div>
  );
}
