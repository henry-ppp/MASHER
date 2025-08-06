import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Save, X, Edit3 } from "lucide-react";

interface TAAllocationEditorProps {
    ta: any;
    courseId: string;
    onUpdate: () => void;
    onCancel: () => void;
}

export default function TAAllocationEditor({
    ta,
    courseId,
    onUpdate,
    onCancel
}: TAAllocationEditorProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        assignedHours: ta.hoursAssigned || 10,
        dutyName: ta.dutyName || 'Lab Supervision',
        timeType: ta.timeType || 'Flexible',
        status: ta.status || 'accepted'
    });

    const handleSave = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token') || sessionStorage.getItem('token');

            if (!token) {
                alert('Authentication required');
                return;
            }

            // Get the first offering for the course
            const offeringId = ta.offeringId;
            if (!offeringId) {
                alert('No course offering found');
                return;
            }

            // Update allocation using the modify-allocation endpoint
            const response = await fetch(`/api/ta-assigning/${courseId}/modify-allocation`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    applicantId: ta.id,
                    offeringId: offeringId,
                    action: 'update_hours',
                    data: {
                        newHours: formData.assignedHours
                    }
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to update TA allocation');
            }

            const result = await response.json();
            console.log('TA allocation updated:', result);

            // Show success message
            alert(`Successfully updated ${ta.name}'s allocation!`);

            setIsEditing(false);
            onUpdate(); // Refresh the parent component
        } catch (error: any) {
            console.error('Error updating TA allocation:', error);
            alert(`Failed to update TA allocation: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusChange = async (newStatus: string) => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token') || sessionStorage.getItem('token');

            if (!token) {
                alert('Authentication required');
                return;
            }

            const offeringId = ta.offeringId;
            if (!offeringId) {
                alert('No course offering found');
                return;
            }

            const response = await fetch(`/api/ta-assigning/${courseId}/modify-allocation`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    applicantId: ta.id,
                    offeringId: offeringId,
                    action: 'update_status',
                    data: {
                        newStatus: newStatus
                    }
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to update TA status');
            }

            const result = await response.json();
            console.log('TA status updated:', result);

            setFormData(prev => ({ ...prev, status: newStatus }));
            alert(`Successfully updated ${ta.name}'s status to ${newStatus}!`);
            onUpdate(); // Refresh the parent component
        } catch (error: any) {
            console.error('Error updating TA status:', error);
            alert(`Failed to update TA status: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    if (!isEditing) {
        return (
            <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Assigned TAs</h3>
                    <Button
                        onClick={() => setIsEditing(true)}
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2"
                    >
                        <Edit3 className="w-4 h-4" />
                        Edit
                    </Button>
                </div>

                <div className="space-y-4">
                    {/* TA Assignment Block */}
                    <div className="border border-gray-200 rounded-lg p-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">TA Duty</label>
                                <input
                                    type="text"
                                    value={formData.dutyName}
                                    readOnly
                                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                                <select
                                    value={formData.timeType}
                                    disabled
                                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                                >
                                    <option value="Flexible">Flexible</option>
                                    <option value="Same as section">Same as section</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">TA Name</label>
                                <div className="flex items-center gap-2">
                                    <button className="p-1 text-gray-400 hover:text-gray-600">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                        </svg>
                                    </button>
                                    <input
                                        type="text"
                                        value={ta.name}
                                        readOnly
                                        className="flex-1 border border-gray-300 rounded px-3 py-2 bg-gray-50"
                                    />
                                    <button className="p-1 text-gray-400 hover:text-gray-600">
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">TA Hours</label>
                                <input
                                    type="number"
                                    value={formData.assignedHours}
                                    readOnly
                                    className="w-full border border-gray-300 rounded px-3 py-2 bg-gray-50"
                                />
                            </div>
                        </div>
                        <div className="mt-4">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                            <span className={`inline-block px-2 py-1 rounded text-sm font-medium ${formData.status === 'accepted' ? 'bg-green-100 text-green-800' :
                                formData.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-gray-100 text-gray-800'
                                }`}>
                                {formData.status.charAt(0).toUpperCase() + formData.status.slice(1)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-4 mb-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Edit TA Allocation</h3>
                <Button
                    onClick={onCancel}
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-2"
                >
                    <X className="w-4 h-4" />
                    Cancel
                </Button>
            </div>

            <div className="space-y-4">
                {/* TA Assignment Block */}
                <div className="border border-gray-200 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">TA Duty</label>
                            <input
                                type="text"
                                value={formData.dutyName}
                                onChange={(e) => setFormData(prev => ({ ...prev, dutyName: e.target.value }))}
                                className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                            <select
                                value={formData.timeType}
                                onChange={(e) => setFormData(prev => ({ ...prev, timeType: e.target.value }))}
                                className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                                <option value="Flexible">Flexible</option>
                                <option value="Same as section">Same as section</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">TA Name</label>
                            <div className="flex items-center gap-2">
                                <button className="p-1 text-gray-400 hover:text-gray-600">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                </button>
                                <input
                                    type="text"
                                    value={ta.name}
                                    readOnly
                                    className="flex-1 border border-gray-300 rounded px-3 py-2 bg-gray-50"
                                />
                                <button className="p-1 text-gray-400 hover:text-gray-600">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">TA Hours</label>
                            <input
                                type="number"
                                min="1"
                                max="40"
                                value={formData.assignedHours}
                                onChange={(e) => setFormData(prev => ({ ...prev, assignedHours: parseInt(e.target.value) || 1 }))}
                                className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>
                    </div>
                    <div className="mt-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                            value={formData.status}
                            onChange={(e) => handleStatusChange(e.target.value)}
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                            <option value="pending">Pending</option>
                            <option value="accepted">Accepted</option>
                            <option value="rejected">Rejected</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>
                </div>

                <div className="flex gap-3">
                    <Button
                        onClick={onCancel}
                        variant="outline"
                        className="flex-1"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSave}
                        disabled={loading}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                    >
                        {loading ? 'Saving...' : (
                            <>
                                <Save className="w-4 h-4 mr-2" />
                                Save Changes
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </div>
    );
} 