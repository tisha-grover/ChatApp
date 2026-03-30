import { useState } from "react";
import { useGetAllUsersQuery } from "../../../lib/api/chatApi";
import { useCreateGroupMutation } from "../../../lib/api/groupApi";
import toast from "react-hot-toast";
import { X, PartyPopper } from "lucide-react";

const CreateGroupModal = ({ isOpen, onClose }) => {
  const { data: users = [] } = useGetAllUsersQuery();
  const [createGroup] = useCreateGroupMutation();

  const [name, setName] = useState("");
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  const filteredUsers = users.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()),
  );

  const toggleUser = (user) => {
    setSelectedUsers((prev) =>
      prev.find((u) => u._id === user._id)
        ? prev.filter((u) => u._id !== user._id)
        : [...prev, user],
    );
  };

  const handleCreate = async () => {
    if (!name.trim()) return toast.error("Group name required");

    if (!isPublic && selectedUsers.length === 0) {
      return toast.error("Select at least 1 user");
    }

    try {
      await createGroup({
        name,
        members: selectedUsers.map((u) => u._id),
        isPublic, 
      }).unwrap();

      toast.success(
        <div className="flex items-center gap-2">
          <span>Group created</span>
          <PartyPopper className="w-4 h-4 text-yellow-500" />
        </div>,
      );

      onClose();
      setName("");
      setSelectedUsers([]);
      setIsPublic(false);
    } catch (err) {
      toast.error(err?.data?.message || "Error");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-2xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl shadow-2xl border border-gray-200 dark:border-gray-700 p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
            Create Channel
          </h2>
        </div>

        {/* Group Name */}
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Channel name..."
          className="w-full px-4 py-2.5 mb-4 rounded-xl border bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500"
        />

        {/*  Public Toggle */}
        <div className="mb-4 flex items-center justify-between bg-gray-100 dark:bg-gray-800 p-3 rounded-xl">
          <div>
            <p className="text-sm font-semibold">Public Channel</p>
            <p className="text-xs text-gray-500">Anyone can discover & join</p>
          </div>

          <button
            onClick={() => setIsPublic(!isPublic)}
            className={`w-12 h-6 flex items-center rounded-full p-1 transition ${
              isPublic ? "bg-blue-600" : "bg-gray-400"
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full transition ${
                isPublic ? "translate-x-6" : ""
              }`}
            />
          </button>
        </div>

        {/*  Private Users */}
        {!isPublic && (
          <>
            {/* Selected Users */}
            {selectedUsers.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {selectedUsers.map((u) => (
                  <span
                    key={u._id}
                    className="flex items-center gap-2 bg-blue-100 px-3 py-1 rounded-full text-sm"
                  >
                    {u.name}
                    <button onClick={() => toggleUser(u)}>
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Search */}
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              className="w-full mb-2 px-3 py-2 rounded-lg border"
            />

            {/* User List */}
            <div className="max-h-40 overflow-y-auto border rounded-lg">
              {filteredUsers.map((user) => {
                const isSelected = selectedUsers.some(
                  (u) => u._id === user._id,
                );

                return (
                  <div
                    key={user._id}
                    onClick={() => toggleUser(user)}
                    className={`px-3 py-2 cursor-pointer ${
                      isSelected ? "bg-blue-100" : "hover:bg-gray-100"
                    }`}
                  >
                    {user.name}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Footer */}
        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="w-full py-2 rounded-xl border">
            Cancel
          </button>

          <button
            onClick={handleCreate}
            className="w-full py-2 rounded-xl bg-blue-600 text-white"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateGroupModal;
