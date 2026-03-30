import { X, Plus, UserRoundPlus } from "lucide-react";
import { useState, useEffect } from "react";

const GroupInfo = ({ group, onClose }) => {
  const [search, setSearch] = useState("");
  const [description, setDescription] = useState(group?.description || "");

  const members = group?.members || [];
  const adminId = group?.admin?._id;

  const currentUserId = localStorage.getItem("userId");
  const isAdmin = currentUserId === adminId;

  const filteredMembers = members.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase()),
  );

  // Esc Key Close
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  return (
    <>
      {/* BackDrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
      />

      {/* Drawer */}
      <div className="fixed top-0 right-0 h-full w-87.5 bg-white dark:bg-gray-900 shadow-2xl z-50 flex flex-col transform transition-transform duration-300 translate-x-0">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b dark:border-gray-700">
          <h2 className="font-semibold text-lg">Group Info</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <X size={18} />
          </button>
        </div>

        {/* Profile */}
        <div className="flex flex-col items-center py-6 border-b dark:border-gray-700">
          <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold">
            {group?.name?.charAt(0)?.toUpperCase()}
          </div>

          <h3 className="mt-3 text-lg font-semibold">{group?.name}</h3>

          <p className="text-sm text-gray-500">{members.length} members</p>
        </div>

        {/* Description */}
        <div className="px-4 py-3 border-b dark:border-gray-700">
          <p className="text-xs text-gray-500 mb-1">Description</p>

          {isAdmin ? (
            <>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-sm"
              />
              <button className="mt-2 text-xs text-blue-600">Save</button>
            </>
          ) : (
            <p className="text-sm text-gray-600">
              {description || "No description"}
            </p>
          )}
        </div>

        {/* Search + Add */}
        <div className="px-4 py-3 flex gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search members..."
            className="flex-1 px-3 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-sm"
          />

          {isAdmin && (
            <button className="p-2 bg-blue-600 text-white rounded-lg">
              <Plus size={16} />
            </button>
          )}
        </div>

        {/* Members */}
        <div className="flex-1 overflow-y-auto px-2">
          {filteredMembers.map((member) => (
            <div
              key={member._id}
              className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-purple-500 flex items-center justify-center text-white">
                  {member.name.charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="text-sm">{member.name}</p>
                  <p className="text-xs text-gray-400">
                    {member.email || "member"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {adminId === member._id && (
                  <span className="text-xs text-blue-500">Admin</span>
                )}

                {isAdmin && member._id !== adminId && (
                  <button className="text-xs text-red-500">Remove</button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

export default GroupInfo;
