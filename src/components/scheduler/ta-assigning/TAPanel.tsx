import { Button } from "@/components/ui/button";

export default function TAPanel({ taList, selectedTab, setSelectedTab, selectedTA, setSelectedTA, setViewingTA }: {
  taList: any[];
  selectedTab: string;
  setSelectedTab: (tab: string) => void;
  selectedTA: number;
  setSelectedTA: (idx: number) => void;
  setViewingTA: (idx: number) => void;
}) {
  return (
    <aside className="w-[370px] flex flex-col bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <div className="flex items-center justify-between mb-4">
        <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-800 text-xs font-semibold">Partially Assigned</span>
        <Button variant="outline" size="sm">Export to Excel</Button>
      </div>
      <div className="flex mb-4 rounded-lg overflow-hidden border border-gray-200">
        <button onClick={() => setSelectedTab("TAs")} className={`flex-1 py-2 text-sm font-semibold ${selectedTab === "TAs" ? "bg-blue-600 text-white" : "bg-white text-gray-700"}`}>TAs</button>
        <button onClick={() => setSelectedTab("Instructors")} className={`flex-1 py-2 text-sm font-semibold ${selectedTab === "Instructors" ? "bg-blue-600 text-white" : "bg-white text-gray-700"}`}>Instructors</button>
      </div>
      <div className="flex flex-col gap-4 mb-6">
        {taList.map((ta, idx) => {
          const isSelected = idx === selectedTA;
          return (
            <div
              key={ta.name}
              className={`rounded-xl border p-4 shadow-sm flex flex-col gap-2 relative ${isSelected ? "bg-blue-50 border-blue-400" : "bg-white border-gray-200"}`}
              onClick={() => setSelectedTA(idx)}
              style={{ cursor: 'pointer' }}
            >
              <div className="flex items-center gap-2 mb-1">
                <input type="checkbox" checked={isSelected} readOnly className="accent-blue-600" />
                <span className="font-semibold text-lg">{ta.name}</span>
              </div>
              <div className="text-sm text-gray-700">Time Preferences: {ta.timePref}</div>
              <div className="text-sm text-gray-700">Hours Assigned: {ta.hours} hrs</div>
              <div className="text-sm text-gray-700">Preferred Domains: {ta.domains}</div>
              <Button variant={isSelected ? "default" : "outline"} className="mt-2 w-fit bg-green-500 hover:bg-green-600 text-white" onClick={e => { e.stopPropagation(); setViewingTA(idx); }}>View Application</Button>
            </div>
          );
        })}
      </div>
      <div className="flex gap-3 mt-auto">
        <Button variant="outline" className="flex-1">Cancel</Button>
        <Button className="flex-1 bg-green-500 hover:bg-green-600 text-white">Assign</Button>
      </div>
    </aside>
  );
} 