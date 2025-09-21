import React, { Suspense } from "react";
import { useForm, FormProvider, SubmitHandler, UseFormReturn } from "react-hook-form";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, Info } from "lucide-react";

/**
 * Parent Incident Form (Scaffold)
 * ---------------------------------
 * Fix: Removed lazy() alias imports that failed to resolve (e.g. "@/forms/sections/*").
 * Instead, this parent accepts section components via props and falls back to
 * built-in placeholders when a section isn't provided. This avoids CDN/alias
 * resolution issues while keeping the same public API shape for each section.
 *
 * Technologies: React, TypeScript, Tailwind, shadcn/ui, React Hook Form (no Zod)
 *
 * HOW TO INTEGRATE YOUR REAL SECTIONS
 * -----------------------------------
 * <ParentIncidentForm
 *   sections={{
 *     GeneralInformationSection: YourGeneralInfoComponent,
 *     PersonsInvolvedSection: YourPersonsInvolvedComponent,
 *     IncidentDetailsSection: YourIncidentDetailsComponent,
 *     WitnessesSection: YourWitnessesComponent,
 *     EquipmentMaterialsSection: YourEquipmentMaterialsComponent,
 *     ImmediateResponseSection: YourImmediateResponseComponent,
 *     RootCausePreventionSection: YourRootCausePreventionComponent,
 *     ReportingSignOffSection: YourReportingSignOffComponent,
 *   }}
 * />
 *
 * Each section receives `{ form: UseFormReturn<IncidentFormValues> }`.
 */

// ---- Suggested form state shape (align with your existing section components) ----
export interface PersonInvolved {
  name?: string;
  role?: string;
  dob?: string;
  contact?: string;
}

export interface Witness {
  name?: string;
  contact?: string;
  statement?: string;
}

export interface IncidentFormValues {
  generalInformation?: {
    dateOfIncident?: string;
    timeOfIncident?: string;
    locationOfIncident?: string;
    reportedBy?: string;
    contact?: string;
  };
  personsInvolved?: {
    people?: PersonInvolved[];
  };
  incidentDetails?: {
    typeOfIncident?: string;
    description?: string;
    injuryInvolved?: string;
    natureOfInjury?: string;
    bodyPartAffected?: string;
    firstAidGiven?: string;
  };
  witnesses?: {
    witnesses?: Witness[];
  };
  equipmentMaterials?: {
    equipmentDamaged?: string;
    typeOfMaterial?: string;
    materialFaulty?: string;
  };
  immediateResponse?: {
    immediateAction?: string;
  };
  rootCausePrevention?: {
    rootCause?: string;
    preventiveAction?: string;
    maintenanceOrTrainingRequired?: string;
    responsiblePerson?: string;
    deadlineForAction?: string;
  };
  reportingSignOff?: {
    reportedTo?: string;
    dateReported?: string;
    followUpRequired?: string;
    reporterSignature?: string;
    supervisorSignature?: string;
    hsoSignature?: string;
  };
}

