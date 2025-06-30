import { Button } from "@/components/ui/button";
import TACard from "./TACard";

export default function TAPanel({ taList, selectedTab, setSelectedTab, selectedTA, setSelectedTA, setViewingTA }: {
  taList: any[];
  selectedTab: string;
  setSelectedTab: (tab: string) => void;
  selectedTA: number | null;
  setSelectedTA: (idx: number | null) => void;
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
        {taList.map((ta, idx) => (
          <TACard
            key={ta.name}
            ta={ta}
            isSelected={idx === selectedTA}
            onSelect={() => setSelectedTA(idx)}
            onViewApplication={e => { e.stopPropagation(); setViewingTA(idx); }}
          />
        ))}
      </div>
      {selectedTA !== null && (
        <div className="flex gap-3 mt-auto">
          <Button variant="outline" className="flex-1" onClick={() => setSelectedTA(null)}>Cancel</Button>
          <Button className="flex-1 bg-green-500 hover:bg-green-600 text-white">Assign</Button>
        </div>
      )}
    </aside>
  );
} 