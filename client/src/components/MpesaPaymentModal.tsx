import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle, Loader2, Smartphone } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { Payment } from "@shared/schema";

interface MpesaPaymentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  amount: number;
  orderId: string;
  onPaymentComplete?: () => void;
}

export function MpesaPaymentModal({
  open,
  onOpenChange,
  amount,
  orderId,
  onPaymentComplete,
}: MpesaPaymentModalProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [status, setStatus] = useState<"input" | "processing" | "success" | "failed">("input");
  const [receiptNumber, setReceiptNumber] = useState("");

  const paymentMutation = useMutation({
    mutationFn: async (data: { orderId: string; amount: number; phoneNumber: string }) => {
      return await apiRequest<Payment>("POST", "/api/payments/mpesa", {
        orderId: data.orderId,
        amount: data.amount.toString(),
        phoneNumber: `+254${data.phoneNumber}`,
        status: "pending",
      });
    },
    onSuccess: (payment) => {
      // Poll for payment status
      const checkPayment = async () => {
        try {
          const updatedPayment = await apiRequest<Payment>("GET", `/api/payments/order/${orderId}`);
          
          if (updatedPayment.status === "completed") {
            setReceiptNumber(updatedPayment.mpesaReceiptNumber || "");
            setStatus("success");
            
            // Invalidate relevant queries
            queryClient.invalidateQueries({ queryKey: ["/api/orders/my-orders"] });
            queryClient.invalidateQueries({ queryKey: ["/api/orders/supplier-orders"] });
            
            setTimeout(() => {
              onPaymentComplete?.();
              onOpenChange(false);
              setTimeout(() => {
                setStatus("input");
                setPhoneNumber("");
                setReceiptNumber("");
              }, 300);
            }, 2000);
          } else if (updatedPayment.status === "failed") {
            setStatus("failed");
          } else {
            // Keep polling
            setTimeout(checkPayment, 1000);
          }
        } catch (error) {
          console.error("Error checking payment:", error);
        }
      };

      // Start polling after a short delay
      setTimeout(checkPayment, 2000);
    },
    onError: (error) => {
      console.error("Payment error:", error);
      setStatus("failed");
      toast({
        title: t("error"),
        description: t("paymentFailedMessage"),
        variant: "destructive",
      });
    },
  });

  const handleSendStkPush = async () => {
    if (!phoneNumber || phoneNumber.length < 9) return;

    setStatus("processing");
    paymentMutation.mutate({
      orderId,
      amount,
      phoneNumber,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md" data-testid="modal-mpesa-payment">
        <DialogHeader>
          <DialogTitle>{t("payWithMpesa")}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {status === "input" && (
            <>
              <div className="text-center">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4">
                  <Smartphone className="h-8 w-8 text-primary" />
                </div>
                <div className="text-2xl font-bold mb-1">
                  KES {amount.toLocaleString()}
                </div>
                {orderId && (
                  <div className="text-sm text-muted-foreground">
                    {t("orderNumber")}: {orderId}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">{t("phoneNumber")}</Label>
                <div className="flex gap-2">
                  <div className="flex items-center px-3 border border-input rounded-lg bg-muted">
                    <span className="text-sm font-medium">+254</span>
                  </div>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="712345678"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="flex-1"
                    data-testid="input-mpesa-phone"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {t("enterPhone")}
                </p>
              </div>

              <Button
                onClick={handleSendStkPush}
                className="w-full"
                disabled={phoneNumber.length < 9}
                data-testid="button-send-stk-push"
              >
                {t("sendStkPush")}
              </Button>
            </>
          )}

          {status === "processing" && (
            <div className="text-center py-8">
              <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 mb-4 relative">
                <Smartphone className="h-10 w-10 text-primary" />
                <div className="absolute inset-0 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{t("waitingForPayment")}</h3>
              <p className="text-sm text-muted-foreground">
                {t("checkPhone")}
              </p>
            </div>
          )}

          {status === "success" && (
            <div className="text-center py-8" data-testid="payment-success">
              <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 mb-4">
                <CheckCircle className="h-10 w-10 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{t("paymentComplete")}</h3>
              <div className="text-sm text-muted-foreground space-y-1">
                <p>{t("mpesaReceipt")}: {receiptNumber}</p>
                <p>KES {amount.toLocaleString()}</p>
              </div>
            </div>
          )}

          {status === "failed" && (
            <div className="text-center py-8">
              <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10 mb-4">
                <Smartphone className="h-10 w-10 text-destructive" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{t("paymentFailed")}</h3>
              <Button
                onClick={() => setStatus("input")}
                variant="outline"
                className="mt-4"
              >
                {t("tryAgain")}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
