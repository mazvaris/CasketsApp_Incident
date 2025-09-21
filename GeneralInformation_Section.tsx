import * as React from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// NOTE: Avoid external CDN failures by using a local inline icon instead of importing from "lucide-react".
import { cn } from "@/lib/utils";

/** Inline calendar icon (24x24) to avoid CDN import issues */
const CalendarSvg: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
    <line x1="16" y1="2" x2="16" y2="6"></line>
    <line x1="8" y1="2" x2="8" y2="6"></line>
    <line x1="3" y1="10" x2="21" y2="10"></line>
  </svg>
);

// ===== Schema & Types =====
export const generalInformationSchema = z.object({
  dateOfIncident: z.date({ required_error: "Please select a date." }),
  timeOfIncident: z
    .string()
    .min(1, { message: "Please provide the time." })
    // Basic HH:MM 24h validation
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/i, {
      message: "Use 24-hour format HH:MM",
    }),
  locationOfIncident: z
    .string({ required_error: "Please choose a location." })
    .min(1, "Please choose a location."),
  reportedBy: z
    .string()
    .min(2, { message: "Name & role must be at least 2 characters." })
    .max(200, { message: "Keep it under 200 characters." }),
  contact: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) =>
        !val ||
        /^(?:\+?[0-9\s-]{7,}|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})$/.test(
          val
        ),
      {
        message: "Enter a valid phone number or email (optional)",
      }
    ),
});

export type GeneralInformationValues = z.infer<typeof generalInformationSchema>;

export const LOCATION_OPTIONS = [
  "Office",
  "Workshop",
  "Loading Area",
  "Showroom",
  "Vehicle",
  "Other",
] as const;

export interface GeneralInformationSectionProps {
  /** Optional initial values */
  defaultValues?: Partial<GeneralInformationValues>;
  /** Called whenever values change */
  onChange?: (values: GeneralInformationValues) => void;
  /** Called on submit (if you render the submit button) */
  onSubmit?: (values: GeneralInformationValues) => void;
  /** If true, disables inputs */
  readOnly?: boolean;
  /** If true, shows an inline submit button */
  showSubmit?: boolean;
  className?: string;
}

/**
 * GeneralInformationSection
 *
 * A self-contained section component for the "General Information" part of the form.
 * Uses shadcn/ui, Tailwind, React Hook Form, and Zod for validation.
 */
