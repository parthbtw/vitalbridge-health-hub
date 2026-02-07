import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HeartPulse, Users, Settings as SettingsIcon, Mail, Lock } from 'lucide-react';
import { MedicalIdCard } from '@/components/settings/MedicalIdCard';
import { MedicalIdForm, MedicalIdFormValues } from '@/components/settings/MedicalIdForm';
import { EmergencyContactsList } from '@/components/settings/EmergencyContactsList';
import { useProfile } from '@/hooks/useProfile';
import { useEmergencyContacts } from '@/hooks/useEmergencyContacts';
import { toast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';

export default function Settings() {
  const { user } = useAuth();
  const { profile, isLoading: profileLoading, updateProfile, isUpdating } = useProfile();
  const { contacts, isLoading: contactsLoading, addContact, deleteContact } = useEmergencyContacts();
  const [activeTab, setActiveTab] = useState('medical');

  const handleMedicalIdSubmit = async (values: MedicalIdFormValues) => {
    try {
      const conditions = values.known_conditions
        ? values.known_conditions.split(',').map(c => c.trim()).filter(Boolean)
        : null;

      await updateProfile({
        date_of_birth: values.date_of_birth || null,
        blood_type: values.blood_type || null,
        weight_kg: values.weight_kg || null,
        height_cm: values.height_cm || null,
        known_conditions: conditions,
      });

      toast({
        title: 'Medical ID Updated',
        description: 'Your medical information has been saved successfully.',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update medical ID. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your medical profile, emergency contacts, and account</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* Main Content */}
        <div className="space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="medical" className="flex items-center gap-2">
                <HeartPulse className="h-4 w-4" />
                <span className="hidden sm:inline">Medical ID</span>
              </TabsTrigger>
              <TabsTrigger value="contacts" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span className="hidden sm:inline">Guardian Network</span>
              </TabsTrigger>
              <TabsTrigger value="account" className="flex items-center gap-2">
                <SettingsIcon className="h-4 w-4" />
                <span className="hidden sm:inline">Account</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="medical" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HeartPulse className="h-5 w-5 text-primary" />
                    Medical ID
                  </CardTitle>
                  <CardDescription>
                    Your medical information for emergency responders and Guardian AI context
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {profileLoading ? (
                    <div className="space-y-4">
                      <div className="grid gap-4 md:grid-cols-2">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                      </div>
                      <Skeleton className="h-24 w-full" />
                    </div>
                  ) : (
                    <MedicalIdForm
                      defaultValues={{
                        date_of_birth: profile?.date_of_birth,
                        blood_type: profile?.blood_type,
                        weight_kg: profile?.weight_kg,
                        height_cm: profile?.height_cm,
                        known_conditions: profile?.known_conditions,
                      }}
                      onSubmit={handleMedicalIdSubmit}
                      isLoading={isUpdating}
                    />
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="contacts" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    Guardian Network
                  </CardTitle>
                  <CardDescription>
                    Trusted contacts who will be notified during health emergencies
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <EmergencyContactsList
                    contacts={contacts}
                    userName={profile?.full_name || user?.email || 'User'}
                    onAdd={addContact}
                    onDelete={deleteContact}
                    isLoading={contactsLoading}
                  />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="account" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <SettingsIcon className="h-5 w-5 text-primary" />
                    Account Settings
                  </CardTitle>
                  <CardDescription>
                    Manage your email and security settings
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email" className="flex items-center gap-2">
                        <Mail className="h-4 w-4" />
                        Email Address
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={user?.email || ''}
                        disabled
                        className="bg-muted"
                      />
                      <p className="text-xs text-muted-foreground">
                        Contact support to change your email address
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password" className="flex items-center gap-2">
                        <Lock className="h-4 w-4" />
                        Password
                      </Label>
                      <div className="flex gap-2">
                        <Input
                          id="password"
                          type="password"
                          value="••••••••"
                          disabled
                          className="bg-muted"
                        />
                        <Button variant="outline" disabled>
                          Change
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Password management coming soon
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Medical ID Card Preview */}
        <div className="lg:sticky lg:top-6 space-y-4">
          <h3 className="text-sm font-medium text-muted-foreground">Digital Medical Card</h3>
          {profileLoading ? (
            <Skeleton className="w-full aspect-[1.586/1] rounded-2xl" />
          ) : (
            <MedicalIdCard
              fullName={profile?.full_name || null}
              bloodType={profile?.blood_type || null}
            />
          )}
          <p className="text-xs text-muted-foreground text-center">
            This card can be shown to emergency responders
          </p>
        </div>
      </div>
    </div>
  );
}
