import jsPDF from 'jspdf';
import 'jspdf-autotable';

export const generatePolicyPDF = (policyData) => {
    const doc = new jsPDF();

    // --- Decorative Border ---
    doc.setLineWidth(1);
    doc.setDrawColor(183, 28, 28); // Primary Red
    doc.rect(5, 5, 200, 287); // Outer border
    doc.setLineWidth(0.5);
    doc.setDrawColor(212, 175, 55); // Gold
    doc.rect(8, 8, 194, 281); // Inner border

    // --- Header ---
    doc.setFillColor(183, 28, 28);
    doc.rect(20, 20, 170, 30, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text('Thusanang Funeral Services', 105, 32, { align: 'center' });

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('Respectful • Professional • Dignified', 105, 42, { align: 'center' });

    // --- Certificate Title ---
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(28);
    doc.setFont('times', 'bold');
    doc.text('Certificate of Membership', 105, 70, { align: 'center' });

    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text('This certifies that the following member is covered under', 105, 80, { align: 'center' });
    doc.text('the Thusanang Funeral Policy.', 105, 86, { align: 'center' });

    // --- Policy Details Box ---
    doc.setFillColor(250, 250, 250);
    doc.setDrawColor(200, 200, 200);
    doc.roundedRect(20, 95, 170, 45, 3, 3, 'FD');

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Policy Number:', 30, 110);
    doc.setFont('helvetica', 'normal');
    doc.text(policyData.policyNumber, 80, 110);

    doc.setFont('helvetica', 'bold');
    doc.text('Plan Type:', 30, 120);
    doc.setFont('helvetica', 'normal');
    doc.text(`${policyData.planType} Plan`, 80, 120);

    doc.setFont('helvetica', 'bold');
    doc.text('Start Date:', 30, 130);
    doc.setFont('helvetica', 'normal');
    doc.text(policyData.startDate, 80, 130);

    doc.setFont('helvetica', 'bold');
    doc.text('Monthly Premium:', 120, 110);
    doc.setFont('helvetica', 'normal');
    doc.text(`R ${policyData.premium}`, 170, 110);

    doc.setFont('helvetica', 'bold');
    doc.text('Cover Amount:', 120, 120);
    doc.setFont('helvetica', 'normal');
    doc.text(`R ${policyData.coverAmount}`, 170, 120);

    // --- Main Member Details ---
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(183, 28, 28);
    doc.text('Main Member', 20, 155);
    doc.line(20, 158, 190, 158); // Underline

    doc.setTextColor(0, 0, 0);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Full Name:', 20, 170);
    doc.setFont('helvetica', 'normal');
    doc.text(`${policyData.firstName} ${policyData.lastName}`, 60, 170);

    doc.setFont('helvetica', 'bold');
    doc.text('ID Number:', 110, 170);
    doc.setFont('helvetica', 'normal');
    doc.text(policyData.idNumber, 150, 170);

    // --- Dependents ---
    if (policyData.dependents && policyData.dependents.length > 0) {
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(183, 28, 28);
        doc.text('Covered Dependents', 20, 190);
        doc.line(20, 193, 190, 193); // Underline

        const tableColumn = ["Name", "Relationship", "Date of Birth"];
        const tableRows = [];

        policyData.dependents.forEach(dep => {
            const depData = [
                `${dep.first_name} ${dep.last_name}`,
                dep.relation,
                dep.date_of_birth
            ];
            tableRows.push(depData);
        });

        doc.autoTable({
            head: [tableColumn],
            body: tableRows,
            startY: 200,
            theme: 'striped',
            headStyles: { fillColor: [100, 100, 100], textColor: 255, fontStyle: 'bold' },
            styles: { fontSize: 10, cellPadding: 3 },
            margin: { left: 20, right: 20 }
        });
    }

    // --- Footer / Signatures ---
    const pageHeight = doc.internal.pageSize.height;
    const footerY = pageHeight - 40;

    doc.setDrawColor(0, 0, 0);
    doc.line(30, footerY, 90, footerY); // Signature line 1
    doc.line(120, footerY, 180, footerY); // Signature line 2

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('Authorized Signature', 60, footerY + 5, { align: 'center' });
    doc.text('Member Signature', 150, footerY + 5, { align: 'center' });

    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(`Generated on ${new Date().toLocaleDateString()}`, 105, pageHeight - 10, { align: 'center' });

    // Save PDF
    doc.save(`Policy_${policyData.policyNumber}.pdf`);
};
