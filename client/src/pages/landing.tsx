import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { CheckCircle, Truck, DollarSign, Users } from "lucide-react";
import heroImage from "@assets/generated_images/Kenyan_farmer_with_livestock_sunset_af774ac3.png";

export default function Landing() {
  const { t } = useLanguage();

  const features = [
    {
      icon: DollarSign,
      title: t("affordableFeed"),
      description: t("affordableFeedDesc"),
    },
    {
      icon: Truck,
      title: t("fastDelivery"),
      description: t("fastDeliveryDesc"),
    },
    {
      icon: Users,
      title: t("expertSupport"),
      description: t("expertSupportDesc"),
    },
    {
      icon: CheckCircle,
      title: t("transparentPricing"),
      description: t("transparentPricingDesc"),
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 w-full z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">FC</span>
              </div>
              <span className="text-xl font-semibold tracking-tight">FeedConnect</span>
            </div>
            
            <div className="flex items-center gap-4">
              <LanguageSwitcher />
              <Button asChild data-testid="button-login">
                <a href="/api/login">{t("login")}</a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-16 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Kenyan farmer with livestock"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/50 to-black/30" />
        </div>
        
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-32">
          <div className="max-w-3xl">
            <div className="inline-block mb-4 px-4 py-1 rounded-full bg-primary/20 border border-primary/30 backdrop-blur-md">
              <span className="text-sm font-medium text-white">{t("ourMission")}</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
              {t("heroTitle")}
            </h1>
            
            <p className="text-lg md:text-xl text-gray-200 mb-8 leading-relaxed">
              {t("heroSubtitle")}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                asChild
                className="h-12 px-8 text-base"
                data-testid="button-get-started"
              >
                <a href="/api/login">{t("getStarted")}</a>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 px-8 text-base backdrop-blur-md bg-white/20 border-white/30 text-white hover:bg-white/30"
                data-testid="button-learn-more"
              >
                {t("learnMore")}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              {t("whyChooseUs")}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="hover-elevate" data-testid={`card-feature-${index}`}>
                  <CardContent className="p-6">
                    <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-6">
            {t("getStarted")}
          </h2>
          <p className="text-lg text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            {t("heroSubtitle")}
          </p>
          <Button
            size="lg"
            variant="secondary"
            asChild
            className="h-12 px-8 text-base"
            data-testid="button-cta-login"
          >
            <a href="/api/login">{t("login")}</a>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-border bg-card">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-sm text-muted-foreground">
            <p>&copy; 2024 FeedConnect. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
