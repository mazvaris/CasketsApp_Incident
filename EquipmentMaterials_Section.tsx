import * as React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

// shadcn/ui
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const YesNoEnum = z.enum(["Yes", "No"]);

export const equipmentMaterialsSchema = z.object({
  equipmentOrTool: z.string().optional(),
  equipmentDamaged: YesNoEnum.optional(),
  materialType: z.string().optional(),
  materialFaulty: YesNoEnum.optional(),
});

export type EquipmentMaterialsValues = z.infer<typeof equipmentMaterialsSchema>;

export type EquipmentMaterialsSectionProps = {
  defaultValues?: Partial<EquipmentMaterialsValues>;
  onSubmit?: (values: EquipmentMaterialsValues) => void;
  onChange?: (values: EquipmentMaterialsValues) => void;
};

export default function EquipmentMaterialsSection({
  defaultValues,
  onSubmit,
  onChange,
}: EquipmentMaterialsSectionProps) {
  const form = useForm<EquipmentMaterialsValues>({
    resolver: zodResolver(equipmentMaterialsSchema),
    defaultValues: {
      equipmentOrTool: "",
      equipmentDamaged: undefined,
      materialType: "",
      materialFaulty: undefined,
      ...defaultValues,
    },
    mode: "onChange",
  });

  React.useEffect(() => {
    const subscription = form.watch(() => {
      if (onChange) {
        const vals = form.getValues();
        queueMicrotask(() => onChange(vals));
      }
    });
    return () => subscription.unsubscribe();
  }, [form, onChange]);

  const handleSubmit = (values: EquipmentMaterialsValues) => {
    onSubmit?.(values);
  };

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl">Equipment & Materials</CardTitle>
      </CardHeader>

      <CardContent>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <Card className="border-dashed">
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="equipmentOrTool"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Equipment or Tool Involved</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Table saw, Power drill" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="equipmentDamaged"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Equipment Damaged?</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select an option" />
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

                  <FormField
                    control={form.control}
                    name="materialType"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Type of Material Involved</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., MDF, Hardwood, Steel fittings" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="materialFaulty"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Was Material Faulty?</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select an option" />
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
              </CardContent>
            </Card>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

