export default function AnalyticsSidebar() {
  return (
    <aside className="w-64 bg-white border-r p-4">
      <div className="font-bold text-2xl mb-8">MASHER <span className="text-xs ml-2 bg-pink-200 px-2 py-1 rounded">Admin</span></div>
      <nav className="flex flex-col gap-4">
        <button className="text-left">CMPS</button>
        <button className="text-left">Tasks</button>
        <button className="text-left bg-pink-500 text-white rounded px-2 py-1">Analytics</button>
        <button className="text-left">Calender</button>
        <button className="text-left">Create Task</button>
      </nav>
    </aside>
  );
}