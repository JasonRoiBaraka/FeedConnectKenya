import { Button } from "@/components/ui/button";
import { useLanguage } from "@/contexts/LanguageContext";
import { Globe } from "lucide-react";

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage();

  return (
    <div className="flex items-center gap-2 rounded-lg border border-border bg-card p-1">
      <Button
        size="sm"
        variant={language === "en" ? "default" : "ghost"}
        onClick={() => setLanguage("en")}
        className="h-8 px-3"
        data-testid="button-language-en"
      >
        <Globe className="h-3 w-3 mr-1" />
        EN
      </Button>
      <Button
        size="sm"
        variant={language === "sw" ? "default" : "ghost"}
        onClick={() => setLanguage("sw")}
        className="h-8 px-3"
        data-testid="button-language-sw"
      >
        <Globe className="h-3 w-3 mr-1" />
        SW
      </Button>
    </div>
  );
}
