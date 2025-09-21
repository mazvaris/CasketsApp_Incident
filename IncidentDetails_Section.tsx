import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { cn } from "@/lib/utils";

// -----------------------------
// Schema (no required fields)
// -----------------------------
export const IncidentDetailsSchema = z
  .object({
    typeOfIncident: z
      .enum([
        "Personal Injury",
        "Equipment Failure",
        "Material Defect",
        "Workplace Hazard",
        "Fire/Spark Incident",
        "Near Miss",
        "Health Issue",
        "Other",
      ])
      .optional(),
    description: z.string().optional(),
    injuryInvolved: z.enum(["Yes", "No"]).optional(),
    natureOfInjury: z.string().optional(),
    bodyPartAffected: z.string().optional(),
    firstAidGiven: z.enum(["Yes", "No"]).optional(),
    firstAidGivenBy: z.string().optional(),
    medicalAttentionRequired: z.enum(["Yes", "No"]).optional(),
    medicalTreatmentLocation: z.string().optional(),
  })
  .partial();

export type IncidentDetails = z.infer<typeof IncidentDetailsSchema>;

const INCIDENT_TYPES: NonNullable<IncidentDetails["typeOfIncident"]>[] = [
  "Personal Injury",
  "Equipment Failure",
  "Material Defect",
  "Workplace Hazard",
  "Fire/Spark Incident",
  "Near Miss",
  "Health Issue",
  "Other",
];

const YES_NO: Array<"Yes" | "No"> = ["Yes", "No"];

export interface IncidentDetailsSectionProps {
  defaultValues?: Partial<IncidentDetails>;
  /**
   * Called with validated (but optional) values when the internal form submits.
   */
  onSubmit?: (values: IncidentDetails) => void;
  /**
   * Optional live change callback: fired on value changes (debounced lightly).
   */
  onChange?: (values: IncidentDetails) => void;
  className?: string;
}

export default function IncidentDetailsSection({
  defaultValues,
  onSubmit,
  onChange,
  className,
}: IncidentDetailsSectionProps) {
  const form = useForm<IncidentDetails>({
    resolver: zodResolver(IncidentDetailsSchema),
    defaultValues: defaultValues ?? {},
    mode: "onChange",
  });

  // Live change notify
  const values = form.watch();
  React.useEffect(() => {
    const id = setTimeout(() => onChange?.(values), 120);
    return () => clearTimeout(id);
  }, [values, onChange]);

  const showInjuryFields = values.injuryInvolved === "Yes";
  const showFirstAidBy = values.firstAidGiven === "Yes";
  const showMedicalLocation = values.medicalAttentionRequired === "Yes";

  return (
    <Card className={cn(className)}>
      <CardHeader className="pb-2">
        <CardTitle className="text-xl">Incident Details</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit((v) => onSubmit?.(v))}
            className="space-y-6"
          >
            <Card className="border-muted/50">
              <CardContent className="pt-6 space-y-6">
                {/* Two-column responsive grid for concise fields */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Type of Incident */}
                  <FormField
                    control={form.control}
                    name="typeOfIncident"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type of Incident</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type (optional)" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {INCIDENT_TYPES.map((opt) => (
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

                  {/* Injury Involved? */}
                  <FormField
                    control={form.control}
                    name="injuryInvolved"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Injury Involved?</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select (optional)" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {YES_NO.map((opt) => (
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

                  {/* First Aid Given? */}
                  <FormField
                    control={form.control}
                    name="firstAidGiven"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>First Aid Given?</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select (optional)" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {YES_NO.map((opt) => (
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

                  {/* Medical Attention Required? */}
                  <FormField
                    control={form.control}
                    name="medicalAttentionRequired"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Medical Attention Required?</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select (optional)" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {YES_NO.map((opt) => (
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
                </div>

                {/* Conditional concise fields in two-column grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {showInjuryFields && (
                    <>
                      <FormField
                        control={form.control}
                        name="natureOfInjury"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nature of Injury</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g., cut, burn, strain"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="bodyPartAffected"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Body Part Affected</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g., left hand, eyes, back"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </>
                  )}

                  {showFirstAidBy && (
                    <FormField
                      control={form.control}
                      name="firstAidGivenBy"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>First Aid Given By</FormLabel>
                          <FormControl>
                            <Input placeholder="Name / role of first aider" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {showMedicalLocation && (
                    <FormField
                      control={form.control}
                      name="medicalTreatmentLocation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Medical Treatment Location</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Clinic name, ER, on-site" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>

                {/* Full-width long input */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Detailed Description of Incident</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Describe what happened, sequence of events, contributing factors, etc. (optional)"
                          className="min-h-32"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription className="sr-only">
                        Optional narrative about the incident
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

