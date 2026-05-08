import axios from 'axios';

export const extractTextFromImage = async (imageFile, setProgress) => {
    try {
        const formData = new FormData();
        formData.append('image', imageFile);

        setProgress(10);

        const response = await axios.post('http://localhost:3000/api/ocr', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
            onUploadProgress: (progressEvent) => {
                const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                setProgress(Math.min(percentCompleted * 0.3, 30));
            }
        });

        setProgress(100);

        return response.data;
    } catch (error) {
        console.error('OCR Error:', error);
        throw error;
    }
};

const getFieldValue = (fields, fieldName) => {
    if (!fields || !fields[fieldName]) return '';
    const field = fields[fieldName];

    if (typeof field === 'string') return field;
    if (field.value !== undefined) return String(field.value || '');
    if (Array.isArray(field)) {
        return field.map(item => item.value || item).join(', ');
    }
    return '';
};

export const parseContactFromMindee = (data) => {
    const fields = data.fields || {};

    const info = {
        name: '',
        email: '',
        phone: '',
        company: '',
        jobTitle: '',
        address: '',
        website: ''
    };

    const fieldMappings = {
        name: ['name', 'full_name', 'person_name', 'contact_name', 'firstname', 'first_name', 'Name', 'Full Name'],
        email: ['email', 'email_address', 'mail', 'e_mail', 'Email', 'Email Address'],
        phone: ['phone', 'phone_number', 'telephone', 'tel', 'mobile', 'cell', 'Phone', 'Phone Number'],
        company: ['company', 'company_name', 'organization', 'org', 'Company', 'Company Name'],
        jobTitle: ['job_title', 'title', 'position', 'role', 'designation', 'Job Title', 'Title'],
        address: ['address', 'location', 'street_address', 'full_address', 'Address'],
        website: ['website', 'url', 'web', 'site', 'Website', 'URL']
    };

    for (const [contactField, possibleNames] of Object.entries(fieldMappings)) {
        for (const fieldName of possibleNames) {
            const value = getFieldValue(fields, fieldName);
            if (value) {
                info[contactField] = value;
                break;
            }
        }
    }

    if (!info.name && !info.email && !info.phone) {
        const fieldKeys = Object.keys(fields);
        for (const key of fieldKeys) {
            const lowerKey = key.toLowerCase().replace(/[\s_-]/g, '');
            const value = getFieldValue(fields, key);
            if (!value) continue;

            if (!info.name && (lowerKey.includes('name') && !lowerKey.includes('company'))) {
                info.name = value;
            } else if (!info.email && lowerKey.includes('email')) {
                info.email = value;
            } else if (!info.phone && (lowerKey.includes('phone') || lowerKey.includes('mobile'))) {
                info.phone = value;
            } else if (!info.company && (lowerKey.includes('company') || lowerKey.includes('org'))) {
                info.company = value;
            } else if (!info.jobTitle && (lowerKey.includes('title') || lowerKey.includes('position') || lowerKey.includes('role'))) {
                info.jobTitle = value;
            } else if (!info.address && lowerKey.includes('address')) {
                info.address = value;
            } else if (!info.website && (lowerKey.includes('website') || lowerKey.includes('url') || lowerKey.includes('web'))) {
                info.website = value;
            }
        }
    }

    return info;
};

export const parseContactInfo = (text) => {
    const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);

    const info = {
        name: '',
        email: '',
        phone: '',
        company: '',
        jobTitle: '',
        address: '',
        website: ''
    };

    const emailRegex = /([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9_-]+)/;
    const phoneRegex = /(\+?(\d{1,3})?[-. ]?\(?\d{3}\)?[-. ]?\d{3}[-. ]?\d{4})/;
    const websiteRegex = /(https?:\/\/(?:www\.|(?!www))[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|www\.[a-zA-Z0-9][a-zA-Z0-9-]+[a-zA-Z0-9]\.[^\s]{2,}|[a-zA-Z0-9]+\.[^\s]{2,})/;

    lines.forEach((line, index) => {
        if (!info.email && emailRegex.test(line)) {
            const match = line.match(emailRegex);
            info.email = match[0];
            return;
        }
        if (!info.phone && phoneRegex.test(line)) {
            const match = line.match(phoneRegex);
            info.phone = match[0];
            return;
        }
        if (!info.website && websiteRegex.test(line) && !line.includes('@')) {
            const match = line.match(websiteRegex);
            info.website = match[0];
            return;
        }
        if (!info.name && index === 0) {
            info.name = line;
            return;
        }
        if (!info.jobTitle && index === 1) {
            info.jobTitle = line;
            return;
        }
        if (!info.address && (/\d+/.test(line) || /Street|St|Ave|Road|Rd|Lane|Ln|Blvd/i.test(line))) {
            info.address = line;
            return;
        }
        if (!info.company && (/Inc\.?|LLC|Ltd\.?|Corp\.?/i.test(line))) {
            info.company = line;
            return;
        }
    });

    return info;
};
