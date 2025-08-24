import { useAuth } from '@/hooks/useAuth';
import type { User } from '@shared/schema';
import PremiumUpgrade from '@/components/premium/PremiumUpgrade';
import SubscriptionManager from '@/components/premium/SubscriptionManager';

export default function Pricing() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  // Show subscription manager if user is premium, otherwise show upgrade options
  const typedUser = user as User;
  const isPremium = typedUser?.subscriptionTier === 'premium' && typedUser?.subscriptionStatus === 'active';

  return (
    <div className="container mx-auto px-4 py-8">
      {isPremium ? <SubscriptionManager /> : <PremiumUpgrade />}
    </div>
  );
}