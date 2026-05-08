import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import contactsRouter from './routes/contacts.js';
import ocrRouter from './routes/ocr.js';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

app.use('/api/contacts', contactsRouter);
app.use('/api/ocr', ocrRouter);

app.get('/', (req, res) => {
    res.send('Business Card OCR API is running');
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
