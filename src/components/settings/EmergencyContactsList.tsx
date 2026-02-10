import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { AlertTriangle, Loader2, Phone, Plus, Trash2, User, UserPlus } from 'lucide-react';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';

interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relation: string;
}

interface EmergencyContactsListProps {
  contacts: EmergencyContact[];
  userName: string;
  onAdd: (contact: Omit<EmergencyContact, 'id'>) => Promise<unknown>;
  onDelete: (id: string) => Promise<unknown>;
  isLoading: boolean;
}

const contactSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  phone: z.string().min(1, 'Phone is required').max(20),
  relation: z.string().min(1, 'Relation is required').max(50),
}) as z.ZodType<{ name: string; phone: string; relation: string }>;

type ContactFormValues = z.infer<typeof contactSchema>;

export function EmergencyContactsList({ 
  contacts, 
  userName,
  onAdd, 
  onDelete, 
  isLoading 
}: EmergencyContactsListProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [addingContact, setAddingContact] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: '',
      phone: '',
      relation: '',
    },
  });

  const handleAdd = async (values: ContactFormValues) => {
    setAddingContact(true);
    try {
      await onAdd(values);
      form.reset();
      setDialogOpen(false);
      toast({
        title: 'Contact Added',
        description: `${values.name} has been added to your emergency contacts.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add contact. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setAddingContact(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    setDeletingId(id);
    try {
      await onDelete(id);
      toast({
        title: 'Contact Removed',
        description: `${name} has been removed from your emergency contacts.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to remove contact. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleTestAlert = (contact: EmergencyContact) => {
    toast({
      title: 'Test Alert Sent',
      description: `Simulating SMS to ${contact.name}: "ALERT: ${userName || 'User'} has detected a heart rate anomaly. Location: Dubai."`,
      duration: 5000,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-lg font-medium">Emergency Contacts</h3>
          <p className="text-sm text-muted-foreground">
            People who will be notified in case of a health emergency
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="w-full sm:w-auto min-h-[44px]">
              <UserPlus className="mr-2 h-4 w-4" />
              Add Contact
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Emergency Contact</DialogTitle>
              <DialogDescription>
                Add a trusted person who can be notified in case of emergency.
              </DialogDescription>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleAdd)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Mom" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="+971 50 123 4567" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="relation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Relationship</FormLabel>
                      <FormControl>
                        <Input placeholder="Mother" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <Button type="submit" className="w-full" disabled={addingContact}>
                  {addingContact ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="mr-2 h-4 w-4" />
                  )}
                  Add Contact
                </Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : contacts.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <User className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h4 className="font-medium text-foreground">No Emergency Contacts</h4>
            <p className="text-sm text-muted-foreground mt-1">
              Add trusted contacts who can be notified in case of emergency
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="flex flex-col gap-3">
          {contacts.map((contact) => (
            <Card key={contact.id} className="w-full">
              <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-10 w-10 shrink-0 rounded-full bg-primary/10 flex items-center justify-center">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-medium truncate">{contact.name}</div>
                    <div className="text-sm text-muted-foreground flex items-center gap-2 flex-wrap">
                      <span>{contact.relation}</span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Phone className="h-3 w-3 shrink-0" />
                        {contact.phone}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    className="min-h-[44px]"
                    onClick={() => handleTestAlert(contact)}
                  >
                    <AlertTriangle className="h-4 w-4 sm:mr-2" />
                    <span className="hidden sm:inline">Test Alert</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="min-h-[44px] min-w-[44px]"
                    onClick={() => handleDelete(contact.id, contact.name)}
                    disabled={deletingId === contact.id}
                  >
                    {deletingId === contact.id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4 text-destructive" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
