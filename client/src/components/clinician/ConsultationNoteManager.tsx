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

const consultationNoteSchema = z.object({
  userId: z.string().min(1, "Patient is required"),
  sessionType: z.enum(["initial", "follow_up", "crisis", "assessment_review"]),
  chiefComplaint: z.string().optional(),
  assessmentNotes: z.string().min(1, "Assessment notes are required"),
  treatmentPlan: z.string().optional(),
  nextSteps: z.string().optional(),
  riskLevel: z.enum(["none", "low", "moderate", "high", "critical"]).optional(),
  followUpDate: z.string().optional(),
  sessionDate: z.string().optional(),
});

type ConsultationNoteFormData = z.infer<typeof consultationNoteSchema>;

export default function ConsultationNoteManager() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<ConsultationNoteFormData>({
    resolver: zodResolver(consultationNoteSchema),
    defaultValues: {
      sessionType: "follow_up",
    },
  });

  const { data: consultationNotes = [], isLoading } = useQuery<any[]>({
    queryKey: ['/api/clinician/consultation-notes'],
    retry: false,
  });

  const createNoteMutation = useMutation({
    mutationFn: async (data: ConsultationNoteFormData) => {
      const response = await fetch('/api/clinician/consultation-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(await response.text());
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/clinician/consultation-notes'] });
      setIsCreateDialogOpen(false);
      form.reset();
      toast({
        title: "Success",
        description: "Consultation note created successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create consultation note",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ConsultationNoteFormData) => {
    createNoteMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold">Consultation Notes</h2>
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
          <h2 className="text-xl font-semibold text-gray-900">Consultation Notes</h2>
          <p className="text-gray-600">Document patient sessions and treatment plans</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-consultation-note">
              <i className="fas fa-plus mr-2"></i>
              New Note
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Consultation Note</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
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
                    name="sessionType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Session Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-session-type">
                              <SelectValue placeholder="Select session type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="initial">Initial Assessment</SelectItem>
                            <SelectItem value="follow_up">Follow-up</SelectItem>
                            <SelectItem value="crisis">Crisis Intervention</SelectItem>
                            <SelectItem value="assessment_review">Assessment Review</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="chiefComplaint"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Chief Complaint</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="Patient's main concerns or reasons for session" rows={2} data-testid="textarea-chief-complaint" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="assessmentNotes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Assessment Notes *</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="Clinical observations, mental status exam, and assessment findings" rows={4} data-testid="textarea-assessment-notes" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="treatmentPlan"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Treatment Plan</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="Treatment recommendations and interventions" rows={3} data-testid="textarea-treatment-plan" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nextSteps"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Next Steps</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="Follow-up actions and recommendations" rows={2} data-testid="textarea-next-steps" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="riskLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Risk Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-risk-level">
                              <SelectValue placeholder="Assess risk level" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="none">None</SelectItem>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="moderate">Moderate</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="critical">Critical</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="followUpDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Follow-up Date</FormLabel>
                        <FormControl>
                          <Input {...field} type="date" data-testid="input-followup-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="sessionDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Session Date</FormLabel>
                      <FormControl>
                        <Input {...field} type="datetime-local" data-testid="input-session-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)} data-testid="button-cancel-note">
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createNoteMutation.isPending} data-testid="button-create-note">
                    {createNoteMutation.isPending ? "Creating..." : "Create Note"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="space-y-4">
        {consultationNotes.length === 0 ? (
          <Card>
            <CardContent className="py-8">
              <div className="text-center">
                <i className="fas fa-notes-medical text-4xl text-gray-300 mb-4"></i>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Consultation Notes</h3>
                <p className="text-gray-600 mb-4">You haven't created any consultation notes yet.</p>
                <Button onClick={() => setIsCreateDialogOpen(true)} data-testid="button-create-first-note">
                  Create First Note
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          consultationNotes.map((note: any) => (
            <Card key={note.id} data-testid={`consultation-note-card-${note.id}`}>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-medium text-gray-900" data-testid={`text-session-type-${note.id}`}>
                          {note.sessionType.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())} Session
                        </h3>
                        {note.riskLevel && (
                          <Badge 
                            variant={
                              note.riskLevel === 'critical' || note.riskLevel === 'high' ? 'destructive' :
                              note.riskLevel === 'moderate' ? 'default' : 'secondary'
                            }
                            data-testid={`badge-risk-${note.id}`}
                          >
                            {note.riskLevel} risk
                          </Badge>
                        )}
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p data-testid={`text-patient-${note.id}`}>
                          <i className="fas fa-user mr-2"></i>
                          Patient: {note.user?.firstName || 'Unknown'} {note.user?.lastName || ''}
                        </p>
                        <p data-testid={`text-session-date-${note.id}`}>
                          <i className="fas fa-calendar mr-2"></i>
                          Session: {new Date(note.sessionDate).toLocaleDateString()} at {new Date(note.sessionDate).toLocaleTimeString()}
                        </p>
                        {note.followUpDate && (
                          <p data-testid={`text-followup-${note.id}`}>
                            <i className="fas fa-clock mr-2"></i>
                            Follow-up: {new Date(note.followUpDate).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {note.chiefComplaint && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">Chief Complaint</h4>
                      <p className="text-sm text-gray-700" data-testid={`text-complaint-${note.id}`}>{note.chiefComplaint}</p>
                    </div>
                  )}

                  <div>
                    <h4 className="font-medium text-gray-900 mb-1">Assessment Notes</h4>
                    <p className="text-sm text-gray-700 whitespace-pre-wrap" data-testid={`text-assessment-${note.id}`}>{note.assessmentNotes}</p>
                  </div>

                  {note.treatmentPlan && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">Treatment Plan</h4>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap" data-testid={`text-treatment-${note.id}`}>{note.treatmentPlan}</p>
                    </div>
                  )}

                  {note.nextSteps && (
                    <div>
                      <h4 className="font-medium text-gray-900 mb-1">Next Steps</h4>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap" data-testid={`text-next-steps-${note.id}`}>{note.nextSteps}</p>
                    </div>
                  )}

                  <div className="text-xs text-gray-500" data-testid={`text-created-${note.id}`}>
                    Created: {new Date(note.createdAt).toLocaleDateString()} at {new Date(note.createdAt).toLocaleTimeString()}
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