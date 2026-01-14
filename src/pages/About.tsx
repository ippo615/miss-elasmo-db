import { useTranslation } from 'react-i18next';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';

export function AboutPage() {
  const { t } = useTranslation();

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">
          {t('nav.about')}
        </h1>
        <p className="text-muted-foreground mt-2">
          Learn more about the Shark Sample Database project
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Our Mission</CardTitle>
          <CardDescription>
            Supporting shark research worldwide
          </CardDescription>
        </CardHeader>
        <CardContent className="prose dark:prose-invert">
          <p>
            The Shark Sample Database is a collaborative platform designed to help
            marine biologists and shark researchers collect, manage, and share
            specimen data. Our goal is to support conservation efforts by making
            research data more accessible and standardized.
          </p>
          <h3>Features</h3>
          <ul>
            <li>Comprehensive data collection forms for shark specimens</li>
            <li>GPS-based location tracking for tagging data</li>
            <li>Extensive species database with taxonomy information</li>
            <li>Multi-language support for international collaboration</li>
            <li>Accessible design meeting WCAG 2.1 AA standards</li>
          </ul>
          <h3>Data Collection</h3>
          <p>
            Our data collection form captures essential information about shark
            specimens including biological measurements (pre-caudal length, fin
            length, tail length, standard length, girth), tagging information,
            sample types, environmental conditions, and location data.
          </p>
          <h3>Privacy & Security</h3>
          <p>
            All data is securely stored using Supabase with row-level security
            policies to ensure researchers only have access to their own data
            unless explicitly shared.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
