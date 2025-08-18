import { useAuth } from "@/hooks/useAuth";
import PrescriptionAnalyzer from "@/components/prescriptions/PrescriptionAnalyzer";

export default function PrescriptionAnalysis() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">
            Prescription Analysis
          </h1>
          <p className="text-gray-600">
            Powered by AWS Comprehend Medical for accurate medication assessment
          </p>
          {user?.hasExistingPhysician === false && (
            <p className="text-sm text-orange-600 mt-2">
              As a new patient, you'll receive comprehensive analysis and consultation recommendations
            </p>
          )}
        </div>

        <PrescriptionAnalyzer />
      </div>
    </div>
  );
}