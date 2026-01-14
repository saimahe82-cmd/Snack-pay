import { useState, useEffect } from "react";
import { motion } from "framer-motion";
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
            <QrCode className="w-5 h-5 text-primary" />
            Scan & Pay
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Amount Display */}
          <div className="text-center py-4 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground">Amount to Pay</p>
            <p className="text-3xl font-bold text-primary">₹{total.toFixed(2)}</p>
          </div>

          {paymentStatus === "waiting" && (
            <>
              {/* QR Code */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center space-y-4"
              >
                <div className="p-4 bg-white rounded-xl shadow-md">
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
                    <Smartphone className="w-4 h-4" />
                    Scan with any UPI app
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Google Pay, PhonePe, Paytm, etc.
                  </p>
                </div>

                {/* UPI ID Display */}
                <div className="w-full p-3 bg-muted/30 rounded-lg text-center">
                  <p className="text-xs text-muted-foreground mb-1">Pay to UPI ID</p>
                  <p className="font-mono font-medium text-foreground">{UPI_ID}</p>
                </div>
              </motion.div>

              {/* Confirm Payment Button */}
              <Button 
                onClick={handleConfirmPayment}
                className="w-full"
                size="lg"
              >
                <CheckCircle2 className="w-5 h-5 mr-2" />
                I've Paid
              </Button>
              <p className="text-xs text-center text-muted-foreground">
                Click after completing payment via UPI
              </p>
            </>
          )}

          {paymentStatus === "processing" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-12 text-center"
            >
              <Loader2 className="w-16 h-16 mx-auto text-primary animate-spin mb-4" />
              <p className="text-lg font-medium text-foreground">Verifying Payment...</p>
              <p className="text-sm text-muted-foreground mt-1">Please wait</p>
            </motion.div>
          )}

          {paymentStatus === "success" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-12 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.1 }}
              >
                <CheckCircle2 className="w-20 h-20 mx-auto text-success mb-4" />
              </motion.div>
              <p className="text-xl font-bold text-foreground">Payment Received!</p>
              <p className="text-sm text-muted-foreground mt-1">Generating your bill...</p>
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentModal;
