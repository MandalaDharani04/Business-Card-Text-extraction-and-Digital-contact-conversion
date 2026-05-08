import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload as UploadIcon, Camera, Save, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { extractTextFromImage, parseContactFromMindee, parseContactInfo } from '../utils/ocrUtils';
import { createContact } from '../utils/api';

const Upload = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const [image, setImage] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(0);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        company: '',
        jobTitle: '',
        address: '',
        website: ''
    });

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const imageUrl = URL.createObjectURL(file);
        setImage(imageUrl);
        processImage(file);
    };

    const processImage = async (file) => {
        setIsProcessing(true);
        setProgress(0);
        setError(null);

        try {
            const data = await extractTextFromImage(file, setProgress);

            let extractedInfo = parseContactFromMindee(data);

            const hasAnyField = Object.values(extractedInfo).some(v => v && v.trim());
            if (!hasAnyField && data.text) {
                extractedInfo = parseContactInfo(data.text);
            }

            setFormData(prev => ({ ...prev, ...extractedInfo }));
        } catch (err) {
            setError('Failed to extract text. Please try again.');
            console.error(err);
        } finally {
            setIsProcessing(false);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await createContact(formData);
            navigate('/contacts');
        } catch (err) {
            setError('Failed to save contact. Please try again.');
        }
    };

    return (
        <div className="max-w-6xl mx-auto animate-fade-in">
            <h1 className="text-3xl font-bold mb-8 gradient-text">Extract Contact Details</h1>

            <div className="grid lg:grid-cols-2 gap-8">
                <div className="glass-panel p-6 rounded-2xl h-fit">
                    <div
                        className={`border-2 border-dashed border-gray-600 rounded-xl min-h-[400px] flex flex-col items-center justify-center relative overflow-hidden transition-all ${!image ? 'hover:border-purple-500 hover:bg-white/5 cursor-pointer' : ''}`}
                        onClick={() => !image && fileInputRef.current?.click()}
                    >
                        {image ? (
                            <>
                                <img src={image} alt="Business Card" className="w-full h-full object-contain" />
                                <button
                                    onClick={(e) => { e.stopPropagation(); setImage(null); setFormData({ name: '', email: '', phone: '', company: '', jobTitle: '', address: '', website: '' }); }}
                                    className="absolute top-4 right-4 p-2 bg-black/50 rounded-full hover:bg-black/70 text-white"
                                >
                                    ×
                                </button>
                            </>
                        ) : (
                            <div className="text-center p-6">
                                <div className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <UploadIcon className="w-8 h-8 text-purple-400" />
                                </div>
                                <h3 className="text-xl font-semibold mb-2">Upload Business Card</h3>
                                <p className="text-gray-400 mb-6">Drag & drop or click to browse</p>
                                <div className="flex gap-3 justify-center">
                                    <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-sm font-medium transition-colors">
                                        Choose File
                                    </button>
                                </div>
                            </div>
                        )}
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept="image/*"
                            onChange={handleImageUpload}
                        />
                    </div>

                    {isProcessing && (
                        <div className="mt-4">
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-purple-300 flex items-center gap-2">
                                    <Loader2 className="w-4 h-4 animate-spin" /> Processing...
                                </span>
                                <span className="text-gray-400">{progress}%</span>
                            </div>
                            <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 transition-all duration-300"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-200">
                            <AlertCircle className="w-5 h-5" />
                            {error}
                        </div>
                    )}
                </div>

                <div className="glass-panel p-8 rounded-2xl">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid md:grid-cols-2 gap-5">
                            <InputField
                                label="Full Name"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                placeholder="John Doe"
                            />
                            <InputField
                                label="Job Title"
                                name="jobTitle"
                                value={formData.jobTitle}
                                onChange={handleInputChange}
                                placeholder="Software Engineer"
                            />
                        </div>

                        <InputField
                            label="Company"
                            name="company"
                            value={formData.company}
                            onChange={handleInputChange}
                            placeholder="Acme Corp"
                        />

                        <div className="grid md:grid-cols-2 gap-5">
                            <InputField
                                label="Email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                placeholder="john@example.com"
                            />
                            <InputField
                                label="Phone"
                                name="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={handleInputChange}
                                placeholder="+1 (555) 000-0000"
                            />
                        </div>

                        <InputField
                            label="Website"
                            name="website"
                            value={formData.website}
                            onChange={handleInputChange}
                            placeholder="www.example.com"
                        />

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Address</label>
                            <textarea
                                name="address"
                                value={formData.address}
                                onChange={handleInputChange}
                                rows="3"
                                className="w-full px-4 py-3 rounded-xl input-field resize-none"
                                placeholder="123 Business St, Tech City"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isProcessing}
                            className="w-full py-4 mt-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 rounded-xl font-bold text-lg shadow-lg shadow-purple-500/25 transition-all hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            <Save className="w-5 h-5" />
                            Save Contact
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

const InputField = ({ label, name, type = "text", value, onChange, placeholder }) => (
    <div className="space-y-2">
        <label className="text-sm font-medium text-gray-300">{label}</label>
        <input
            type={type}
            name={name}
            value={value}
            onChange={onChange}
            className="w-full px-4 py-3 rounded-xl input-field"
            placeholder={placeholder}
        />
    </div>
);

export default Upload;
