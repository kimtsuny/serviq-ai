"use client";

import { useState } from "react";
import { Check, Copy, Globe, Mail, MessageCircle, Phone } from "lucide-react";
import type { ChannelType } from "../../types/conversation";
import type { Customer } from "../../types/customer";
import {
  AVATAR_TONE_CLASSES,
  getChannelLabel,
} from "../../utils/conversation.utils";

interface CustomerProfileProps {
  customer: Customer;
  currentChannel: ChannelType;
}

export function CustomerProfile({
  customer,
  currentChannel,
}: CustomerProfileProps) {
  const [copiedField, setCopiedField] = useState<"phone" | "email" | null>(null);

  const handleCopy = (field: "phone" | "email", value: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1600);
  };

  const isWhatsApp = currentChannel === "whatsapp";

  return (
    <div className="space-y-4 border-b border-border p-4">
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-2.5">
          <span
            className={`flex h-14 w-14 items-center justify-center rounded-full border text-base font-bold ${
              AVATAR_TONE_CLASSES[customer.avatarTone]
            }`}
            aria-hidden="true"
          >
            {customer.initials}
          </span>
          <span
            className={`absolute bottom-0 start-0 h-3.5 w-3.5 rounded-full border-2 border-surface ${
              isWhatsApp ? "bg-success" : "bg-sky-600"
            }`}
            aria-hidden="true"
          />
        </div>
        <h3 className="text-sm font-bold text-foreground">{customer.name}</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {customer.customerSince}
        </p>

        <div className="mt-3 flex items-center justify-center gap-2">
          {customer.phone && (
            <button
              type="button"
              onClick={() => handleCopy("phone", customer.phone ?? "")}
              aria-label="نسخ رقم الهاتف"
              title="نسخ رقم الهاتف"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-dashboard-bg/60 text-foreground transition-colors hover:border-primary/30 hover:text-primary"
            >
              <Phone className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
            </button>
          )}
          {customer.email && (
            <button
              type="button"
              onClick={() => handleCopy("email", customer.email ?? "")}
              aria-label="نسخ البريد الإلكتروني"
              title="نسخ البريد الإلكتروني"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-dashboard-bg/60 text-foreground transition-colors hover:border-primary/30 hover:text-primary"
            >
              <Mail className="h-3.5 w-3.5" strokeWidth={1.9} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <dl className="space-y-2.5 text-xs">
        {customer.phone && (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-dashboard-bg/60 px-3 py-2">
            <div className="min-w-0">
              <dt className="text-[11px] text-muted-foreground">رقم الهاتف</dt>
              <dd
                dir="ltr"
                className="mt-0.5 truncate text-right font-medium text-foreground tabular-nums"
              >
                {customer.phone}
              </dd>
            </div>
            <button
              type="button"
              onClick={() => handleCopy("phone", customer.phone ?? "")}
              aria-label="نسخ رقم الهاتف"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
            >
              {copiedField === "phone" ? (
                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        )}

        {customer.email && (
          <div className="flex items-center justify-between gap-2 rounded-xl bg-dashboard-bg/60 px-3 py-2">
            <div className="min-w-0">
              <dt className="text-[11px] text-muted-foreground">
                البريد الإلكتروني
              </dt>
              <dd
                dir="ltr"
                className="mt-0.5 truncate text-right font-medium text-foreground"
              >
                {customer.email}
              </dd>
            </div>
            <button
              type="button"
              onClick={() => handleCopy("email", customer.email ?? "")}
              aria-label="نسخ البريد الإلكتروني"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
            >
              {copiedField === "email" ? (
                <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-2 px-1 pt-0.5">
          <dt className="text-muted-foreground">القناة الحالية</dt>
          <dd
            className={`inline-flex items-center gap-1.5 font-semibold ${
              isWhatsApp ? "text-success" : "text-sky-700"
            }`}
          >
            {isWhatsApp ? (
              <MessageCircle className="h-3.5 w-3.5" strokeWidth={2.1} aria-hidden="true" />
            ) : (
              <Globe className="h-3.5 w-3.5" strokeWidth={2.1} aria-hidden="true" />
            )}
            <span>{getChannelLabel(currentChannel)}</span>
          </dd>
        </div>
      </dl>
    </div>
  );
}
