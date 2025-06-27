interface StatCardProps {
  title: string;
  value: string;
}

export default function StatCard({ title, value }: StatCardProps) {
  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      <p className="text-sm text-gray-600 mb-2">{title}</p>
      <p className="text-4xl font-bold text-gray-800">{value}</p>
    </div>
  );
} 