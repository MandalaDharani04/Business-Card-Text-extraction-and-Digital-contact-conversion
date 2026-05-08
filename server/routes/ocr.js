import express from 'express';
import multer from 'multer';
import axios from 'axios';
import FormData from 'form-data';

const router = express.Router();

const upload = multer({ storage: multer.memoryStorage() });

const MINDEE_API_KEY = 'md_4oC0b4Pf_vg1Mwmi08tNj6cpD51LYzNmNSoRL69qO1s';
const MODEL_ID = 'dec80926-8641-4a97-9323-2ff67fbee2b9';
const MINDEE_HOSTNAME = 'api-v2.mindee.net';
const MINDEE_BASE_URL = `https://${MINDEE_HOSTNAME}`;

const AUTH_HEADERS = {
    'Authorization': MINDEE_API_KEY,
};

async function enqueueDocument(fileBuffer, fileName) {
    const form = new FormData();
    form.append('model_id', MODEL_ID);
    form.append('file', fileBuffer, { filename: fileName });

    const response = await axios.post(
        `${MINDEE_BASE_URL}/v2/products/extraction/enqueue`,
        form,
        {
            headers: {
                ...form.getHeaders(),
                ...AUTH_HEADERS,
            },
        }
    );

    return response.data;
}

async function pollJob(jobId, maxRetries = 30, interval = 2000) {
    for (let i = 0; i < maxRetries; i++) {
        const response = await axios.get(
            `${MINDEE_BASE_URL}/v2/jobs/${jobId}`,
            { headers: AUTH_HEADERS }
        );

        const data = response.data;

        const inference = data?.inference;
        const job = inference?.job || data?.job;

        if (job) {
            console.log(`  Poll attempt ${i + 1}: status = ${job.status || 'unknown'}`);
        } else {
            console.log(`  Poll attempt ${i + 1}: checking...`);
        }

        if (job?.error) {
            throw new Error('OCR job error: ' + JSON.stringify(job.error));
        }
        if (job?.status === 'Failed') {
            throw new Error('OCR job failed: ' + JSON.stringify(job));
        }

        if (inference?.result) {
            return inference;
        }

        if (job?.result_url) {
            const resultResponse = await axios.get(job.result_url, {
                headers: AUTH_HEADERS,
            });
            return resultResponse.data?.inference || resultResponse.data;
        }

        await new Promise(resolve => setTimeout(resolve, interval));
    }

    throw new Error('Model polling timed out after ' + maxRetries + ' attempts');
}

router.post('/', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image file provided' });
        }

        console.log('Sending image to OCR Model...');

        const enqueueResponse = await enqueueDocument(
            req.file.buffer,
            req.file.originalname || 'business_card.jpg'
        );

        const jobId = enqueueResponse?.job?.id || enqueueResponse?.inference?.job?.id;

        if (!jobId) {
            console.error('No job ID returned:', JSON.stringify(enqueueResponse));
            return res.status(500).json({ error: 'Failed to enqueue document with Mindee' });
        }

        console.log('Document enqueued, job ID:', jobId);

        const inference = await pollJob(jobId);
        console.log('Inference complete!');

        const fields = inference?.result?.fields || {};
        const rawText = inference?.result?.raw_text || '';

        console.log('Extracted fields:', Object.keys(fields).join(', '));

        res.json({
            fields: fields,
            text: rawText,
            raw: inference?.result,
        });

    } catch (error) {
        console.error('OCR Error:', error.response?.data || error.message);
        res.status(500).json({ error: 'Failed to process image with Mindee API' });
    }
});

export default router;
