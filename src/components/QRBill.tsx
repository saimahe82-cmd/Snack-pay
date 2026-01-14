import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { Download, CheckCircle2, Receipt, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { generatePDFBill } from "@/utils/pdfGenerator";
import { saveOrder } from "@/lib/orderService";
import type { Snack } from "@/data/snacks";

interface CartItem {
  snack: Snack;
  quantity: number;
}

interface QRBillProps {
  items: CartItem[];
  transactionId: string;
  paymentMethod: string;
  onNewOrder: () => void;
}

const QRBill = ({ items, transactionId, paymentMethod, onNewOrder }: QRBillProps) => {
  const [isSaving, setIsSaving] = useState(true);
  const [saveError, setSaveError] = useState<string | null>(null);
  
  const total = items.reduce((sum, item) => sum + item.snack.price * item.quantity, 0);
  const date = new Date().toLocaleString();

  const billData = {
    transactionId,
    date,
    paymentMethod,
    items: items.map((item) => ({
      name: item.snack.name,
      quantity: item.quantity,
      price: item.snack.price,
      subtotal: item.snack.price * item.quantity,
    })),
    total,
  };

  const qrValue = JSON.stringify(billData);

  // Save order to database on mount
  useEffect(() => {
    const saveOrderToDb = async () => {
      try {
        await saveOrder(items, transactionId, paymentMethod);
        setIsSaving(false);
      } catch (error) {
        console.error("Failed to save order:", error);
        setSaveError("Order saved locally but failed to sync to cloud");
        setIsSaving(false);
      }
    };
    
    saveOrderToDb();
  }, [items, transactionId, paymentMethod]);

  const handleDownloadQR = () => {
    const svg = document.getElementById("qr-code");
    if (!svg) return;
    
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `snack-bill-${transactionId}.png`;
      link.href = pngUrl;
      link.click();
    };
    
    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  const handleDownloadPDF = () => {
    generatePDFBill(billData);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-md mx-auto"
    >
      <div className="bg-card rounded-2xl shadow-card-hover overflow-hidden">
        {/* Success Header */}
        <div className="gradient-warm p-6 text-center text-primary-foreground">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
          >
            <CheckCircle2 className="w-16 h-16 mx-auto mb-3" />
          </motion.div>
          <h2 className="text-2xl font-heading font-bold mb-1">Payment Successful!</h2>
          <p className="opacity-90">Your snacks are being prepared</p>
        </div>

        {/* Bill Content */}
        <div className="p-6 space-y-6">
          {/* Saving indicator */}
          {isSaving && (
            <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving order...</span>
            </div>
          )}
          
          {saveError && (
            <div className="text-center text-sm text-amber-600 bg-amber-50 dark:bg-amber-950/30 p-2 rounded-lg">
              {saveError}
            </div>
          )}

          {/* Transaction Info */}
          <div className="text-center space-y-1">
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Receipt className="w-4 h-4" />
              <span className="text-sm">Transaction ID</span>
            </div>
            <p className="font-mono font-bold text-foreground">{transactionId}</p>
            <p className="text-sm text-muted-foreground">{date}</p>
          </div>

          {/* QR Code */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex justify-center"
          >
            <div className="p-4 bg-muted/30 rounded-xl">
              <QRCodeSVG
                id="qr-code"
                value={qrValue}
                size={180}
                level="H"
                includeMargin
                bgColor="transparent"
                fgColor="hsl(24, 10%, 15%)"
              />
            </div>
          </motion.div>

          <p className="text-center text-sm text-muted-foreground">
            Scan this QR code to view your bill details
          </p>

          {/* Order Summary */}
          <div className="border-t border-dashed border-border pt-4 space-y-2">
            {items.map((item) => (
              <div key={item.snack.id} className="flex justify-between text-sm">
                <span className="text-muted-foreground">
                  {item.snack.emoji} {item.snack.name} × {item.quantity}
                </span>
                <span className="font-medium text-foreground">
                  ₹{(item.snack.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-2 border-t border-border font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">₹{total.toFixed(2)}</span>
            </div>
          </div>

          {/* Payment Method Badge */}
          <div className="flex justify-center">
            <span className="px-3 py-1 bg-success/10 text-success rounded-full text-sm font-medium capitalize">
              Paid via {paymentMethod}
            </span>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={handleDownloadQR}
                className="flex-1"
              >
                <Download className="w-4 h-4 mr-2" />
                Save QR
              </Button>
              <Button
                variant="outline"
                onClick={handleDownloadPDF}
                className="flex-1"
              >
                <FileText className="w-4 h-4 mr-2" />
                Download PDF
              </Button>
            </div>
            <Button
              onClick={onNewOrder}
              className="w-full gradient-warm text-primary-foreground"
            >
              New Order
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default QRBill;
