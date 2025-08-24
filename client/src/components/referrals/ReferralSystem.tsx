import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, Users, Gift, Crown, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ReferralStats {
  totalReferrals: number;
  completedReferrals: number;
  premiumConversions: number;
  nextRewardAt: number;
  currentUnlocks: {
    id: number;
    feature: string;
    duration: number;
    expiresAt: string;
    unlockReason: string;
  }[];
}

export function ReferralSystem() {
  const [referralCode, setReferralCode] = useState<string>("");
  const [stats, setStats] = useState<ReferralStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  // Load initial data
  useEffect(() => {
    loadReferralStats();
  }, []);

  const loadReferralStats = async () => {
    try {
      const response = await apiRequest("GET", "/api/referrals/stats");
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error("Failed to load referral stats:", error);
      // Show empty state gracefully
      setStats({
        totalReferrals: 0,
        completedReferrals: 0,
        premiumConversions: 0,
        nextRewardAt: 3,
        currentUnlocks: [],
      });
    }
  };

  const generateReferralCode = async () => {
    setLoading(true);
    try {
      const response = await apiRequest("POST", "/api/referrals/generate");
      const data = await response.json();
      setReferralCode(data.referralCode);
      toast({
        title: "Referral Code Generated!",
        description: "Share this code with friends to start earning rewards.",
      });
      await loadReferralStats(); // Refresh stats
    } catch (error) {
      console.error("Failed to generate referral code:", error);
      toast({
        title: "Error",
        description: "Failed to generate referral code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyReferralCode = () => {
    if (referralCode) {
      navigator.clipboard.writeText(referralCode);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Referral code copied to clipboard.",
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getReferralLink = () => {
    if (!referralCode) return "";
    return `${window.location.origin}?ref=${referralCode}`;
  };

  const copyReferralLink = () => {
    const link = getReferralLink();
    if (link) {
      navigator.clipboard.writeText(link);
      toast({
        title: "Link Copied!",
        description: "Referral link copied to clipboard.",
      });
    }
  };

  const formatTimeRemaining = (expiresAt: string) => {
    const expires = new Date(expiresAt);
    const now = new Date();
    const diff = expires.getTime() - now.getTime();
    
    if (diff <= 0) return "Expired";
    
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days}d ${hours}h`;
    return `${hours}h`;
  };

  if (!stats) {
    return (
      <div className="space-y-6" data-testid="referral-loading">
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
          <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="referral-system">
      {/* Active Premium Unlocks */}
      {stats.currentUnlocks.length > 0 && (
        <Card className="border-yellow-200 bg-yellow-50 dark:border-yellow-800 dark:bg-yellow-950">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
              <Crown className="h-5 w-5" />
              Active Premium Access
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.currentUnlocks.map((unlock) => (
              <div
                key={unlock.id}
                className="flex items-center justify-between p-3 bg-white dark:bg-gray-900 rounded-lg"
                data-testid={`premium-unlock-${unlock.id}`}
              >
                <div>
                  <p className="font-medium text-gray-900 dark:text-gray-100">
                    Premium Features Unlocked
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {unlock.unlockReason}
                  </p>
                </div>
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  {formatTimeRemaining(unlock.expiresAt)} left
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Referral Code Generation */}
      <Card data-testid="referral-code-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Invite Friends & Earn Premium Access
          </CardTitle>
          <CardDescription>
            Refer 3 friends who upgrade to premium and unlock 3 days of premium features for free!
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!referralCode ? (
            <Button
              onClick={generateReferralCode}
              disabled={loading}
              className="w-full"
              data-testid="button-generate-referral"
            >
              {loading ? "Generating..." : "Generate My Referral Code"}
            </Button>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <code className="flex-1 text-lg font-mono font-bold text-center">
                  {referralCode}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyReferralCode}
                  data-testid="button-copy-code"
                >
                  <Copy className="h-4 w-4" />
                  {copied ? "Copied!" : "Copy"}
                </Button>
              </div>
              
              <div className="text-center">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Or share this link:
                </p>
                <Button
                  variant="outline"
                  onClick={copyReferralLink}
                  className="text-sm"
                  data-testid="button-copy-link"
                >
                  Copy Referral Link
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Referral Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="stat-total-referrals">
          <CardContent className="pt-6">
            <div className="text-center">
              <Users className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <div className="text-2xl font-bold">{stats.totalReferrals}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Friends Invited
              </p>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stat-completed-referrals">
          <CardContent className="pt-6">
            <div className="text-center">
              <Star className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <div className="text-2xl font-bold">{stats.completedReferrals}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Friends Joined
              </p>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="stat-premium-conversions">
          <CardContent className="pt-6">
            <div className="text-center">
              <Crown className="h-8 w-8 mx-auto mb-2 text-purple-500" />
              <div className="text-2xl font-bold">{stats.premiumConversions}</div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Premium Upgrades
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Progress to Next Reward */}
      <Card data-testid="progress-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            Progress to Next Reward
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Premium conversions needed:
              </span>
              <Badge variant="outline" data-testid="text-conversions-needed">
                {stats.nextRewardAt} more
              </Badge>
            </div>
            
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${((3 - stats.nextRewardAt) / 3) * 100}%`,
                }}
                data-testid="progress-bar"
              />
            </div>
            
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
              {stats.premiumConversions}/3 friends have upgraded to premium
            </p>
          </div>
        </CardContent>
      </Card>

      {/* How It Works */}
      <Card data-testid="how-it-works">
        <CardHeader>
          <CardTitle>How It Works</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-6 h-6 bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center font-bold">
                1
              </div>
              <p>Share your referral code or link with friends</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-6 h-6 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center font-bold">
                2
              </div>
              <p>Friends sign up using your code and explore NeuroBridge</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-6 h-6 bg-purple-100 dark:bg-purple-900 text-purple-600 dark:text-purple-400 rounded-full flex items-center justify-center font-bold">
                3
              </div>
              <p>When 3 friends upgrade to premium, you get 3 days of premium access</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 w-6 h-6 bg-yellow-100 dark:bg-yellow-900 text-yellow-600 dark:text-yellow-400 rounded-full flex items-center justify-center font-bold">
                4
              </div>
              <p>Earn points and badges for successful referrals</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}