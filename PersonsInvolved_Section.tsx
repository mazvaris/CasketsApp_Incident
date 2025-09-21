import React from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/**
 * Person(s) Involved — Incident Form Section
 *
 * Layout contract (per user spec):
 * - One outer Card holding the section header
 * - A nested inner Card enclosing the form fields
 * - Responsive two‑column grid, with full‑width for longer inputs
 *
 * Notes:
 * - Validation requirements removed (fields optional)
 * - Still enforces that DOB cannot be in the future if provided
 */

const ROLE_OPTIONS = [
  "Carpenter",
  "Finisher",
  "Office Staff",
  "Driver",
  "Customer",
  "Visitor",
  "Other",
] as const;

type Role = typeof ROLE_OPTIONS[number];

// Helpers --------------------------------------------------------------
const toDateInputValue = (d?: Date | null) => {
  if (!d) return "";
  const year = d.getFullYear();
  const month = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const todayStr = toDateInputValue(new Date());

// Validation -----------------------------------------------------------
const personSchema = z.object({
  name: z.string().optional().nullable(),
  role: z.enum(ROLE_OPTIONS).optional().nullable(),
  dateOfBirth: z
    .date({ invalid_type_error: "Choose a valid date" })
    .optional()
    .nullable()
    .refine((d) => !d || d <= new Date(), {
      message: "Date of birth cannot be in the future",
    }),
  contact: z.string().max(200, "Keep it under 200 characters").optional().nullable(),
});

const formSchema = z.object({
  persons: z.array(personSchema).min(1, "Add at least one person"),
});

export type PersonsInvolvedForm = z.infer<typeof formSchema>;

export type PersonsInvolvedSectionProps = {
  defaultValues?: Partial<PersonsInvolvedForm>;
  onChange?: (values: PersonsInvolvedForm) => void;
  disabled?: boolean;
  title?: string;
};

export default function PersonsInvolvedSection({
  defaultValues,
  onChange,
  disabled,
  title = "Person(s) Involved",
}: PersonsInvolvedSectionProps) {
  const form = useForm<PersonsInvolvedForm>({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      persons: [
        {
          name: "",
          role: undefined as unknown as Role,
          dateOfBirth: null,
          contact: "",
        },
      ],
      ...defaultValues,
    },
  });

  const { control, handleSubmit } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: "persons",
  });

  React.useEffect(() => {
    const subscription = form.watch(() => {
      if (onChange && form.formState.isValid) {
        onChange(form.getValues());
      }
    });
    return () => subscription.unsubscribe();
  }, [form, onChange]);

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <Card className="bg-muted/30">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit(() => onChange?.(form.getValues()))} className="space-y-6">
              <div className="space-y-8">
                {fields.map((field, index) => (
                  <div key={field.id} className="rounded-2xl border p-4 md:p-6 shadow-sm bg-background">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h3 className="text-lg font-medium">Person {index + 1}</h3>
                      <div className="flex items-center gap-2">
                        {fields.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={disabled}
                            onClick={() => remove(index)}
                            aria-label={`Remove person ${index + 1}`}
                          >
                            Remove
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                      <div className="space-y-2">
                        <Label htmlFor={`persons.${index}.name`}>Name of Person Involved</Label>
                        <Controller
                          control={control}
                          name={`persons.${index}.name` as const}
                          render={({ field }) => (
                            <Input
                              id={`persons.${index}.name`}
                              placeholder="Full name"
                              disabled={disabled}
                              {...field}
                            />
                          )}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Role of Person Involved</Label>
                        <Controller
                          control={control}
                          name={`persons.${index}.role` as const}
                          render={({ field }) => (
                            <Select
                              disabled={disabled}
                              onValueChange={(val) => field.onChange(val as Role)}
                              value={field.value as string | undefined}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select a role" />
                              </SelectTrigger>
                              <SelectContent>
                                {ROLE_OPTIONS.map((opt) => (
                                  <SelectItem key={opt} value={opt}>
                                    {opt}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`persons.${index}.dateOfBirth`}>Date of Birth</Label>
                        <Controller
                          control={control}
                          name={`persons.${index}.dateOfBirth` as const}
                          render={({ field }) => (
                            <Input
                              id={`persons.${index}.dateOfBirth`}
                              type="date"
                              max={todayStr}
                              disabled={disabled}
                              value={toDateInputValue(field.value as Date | null)}
                              onChange={(e) => {
                                const val = e.target.value;
                                field.onChange(val ? new Date(val) : null);
                              }}
                            />
                          )}
                        />
                      </div>

                      <div className="md:col-span-2 space-y-2">
                        <Label htmlFor={`persons.${index}.contact`}>Contact Details of Person Involved</Label>
                        <Controller
                          control={control}
                          name={`persons.${index}.contact` as const}
                          render={({ field }) => (
                            <Input
                              id={`persons.${index}.contact`}
                              placeholder="Phone number and/or email"
                              disabled={disabled}
                              {...field}
                            />
                          )}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    append({ name: "", role: undefined as unknown as Role, dateOfBirth: null, contact: "" })
                  }
                  disabled={disabled}
                >
                  + Add another person
                </Button>

                <Button type="submit" className="hidden">
                  Save
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}

export const __PERSONS_INVOLVED_TESTS__ = {
  sampleOptional: {
    persons: [
      {
        name: null,
        role: null,
        dateOfBirth: null,
        contact: null,
      },
    ],
  },
  futureDob: {
    persons: [
      {
        name: "Test",
        role: "Visitor" as Role,
        dateOfBirth: new Date(Date.now() + 24 * 60 * 60 * 1000),
        contact: "",
      },
    ],
  },
  runAll: () => {
    return [
      { name: "sampleOptional", result: formSchema.safeParse((__PERSONS_INVOLVED_TESTS__ as any).sampleOptional) },
      { name: "futureDob", result: formSchema.safeParse((__PERSONS_INVOLVED_TESTS__ as any).futureDob) },
    ];
  },
};

