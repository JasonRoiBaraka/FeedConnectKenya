import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/contexts/LanguageContext";
import { useState } from "react";
import phoneImage from "@assets/generated_images/Feature_phone_USSD_mockup_8711eed5.png";

export function UssdMockup() {
  const { t } = useLanguage();
  const [screen, setScreen] = useState<"menu" | "register" | "feeds" | "order" | "track">("menu");

  const renderScreen = () => {
    switch (screen) {
      case "menu":
        return (
          <div className="space-y-1 text-xs">
            <div className="font-bold mb-2">*123# FeedConnect</div>
            <div className="cursor-pointer hover:bg-primary/20 p-1" onClick={() => setScreen("register")}>
              1. {t("register")} ({t("register")})
            </div>
            <div className="cursor-pointer hover:bg-primary/20 p-1" onClick={() => setScreen("feeds")}>
              2. {t("viewFeed")} (Tazama)
            </div>
            <div className="cursor-pointer hover:bg-primary/20 p-1" onClick={() => setScreen("order")}>
              3. {t("order")} (Agiza)
            </div>
            <div className="cursor-pointer hover:bg-primary/20 p-1" onClick={() => setScreen("track")}>
              4. {t("track")}
            </div>
            <div className="text-muted-foreground mt-2">0. Exit</div>
          </div>
        );
      case "register":
        return (
          <div className="space-y-1 text-xs">
            <div className="font-bold mb-2">{t("register")}</div>
            <div>Enter Name:</div>
            <div className="bg-primary/10 p-1 mt-1">John Kamau_</div>
            <div className="text-muted-foreground mt-2">
              <span className="cursor-pointer hover:underline" onClick={() => setScreen("menu")}>
                # Back
              </span>
            </div>
          </div>
        );
      case "feeds":
        return (
          <div className="space-y-1 text-xs">
            <div className="font-bold mb-2">{t("feedCatalog")}</div>
            <div>1. Dairy Mix - 450</div>
            <div>2. Poultry Feed - 380</div>
            <div>3. Goat Pellets - 420</div>
            <div className="text-muted-foreground mt-2">
              <span className="cursor-pointer hover:underline" onClick={() => setScreen("menu")}>
                # Back
              </span>
            </div>
          </div>
        );
      case "order":
        return (
          <div className="space-y-1 text-xs">
            <div className="font-bold mb-2">{t("placeOrder")}</div>
            <div>Product: Dairy Mix</div>
            <div>Quantity: 2 bags</div>
            <div>Total: KES 900</div>
            <div className="mt-2">1. Confirm</div>
            <div className="text-muted-foreground">
              <span className="cursor-pointer hover:underline" onClick={() => setScreen("menu")}>
                # Cancel
              </span>
            </div>
          </div>
        );
      case "track":
        return (
          <div className="space-y-1 text-xs">
            <div className="font-bold mb-2">{t("trackOrder")}</div>
            <div>Order #FC1234</div>
            <div>Status: {t("inTransit")}</div>
            <div>Est. Delivery: Today</div>
            <div className="text-muted-foreground mt-2">
              <span className="cursor-pointer hover:underline" onClick={() => setScreen("menu")}>
                # Back
              </span>
            </div>
          </div>
        );
    }
  };

  return (
    <Card className="w-full max-w-sm mx-auto" data-testid="card-ussd-mockup">
      <CardContent className="p-6">
        <div className="text-center mb-4">
          <h3 className="text-lg font-semibold mb-1">{t("ussdMenu")}</h3>
          <p className="text-sm text-muted-foreground">*123# {t("featurePhoneAccess")}</p>
        </div>

        <div className="relative mx-auto w-48">
          {/* Phone Image */}
          <div className="relative">
            <img
              src={phoneImage}
              alt="Feature phone"
              className="w-full h-auto"
            />
            
            {/* Screen Overlay */}
            <div className="absolute top-[15%] left-[12%] right-[12%] bottom-[35%] bg-[#9fbc3f] p-3 font-mono text-[10px] leading-relaxed overflow-hidden">
              {renderScreen()}
            </div>
          </div>
        </div>

        <div className="mt-4 text-center text-xs text-muted-foreground">
          {t("dialUssd")}
        </div>
      </CardContent>
    </Card>
  );
}
