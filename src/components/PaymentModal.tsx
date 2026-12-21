import { useState, useEffect } from "react";
import { QrCode, CheckCircle2, Loader2, Smartphone } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface PaymentModalProps {
  open: boolean;
  onClose: () => void;
  total: number;
  onPaymentComplete: (method: string) => void;
}

const UPI_ID = "9790222457@fam";
const MERCHANT_NAME = "SnackHub";

const PaymentModal = ({ open, onClose, total, onPaymentComplete }: PaymentModalProps) => {
  const [paymentStatus, setPaymentStatus] = useState<"waiting" | "processing" | "success">("waiting");

  // Generate UPI payment URL
  const upiUrl = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${total.toFixed(2)}&cu=INR&tn=${encodeURIComponent(`SnackHub Order - ₹${total.toFixed(2)}`)}`;

  // Reset status when modal closes
  useEffect(() => {
    if (!open) {
      setPaymentStatus("waiting");
    }
  }, [open]);

  const handleConfirmPayment = () => {
    setPaymentStatus("processing");

    // Short processing delay then complete
    setTimeout(() => {
      setPaymentStatus("success");
      setTimeout(() => {
        onPaymentComplete("UPI");
      }, 800);
    }, 1500);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl flex items-center gap-2">
            <QrCode className="text-primary" />
            Scan to pay
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Amount Display */}
          <div className="text-center py-4 bg-muted/50 rounded-md">
            <p className="text-sm text-muted-foreground">Amount to pay</p>
            <p className="text-3xl font-medium text-primary tabular-nums">
              ₹{total.toFixed(2)}
            </p>
          </div>

          {paymentStatus === "waiting" && (
            <>
              {/* QR Code */}
              <div className="flex flex-col items-center space-y-4">
                <div className="p-4 bg-white rounded-md shadow-card">
                  <QRCodeSVG
                    value={upiUrl}
                    size={200}
                    level="H"
                    includeMargin
                    bgColor="#ffffff"
                    fgColor="#1a1a1a"
                  />
                </div>

                <div className="text-center space-y-1">
                  <p className="text-sm text-muted-foreground flex items-center justify-center gap-2">
                    <Smartphone />
                    Scan with any UPI app
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Google Pay, PhonePe, Paytm, etc.
                  </p>
                </div>

                {/* UPI ID Display */}
                <div className="w-full p-3 bg-muted/30 rounded-md text-center">
                  <p className="text-xs text-muted-foreground mb-1">Pay to UPI ID</p>
                  <p className="font-mono font-medium text-foreground">{UPI_ID}</p>
                </div>
              </div>

              {/* Confirm Payment Button */}
              <Button onClick={handleConfirmPayment} className="w-full" size="lg">
                <CheckCircle2 />
                I've paid
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                Click after completing payment via UPI
              </p>
            </>
          )}

          {paymentStatus === "processing" && (
            <div className="py-12 text-center">
              <Loader2 className="w-12 h-12 mx-auto text-primary animate-spin mb-4" />
              <p className="text-lg font-medium text-foreground">Verifying payment</p>
              <p className="text-sm text-muted-foreground mt-1">Please wait</p>
            </div>
          )}

          {paymentStatus === "success" && (
            <div className="py-12 text-center">
              <CheckCircle2 className="w-16 h-16 mx-auto text-success mb-4" />
              <p className="text-xl font-medium text-foreground">Payment received</p>
              <p className="text-sm text-muted-foreground mt-1">Generating your bill</p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentModal;