export default function GeneralInformationSection({
  defaultValues,
  onChange,
  onSubmit,
  readOnly,
  showSubmit,
  className,
}: GeneralInformationSectionProps) {
  const form = useForm<GeneralInformationValues>({
    resolver: zodResolver(generalInformationSchema),
    defaultValues: {
      dateOfIncident: defaultValues?.dateOfIncident ?? undefined,
      timeOfIncident: defaultValues?.timeOfIncident ?? "",
      locationOfIncident: defaultValues?.locationOfIncident ?? "",
      reportedBy: defaultValues?.reportedBy ?? "",
      contact: defaultValues?.contact ?? "",
    },
    mode: "onChange",
  });

  // Emit changes upward whenever the form values are valid
  React.useEffect(() => {
    const subscription = form.watch(() => {
      const values = form.getValues();
      const parse = generalInformationSchema.safeParse(values);
      if (parse.success && onChange) onChange(parse.data);
    });
    return () => subscription.unsubscribe();
  }, [form, onChange]);

  const handleSubmit = (values: GeneralInformationValues) => {
    onSubmit?.(values);
  };

  return (
    <Card className={cn("shadow-md border rounded-2xl p-4 bg-white", className)}>
      <CardHeader>
        <CardTitle className="text-xl font-semibold">General Information</CardTitle>
      </CardHeader>
      <CardContent>
        <Card className="border bg-muted/30 p-4 rounded-xl">
          <Form {...form}>
            <form
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
              onSubmit={form.handleSubmit(handleSubmit)}
            >
              {/* Date of Incident */}
              <FormField
                control={form.control}
                name="dateOfIncident"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Date of Incident</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            disabled={readOnly}
                            className={cn(
                              "justify-start text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            <CalendarSvg className="mr-2 h-4 w-4" />
                            {field.value ? (
                              new Intl.DateTimeFormat(undefined, {
                                year: "numeric",
                                month: "short",
                                day: "2-digit",
                              }).format(field.value)
                            ) : (
                              <span>Pick a date</span>
                            )}
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={(d) => field.onChange(d)}
                          disabled={(date) => date > new Date()}
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Time of Incident */}
              <FormField
                control={form.control}
                name="timeOfIncident"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time of Incident</FormLabel>
                    <FormControl>
                      <Input type="time" disabled={readOnly} {...field} />
                    </FormControl>
                    <FormDescription>Use 24-hour time (HH:MM).</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Location of Incident */}
              <FormField
                control={form.control}
                name="locationOfIncident"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location of Incident</FormLabel>
                    <Select
                      disabled={readOnly}
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a location" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {LOCATION_OPTIONS.map((opt) => (
                          <SelectItem key={opt} value={opt}>
                            {opt}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Reported By (Name & Role) */}
              <FormField
                control={form.control}
                name="reportedBy"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Reported By (Name & Role)</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="e.g., Jane Doe, Supervisor"
                        disabled={readOnly}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Contact Number/Email */}
              <FormField
                control={form.control}
                name="contact"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Contact Number/Email</FormLabel>
                    <FormControl>
                      <Input
                        type="text"
                        placeholder="Optional: phone or email"
                        disabled={readOnly}
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Provide a phone number or email for follow-up (optional).
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {showSubmit && (
                <div className="md:col-span-2 flex justify-end pt-2">
                  <Button type="submit" disabled={readOnly}>
                    Save & Continue
                  </Button>
                </div>
              )}
            </form>
          </Form>
        </Card>
      </CardContent>
    </Card>
  );
}

// ===== Lightweight self-tests & examples (for vitest/jest or manual invocation) =====
export const __examples__ = {
  valid: [
    {
      dateOfIncident: new Date("2025-05-01T00:00:00Z"),
      timeOfIncident: "09:30",
      locationOfIncident: "Workshop",
      reportedBy: "Jane Doe, Supervisor",
      contact: "+263 77 123 4567",
    },
    {
      dateOfIncident: new Date("2025-01-15T00:00:00Z"),
      timeOfIncident: "23:59",
      locationOfIncident: "Other",
      reportedBy: "John Smith (Manager)",
      contact: "john.smith@example.com",
    },
  ],
  invalid: [
    {
      // bad time
      dateOfIncident: new Date("2025-05-01T00:00:00Z"),
      timeOfIncident: "25:61",
      locationOfIncident: "Workshop",
      reportedBy: "Jane Doe, Supervisor",
    },
    {
      // bad contact
      dateOfIncident: new Date("2025-03-20T00:00:00Z"),
      timeOfIncident: "08:05",
      locationOfIncident: "Office",
      reportedBy: "AB",
      contact: "not-a-contact",
    },
  ],
} as const;

/**
 * Run schema validation against built-in examples. Useful for quick, ad-hoc verification
 * without relying on external test runners. Returns an array of results you can log.
 */
export function selfTestGeneralInformationSchema() {
  const results: { name: string; ok: boolean; error?: string }[] = [];

  __examples__.valid.forEach((sample, i) => {
    const r = generalInformationSchema.safeParse(sample);
    results.push({ name: `valid[${i}]`, ok: r.success, error: r.success ? undefined : r.error.message });
  });

  __examples__.invalid.forEach((sample, i) => {
    const r = generalInformationSchema.safeParse(sample as any);
    results.push({ name: `invalid[${i}]`, ok: !r.success, error: r.success ? "unexpectedly passed" : undefined });
  });

  return results;
}

