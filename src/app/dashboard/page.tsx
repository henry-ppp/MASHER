
// import TACourseList from '@/components/TACourseList';

export default function DashboardPage() {
    return (

         <div className="container mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Student Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Job Postings Section */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Open TA Positions</h2>
          <p>View and apply to available positions</p>
        </div>
        
        {/* Application Status */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">My Applications</h2>
          <p>Track your application status</p>
        </div>
        
        {/* Calendar */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Upcoming Duties</h2>
          <p>Your TA schedule</p>
        </div>
      </div>
    </div>
    );
}