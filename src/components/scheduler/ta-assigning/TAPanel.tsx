import { Button } from "@/components/ui/button";
import TACard from "./TACard";
import { useEffect } from "react";

export default function TAPanel({ taList, selectedTab, setSelectedTab, selectedTA, setSelectedTA, setViewingTA }: {
  taList: any[];
  selectedTab: string;
  setSelectedTab: (tab: string) => void;
  selectedTA: number | null;
  setSelectedTA: (idx: number | null) => void;
  setViewingTA: (idx: number) => void;
}) {
  // Ensure Applicants tab is selected by default
  useEffect(() => {
    if (selectedTab !== "Applicants") {
      setSelectedTab("Applicants");
    }
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Filter TA list based on selected tab
  const filteredTAs = taList.filter(ta =>
    selectedTab === "Applicants" ? !ta.isAssigned : ta.isAssigned
  );

  return (
    <aside className="w-[370px] flex flex-col bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <div className="flex mb-4 rounded-lg overflow-hidden border border-gray-200">
        <button onClick={() => setSelectedTab("Applicants")} className={`flex-1 py-2 text-sm font-semibold ${selectedTab === "Applicants" ? "bg-orange-500 text-white" : "bg-white text-gray-700"}`}>Applicants</button>
        <button onClick={() => setSelectedTab("Assigned")} className={`flex-1 py-2 text-sm font-semibold ${selectedTab === "Assigned" ? "bg-orange-500 text-white" : "bg-white text-gray-700"}`}>Assigned</button>
      </div>
      <div className="flex flex-col gap-4 mb-6">
        {filteredTAs.map((ta, idx) => (
          <div key={ta.name}>
            <TACard
              ta={ta}
              isSelected={idx === selectedTA}
              onSelect={() => setSelectedTA(idx)}
              onViewApplication={e => { e.stopPropagation(); setViewingTA(idx); }}
            />
          </div>
        ))}
      </div>
      {selectedTA !== null && (
        <div className="flex gap-3 mt-auto">
          <Button variant="outline" className="flex-1" onClick={() => setSelectedTA(null)}>Cancel</Button>
          <Button className="flex-1 bg-orange-500 hover:bg-orange-600 text-white">Assign</Button>
        </div>
      )}
    </aside>
  );
}