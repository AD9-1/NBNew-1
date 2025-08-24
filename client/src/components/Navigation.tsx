import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";
import { Crown, Trophy } from "lucide-react";
import type { User } from "@shared/schema";

export default function Navigation() {
  const { user } = useAuth();

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <i className="fas fa-brain text-primary text-2xl"></i>
              <span className="text-xl font-bold text-gray-900">NeuroBridge</span>
            </div>
            <span className="hidden sm:inline-block text-sm text-gray-500 border-l pl-4 ml-4">
              Mental Health Support Platform
            </span>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Rewards Link */}
            <Link href="/rewards">
              <Button 
                variant="outline" 
                size="sm"
                className="hidden sm:flex items-center space-x-1"
                data-testid="nav-rewards"
              >
                <Trophy className="h-4 w-4" />
                <span>Rewards</span>
              </Button>
            </Link>
            
            {/* Premium/Pricing Link */}
            <Link href="/pricing">
              <Button 
                variant="outline" 
                size="sm"
                className="hidden sm:flex items-center space-x-1"
                data-testid="nav-pricing"
              >
                <Crown className="h-4 w-4" />
                <span>{(user as User)?.subscriptionTier === 'premium' ? 'Manage' : 'Upgrade'}</span>
              </Button>
            </Link>
            
            {/* Language Switcher */}
            <Select defaultValue="en">
              <SelectTrigger className="w-[140px]" data-testid="select-language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">🇺🇸 English</SelectItem>
                <SelectItem value="fr">🇫🇷 Français</SelectItem>
                <SelectItem value="iu">🏔️ Inuktitut</SelectItem>
              </SelectContent>
            </Select>
            
            {/* User Menu */}
            <div className="flex items-center space-x-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-gray-900" data-testid="text-user-name">
                  {user?.firstName || 'User'} {user?.lastName || ''}
                </p>
                <p className="text-xs text-gray-500" data-testid="text-user-role">
                  {user?.role === 'clinician' ? 'Clinician' : 'User'}
                </p>
              </div>
              <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center">
                <span className="text-sm font-medium" data-testid="text-user-initials">
                  {user?.firstName?.charAt(0) || 'U'}{user?.lastName?.charAt(0) || ''}
                </span>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => window.location.href = '/api/logout'}
                className="text-gray-400 hover:text-gray-600"
                data-testid="button-logout"
              >
                <i className="fas fa-sign-out-alt"></i>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
