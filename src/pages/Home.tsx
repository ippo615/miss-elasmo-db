import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { FileText, Database, Users } from 'lucide-react';
import { Button } from '../components/ui/Button';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from '../components/ui/Card';

export function HomePage() {
  const { t } = useTranslation();

  const features = [
    {
      icon: FileText,
      title: 'Data Collection',
      description:
        'Comprehensive data entry forms for shark specimen research with support for biological measurements, tagging info, and environmental conditions.',
    },
    {
      icon: Database,
      title: 'Species Database',
      description:
        'Browse and search our extensive shark species database with taxonomy information including order, family, genus, and species.',
    },
    {
      icon: Users,
      title: 'Collaboration',
      description:
        'Share research data with colleagues and contribute to the global shark research community.',
    },
  ];

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center space-y-6 py-12 md:py-20">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
          <span className="block">{t('app.title')}</span>
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-muted-foreground sm:text-xl">
          {t('app.description')}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button size="lg" asChild>
            <Link to="/samples/new">{t('specimen.new')}</Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link to="/species">{t('species.title')}</Link>
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section aria-labelledby="features-heading">
        <h2 id="features-heading" className="sr-only">
          Features
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card key={feature.title}>
              <CardHeader>
                <feature.icon
                  className="h-10 w-10 text-ocean-600 mb-2"
                  aria-hidden="true"
                />
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      {/* Quick Stats Section */}
      <section
        className="bg-ocean-50 dark:bg-ocean-950/20 rounded-lg p-8"
        aria-labelledby="stats-heading"
      >
        <h2
          id="stats-heading"
          className="text-2xl font-bold text-center mb-8"
        >
          Research Impact
        </h2>
        <div className="grid gap-8 sm:grid-cols-3 text-center">
          <div>
            <p className="text-4xl font-bold text-ocean-600">500+</p>
            <p className="text-muted-foreground">Species Catalogued</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-ocean-600">10,000+</p>
            <p className="text-muted-foreground">Specimens Recorded</p>
          </div>
          <div>
            <p className="text-4xl font-bold text-ocean-600">150+</p>
            <p className="text-muted-foreground">Research Institutions</p>
          </div>
        </div>
      </section>
    </div>
  );
}
