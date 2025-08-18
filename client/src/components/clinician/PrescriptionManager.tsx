import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const prescriptionSchema = z.object({
  userId: z.string().min(1, "Patient is required"),
  medicationName: z.string().min(1, "Medication name is required"),
  dosage: z.string().min(1, "Dosage is required"),
  frequency: z.string().min(1, "Frequency is required"),
  instructions: z.string().optional(),
  endDate: z.string().optional(),
  status: z.enum(["active", "discontinued", "completed"]).default("active"),
});

type PrescriptionFormData = z.infer<typeof prescriptionSchema>;

export default function PrescriptionManager() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<PrescriptionFormData>({
    resolver: zodResolver(prescriptionSchema),
    defaultValues: {
      status: "active",
    },
  });

  const { data: prescriptions = [], isLoading } = useQuery<any[]>({
    queryKey: ['/api/clinician/prescriptions'],
    retry: false,
  });

  const createPrescriptionMutation = useMutation({
    mutationFn: async (data: PrescriptionFormData) => {
      const response = await fetch('/api/clinician/prescriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(await response.text());
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/clinician/prescriptions'] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Prescription created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create prescription",
        variant: "destructive",
      });
    },
  });

  const updatePrescriptionMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: Partial<PrescriptionFormData> }) => {
      const response = await fetch(`/api/clinician/prescriptions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!response.ok) throw new Error(await response.text());
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/clinician/prescriptions'] });
      toast({
        title: "Success",
        description: "Prescription updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update prescription",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PrescriptionFormData) => {
    createPrescriptionMutation.mutate(data);
  };

  const handleStatusChange = (prescriptionId: number, newStatus: string) => {
    updatePrescriptionMutation.mutate({
      id: prescriptionId,
      updates: { status: newStatus as any },
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Prescription Management</h2>
          <div className="h-10 w-32 bg-gray-200 rounded animate-pulse"></div>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-100 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-900">Prescription Management</h2>
          <p className="text-gray-600">Manage patient prescriptions and medications</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-prescription">
              <i className="fas fa-plus mr-2"></i>
              New Prescription
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Create New Prescription</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="userId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Patient ID</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="Enter patient ID" data-testid="input-patient-id" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="medicationName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Medication Name</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g., Sertraline" data-testid="input-medication-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="dosage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Dosage</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="e.g., 50mg" data-testid="input-dosage" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="frequency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Frequency</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="e.g., Once daily" data-testid="input-frequency" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="instructions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Instructions</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="Special instructions for patient" rows={3} data-testid="textarea-instructions" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="endDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Date (Optional)</FormLabel>
                      <FormControl>
                        <Input {...field} type="date" data-testid="input-end-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)} data-testid="button-cancel-prescription">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createPrescriptionMutation.isPending} data-testid="button-create-prescription">
                    {createPrescriptionMutation.isPending ? "Creating..." : "Create Prescription"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {prescriptions.length === 0 ? (
          <Card>
            <CardContent className="py-8">
              <div className="text-center">
                <i className="fas fa-prescription-bottle text-4xl text-gray-300 mb-4"></i>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Prescriptions</h3>
                <p className="text-gray-600 mb-4">You haven't created any prescriptions yet.</p>
                <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-first-prescription">
                  Create First Prescription
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          prescriptions.map((prescription: any) => (
            <Card key={prescription.id} data-testid={`prescription-card-${prescription.id}`}>
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-medium text-gray-900" data-testid={`text-medication-${prescription.id}`}>
                        {prescription.medicationName}
                      </h3>
                      <Badge 
                        variant={prescription.status === 'active' ? 'default' : prescription.status === 'completed' ? 'secondary' : 'destructive'}
                        data-testid={`badge-status-${prescription.id}`}
                      >
                        {prescription.status}
                      </Badge>
                    </div>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p data-testid={`text-patient-${prescription.id}`}>
                        <i className="fas fa-user mr-2"></i>
                        Patient: {prescription.user?.firstName || 'Unknown'} {prescription.user?.lastName || ''}
                      </p>
                      <p data-testid={`text-dosage-frequency-${prescription.id}`}>
                        <i className="fas fa-pills mr-2"></i>
                        {prescription.dosage} - {prescription.frequency}
                      </p>
                      {prescription.instructions && (
                        <p data-testid={`text-instructions-${prescription.id}`}>
                          <i className="fas fa-info-circle mr-2"></i>
                          {prescription.instructions}
                        </p>
                      )}
                      <p data-testid={`text-dates-${prescription.id}`}>
                        <i className="fas fa-calendar mr-2"></i>
                        Started: {new Date(prescription.startDate).toLocaleDateString()}
                        {prescription.endDate && ` - Ends: ${new Date(prescription.endDate).toLocaleDateString()}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    {prescription.status === 'active' && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleStatusChange(prescription.id, 'completed')}
                          data-testid={`button-complete-${prescription.id}`}
                        >
                          Complete
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleStatusChange(prescription.id, 'discontinued')}
                          data-testid={`button-discontinue-${prescription.id}`}
                        >
                          Discontinue
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}