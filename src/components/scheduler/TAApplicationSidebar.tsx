export default function TAApplicationSidebar({ ta, onClose }: { ta: any, onClose: () => void }) {
  if (!ta) return null;
  return (
    <aside className="fixed right-0 top-0 h-full w-[400px] bg-white shadow-lg z-30 flex flex-col border-l border-gray-200 overflow-y-auto">
      <button className="self-end m-4 text-gray-500 hover:text-gray-800" onClick={onClose}>&times;</button>
      <div className="p-6 space-y-6">
        <h2 className="text-xl font-bold mb-2">{ta.name}'s Application</h2>
        {/* 1. Basic Information */}
        <section>
          <h3 className="font-semibold mb-2">1. Basic Information</h3>
          <div className="mb-1">First Name: <span className="text-gray-500">first name</span></div>
          <div className="mb-1">Last Name: <span className="text-gray-500">last name</span></div>
          <div className="mb-1">Email Address: <span className="text-gray-500">you@ubc.ca</span></div>
          <div className="mb-1">Phone Number: <span className="text-gray-500">(000) 000-0000</span></div>
          <div className="mb-1">Student Number: <input className="border rounded px-2 py-1 w-full mt-1" placeholder="12345678" disabled /></div>
        </section>
        {/* 2. Academic Profile */}
        <section>
          <h3 className="font-semibold mb-2">2. Academic Profile</h3>
          <div className="mb-1">Program Level: <span className="text-gray-500">Undergraduate</span> / <span className="text-gray-500">Master's</span></div>
          <div className="mb-1">Year Standing: <span className="text-gray-500">4th</span></div>
          <div className="mb-1">Major: <span className="text-gray-500">Major</span></div>
          <div className="mb-1">Cumulative Average (GPA): <span className="text-gray-500">4.33</span></div>
        </section>
        {/* 3. Domain & Term Preferences */}
        <section>
          <h3 className="font-semibold mb-2">3. Domain & Term Preferences</h3>
          <div className="mb-1">Top 3 Domain Preferences:</div>
          <ol className="list-decimal list-inside text-gray-500 mb-2">
            <li>Databases</li>
            <li>Operating System</li>
            <li>HCI</li>
          </ol>
          <div className="mb-1">Select Term: <span className="text-gray-500">2026W1</span></div>
        </section>
        {/* 4. Previous Experience */}
        <section>
          <h3 className="font-semibold mb-2">4. Previous Experience</h3>
          <div className="mb-1">TA Experience Summary:</div>
          <textarea className="border rounded px-2 py-1 w-full mb-2" placeholder="Summarize your previous TA experience…" disabled />
          <div className="mb-1">Skills:</div>
          <input className="border rounded px-2 py-1 w-full mb-2" placeholder="e.g., Python, Communication, Grading" disabled />
          <div className="mb-1">Qualifications:</div>
          <textarea className="border rounded px-2 py-1 w-full" placeholder="List your qualifications…" disabled />
        </section>
        {/* 5. Weekly Availability */}
        <section>
          <h3 className="font-semibold mb-2">5. Weekly Availability</h3>
          <div className="grid grid-cols-1 gap-1 max-h-40 overflow-y-auto">
            {['Monday','Tuesday','Wednesday','Thursday','Friday'].map(day => (
              [9,10,11,12,13,14,15,16].map(hour => (
                <label key={day+hour} className="flex items-center gap-2 text-gray-700">
                  <input type="checkbox" disabled />
                  {day} {hour}:00 AM – {hour+1 > 12 ? (hour+1-12)+':00 PM' : (hour+1)+':00 AM'}
                </label>
              ))
            ))}
          </div>
        </section>
      </div>
    </aside>
  );
} 