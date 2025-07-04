export default function CalendarWidget() {
  return (
    <div className="bg-white rounded shadow p-4 mb-4">
      <div className="font-bold mb-2">July 2022</div>
      {/* Replace with a real calendar component if needed */}
      <div className="flex gap-2">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} className="w-6 h-6 flex items-center justify-center rounded-full bg-gray-100">{d}</div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        {[10, 11, 12, 13, 14, 15, 16].map((d, i) => (
          <div
            key={i}
            className={`w-6 h-6 flex items-center justify-center rounded-full ${d === 14 ? "bg-blue-500 text-white" : "bg-gray-100"}`}
          >
            {d}
          </div>
        ))}
      </div>
    </div>
  );
}