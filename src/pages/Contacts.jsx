import React, { useEffect, useState } from 'react';
import { Search, Download, Trash2, Edit2, FileText, UserSquare, Loader2 } from 'lucide-react';
import { fetchContacts, deleteContact, updateContact } from '../utils/api';
import { exportToCSV, exportToVCF } from '../utils/exportUtils';

const Contacts = () => {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({});

    useEffect(() => {
        loadContacts();
    }, []);

    const loadContacts = async () => {
        try {
            const data = await fetchContacts();
            setContacts(data);
        } catch (error) {
            console.error('Failed to load contacts', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this contact?')) {
            try {
                await deleteContact(id);
                setContacts(contacts.filter(c => c.id !== id));
            } catch (error) {
                console.error('Failed to delete contact', error);
            }
        }
    };

    const startEdit = (contact) => {
        setEditingId(contact.id);
        setEditForm({ ...contact });
    };

    const cancelEdit = () => {
        setEditingId(null);
        setEditForm({});
    };

    const saveEdit = async () => {
        try {
            await updateContact(editingId, editForm);
            setContacts(contacts.map(c => c.id === editingId ? editForm : c));
            setEditingId(null);
        } catch (error) {
            console.error('Failed to update contact', error);
        }
    };

    const filteredContacts = contacts.filter(contact =>
        contact.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        contact.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <Loader2 className="w-10 h-10 animate-spin text-purple-500" />
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <h1 className="text-3xl font-bold gradient-text">My Contacts</h1>

                <div className="flex gap-3 w-full md:w-auto">
                    <button
                        onClick={() => exportToCSV(contacts)}
                        className="flex-1 md:flex-none px-4 py-2 glass-button rounded-xl flex items-center justify-center gap-2 text-sm font-medium"
                    >
                        <FileText className="w-4 h-4 text-green-400" /> CSV
                    </button>
                    <button
                        onClick={() => exportToVCF(contacts)}
                        className="flex-1 md:flex-none px-4 py-2 glass-button rounded-xl flex items-center justify-center gap-2 text-sm font-medium"
                    >
                        <UserSquare className="w-4 h-4 text-blue-400" /> VCF
                    </button>
                </div>
            </div>

            <div className="glass-panel rounded-2xl overflow-hidden">
                {/* Search Bar */}
                <div className="p-4 border-b border-white/10">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search contacts..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-purple-500 text-white placeholder-gray-500"
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-white/5 text-gray-400 text-sm uppercase tracking-wider">
                                <th className="p-4 font-medium">Name</th>
                                <th className="p-4 font-medium">Company</th>
                                <th className="p-4 font-medium">Email</th>
                                <th className="p-4 font-medium">Phone</th>
                                <th className="p-4 font-medium text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredContacts.length > 0 ? (
                                filteredContacts.map(contact => (
                                    <tr key={contact.id} className="hover:bg-white/5 transition-colors">
                                        {editingId === contact.id ? (
                                            // Edit Mode
                                            <>
                                                <td className="p-4"><input className="bg-transparent border-b border-purple-500 focus:outline-none w-full" value={editForm.name} onChange={e => setEditForm({ ...editForm, name: e.target.value })} /></td>
                                                <td className="p-4"><input className="bg-transparent border-b border-purple-500 focus:outline-none w-full" value={editForm.company} onChange={e => setEditForm({ ...editForm, company: e.target.value })} /></td>
                                                <td className="p-4"><input className="bg-transparent border-b border-purple-500 focus:outline-none w-full" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} /></td>
                                                <td className="p-4"><input className="bg-transparent border-b border-purple-500 focus:outline-none w-full" value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} /></td>
                                                <td className="p-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <button onClick={saveEdit} className="text-green-400 hover:text-green-300 text-sm font-medium">Save</button>
                                                        <button onClick={cancelEdit} className="text-gray-400 hover:text-gray-300 text-sm">Cancel</button>
                                                    </div>
                                                </td>
                                            </>
                                        ) : (
                                            // View Mode
                                            <>
                                                <td className="p-4 font-medium text-white">{contact.name}</td>
                                                <td className="p-4 text-gray-300">{contact.company}</td>
                                                <td className="p-4 text-gray-300">{contact.email}</td>
                                                <td className="p-4 text-gray-300">{contact.phone}</td>
                                                <td className="p-4 text-right">
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            onClick={() => startEdit(contact)}
                                                            className="p-2 hover:bg-white/10 rounded-lg text-blue-400 transition-colors"
                                                        >
                                                            <Edit2 className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => handleDelete(contact.id)}
                                                            className="p-2 hover:bg-white/10 rounded-lg text-red-400 transition-colors"
                                                        >
                                                            <Trash2 className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-gray-500">
                                        No contacts found. Upload a business card to get started!
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Contacts;
