import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Schema: all fields optional unless expressly stated as required
const ReportingAndSignOffSchema = z.object({
  reportedTo: z.string().optional(),
  dateReported: z.string().optional(), // YYYY-MM-DD
  followUpRequired: z.enum(["Yes", "No"]).optional(),
});

export type ReportingAndSignOffValues = z.infer<typeof ReportingAndSignOffSchema>;

export interface ReportingAndSignOffProps {
  /** Optional initial values for the section */
  defaultValues?: Partial<ReportingAndSignOffValues>;
  /** Optional submit handler; component intentionally renders no buttons */
  onSubmit?: (values: ReportingAndSignOffValues) => void;
}

export default function ReportingAndSignOffSection({
  defaultValues,
  onSubmit,
}: ReportingAndSignOffProps) {
  const form = useForm<ReportingAndSignOffValues>({
    resolver: zodResolver(ReportingAndSignOffSchema),
    defaultValues: {
      reportedTo: "",
      dateReported: "",
      followUpRequired: undefined,
      ...defaultValues,
    },
    mode: "onBlur",
  });

  const handleSubmit = (values: ReportingAndSignOffValues) => {
    onSubmit?.(values);
  };

  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-xl">Reporting & Sign-Off</CardTitle>
      </CardHeader>
      <CardContent>
        <Card className="border">
          <CardContent className="pt-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Reported to */}
                  <FormField
                    control={form.control}
                    name="reportedTo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Reported to</FormLabel>
                        <FormControl>
                          <Input placeholder="" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Date Reported */}
                  <FormField
                    control={form.control}
                    name="dateReported"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date Reported</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Follow-Up Required? */}
                  <FormField
                    control={form.control}
                    name="followUpRequired"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Follow-Up Required?</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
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
                </div>
                {/* Intentionally no Reset/Save buttons as requested */}
              </form>
            </Form>
          </CardContent>
        </Card>
      </CardContent>
    </Card>
  );
}

