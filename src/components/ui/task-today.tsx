export default function TaskToday() {
    return (
      <div className="bg-white rounded shadow p-4">
        <div className="font-bold mb-2">Task Today</div>
        <div className="mb-2">Complete TA application</div>
        <div className="mb-2">
          <div className="bg-blue-100 h-2 rounded">
            <div className="bg-blue-500 h-2 rounded" style={{ width: '90%' }}></div>
          </div>
          <div className="text-xs mt-1">Progress: 90%</div>
        </div>
        <ul className="text-xs">
          <li>1. Understanding the tools in Figma</li>
          <li>2. Understand the basics</li>
        </ul>
      </div>
    );
  }