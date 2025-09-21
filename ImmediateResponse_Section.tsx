import * as React from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";

// ===== Schema =====
const ImmediateResponseSchema = z.object({
  immediateActionTaken: z.string().trim().optional(),
});

export type ImmediateResponseValues = z.infer<typeof ImmediateResponseSchema>;

// ===== Props =====
interface ImmediateResponseSectionProps {
  /**
   * Optional initial values for the section.
   */
  initialValues?: Partial<ImmediateResponseValues>;
  /**
   * Called whenever any field in this section changes.
   * Useful for lifting the section state to a parent wizard or form.
   */
  onChange?: (values: ImmediateResponseValues) => void;
  /**
   * Optional heading override for the section card.
   */
  title?: string;
  /**
   * Optional aria-describedby id to link helper text outside the component.
   */
  describedById?: string;
}

/**
 * Immediate Response — self‑contained section component.
 *
 * Layout requirements:
 * - One outer Card holding the section header
 * - A nested inner Card enclosing the fields in a responsive two‑column grid
 * - Long inputs use full width
 *
 * Notes:
 * - All fields are optional unless otherwise specified.
 * - No field descriptions or Save/Reset buttons are rendered here.
 */
export default function ImmediateResponseSection({
  initialValues,
  onChange,
  title = "Immediate Response",
  describedById,
}: ImmediateResponseSectionProps) {
  const form = useForm<ImmediateResponseValues>({
    resolver: zodResolver(ImmediateResponseSchema),
    defaultValues: {
      immediateActionTaken: "",
      ...initialValues,
    },
    mode: "onChange",
  });

  // Lift state changes up, if requested
  React.useEffect(() => {
    const subscription = form.watch((_, { name }) => {
      if (onChange) onChange(form.getValues());
    });
    return () => subscription.unsubscribe();
  }, [form, onChange]);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <Card className="border-muted/60">
          <CardContent className="pt-6">
            <Form {...form}>
              {/* No explicit submit buttons inside this section */}
              <form className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Immediate Action Taken — full width (long input) */}
                <FormField
                  control={form.control}
                  name="immediateActionTaken"
                  render={({ field }) => (
                    <FormItem className="col-span-1 md:col-span-2">
                      <FormLabel>Immediate Action Taken</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          id="immediate-action-taken"
                          placeholder="Describe any immediate action taken (e.g., first aid, equipment shut‑off, area secured)."
                          aria-describedby={describedById}
                          className="min-h-[120px]"
                        />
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

