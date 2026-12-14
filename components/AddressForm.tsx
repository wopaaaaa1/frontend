"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Address, AddressInput } from "@/lib/types";

const EMPTY: AddressInput = {
  label: "Home",
  recipient_name: "",
  contact_phone: "",
  line1: "",
  line2: "",
  city: "",
  state_province: "",
  postal_code: "",
  country_code: "US",
  is_default_shipping: false,
  is_default_billing: false,
};

type FieldKey = keyof AddressInput;

const REQUIRED: FieldKey[] = [
  "recipient_name",
  "line1",
  "city",
  "postal_code",
  "country_code",
];

interface AddressFormProps {
  initial?: Address | null;
  submitLabel?: string;
  onSubmit: (input: AddressInput) => Promise<unknown>;
  onCancel?: () => void;
  onSaved?: (address: Address) => void;
  compact?: boolean;
  className?: string;
}

function toInput(address: Address): AddressInput {
  return {
    label: address.label ?? "Home",
    recipient_name: address.recipient_name,
    contact_phone: address.contact_phone ?? "",
    line1: address.line1,
    line2: address.line2 ?? "",
    city: address.city,
    state_province: address.state_province ?? "",
    postal_code: address.postal_code,
    country_code: address.country_code,
    is_default_shipping: Boolean(address.is_default_shipping),
    is_default_billing: Boolean(address.is_default_billing),
  };
}

