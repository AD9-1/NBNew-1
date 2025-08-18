import { ReactNode } from "react";
import Navigation from "./Navigation";
import TTSFloatingButton from "./TTSFloatingButton";
import { useIsMobile } from "@/hooks/use-mobile";
import { useAuth } from "@/hooks/useAuth";
import { Toaster } from "@/components/ui/toaster";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const isMobile = useIsMobile();
  const { user } = useAuth();
  
  // Check if user has clinical privileges (doctor, practitioner, clinician, admin)
  const hasClinicianAccess = user && (
    user.role === 'clinician' || 
    user.role === 'doctor' || 
    user.role === 'practitioner' || 
    user.role === 'admin'
  );

  return (
    <div className="h-full bg-gray-50">
      <Navigation />
      <div className="flex h-[calc(100vh-4rem)]">
        {!isMobile && (
          <aside className="w-64 bg-white shadow-sm border-r border-gray-200 overflow-y-auto">
            <nav className="p-4 space-y-2">
              <div className="space-y-1">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                  Patient Tools
                </h3>
                <SidebarLink href="/chat" icon="fas fa-comments" active>
                  AI Chat Support
                </SidebarLink>
                <SidebarLink href="/assessments" icon="fas fa-clipboard-list">
                  Mental Health Assessments
                </SidebarLink>
                <SidebarLink href="/stress-tracking" icon="fas fa-chart-line">
                  Stress Tracking
                </SidebarLink>
                <SidebarLink href="/wearable-devices" icon="fas fa-watch">
                  Wearable Devices
                </SidebarLink>
                <SidebarLink href="/meditation" icon="fas fa-leaf">
                  Guided Meditation
                </SidebarLink>
              </div>
              
              {/* Clinical Tools - Only for Clinicians */}
              {hasClinicianAccess && (
                <div className="space-y-1 pt-4 border-t border-gray-200">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                    Clinical Tools
                  </h3>
                  <SidebarLink href="/clinical-dashboard" icon="fas fa-shield-alt">
                    Clinical Dashboard
                  </SidebarLink>
                </div>
              )}

              <div className="space-y-1 pt-4 border-t border-gray-200">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                  Resources
                </h3>
                <SidebarLink href="/crisis-resources" icon="fas fa-phone text-red-600">
                  Crisis Resources
                </SidebarLink>
              </div>
            </nav>
          </aside>
        )}
        
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Mobile Navigation */}
      {isMobile && (
        <div className="fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 px-4 py-2">
          <nav className="flex justify-around">
            <MobileNavLink href="/chat" icon="fas fa-comments" label="Chat" />
            <MobileNavLink href="/assessments" icon="fas fa-clipboard-list" label="Assess" />
            <MobileNavLink href="/stress-tracking" icon="fas fa-chart-line" label="Track" />
            <MobileNavLink href="/wearable-devices" icon="fas fa-watch" label="Devices" />
            <MobileNavLink href="/meditation" icon="fas fa-leaf" label="Meditate" />
            {hasClinicianAccess && (
              <MobileNavLink href="/clinical-dashboard" icon="fas fa-shield-alt" label="Clinical" />
            )}
          </nav>
        </div>
      )}
      
      {/* Text-to-Speech Floating Button */}
      <TTSFloatingButton />
      
      {/* Toast notifications */}
      <Toaster />
    </div>
  );
}

interface SidebarLinkProps {
  href: string;
  icon: string;
  children: ReactNode;
  active?: boolean;
}

function SidebarLink({ href, icon, children, active = false }: SidebarLinkProps) {
  return (
    <a 
      href={href}
      className={`flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
        active 
          ? 'bg-primary text-white' 
          : 'text-gray-600 hover:bg-gray-50'
      }`}
      data-testid={`sidebar-link-${href.replace('/', '')}`}
    >
      <i className={`${icon} w-5`}></i>
      <span>{children}</span>
    </a>
  );
}

interface MobileNavLinkProps {
  href: string;
  icon: string;
  label: string;
}

function MobileNavLink({ href, icon, label }: MobileNavLinkProps) {
  return (
    <a 
      href={href}
      className="flex flex-col items-center space-y-1 text-gray-500 hover:text-primary transition-colors"
      data-testid={`mobile-nav-${href.replace('/', '')}`}
    >
      <i className={`${icon} text-lg`}></i>
      <span className="text-xs">{label}</span>
    </a>
  );
}
