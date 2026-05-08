import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Scan, Database, Download } from 'lucide-react';

const Home = () => {
    return (
        <div className="max-w-5xl mx-auto pt-12 pb-20">
            {/* Hero Section */}
            <div className="text-center mb-20 animate-fade-in">
                <div className="inline-block mb-4 px-4 py-1.5 rounded-full glass-panel text-sm font-medium text-purple-300 border-purple-500/30">
                    Next Generation OCR Technology
                </div>
                <h1 className="text-5xl md:text-7xl font-bold mb-6 tracking-tight">
                    Transform Business Cards <br />
                    <span className="gradient-text">Into Digital Contacts</span>
                </h1>
                <p className="text-lg text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
                    Instantly extract contact details from physical business cards using advanced AI.
                    Save, organize, and export your professional network in seconds.
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link
                        to="/upload"
                        className="group relative px-8 py-4 bg-white text-indigo-950 rounded-xl font-bold text-lg shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:-translate-y-1 transition-all duration-300 overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-purple-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                        <span className="relative flex items-center gap-2">
                            Start Extracting <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </span>
                    </Link>
                    <Link
                        to="/contacts"
                        className="px-8 py-4 glass-button rounded-xl font-semibold text-lg hover:bg-white/10"
                    >
                        View Contacts
                    </Link>
                </div>
            </div>

            {/* Features Grid */}
            <div className="grid md:grid-cols-3 gap-6 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                <FeatureCard
                    icon={<Scan className="w-8 h-8 text-purple-400" />}
                    title="Instant OCR"
                    description="Upload or take a photo of any business card. Our AI instantly recognizes and extracts text with high accuracy."
                />
                <FeatureCard
                    icon={<Database className="w-8 h-8 text-blue-400" />}
                    title="Smart Storage"
                    description="All your contacts are securely stored in a local database. Edit details and manage your network efficiently."
                />
                <FeatureCard
                    icon={<Download className="w-8 h-8 text-pink-400" />}
                    title="Easy Export"
                    description="Download your contacts as CSV or VCF files. Import them directly into Outlook, Google Contacts, or your phone."
                />
            </div>
        </div>
    );
};

const FeatureCard = ({ icon, title, description }) => (
    <div className="glass-panel p-8 rounded-2xl hover:bg-white/10 transition-colors duration-300">
        <div className="mb-4 p-3 bg-white/5 rounded-xl w-fit">
            {icon}
        </div>
        <h3 className="text-xl font-bold mb-3 text-white">{title}</h3>
        <p className="text-gray-400 leading-relaxed">
            {description}
        </p>
    </div>
);

export default Home;
