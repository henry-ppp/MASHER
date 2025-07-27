export default function StudentApplicationSidebar({ term, onClose }: { term: string | null, onClose: () => void }) {
    if (!term) return null;
    
    return (
      <aside className="h-full w-full bg-white shadow-lg flex flex-col border-l border-gray-200 overflow-y-auto">
        <div className="p-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-bold">{term} Application</h2>
          <button className="text-gray-500 hover:text-gray-800 text-xl" onClick={onClose}>&times;</button>
        </div>
        <div className="p-4 space-y-4 overflow-y-auto flex-1">
          {/* Application Status */}
          <section>
            <h3 className="font-semibold mb-2 text-sm">Application Status</h3>
            <div className="mb-1 text-xs">Status: <span className="text-gray-500">Pending Review</span></div>
            <div className="mb-1 text-xs">Applied Date: <span className="text-gray-500">January 15, 2025</span></div>
          </section>
          
          {/* Term Information */}
          <section>
            <h3 className="font-semibold mb-2 text-sm">Term Information</h3>
            <div className="mb-1 text-xs">Term: <span className="text-gray-500">{term}</span></div>
            <div className="mb-1 text-xs">Application Period: <span className="text-gray-500">Open</span></div>
          </section>
          
          {/* Accepted Courses/Sections */}
          <section>
            <h3 className="font-semibold mb-2 text-sm">Accepted Courses/Sections</h3>
            <div className="text-xs text-gray-500 mb-2">No assignments yet</div>
            {/* This would be populated with actual accepted courses when available */}
          </section>
          
          {/* Application Details */}
          <section>
            <h3 className="font-semibold mb-2 text-sm">Application Details</h3>
            <div className="mb-1 text-xs">Major: <span className="text-gray-500">Computer Science</span></div>
            <div className="mb-1 text-xs">Program Level: <span className="text-gray-500">Undergraduate</span></div>
            <div className="mb-1 text-xs">GPA: <span className="text-gray-500">3.8</span></div>
            <div className="mb-1 text-xs">Year Standing: <span className="text-gray-500">3rd Year</span></div>
          </section>
          
          {/* Domain Preferences */}
          <section>
            <h3 className="font-semibold mb-2 text-sm">Domain Preferences</h3>
            <ol className="list-decimal list-inside text-gray-500 mb-2 text-xs">
              <li>Databases</li>
              <li>Operating Systems</li>
              <li>Software Engineering</li>
            </ol>
          </section>
          
          {/* Previous Experience */}
          <section>
            <h3 className="font-semibold mb-2 text-sm">Previous Experience</h3>
            <div className="text-xs text-gray-500 mb-2">
              TA for CPSC 110 in 2024W2
            </div>
          </section>
          
          {/* Weekly Availability */}
          <section>
            <h3 className="font-semibold mb-2 text-sm">Weekly Availability</h3>
            <div className="text-xs text-gray-500 mb-2">
              Monday: 9:00 AM - 5:00 PM<br/>
              Tuesday: 9:00 AM - 5:00 PM<br/>
              Wednesday: 9:00 AM - 5:00 PM<br/>
              Thursday: 9:00 AM - 5:00 PM<br/>
              Friday: 9:00 AM - 3:00 PM
            </div>
          </section>
        </div>
      </aside>
    );
  }