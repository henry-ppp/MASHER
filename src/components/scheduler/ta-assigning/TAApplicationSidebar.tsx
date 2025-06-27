export default function TAApplicationSidebar({ ta, onClose }: { ta: any, onClose: () => void }) {
  if (!ta) return null;
  return (
    <aside className="fixed right-0 top-0 h-full w-[400px] bg-white shadow-lg z-30 flex flex-col border-l border-gray-200">
      <button className="self-end m-4 text-gray-500 hover:text-gray-800" onClick={onClose}>&times;</button>
      <div className="p-6">
        <h2 className="text-xl font-bold mb-2">{ta.name}'s Application</h2>
        <div className="mb-2">Time Preferences: {ta.timePref}</div>
        <div className="mb-2">Hours Assigned: {ta.hours}</div>
        <div className="mb-2">Preferred Domains: {ta.domains}</div>
        {/* Add more application details here as needed */}
      </div>
    </aside>
  );
} 