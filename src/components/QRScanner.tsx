import { useState, useEffect, useRef } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { motion, AnimatePresence } from "framer-motion";
import { ScanLine, X, CheckCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ScannedBillData {
  transactionId: string;
  date: string;
  paymentMethod: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
}

interface QRScannerProps {
  open: boolean;
  onClose: () => void;
}

const QRScanner = ({ open, onClose }: QRScannerProps) => {
  const [scanning, setScanning] = useState(false);
  const [scannedData, setScannedData] = useState<ScannedBillData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannerContainerId = "qr-reader";

  const startScanner = async () => {
    setError(null);
    setScannedData(null);

    try {
      const html5QrCode = new Html5Qrcode(scannerContainerId);
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          handleScanSuccess(decodedText);
          stopScanner();
        },
        () => {} // Ignore scan errors
      );

      setScanning(true);
    } catch (err) {
      setError("Failed to start camera. Please ensure camera permissions are granted.");
      console.error("Scanner error:", err);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (err) {
        console.error("Error stopping scanner:", err);
      }
      scannerRef.current = null;
    }
    setScanning(false);
  };

  const handleScanSuccess = (decodedText: string) => {
    try {
      const data = JSON.parse(decodedText);
      if (data.transactionId && data.items) {
        setScannedData(data);
      } else {
        setError("Invalid bill QR code format");
      }
    } catch {
      setError("Could not parse QR code data");
    }
  };

  const handleClose = () => {
    stopScanner();
    setScannedData(null);
    setError(null);
    onClose();
  };

  const handleScanAgain = () => {
    setScannedData(null);
    setError(null);
    startScanner();
  };

  useEffect(() => {
    if (open && !scanning && !scannedData) {
      // Small delay to ensure DOM is ready
      const timer = setTimeout(startScanner, 300);
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, []);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ScanLine className="w-5 h-5 text-primary" />
            Scan Bill QR Code
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {scannedData ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <Card className="border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-950">
                  <CardContent className="pt-4">
                    <div className="flex items-center gap-2 mb-4 text-green-700 dark:text-green-400">
                      <CheckCircle className="w-5 h-5" />
                      <span className="font-semibold">Bill Verified!</span>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Transaction ID</span>
                        <span className="font-mono font-medium">{scannedData.transactionId}</span>
                      </div>
                      
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Date</span>
                        <span>{scannedData.date}</span>
                      </div>
                      
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Payment</span>
                        <Badge variant="outline">{scannedData.paymentMethod}</Badge>
                      </div>

                      <div className="border-t pt-3 mt-3">
                        <p className="text-sm text-muted-foreground mb-2">Items</p>
                        <div className="space-y-1">
                          {scannedData.items.map((item, i) => (
                            <div key={i} className="flex justify-between text-sm">
                              <span>{item.name} × {item.quantity}</span>
                              <span>₹{(item.price * item.quantity).toFixed(0)}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="border-t pt-3 flex justify-between font-semibold">
                        <span>Total</span>
                        <span className="text-primary">₹{scannedData.total.toFixed(0)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="flex gap-2 mt-4">
                  <Button variant="outline" className="flex-1" onClick={handleScanAgain}>
                    Scan Another
                  </Button>
                  <Button className="flex-1" onClick={handleClose}>
                    Done
                  </Button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="scanner"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div
                  id={scannerContainerId}
                  className="rounded-lg overflow-hidden bg-muted aspect-square"
                />
                
                {error && (
                  <div className="flex items-center gap-2 mt-4 p-3 bg-destructive/10 text-destructive rounded-lg text-sm">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {!scanning && !error && (
                  <div className="text-center py-8 text-muted-foreground">
                    <ScanLine className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Initializing camera...</p>
                  </div>
                )}

                {scanning && (
                  <p className="text-center text-sm text-muted-foreground mt-3">
                    Position the QR code within the frame
                  </p>
                )}

                <Button variant="outline" className="w-full mt-4" onClick={handleClose}>
                  <X className="w-4 h-4 mr-2" />
                  Cancel
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default QRScanner;
