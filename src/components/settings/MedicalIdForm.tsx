import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Loader2, Save } from 'lucide-react';

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

const medicalIdSchema = z.object({
  date_of_birth: z.string().optional(),
  blood_type: z.string().optional(),
  weight_kg: z.string().optional(),
  height_cm: z.string().optional(),
  known_conditions: z.string().optional(),
});

type FormValues = z.infer<typeof medicalIdSchema>;

export interface MedicalIdFormValues {
  date_of_birth?: string;
  blood_type?: string;
  weight_kg?: number;
  height_cm?: number;
  known_conditions?: string;
}

interface MedicalIdFormProps {
  defaultValues: {
    date_of_birth?: string | null;
    blood_type?: string | null;
    weight_kg?: number | null;
    height_cm?: number | null;
    known_conditions?: string[] | null;
  };
  onSubmit: (values: MedicalIdFormValues) => Promise<void>;
  isLoading: boolean;
}

export function MedicalIdForm({ defaultValues, onSubmit, isLoading }: MedicalIdFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(medicalIdSchema),
    defaultValues: {
      date_of_birth: defaultValues.date_of_birth || '',
      blood_type: defaultValues.blood_type || '',
      weight_kg: defaultValues.weight_kg?.toString() || '',
      height_cm: defaultValues.height_cm?.toString() || '',
      known_conditions: defaultValues.known_conditions?.join(', ') || '',
    },
  });

  const handleSubmit = async (values: FormValues) => {
    const transformed: MedicalIdFormValues = {
      date_of_birth: values.date_of_birth || undefined,
      blood_type: values.blood_type || undefined,
      weight_kg: values.weight_kg ? parseFloat(values.weight_kg) : undefined,
      height_cm: values.height_cm ? parseFloat(values.height_cm) : undefined,
      known_conditions: values.known_conditions || undefined,
    };
    await onSubmit(transformed);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="date_of_birth"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date of Birth</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="blood_type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Blood Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select blood type" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {bloodTypes.map(type => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="weight_kg"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Weight (kg)</FormLabel>
                <FormControl>
                  <Input type="number" step="0.1" placeholder="70.5" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="height_cm"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Height (cm)</FormLabel>
                <FormControl>
                  <Input type="number" step="1" placeholder="175" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="known_conditions"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Known Conditions</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="e.g., Diabetes, Hypertension, Asthma (comma-separated)"
                  className="min-h-[100px]"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Enter any known medical conditions, separated by commas
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save Medical ID
        </Button>
      </form>
    </Form>
  );
}
