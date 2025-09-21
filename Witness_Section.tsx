import React from "react";
import {
  useFieldArray,
  Control,
  useForm,
  FormProvider,
} from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Plus, Trash2 } from "lucide-react";

// =============================================================
// Zod Schema (section‑scoped)
// =============================================================
const witnessItemSchema = z.object({
  name: z.string().trim().optional(),
  role: z.string().trim().optional(),
  contact: z.string().trim().optional(), // phone, email, or notes – optional
});

export const witnessesSectionSchema = z.object({
  witnesses: z.array(witnessItemSchema).optional().default([]),
});

export type WitnessItem = z.infer<typeof witnessItemSchema>;
export type WitnessesSectionValues = z.infer<typeof witnessesSectionSchema>;

// =============================================================
// Internal content renderer
// =============================================================
interface ContentProps {
  control: Control<WitnessesSectionValues>;
  fieldName?: string; // defaults to "witnesses"
}

function WitnessesSectionContent({ control, fieldName = "witnesses" }: ContentProps) {
  const { fields, append, remove } = useFieldArray({ control, name: fieldName as "witnesses" });

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl">Witnesses</CardTitle>
      </CardHeader>

      <CardContent>
        {/* Inner nested card for the fields */}
        <Card className="border-dashed">
          <CardContent className="pt-6">
            {fields.length === 0 ? (
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-muted-foreground">
                  No witnesses added. All fields are optional unless marked required.
                </p>
                <Button type="button" variant="secondary" onClick={() => append({})}>
                  <Plus className="mr-2 h-4 w-4" /> Add witness
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {fields.map((field, index) => (
                  <div key={field.id} className="rounded-2xl border p-4">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="text-sm font-medium text-muted-foreground">Witness #{index + 1}</h3>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => remove(index)}
                        aria-label={`Remove witness ${index + 1}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    {/* Responsive two-column grid; make contact full width */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <FormField
                        control={control}
                        name={`${fieldName}.${index}.name` as const}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Witness Name(s)</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Jane Doe" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`${fieldName}.${index}.role` as const}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Witness Role/Relationship</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., Co-worker, Bystander" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={control}
                        name={`${fieldName}.${index}.contact` as const}
                        render={({ field }) => (
                          <FormItem className="md:col-span-2">
                            <FormLabel>Witness Contact</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g., +263 77 123 4567 / jane@example.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                ))}

                <div className="flex justify-start">
                  <Button type="button" variant="secondary" onClick={() => append({})}>
                    <Plus className="mr-2 h-4 w-4" /> Add another witness
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}

// =============================================================
// Public component — fallback enabled
// =============================================================
export interface WitnessesSectionProps {
  control?: Control<WitnessesSectionValues>;
  /** Path to the array field in the parent form. Defaults to "witnesses" */
  fieldName?: string;
}

export default function WitnessesSection({ control: externalControl, fieldName = "witnesses" }: WitnessesSectionProps) {
  const fallbackForm = useForm<WitnessesSectionValues>({
    resolver: zodResolver(witnessesSectionSchema),
    defaultValues: { witnesses: [] },
    mode: "onChange",
  });

  const control = externalControl ?? fallbackForm.control;
  const usingFallback = !externalControl;

  const content = <WitnessesSectionContent control={control} fieldName={fieldName} />;

  return usingFallback ? <FormProvider {...fallbackForm}>{content}</FormProvider> : content;
}

// =============================================================
// Dev Test Harness
// =============================================================
export function runWitnessesSectionTests() {
  if (typeof window === "undefined") {
    return console.warn("[WitnessesSection Tests] Skipped: no window environment.");
  }
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { createRoot } = require("react-dom/client");

  const results: { name: string; pass: boolean; details?: string }[] = [];

  const mk = () => {
    const div = document.createElement("div");
    document.body.appendChild(div);
    const root = createRoot(div);
    return { div, root };
  };

  try {
    const { div, root } = mk();
    root.render(React.createElement(WitnessesSection));
    const addBtn = () => Array.from(div.querySelectorAll("button")).find((b) => b.textContent?.includes("Add witness"));
    const before = div.querySelectorAll("h3").length;
    addBtn()?.click();
    const after = div.querySelectorAll("h3").length;
    results.push({ name: "Fallback renders and adds witness", pass: after === before + 1 });
    root.unmount();
    div.remove();
  } catch (e: any) {
    results.push({ name: "Fallback renders and adds witness", pass: false, details: e?.message });
  }

  try {
    function Harness() {
      const form = useForm<WitnessesSectionValues>({
        resolver: zodResolver(witnessesSectionSchema),
        defaultValues: { witnesses: [{ name: "Alice" }] },
      });
      return (
        <FormProvider {...form}>
          <WitnessesSection control={form.control} />
        </FormProvider>
      );
    }
    const { div, root } = mk();
    root.render(React.createElement(Harness));
    const titles = () => Array.from(div.querySelectorAll("h3")).filter((n) => n.textContent?.includes("Witness #"));
    const removeBtn = () => Array.from(div.querySelectorAll("button")).find((b) => b.getAttribute("aria-label")?.includes("Remove witness"));
    const before = titles().length;
    removeBtn()?.click();
    const after = titles().length;
    results.push({ name: "Provider mode remove witness", pass: after === before - 1 });
    root.unmount();
    div.remove();
  } catch (e: any) {
    results.push({ name: "Provider mode remove witness", pass: false, details: e?.message });
  }

  const allPass = results.every((r) => r.pass);
  console.table(results);
  console.log(`[WitnessesSection Tests] ${allPass ? "All passed" : "Some failed"}`);
}