export function AddressForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
  onSaved,
  compact = false,
  className,
}: AddressFormProps) {
  const [values, setValues] = useState<AddressInput>(
    initial ? toInput(initial) : { ...EMPTY }
  );
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [pending, setPending] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const update = <K extends FieldKey>(key: K, value: AddressInput[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);

    const nextErrors: Partial<Record<FieldKey, string>> = {};
    for (const key of REQUIRED) {
      const value = values[key];
      if (typeof value !== "string" || !value.trim()) {
        nextErrors[key] = "Required";
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError("Please complete the highlighted fields.");
      return;
    }

    setPending(true);
    try {
      const saved = (await onSubmit({
        ...values,
        recipient_name: values.recipient_name.trim(),
        line1: values.line1.trim(),
        line2: values.line2?.trim() || null,
        city: values.city.trim(),
        state_province: values.state_province?.trim() || null,
        postal_code: values.postal_code.trim(),
        country_code: values.country_code.trim().toUpperCase(),
        label: values.label?.trim() || "Home",
        contact_phone: values.contact_phone?.trim() || null,
      })) as Address;
      onSaved?.(saved);
    } catch (caught) {
      setFormError(
        caught instanceof Error
          ? caught.message
          : "We could not save that address."
      );
    } finally {
      setPending(false);
    }
  };

  const inputClass =
    "h-10 rounded-lg border-sand-border bg-sand/70 text-espresso placeholder:text-espresso-muted/50 focus-visible:border-terracotta focus-visible:ring-terracotta/20";

  return (
    <form
      onSubmit={handleSubmit}
      className={cn("space-y-3", className)}
      noValidate
    >
      <div
        className={cn(
          "grid gap-3",
          compact ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3"
        )}
      >
        <div className="space-y-1.5">
          <Label htmlFor="addr-label" className="text-xs text-espresso-muted">
            Label
          </Label>
          <Input
            id="addr-label"
            className={inputClass}
            value={values.label ?? ""}
            onChange={(event) => update("label", event.target.value)}
            placeholder="Home, Studio…"
          />
        </div>

        <div className="space-y-1.5">
          <Label
            htmlFor="addr-recipient"
            className="text-xs text-espresso-muted"
          >
            Recipient *
          </Label>
          <Input
            id="addr-recipient"
            className={inputClass}
            value={values.recipient_name}
            aria-invalid={Boolean(errors.recipient_name)}
            onChange={(event) => update("recipient_name", event.target.value)}
            placeholder="Sora Alden"
          />
          {errors.recipient_name && (
            <p className="text-[0.7rem] text-destructive">
              {errors.recipient_name}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="addr-phone" className="text-xs text-espresso-muted">
            Phone
          </Label>
          <Input
            id="addr-phone"
            className={inputClass}
            value={values.contact_phone ?? ""}
            onChange={(event) => update("contact_phone", event.target.value)}
            placeholder="+1 555 0100"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="addr-line1" className="text-xs text-espresso-muted">
            Street address *
          </Label>
          <Input
            id="addr-line1"
            className={inputClass}
            value={values.line1}
            aria-invalid={Boolean(errors.line1)}
            onChange={(event) => update("line1", event.target.value)}
            placeholder="18 Alder Lane"
          />
          {errors.line1 && (
            <p className="text-[0.7rem] text-destructive">{errors.line1}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="addr-line2" className="text-xs text-espresso-muted">
            Apartment, suite
          </Label>
          <Input
            id="addr-line2"
            className={inputClass}
            value={values.line2 ?? ""}
            onChange={(event) => update("line2", event.target.value)}
            placeholder="Unit 4"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="addr-city" className="text-xs text-espresso-muted">
            City *
          </Label>
          <Input
            id="addr-city"
            className={inputClass}
            value={values.city}
            aria-invalid={Boolean(errors.city)}
            onChange={(event) => update("city", event.target.value)}
            placeholder="Portland"
          />
          {errors.city && (
            <p className="text-[0.7rem] text-destructive">{errors.city}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="addr-state" className="text-xs text-espresso-muted">
            State / Province
          </Label>
          <Input
            id="addr-state"
            className={inputClass}
            value={values.state_province ?? ""}
            onChange={(event) => update("state_province", event.target.value)}
            placeholder="Oregon"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="addr-postal" className="text-xs text-espresso-muted">
            Postal code *
          </Label>
          <Input
            id="addr-postal"
            className={inputClass}
            value={values.postal_code}
            aria-invalid={Boolean(errors.postal_code)}
            onChange={(event) => update("postal_code", event.target.value)}
            placeholder="97205"
          />
          {errors.postal_code && (
            <p className="text-[0.7rem] text-destructive">
              {errors.postal_code}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="addr-country" className="text-xs text-espresso-muted">
            Country *
          </Label>
          <Input
            id="addr-country"
            className={inputClass}
            value={values.country_code}
            maxLength={2}
            aria-invalid={Boolean(errors.country_code)}
            onChange={(event) =>
              update("country_code", event.target.value.toUpperCase())
            }
            placeholder="US"
          />
          {errors.country_code && (
            <p className="text-[0.7rem] text-destructive">
              {errors.country_code}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-espresso-muted">
          <input
            type="checkbox"
            className="size-4 accent-[#9E5A36]"
            checked={Boolean(values.is_default_shipping)}
            onChange={(event) =>
              update("is_default_shipping", event.target.checked)
            }
          />
          Default shipping address
        </label>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-espresso-muted">
          <input
            type="checkbox"
            className="size-4 accent-[#9E5A36]"
            checked={Boolean(values.is_default_billing)}
            onChange={(event) =>
              update("is_default_billing", event.target.checked)
            }
          />
          Default billing address
        </label>
      </div>

      {formError && (
        <p role="alert" className="text-xs leading-relaxed text-destructive">
          {formError}
        </p>
      )}

      <div className="flex items-center gap-2">
        <Button
          type="submit"
          disabled={pending}
          className="h-9 rounded-full bg-terracotta px-4 text-xs text-sand hover:bg-terracotta-deep"
        >
          {pending && (
            <LoaderCircle className="size-3.5 animate-spin-slow" aria-hidden="true" />
          )}
          {pending ? "Saving…" : (submitLabel ?? (initial ? "Save address" : "Add address"))}
        </Button>
        {onCancel && (
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            className="h-9 rounded-full px-3 text-xs text-espresso-muted hover:text-espresso"
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
