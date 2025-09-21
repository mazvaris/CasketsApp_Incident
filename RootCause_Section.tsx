import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// -------------------- Schema (STRICT: only fields from the spec) --------------------
export const RootCausePreventionSchema = z.object({
  rootCause: z.string().optional(), // "Root Cause (if known)"
  suggestedPreventiveAction: z.string().optional(),
  maintenanceOrTrainingRequired: z.string().optional(), // Yes | No
  responsiblePersonForFollowUp: z.string().optional(),
  deadlineForAction: z.string().optional(), // ISO date (yyyy-mm-dd)
});

export type RootCausePreventionValues = z.infer<typeof RootCausePreventionSchema>;

// -------------------- Component --------------------
export interface RootCausePreventionSectionProps {
  defaultValues?: Partial<RootCausePreventionValues>;
  onChange?: (values: RootCausePreventionValues) => void;
  idPrefix?: string;
}

export default function RootCausePreventionSection({
  defaultValues,
  onChange,
  idPrefix = "rcp",
}: RootCausePreventionSectionProps) {
  const form = useForm<RootCausePreventionValues>({
    resolver: zodResolver(RootCausePreventionSchema),
    defaultValues: {
      ...defaultValues,
    },
    mode: "onChange",
  });

  // Emit changes upward (no submit/reset buttons by spec)
  React.useEffect(() => {
    const sub = form.watch(() => onChange?.(form.getValues()));
    return () => sub.unsubscribe();
  }, [form, onChange]);

  return (
    <Card className="border shadow-md rounded-2xl">
      <CardHeader>
        <CardTitle className="text-xl">Root Cause &amp; Prevention</CardTitle>
      </CardHeader>
      <CardContent>
        <Card className="bg-muted/30 border rounded-xl">
          <CardContent className="pt-6">
            <Form {...form}>
              <form className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Root Cause (if known) */}
                <FormField
                  control={form.control}
                  name="rootCause"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor={`${idPrefix}-root-cause`}>Root Cause (if known)</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger id={`${idPrefix}-root-cause`}>
                            <SelectValue placeholder="Select a root cause" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Human Error">Human Error</SelectItem>
                          <SelectItem value="Mechanical Failure">Mechanical Failure</SelectItem>
                          <SelectItem value="Poor Lighting">Poor Lighting</SelectItem>
                          <SelectItem value="Lack of PPE">Lack of PPE</SelectItem>
                          <SelectItem value="Faulty Material">Faulty Material</SelectItem>
                          <SelectItem value="Inadequate Training">Inadequate Training</SelectItem>
                          <SelectItem value="Dust/Fume Exposure">Dust/Fume Exposure</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Maintenance or Training Required? */}
                <FormField
                  control={form.control}
                  name="maintenanceOrTrainingRequired"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor={`${idPrefix}-mnt-train`}>Maintenance or Training Required?</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger id={`${idPrefix}-mnt-train`}>
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Yes">Yes</SelectItem>
                          <SelectItem value="No">No</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Suggested Preventive Action (full width) */}
                <div className="md:col-span-2">
                  <FormField
                    control={form.control}
                    name="suggestedPreventiveAction"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel htmlFor={`${idPrefix}-spa`}>Suggested Preventive Action</FormLabel>
                        <FormControl>
                          <Textarea id={`${idPrefix}-spa`} rows={4} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Responsible Person for Follow-Up */}
                <FormField
                  control={form.control}
                  name="responsiblePersonForFollowUp"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor={`${idPrefix}-resp`}>Responsible Person for Follow-Up</FormLabel>
                      <FormControl>
                        <Input id={`${idPrefix}-resp`} placeholder="Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Deadline for Action */}
                <FormField
                  control={form.control}
                  name="deadlineForAction"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel htmlFor={`${idPrefix}-deadline`}>Deadline for Action</FormLabel>
                      <FormControl>
                        <Input id={`${idPrefix}-deadline`} type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </form>
            </Form>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}

// -------------------- Lightweight schema test cases --------------------
// Not executed by default. Call runRootCausePreventionSchemaTests() in dev to verify.
export const rcpSchemaTestCases = {
  valid: [
    {},
    { rootCause: "Human Error" },
    { suggestedPreventiveAction: "Install interlock on saw" },
    { maintenanceOrTrainingRequired: "Yes", responsiblePersonForFollowUp: "Jane Doe", deadlineForAction: "2025-10-10" },
  ],
  invalid: [
    // Wrong data types to ensure zod rejects these at runtime
    { deadlineForAction: 123 as unknown as string },
    { maintenanceOrTrainingRequired: 0 as unknown as string },
  ],
};

export function runRootCausePreventionSchemaTests() {
  const results: Array<{ idx: string | number; success: boolean }> = [];
  rcpSchemaTestCases.valid.forEach((sample, i) => {
    results.push({ idx: i, success: RootCausePreventionSchema.safeParse(sample).success });
  });
  rcpSchemaTestCases.invalid.forEach((sample, i) => {
    results.push({ idx: `invalid-${i}` as const, success: RootCausePreventionSchema.safeParse(sample).success });
  });
  return results;
}

