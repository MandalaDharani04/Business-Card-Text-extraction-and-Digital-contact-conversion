import { saveAs } from 'file-saver';

export const exportToCSV = (contacts) => {
    if (!contacts || contacts.length === 0) return;

    const headers = ['Name', 'Email', 'Phone', 'Company', 'Job Title', 'Address', 'Website'];
    const csvContent = [
        headers.join(','),
        ...contacts.map(contact => [
            `"${contact.name || ''}"`,
            `"${contact.email || ''}"`,
            `"${contact.phone || ''}"`,
            `"${contact.company || ''}"`,
            `"${contact.jobTitle || ''}"`,
            `"${contact.address || ''}"`,
            `"${contact.website || ''}"`
        ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'contacts.csv');
};

export const exportToVCF = (contacts) => {
    if (!contacts || contacts.length === 0) return;

    let vcfContent = '';

    contacts.forEach(contact => {
        vcfContent += 'BEGIN:VCARD\n';
        vcfContent += 'VERSION:3.0\n';
        vcfContent += `FN:${contact.name || ''}\n`;
        vcfContent += `N:;${contact.name || ''};;;\n`;
        if (contact.email) vcfContent += `EMAIL;TYPE=INTERNET:${contact.email}\n`;
        if (contact.phone) vcfContent += `TEL;TYPE=CELL:${contact.phone}\n`;
        if (contact.company) vcfContent += `ORG:${contact.company}\n`;
        if (contact.jobTitle) vcfContent += `TITLE:${contact.jobTitle}\n`;
        if (contact.address) vcfContent += `ADR;TYPE=WORK:;;${contact.address};;;;\n`;
        if (contact.website) vcfContent += `URL:${contact.website}\n`;
        vcfContent += 'END:VCARD\n';
    });

    const blob = new Blob([vcfContent], { type: 'text/vcard;charset=utf-8;' });
    saveAs(blob, 'contacts.vcf');
};
