interface TARoleBadge {
  role: string;
}

export const TARoleBadge = ({ role }: TARoleBadge) => {
  const getRoleStyle = (role: string) => {
    switch(role) {
      case 'Lab TA': return 'bg-blue-200 text-blue-800';
      case 'Marker': return 'bg-pink-200 text-pink-800';
      case 'Course Help': return 'bg-green-200 text-green-800';
      case 'TA Lead': return 'bg-purple-200 text-purple-800';
      default: return 'bg-gray-200 text-gray-800';
    }
  };

  return (
    <span className={`px-3 py-2 rounded-lg text-sm font-medium ${getRoleStyle(role)}`}>
      {role}
    </span>
  );
};