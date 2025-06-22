import { ArrowDown, Check } from "lucide-react";

const tableData = [
    { course: 'COSC101', instructor: 'Dr. Smith', tas: 'ABCPAPP', heavyLoad: '3 Yes', inesyLaw: 'Dr. Wilson', conflicts: 'NO', feedbackAlerts: 0, issight: null },
    { course: 'COSC221', instructor: 'Dr. Zhou', tas: '3304', heavyLoad: '3 No', inesyLaw: 'Dr. Wilson', conflicts: 'CHECK', feedbackAlerts: 0, issight: null },
    { course: 'COSC304', instructor: 'Dr. Brown', tas: 'OsfA', heavyLoad: '0 —', inesyLaw: 'Dr. Froster', conflicts: 'CHECK', feedbackAlerts: 0, issight: null },
    { course: 'COSC102', instructor: 'Dr. Stonz', tas: 'C3TZ', heavyLoad: '3 No*', inesyLaw: 'Dr. Gray', conflicts: 'V-CHECK', feedbackAlerts: 0, issight: 'Issight' },
    { course: 'COSC303', instructor: 'Drr. Schmitt', tas: 'CTA', heavyLoad: '0', inesyLaw: 'Dr. Schoesld', conflicts: 'V-CHECK-FILLED', feedbackAlerts: 1, issight: 'Issight' },
    { course: 'COSC449', instructor: 'Dr. Gray', tas: 'ACAx', heavyLoad: '303', inesyLaw: 'Dr. Broun', conflicts: 'NO', feedbackAlerts: 0, issight: null },
];

const ConflictIcon = ({ type }: { type: string }) => {
    switch (type) {
        case 'CHECK': return <Check className="text-green-500 w-5 h-5" />;
        case 'V-CHECK': return <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
        case 'V-CHECK-FILLED': return <svg className="w-5 h-5 text-green-500 fill-current" viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z"/></svg>
        default: return <span className="text-gray-500">NO</span>;
    }
};

export default function SchedulerTable() {
    return (
        <section className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 flex justify-between items-center">
                <h2 className="text-xl font-semibold">Found: 5611</h2>
                <div className="flex gap-4">
                    <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg bg-white text-gray-700 hover:bg-gray-50">
                        <ArrowDown className="w-4 h-4" />
                        Export CSV
                    </button>
                    <button className="px-4 py-2 border border-blue-600 rounded-lg bg-blue-600 text-white hover:bg-blue-700">
                        Send Reminders
                    </button>
                </div>
            </div>
            <table className="w-full">
                <thead className="bg-gray-50">
                    <tr className="text-left text-xs text-gray-500 uppercase tracking-wider">
                        <th className="p-4">Course</th>
                        <th className="p-4">Instructor</th>
                        <th className="p-4">#TAs</th>
                        <th className="p-4">Heavy Load</th>
                        <th className="p-4">Inesy Law</th>
                        <th className="p-4">Conflicts</th>
                        <th className="p-4">Feedback Alerts</th>
                        <th className="p-4"></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                    {tableData.map((row, index) => (
                        <tr key={index} className="text-sm text-gray-800">
                            <td className="p-4 font-medium">{row.course}</td>
                            <td className="p-4">{row.instructor}</td>
                            <td className="p-4">{row.tas}</td>
                            <td className="p-4">{row.heavyLoad}</td>
                            <td className="p-4">{row.inesyLaw}</td>
                            <td className="p-4"><ConflictIcon type={row.conflicts} /></td>
                            <td className="p-4">{row.feedbackAlerts}</td>
                            <td className="p-4 text-right text-gray-500">{row.issight && <span>{row.issight}</span>}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
} 