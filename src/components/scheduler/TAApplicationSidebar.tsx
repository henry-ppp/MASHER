export default function TAApplicationSidebar({ ta, onClose }: { ta: any, onClose: () => void }) {
  if (!ta) return null;
  return (
    <aside className="h-full w-full bg-white shadow-lg flex flex-col border-l border-gray-200 overflow-y-auto">
      <div className="p-4 border-b border-gray-200 flex justify-between items-center">
        <h2 className="text-lg font-bold">{ta.name}'s Application</h2>
        <button className="text-gray-500 hover:text-gray-800 text-xl" onClick={onClose}>&times;</button>
      </div>
      <div className="p-4 space-y-4 overflow-y-auto flex-1">
        {/* 1. Basic Information */}
        <section>
          <h3 className="font-semibold mb-2 text-sm">1. Basic Information</h3>
          <div className="mb-1 text-xs">First Name: <span className="text-gray-500">first name</span></div>
          <div className="mb-1 text-xs">Last Name: <span className="text-gray-500">last name</span></div>
          <div className="mb-1 text-xs">Email Address: <span className="text-gray-500">you@ubc.ca</span></div>
          <div className="mb-1 text-xs">Phone Number: <span className="text-gray-500">(000) 000-0000</span></div>
          <div className="mb-1 text-xs">Student Number: <input className="border rounded px-2 py-1 w-full mt-1 text-xs" placeholder="12345678" disabled /></div>
        </section>
        {/* 2. Academic Profile */}
        <section>
          <h3 className="font-semibold mb-2 text-sm">2. Academic Profile</h3>
          <div className="mb-1 text-xs">Program Level: <span className="text-gray-500">Undergraduate</span> / <span className="text-gray-500">Master's</span></div>
          <div className="mb-1 text-xs">Year Standing: <span className="text-gray-500">4th</span></div>
          <div className="mb-1 text-xs">Major: <span className="text-gray-500">Major</span></div>
          <div className="mb-1 text-xs">Cumulative Average (GPA): <span className="text-gray-500">4.33</span></div>
        </section>
        {/* 3. Domain & Term Preferences */}
        <section>
          <h3 className="font-semibold mb-2 text-sm">3. Domain & Term Preferences</h3>
          <div className="mb-1 text-xs">Top 3 Domain Preferences:</div>
          <ol className="list-decimal list-inside text-gray-500 mb-2 text-xs">
            <li>Databases</li>
            <li>Operating System</li>
            <li>HCI</li>
          </ol>
          <div className="mb-1 text-xs">Select Term: <span className="text-gray-500">2026W1</span></div>
        </section>
        {/* 4. Previous Experience */}
        <section>
          <h3 className="font-semibold mb-2 text-sm">4. Previous Experience</h3>
          <div className="mb-1 text-xs">TA Experience Summary:</div>
          <textarea className="border rounded px-2 py-1 w-full mb-2 text-xs" placeholder="Summarize your previous TA experience…" disabled />
          <div className="mb-1 text-xs">Skills:</div>
          <input className="border rounded px-2 py-1 w-full mb-2 text-xs" placeholder="e.g., Python, Communication, Grading" disabled />
          <div className="mb-1 text-xs">Qualifications:</div>
          <textarea className="border rounded px-2 py-1 w-full text-xs" placeholder="List your qualifications…" disabled />
        </section>
        {/* 5. Weekly Availability */}
        <section>
          <h3 className="font-semibold mb-2 text-sm">5. Weekly Availability</h3>
          <div className="grid grid-cols-1 gap-1 max-h-32 overflow-y-auto text-xs">
            {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => (
              [9, 10, 11, 12, 13, 14, 15, 16].map(hour => (
                <label key={day + hour} className="flex items-center gap-2 text-gray-700">
                  <input type="checkbox" disabled />
                  {day} {hour}:00 AM – {hour + 1 > 12 ? (hour + 1 - 12) + ':00 PM' : (hour + 1) + ':00 AM'}
                </label>
              ))
            ))}
          </div>
        </section>
      </div>
    </aside>
  );
} 