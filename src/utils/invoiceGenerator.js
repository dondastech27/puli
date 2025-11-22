import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generateInvoicePDF = (invoiceData) => {
    console.log("Starting PDF generation for:", invoiceData);
    try {
        const doc = new jsPDF();

        // Validate required data
        const safeDate = invoiceData.date ? String(invoiceData.date) : new Date().toLocaleDateString();
        const safeClientName = invoiceData.clientName || 'Valued Client';
        const safeInvoiceNumber = invoiceData.invoiceNumber || 'INV-XXXX';
        const safeStatus = invoiceData.status || 'Pending';

        // Ensure numbers are numbers
        const safeSubtotal = Number(invoiceData.subtotal) || 0;
        const safeVat = Number(invoiceData.vat) || 0;
        const safeTotal = Number(invoiceData.total) || 0;

        // --- Company Branding ---
        // Header Background
        doc.setFillColor(183, 28, 28); // Primary Red (#B71C1C)
        doc.rect(0, 0, 210, 40, 'F');

        // Company Name
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(22);
        doc.setFont('helvetica', 'bold');
        doc.text('Thusanang Funeral Services', 14, 20);

        // Tagline
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text('Respectful • Professional • Dignified', 14, 28);

        // Company Contact Info (Right aligned)
        doc.setFontSize(9);
        doc.text('123 Main Street, Johannesburg', 196, 15, { align: 'right' });
        doc.text('Tel: (011) 123-4567', 196, 20, { align: 'right' });
        doc.text('Email: info@thusanang.co.za', 196, 25, { align: 'right' });

        // --- Invoice Details ---
        doc.setTextColor(0, 0, 0);
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('INVOICE', 14, 55);

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');

        // Left Side: Bill To
        doc.setFont('helvetica', 'bold');
        doc.text('Bill To:', 14, 65);
        doc.setFont('helvetica', 'normal');
        doc.text(safeClientName, 14, 70);

        if (invoiceData.clientAddress) {
            const addressLines = doc.splitTextToSize(String(invoiceData.clientAddress), 80);
            doc.text(addressLines, 14, 75);
        }

        // Right Side: Invoice Info
        const rightColX = 140;
        doc.setFont('helvetica', 'bold');
        doc.text('Invoice No:', rightColX, 65);
        doc.setFont('helvetica', 'normal');
        doc.text(safeInvoiceNumber, 196, 65, { align: 'right' });

        doc.setFont('helvetica', 'bold');
        doc.text('Date:', rightColX, 72);
        doc.setFont('helvetica', 'normal');
        doc.text(safeDate, 196, 72, { align: 'right' });

        doc.setFont('helvetica', 'bold');
        doc.text('Status:', rightColX, 79);
        doc.setTextColor(safeStatus === 'Paid' ? 22 : 183, safeStatus === 'Paid' ? 163 : 28, safeStatus === 'Paid' ? 74 : 28); // Green or Red
        doc.text(safeStatus.toUpperCase(), 196, 79, { align: 'right' });
        doc.setTextColor(0, 0, 0); // Reset color

        // --- Table ---
        const tableColumn = ["Description", "Quantity", "Unit Price", "Total"];
        const tableRows = [];

        if (Array.isArray(invoiceData.items)) {
            invoiceData.items.forEach(item => {
                const unitPrice = Number(item.unitPrice) || 0;
                const total = Number(item.total) || 0;

                const itemData = [
                    item.description || 'Item',
                    item.quantity || 1,
                    `R ${unitPrice.toFixed(2)}`,
                    `R ${total.toFixed(2)}`
                ];
                tableRows.push(itemData);
            });
        }

        // Use functional autoTable
        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 90,
            theme: 'grid',
            headStyles: { fillColor: [183, 28, 28], textColor: 255, fontStyle: 'bold' },
            styles: { fontSize: 10, cellPadding: 3 },
            columnStyles: {
                0: { cellWidth: 'auto' }, // Description
                1: { cellWidth: 20, halign: 'center' }, // Qty
                2: { cellWidth: 30, halign: 'right' }, // Unit Price
                3: { cellWidth: 30, halign: 'right' } // Total
            }
        });

        // --- Totals ---
        const finalY = (doc.lastAutoTable && doc.lastAutoTable.finalY) ? doc.lastAutoTable.finalY + 10 : 150;

        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('Subtotal:', 140, finalY);
        doc.setFont('helvetica', 'normal');
        doc.text(`R ${safeSubtotal.toFixed(2)}`, 196, finalY, { align: 'right' });

        doc.setFont('helvetica', 'bold');
        doc.text('VAT (15%):', 140, finalY + 7);
        doc.setFont('helvetica', 'normal');
        doc.text(`R ${safeVat.toFixed(2)}`, 196, finalY + 7, { align: 'right' });

        // Total Background
        doc.setFillColor(245, 245, 245);
        doc.rect(135, finalY + 12, 75, 12, 'F');

        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(183, 28, 28);
        doc.text('Total:', 140, finalY + 20);
        doc.text(`R ${safeTotal.toFixed(2)}`, 196, finalY + 20, { align: 'right' });

        // --- Footer ---
        const pageHeight = doc.internal.pageSize.height;
        doc.setTextColor(100, 100, 100);
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text('Thank you for your business.', 105, pageHeight - 20, { align: 'center' });
        doc.text('Banking Details: Bank ABC, Acc No: 123456789, Branch: 123456', 105, pageHeight - 15, { align: 'center' });

        // Save PDF
        doc.save(`Invoice_${safeInvoiceNumber}.pdf`);
        console.log("PDF generated successfully");
        return true;
    } catch (error) {
        console.error("PDF Generation Error:", error);
        throw error; // Re-throw to be caught by caller
    }
};
