import { X } from "lucide-react";
import { useState, useEffect } from "react";

const GroupInfo = ({ group, onClose }) => {
  const [search, setSearch] = useState("");

  const members = group?.members || [];
  const adminId = group?.admin?._id;

  const currentUserId = localStorage.getItem("userId");
  const isAdmin = currentUserId === adminId;

  const filteredMembers = members.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase()),
  );

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  return (
    <>
      <div onClick={onClose} className="fixed inset-0 bg-black/30 z-40" />

      <div className="fixed top-0 right-0 h-full w-80 bg-white dark:bg-gray-900 z-50 flex flex-col shadow-xl">
        {/* Header */}
        <div className="flex justify-between p-4 border-b">
          <h2 className="font-semibold">Group Info</h2>
          <button onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Info */}
        <div className="p-4 border-b text-center">
          <div className="w-16 h-16 mx-auto rounded-full bg-blue-600 text-white flex items-center justify-center text-xl">
            {group?.name?.charAt(0)}
          </div>

          <h3 className="mt-2 font-semibold">{group?.name}</h3>

          <p className="text-sm text-gray-500">
            {group?.memberCount || members.length} members
          </p>
        </div>

        {/* Search */}
        <div className="p-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search members..."
            className="w-full px-3 py-2 border rounded"
          />
        </div>

        {/* Members */}
        <div className="flex-1 overflow-y-auto px-2">
          {filteredMembers.map((member) => (
            <div
              key={member._id}
              className="flex justify-between items-center px-3 py-2"
            >
              <span>{member.name}</span>

              {adminId === member._id && (
                <span className="text-xs text-blue-500">Admin</span>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default GroupInfo;
