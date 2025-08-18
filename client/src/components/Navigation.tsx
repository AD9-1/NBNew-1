import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useTranslation, SUPPORTED_LANGUAGES, type LanguageCode } from "@/lib/i18n";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Link } from "wouter";

export default function Navigation() {
  const { user } = useAuth();
  const { t, currentLanguage, setLanguage, languages } = useTranslation();

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Link href="/" className="flex items-center space-x-2 hover:opacity-80 transition-opacity" data-testid="link-neurobridge-home">
                <i className="fas fa-brain text-primary text-2xl"></i>
                <div className="flex flex-col">
                  <span className="text-xl font-bold text-gray-900">{t('landing.title')}</span>
                </div>
              </Link>
              <div className="flex flex-col ml-2">
                <span className="text-xs text-gray-500">
                  powered by{" "}
                  <a 
                    href="https://www.innovia-technologies.com" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-primary hover:text-teal-700 underline"
                    data-testid="link-innovia-technologies"
                  >
                    InnovIA Technologies
                  </a>
                </span>
              </div>
            </div>
            <span className="hidden sm:inline-block text-sm text-gray-500 border-l pl-4 ml-4">
              {t('landing.subtitle')}
            </span>
            
            {/* Navigation Links */}
            <div className="hidden md:flex items-center space-x-1 ml-4">
              <Link href="/download" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium transition-colors" data-testid="link-download">
                {t('nav.download')}
              </Link>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Language Switcher */}
            <Select 
              value={currentLanguage} 
              onValueChange={(value) => setLanguage(value as LanguageCode)}
              data-testid="select-language"
            >
              <SelectTrigger className="w-[140px]" data-testid="select-language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(languages).map(([code, lang]) => (
                  <SelectItem key={code} value={code}>
                    {lang.flag} {lang.nativeName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            {/* User Menu */}
            <div className="flex items-center space-x-3">
              <div className="hidden sm:block text-right">
                <p className="text-sm font-medium text-gray-900" data-testid="text-user-name">
                  {(user as any)?.firstName || 'User'} {(user as any)?.lastName || ''}
                </p>
                <p className="text-xs text-gray-500" data-testid="text-user-role">
                  {(user as any)?.role === 'clinician' ? t('role.clinician') : 
                   (user as any)?.role === 'doctor' ? t('role.doctor') : 
                   (user as any)?.role === 'practitioner' ? t('role.practitioner') : 
                   (user as any)?.role === 'admin' ? t('role.admin') : t('role.patient')}
                </p>
              </div>
              <div className="w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center">
                <span className="text-sm font-medium" data-testid="text-user-initials">
                  {(user as any)?.firstName?.charAt(0) || 'U'}{(user as any)?.lastName?.charAt(0) || ''}
                </span>
              </div>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => window.location.href = '/api/logout'}
                data-testid="button-logout"
              >
                {t('nav.sign_out')}
              </Button>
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
