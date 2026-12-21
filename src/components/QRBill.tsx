import { useEffect, useState } from "react";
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
    <div className="max-w-md mx-auto">
      <div className="bg-card rounded-lg shadow-card-hover overflow-hidden">
        {/* Success Header */}
        <div className="bg-secondary p-6 text-center">
          <CheckCircle2 className="w-10 h-10 mx-auto mb-3 text-success" />
          <h2 className="text-xl font-heading font-medium text-foreground mb-1">
            Payment successful
          </h2>
          <p className="text-sm text-muted-foreground">Your snacks are being prepared</p>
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
            <div className="text-center text-sm text-amber-700 bg-amber-50 dark:bg-amber-950/30 p-2 rounded-md">
              {saveError}
            </div>
          )}

          {/* Transaction Info */}
          <div className="text-center space-y-1">
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <Receipt />
              <span className="text-sm">Transaction ID</span>
            </div>
            <p className="font-mono font-medium text-foreground">{transactionId}</p>
            <p className="text-sm text-muted-foreground">{date}</p>
          </div>

          {/* QR Code */}
          <div className="flex justify-center">
            <div className="p-4 bg-muted/30 rounded-md">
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
          </div>

          <p className="text-center text-sm text-muted-foreground">
            Scan to view bill details
          </p>

          {/* Order Summary */}
          <div className="border-t border-dashed border-border pt-4 space-y-2">
            {items.map((item) => (
              <div
                key={item.snack.id}
                className="flex justify-between text-sm font-mono tabular-nums"
              >
                <span className="text-muted-foreground">
                  {item.snack.emoji} {item.snack.name} × {item.quantity}
                </span>
                <span className="text-foreground">
                  ₹{(item.snack.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
            <div className="flex justify-between pt-2 border-t border-border text-lg">
              <span className="font-heading font-medium">Total</span>
              <span className="font-mono font-medium text-primary tabular-nums">
                ₹{total.toFixed(2)}
              </span>
            </div>
          </div>

          {/* Payment Method */}
          <div className="flex justify-center">
            <span className="px-3 py-1 bg-success/10 text-success rounded-md text-sm font-medium capitalize">
              Paid via {paymentMethod}
            </span>
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <div className="flex gap-3">
              <Button variant="outline" onClick={handleDownloadQR} className="flex-1">
                <Download className="mr-2" />
                Save QR
              </Button>
              <Button variant="outline" onClick={handleDownloadPDF} className="flex-1">
                <FileText className="mr-2" />
                Download PDF
              </Button>
            </div>
            <Button onClick={onNewOrder} className="w-full">
              New order
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRBill;