// ---- Placeholder section used when a real implementation isn't provided ----
function PlaceholderSection({ title }: { title: string }) {
  return (
    <Card className="w-full border-dashed">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Placeholder mounted. Supply your section component via the `sections` prop.</span>
          </div>
          <ul className="list-disc pl-5">
            <li>This placeholder does not collect fields.</li>
            <li>Your real section should read/write into its namespaced slice, e.g. <code>generalInformation.dateOfIncident</code>.</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

// ---- Optional shared section wrapper for consistent layout ----
function SectionFrame({
  title,
  children,
  className,
}: React.PropsWithChildren<{ title: string; className?: string }>) {
  return (
    <Card className={cn("w-full", className)}>
      <CardHeader>
        <CardTitle className="text-xl font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

// ---- Section component type and props for injection ----
export type SectionComponent = React.ComponentType<{ form: UseFormReturn<IncidentFormValues> }>;

export interface ParentIncidentFormProps {
  defaultValues?: Partial<IncidentFormValues>;
  onSubmit?: SubmitHandler<IncidentFormValues>;
  sections?: Partial<{
    GeneralInformationSection: SectionComponent;
    PersonsInvolvedSection: SectionComponent;
    IncidentDetailsSection: SectionComponent;
    WitnessesSection: SectionComponent;
    EquipmentMaterialsSection: SectionComponent;
    ImmediateResponseSection: SectionComponent;
    RootCausePreventionSection: SectionComponent;
    ReportingSignOffSection: SectionComponent;
  }>;
}

// ---- Helper to resolve provided section vs placeholder (pure, testable) ----
function resolveSection<T>(provided: React.ComponentType<T> | undefined, placeholder: React.ComponentType<T>) {
  return provided ?? placeholder;
}

// ---- Parent Form Component ----
export default function ParentIncidentForm({ defaultValues, onSubmit, sections }: ParentIncidentFormProps) {
  const form = useForm<IncidentFormValues>({
    defaultValues: {
      generalInformation: {},
      personsInvolved: { people: [] },
      incidentDetails: {},
      witnesses: { witnesses: [] },
      equipmentMaterials: {},
      immediateResponse: {},
      rootCausePrevention: {},
      reportingSignOff: {},
      ...defaultValues,
    },
    mode: "onSubmit",
  });

  const GeneralInformation = resolveSection(sections?.GeneralInformationSection, ({ form }: { form: UseFormReturn<IncidentFormValues> }) => (
    <PlaceholderSection title="General Information" />
  ));
  const IncidentDetails = resolveSection(sections?.IncidentDetailsSection, ({ form }: { form: UseFormReturn<IncidentFormValues> }) => (
    <PlaceholderSection title="Incident Details" />
  ));
  const PersonsInvolved = resolveSection(sections?.PersonsInvolvedSection, ({ form }: { form: UseFormReturn<IncidentFormValues> }) => (
    <PlaceholderSection title="Person(s) Involved" />
  ));
  const Witnesses = resolveSection(sections?.WitnessesSection, ({ form }: { form: UseFormReturn<IncidentFormValues> }) => (
    <PlaceholderSection title="Witnesses" />
  ));
  const EquipmentMaterials = resolveSection(
    sections?.EquipmentMaterialsSection,
    ({ form }: { form: UseFormReturn<IncidentFormValues> }) => <PlaceholderSection title="Equipment & Materials" />
  );
  const ImmediateResponse = resolveSection(
    sections?.ImmediateResponseSection,
    ({ form }: { form: UseFormReturn<IncidentFormValues> }) => <PlaceholderSection title="Immediate Response" />
  );
  const RootCausePrevention = resolveSection(
    sections?.RootCausePreventionSection,
    ({ form }: { form: UseFormReturn<IncidentFormValues> }) => <PlaceholderSection title="Root Cause & Prevention" />
  );
  const ReportingSignOff = resolveSection(
    sections?.ReportingSignOffSection,
    ({ form }: { form: UseFormReturn<IncidentFormValues> }) => <PlaceholderSection title="Reporting & Sign-Off" />
  );

  const handleSubmit: SubmitHandler<IncidentFormValues> = (values, ev) => {
    if (onSubmit) return onSubmit(values, ev);
    // Default behavior: log values (replace with your API call)
    // eslint-disable-next-line no-console
    console.log("Incident form submitted:", values);
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4">
        <header className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold tracking-tight">Workshop Incident Report</h1>
          <p className="text-sm text-muted-foreground">
            Fill out the sections below. Each section is a self-contained component mounted into this parent form.
          </p>
          <Alert className="mt-2">
            <Info className="h-4 w-4" />
            <AlertTitle>Heads up</AlertTitle>
            <AlertDescription>
              This scaffold now resolves sections via props to avoid path/alias issues. Provide your section components in the `sections` prop.
            </AlertDescription>
          </Alert>
        </header>

        {/* Optional: Tabbed navigation across sections */}
        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="details">Incident</TabsTrigger>
            <TabsTrigger value="people">People</TabsTrigger>
            <TabsTrigger value="more">More</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6 pt-4">
            <Suspense fallback={<SectionSkeleton title="General Information" />}>
              <SectionFrame title="General Information">
                <GeneralInformation form={form} />
              </SectionFrame>
            </Suspense>

            <Suspense fallback={<SectionSkeleton title="Incident Details" />}>
              <SectionFrame title="Incident Details">
                <IncidentDetails form={form} />
              </SectionFrame>
            </Suspense>
          </TabsContent>

          <TabsContent value="people" className="space-y-6 pt-4">
            <Suspense fallback={<SectionSkeleton title="Person(s) Involved" />}>
              <SectionFrame title="Person(s) Involved">
                <PersonsInvolved form={form} />
              </SectionFrame>
            </Suspense>

            <Suspense fallback={<SectionSkeleton title="Witnesses" />}>
              <SectionFrame title="Witnesses">
                <Witnesses form={form} />
              </SectionFrame>
            </Suspense>
          </TabsContent>

          <TabsContent value="more" className="space-y-6 pt-4">
            <Suspense fallback={<SectionSkeleton title="Equipment & Materials" />}>
              <SectionFrame title="Equipment & Materials">
                <EquipmentMaterials form={form} />
              </SectionFrame>
            </Suspense>

            <Suspense fallback={<SectionSkeleton title="Immediate Response" />}>
              <SectionFrame title="Immediate Response">
                <ImmediateResponse form={form} />
              </SectionFrame>
            </Suspense>

            <Suspense fallback={<SectionSkeleton title="Root Cause & Prevention" />}>
              <SectionFrame title="Root Cause & Prevention">
                <RootCausePrevention form={form} />
              </SectionFrame>
            </Suspense>

            <Suspense fallback={<SectionSkeleton title="Reporting & Sign-Off" />}>
              <SectionFrame title="Reporting & Sign-Off">
                <ReportingSignOff form={form} />
              </SectionFrame>
            </Suspense>
          </TabsContent>
        </Tabs>

        <Separator />

        <div className="flex items-center justify-end gap-3">
          <Button type="button" variant="ghost" onClick={() => form.reset()}>
            Reset
          </Button>
          <Button type="submit">Submit Report</Button>
        </div>
      </form>
    </FormProvider>
  );
}

// ---- Lightweight skeleton for Suspense fallback ----
function SectionSkeleton({ title }: { title: string }) {
  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading section…</span>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * NOTES for integrators
 * ---------------------
 * 1) Section component contract:
 *    - Each section should accept `{ form: UseFormReturn<IncidentFormValues> }` as a prop.
 *    - Inside, use RHF hooks like `const { register, control, formState } = form;` and bind your inputs.
 *    - Namespaces: write to e.g. `generalInformation.dateOfIncident`, `incidentDetails.typeOfIncident`, etc.
 *
 * 2) Validation:
 *    - Client-side validation can be added with RHF rules (e.g., `register("field", { required: true })`) or custom logic.
 *
 * 3) UI layout:
 *    - Tabs are optional. Replace with Accordion/Stepper if desired.
 *
 * 4) Data flow:
 *    - This parent collects values from every child via React Hook Form context.
 *    - On submit, send `values` to your API. Replace the default console.log handler.
 */

// ---- Minimal test harness (no DOM) ----
export function runParentIncidentFormTests() {
  const results: Array<{ name: string; passed: boolean; details?: string }> = [];

  // Test 1: resolveSection returns placeholder when provided is undefined
  const Placeholder: SectionComponent = (() => null) as unknown as SectionComponent;
  const providedUndefined = resolveSection<Parameters<SectionComponent>[0]>(undefined as unknown as SectionComponent, Placeholder);
  results.push({ name: "resolveSection:undefined->placeholder", passed: providedUndefined === Placeholder });

  // Test 2: resolveSection returns provided component when present
  const Stub: SectionComponent = (() => null) as unknown as SectionComponent;
  const providedStub = resolveSection<Parameters<SectionComponent>[0]>(Stub, Placeholder);
  results.push({ name: "resolveSection:provided->provided", passed: providedStub === Stub });

  // Test 3: component is a function (renderable)
  results.push({ name: "ParentIncidentForm is function", passed: typeof ParentIncidentForm === "function" });

  // Test 4: creating a React element doesn't throw (smoke)
  try {
    // We pass no sections to ensure placeholders are used
    const el = React.createElement(ParentIncidentForm, {});
    void el; // ignore
    results.push({ name: "React.createElement smoke", passed: true });
  } catch (e: any) {
    results.push({ name: "React.createElement smoke", passed: false, details: String(e) });
  }

  return results;
}

