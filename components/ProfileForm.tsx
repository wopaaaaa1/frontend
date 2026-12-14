"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Customer, CustomerProfileInput } from "@/lib/types";

const EMPTY: CustomerProfileInput = {
  first_name: "",
  middle_name: "",
  last_name: "",
  email: "",
  phone: "",
  date_of_birth: "",
  gender: "prefer_not_to_say",
  company_name: "",
  tax_id: "",
  marketing_opt_in: false,
};

const GENDERS = [
  { value: "prefer_not_to_say", label: "Prefer not to say" },
  { value: "female", label: "Female" },
  { value: "male", label: "Male" },
  { value: "non_binary", label: "Non-binary" },
];

type FieldKey = keyof CustomerProfileInput;

interface ProfileFormProps {
  initial?: Customer | null;
  submitLabel?: string;
  onSubmit: (profile: CustomerProfileInput) => Promise<unknown>;
  onSaved?: () => void;
  className?: string;
}

function toInput(customer: Customer): CustomerProfileInput {
  return {
    first_name: customer.first_name ?? "",
    middle_name: customer.middle_name ?? "",
    last_name: customer.last_name ?? "",
    email: customer.email ?? "",
    phone: customer.phone ?? "",
    date_of_birth: customer.date_of_birth
      ? String(customer.date_of_birth).slice(0, 10)
      : "",
    gender: customer.gender ?? "prefer_not_to_say",
    company_name: customer.company_name ?? "",
    tax_id: customer.tax_id ?? "",
    marketing_opt_in: Boolean(customer.marketing_opt_in),
  };
}

const inputClass =
  "h-10 rounded-lg border-sand-border bg-sand/70 text-espresso placeholder:text-espresso-muted/50 focus-visible:border-terracotta focus-visible:ring-terracotta/20";

export function ProfileForm({
  initial,
  submitLabel,
  onSubmit,
  onSaved,
  className,
}: ProfileFormProps) {
  const [values, setValues] = useState<CustomerProfileInput>(
    initial ? toInput(initial) : { ...EMPTY }
  );
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [pending, setPending] = useState(false);

  const update = <K extends FieldKey>(
    key: K,
    value: CustomerProfileInput[K]
  ) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    const nextErrors: Partial<Record<FieldKey, string>> = {};
    if (!values.first_name.trim()) nextErrors.first_name = "Required";
    if (!values.last_name.trim()) nextErrors.last_name = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) {
      nextErrors.email = "Enter a valid email address";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setError("Please complete the highlighted fields.");
      return;
    }

    setPending(true);
    try {
      await onSubmit({
        first_name: values.first_name.trim(),
        middle_name: values.middle_name?.trim() || null,
        last_name: values.last_name.trim(),
        email: values.email.trim(),
        phone: values.phone?.trim() || null,
        date_of_birth: values.date_of_birth || null,
        gender: values.gender || "prefer_not_to_say",
        company_name: values.company_name?.trim() || null,
        tax_id: values.tax_id?.trim() || null,
        marketing_opt_in: Boolean(values.marketing_opt_in),
      });
      onSaved?.();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "We could not save your profile."
      );
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={cn("space-y-3", className)} noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="profile-first" className="text-xs text-espresso-muted">
            First name *
          </Label>
          <Input
            id="profile-first"
            className={inputClass}
            value={values.first_name}
            aria-invalid={Boolean(errors.first_name)}
            onChange={(event) => update("first_name", event.target.value)}
            placeholder="Sora"
          />
          {errors.first_name && (
            <p className="text-[0.7rem] text-destructive">{errors.first_name}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-last" className="text-xs text-espresso-muted">
            Last name *
          </Label>
          <Input
            id="profile-last"
            className={inputClass}
            value={values.last_name}
            aria-invalid={Boolean(errors.last_name)}
            onChange={(event) => update("last_name", event.target.value)}
            placeholder="Alden"
          />
          {errors.last_name && (
            <p className="text-[0.7rem] text-destructive">{errors.last_name}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-middle" className="text-xs text-espresso-muted">
            Middle name
          </Label>
          <Input
            id="profile-middle"
            className={inputClass}
            value={values.middle_name ?? ""}
            onChange={(event) => update("middle_name", event.target.value)}
            placeholder="Optional"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-email" className="text-xs text-espresso-muted">
            Email *
          </Label>
          <Input
            id="profile-email"
            type="email"
            className={inputClass}
            value={values.email}
            aria-invalid={Boolean(errors.email)}
            onChange={(event) => update("email", event.target.value)}
            placeholder="you@example.com"
          />
          {errors.email && (
            <p className="text-[0.7rem] text-destructive">{errors.email}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-phone" className="text-xs text-espresso-muted">
            Phone
          </Label>
          <Input
            id="profile-phone"
            type="tel"
            className={inputClass}
            value={values.phone ?? ""}
            onChange={(event) => update("phone", event.target.value)}
            placeholder="+1 555 0100"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-dob" className="text-xs text-espresso-muted">
            Date of birth
          </Label>
          <Input
            id="profile-dob"
            type="date"
            className={inputClass}
            value={values.date_of_birth ?? ""}
            onChange={(event) => update("date_of_birth", event.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-gender" className="text-xs text-espresso-muted">
            Gender
          </Label>
          <select
            id="profile-gender"
            className={cn(inputClass, "w-full px-2.5 text-sm outline-none")}
            value={values.gender ?? "prefer_not_to_say"}
            onChange={(event) => update("gender", event.target.value)}
          >
            {GENDERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile-company" className="text-xs text-espresso-muted">
            Company
          </Label>
          <Input
            id="profile-company"
            className={inputClass}
            value={values.company_name ?? ""}
            onChange={(event) => update("company_name", event.target.value)}
            placeholder="Optional"
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-start gap-2 text-xs leading-relaxed text-espresso-muted">
        <input
          type="checkbox"
          className="mt-0.5 size-4 accent-[#9E5A36]"
          checked={Boolean(values.marketing_opt_in)}
          onChange={(event) => update("marketing_opt_in", event.target.checked)}
        />
        Send me the occasional studio letter about new pieces and restocks.
      </label>

      {error && (
        <p role="alert" className="text-xs leading-relaxed text-destructive">
          {error}
        </p>
      )}

      <Button
        type="submit"
        disabled={pending}
        className="h-9 rounded-full bg-terracotta px-4 text-xs text-sand hover:bg-terracotta-deep"
      >
        {pending && (
          <LoaderCircle className="size-3.5 animate-spin-slow" aria-hidden="true" />
        )}
        {pending ? "Saving…" : (submitLabel ?? (initial ? "Save profile" : "Create profile"))}
      </Button>
    </form>
  );
}
