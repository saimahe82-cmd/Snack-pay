import jsPDF from "jspdf";

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
  subtotal: number;
}

interface BillData {
  transactionId: string;
  date: string;
  paymentMethod: string;
  items: OrderItem[];
  total: number;
}

export const generatePDFBill = (billData: BillData): void => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Header
  doc.setFillColor(249, 115, 22); // Orange color
  doc.rect(0, 0, pageWidth, 40, "F");
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont("helvetica", "bold");
  doc.text("SnackHub", pageWidth / 2, 20, { align: "center" });
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text("Your Order Receipt", pageWidth / 2, 32, { align: "center" });
  
  // Reset text color
  doc.setTextColor(0, 0, 0);
  
  // Transaction details
  let yPos = 55;
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text("Transaction ID", 20, yPos);
  doc.text("Date & Time", pageWidth - 20, yPos, { align: "right" });
  
  yPos += 6;
  doc.setTextColor(0, 0, 0);
  doc.setFont("helvetica", "bold");
  doc.text(billData.transactionId, 20, yPos);
  doc.text(billData.date, pageWidth - 20, yPos, { align: "right" });
  
  // Divider
  yPos += 10;
  doc.setDrawColor(200, 200, 200);
  doc.setLineDashPattern([2, 2], 0);
  doc.line(20, yPos, pageWidth - 20, yPos);
  
  // Items header
  yPos += 15;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Item", 20, yPos);
  doc.text("Qty", 100, yPos, { align: "center" });
  doc.text("Price", 130, yPos, { align: "center" });
  doc.text("Subtotal", pageWidth - 20, yPos, { align: "right" });
  
  // Items
  yPos += 8;
  doc.setLineDashPattern([], 0);
  doc.line(20, yPos, pageWidth - 20, yPos);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  
  billData.items.forEach((item) => {
    yPos += 10;
    doc.text(item.name, 20, yPos);
    doc.text(item.quantity.toString(), 100, yPos, { align: "center" });
    doc.text(`₹${item.price.toFixed(2)}`, 130, yPos, { align: "center" });
    doc.text(`₹${item.subtotal.toFixed(2)}`, pageWidth - 20, yPos, { align: "right" });
  });
  
  // Total section
  yPos += 15;
  doc.setLineDashPattern([2, 2], 0);
  doc.line(20, yPos, pageWidth - 20, yPos);
  
  yPos += 12;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text("Total", 20, yPos);
  doc.setTextColor(249, 115, 22);
  doc.text(`₹${billData.total.toFixed(2)}`, pageWidth - 20, yPos, { align: "right" });
  
  // Payment method
  yPos += 20;
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  
  // Payment badge
  doc.setFillColor(220, 252, 231); // Light green
  doc.roundedRect(pageWidth / 2 - 30, yPos - 5, 60, 14, 3, 3, "F");
  doc.setTextColor(22, 163, 74); // Green text
  doc.text(`Paid via ${billData.paymentMethod}`, pageWidth / 2, yPos + 4, { align: "center" });
  
  // Footer
  yPos = doc.internal.pageSize.getHeight() - 30;
  doc.setTextColor(150, 150, 150);
  doc.setFontSize(9);
  doc.text("Thank you for your order!", pageWidth / 2, yPos, { align: "center" });
  doc.text("Visit us again at SnackHub", pageWidth / 2, yPos + 10, { align: "center" });
  
  // Save the PDF
  doc.save(`snackhub-receipt-${billData.transactionId}.pdf`);
};
