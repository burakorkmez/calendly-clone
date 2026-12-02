"use client";

import { useMutation } from "convex/react";
import { Check, Clock, Loader2, MapPin, Plus, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/convex/_generated/api";
import type { Doc } from "@/convex/_generated/dataModel";
import { EVENT_COLORS, eventTypeError } from "@/convex/lib/eventType";
import { slugError, slugify } from "@/convex/lib/slug";
import { errorMessage } from "@/lib/errors";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

const DURATION_PRESETS = [15, 30, 45, 60, 90];

export function EventTypeForm({ eventType, username, plan }: { eventType?: Doc<"eventTypes">; username: string; plan: "free" | "pro" }) {
  const router = useRouter();
  const create = useMutation(api.eventTypes.create);
  const update = useMutation(api.eventTypes.update);

  const [title, setTitle] = useState(eventType?.title ?? "");
  const [slug, setSlug] = useState(eventType?.slug ?? "");
  // New events follow the title until the URL is edited by hand; existing ones never change on their own.
  const [slugTouched, setSlugTouched] = useState(Boolean(eventType));
  const [durationMinutes, setDurationMinutes] = useState(eventType?.durationMinutes ?? 30);
  const [location, setLocation] = useState(eventType?.location ?? "");
  const [description, setDescription] = useState(eventType?.description ?? "");
  const [color, setColor] = useState<string>(eventType?.color ?? EVENT_COLORS[0]);
  const [questions, setQuestions] = useState(eventType?.questions ?? []);
  const [saving, setSaving] = useState(false);

  const fields = { title, slug, durationMinutes, location, description, color, questions: questions.filter((q) => q.label.trim()) };
  const error = eventTypeError(fields) ?? slugError(slug);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (error) return toast.error(error);
    setSaving(true);
    try {
      if (eventType) await update({ id: eventType._id, ...fields });
      else await create(fields);
      toast.success(eventType ? "Changes saved" : "Event type created");
      router.push("/dashboard/event-types");
    } catch (err) {
      toast.error(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
      <div className="space-y-6 rounded-[1.75rem] border bg-card p-6 sm:p-8">
        <Field label="Name" htmlFor="title">
          <Input
            id="title"
            value={title}
            maxLength={80}
            placeholder="30-minute intro call"
            autoFocus={!eventType}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
          />
        </Field>

        <Field label="Link" htmlFor="slug" hint={slugError(slug) && slug ? slugError(slug) : undefined}>
          <div className="flex h-9 items-center rounded-md border border-input bg-background text-sm focus-within:ring-3 focus-within:ring-ring/50">
            <span className="truncate pl-3 text-muted-foreground">
              {window.location.host}/{username}/
            </span>
            <input
              id="slug"
              value={slug}
              maxLength={50}
              placeholder="intro-call"
              className="h-full min-w-16 flex-1 bg-transparent pr-3 outline-none"
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase().replace(/\s/g, "-"));
              }}
            />
          </div>
        </Field>

        <Field label="Duration">
          <div className="flex flex-wrap items-center gap-2">
            {DURATION_PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setDurationMinutes(m)}
                className={cn(
                  "rounded-full border px-4 py-1.5 text-sm transition-colors",
                  durationMinutes === m ? "border-primary bg-accent text-accent-foreground" : "hover:bg-muted",
                )}
              >
                {formatDuration(m)}
              </button>
            ))}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Input
                type="number"
                min={5}
                max={480}
                step={5}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-20"
                aria-label="Custom duration in minutes"
              />
              min
            </div>
          </div>
        </Field>

        <Field label="Location" htmlFor="location" hint="A video link, phone number or address. Shown after booking.">
          <Input
            id="location"
            value={location}
            maxLength={200}
            placeholder="https://meet.google.com/…"
            onChange={(e) => setLocation(e.target.value)}
          />
        </Field>

        <Field label="Description" htmlFor="description">
          <Textarea
            id="description"
            value={description}
            maxLength={500}
            rows={4}
            placeholder="What's this meeting about?"
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>

        <Field label="Color">
          <div className="flex gap-3">
            {EVENT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-label={`Color ${c}`}
                className="flex size-8 items-center justify-center rounded-full ring-offset-2 ring-offset-card transition-transform hover:scale-110 data-[on=true]:ring-2 data-[on=true]:ring-foreground/40"
                data-on={color === c}
                style={{ backgroundColor: c }}
              >
                {color === c && <Check className="size-4 text-white" />}
              </button>
            ))}
          </div>
        </Field>

        <Field label="Booking questions" hint={plan === "pro" ? "Guests answer these when booking. Name and email are always asked." : undefined}>
          {plan === "pro" ? (
            <div className="space-y-2">
              {questions.map((q, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Input
                    value={q.label}
                    maxLength={100}
                    placeholder="e.g. What would you like to discuss?"
                    aria-label={`Question ${i + 1}`}
                    onChange={(e) => setQuestions(questions.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                  />
                  <label className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
                    <Switch size="sm" checked={q.required} onCheckedChange={(required) => setQuestions(questions.map((x, j) => (j === i ? { ...x, required } : x)))} />
                    Required
                  </label>
                  <Button type="button" variant="ghost" size="icon" aria-label="Remove question" onClick={() => setQuestions(questions.filter((_, j) => j !== i))}>
                    <X />
                  </Button>
                </div>
              ))}
              {questions.length < 10 && (
                <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => setQuestions([...questions, { label: "", required: false }])}>
                  <Plus /> Add question
                </Button>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed p-4 text-sm text-muted-foreground">
              <span>Ask guests your own questions when they book.</span>
              <Link href="/dashboard/settings#billing" className="flex items-center gap-1 font-medium text-primary">
                <Sparkles className="size-4" /> Pro feature
              </Link>
            </div>
          )}
        </Field>

        <div className="flex justify-end gap-3 border-t pt-6">
          <Button asChild variant="ghost" className="rounded-full">
            <Link href="/dashboard/event-types">Cancel</Link>
          </Button>
          <Button type="submit" className="rounded-full px-6" disabled={saving || Boolean(error)}>
            {saving && <Loader2 className="animate-spin" />}
            {eventType ? "Save changes" : "Create event type"}
          </Button>
        </div>
      </div>

      {/* Live preview of how guests will see it */}
      <div className="lg:sticky lg:top-8">
        <p className="eyebrow mb-3 text-muted-foreground">Preview</p>
        <div className="overflow-hidden rounded-[1.75rem] border bg-card">
          <div className="h-1.5" style={{ backgroundColor: color }} />
          <div className="p-6">
            <p className="text-sm text-muted-foreground">@{username}</p>
            <p className="mt-2 font-display text-2xl font-light break-words">{title || "Untitled event"}</p>
            <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
              <p className="flex items-center gap-2">
                <Clock className="size-3.5" /> {formatDuration(durationMinutes || 0)}
              </p>
              {location && (
                <p className="flex items-center gap-2">
                  <MapPin className="size-3.5 shrink-0" /> <span className="truncate">{location}</span>
                </p>
              )}
            </div>
            {description && <p className="mt-4 text-sm whitespace-pre-line">{description}</p>}
          </div>
        </div>
      </div>
    </form>
  );
}

function Field({ label, htmlFor, hint, children }: { label: string; htmlFor?: string; hint?: string | null; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
