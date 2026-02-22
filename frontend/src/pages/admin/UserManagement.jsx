import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api'; // Use adminService instead of raw api
import { FaSearch, FaChevronLeft, FaChevronRight, FaEdit } from 'react-icons/fa';
import EditUserModal from '../../components/admin/EditUserModal';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [filteredUsers, setFilteredUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [editingUser, setEditingUser] = useState(null);
    const usersPerPage = 10;

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        // Filter users when search term changes
        const lowerTerm = searchTerm.toLowerCase();
        const filtered = users.filter(user =>
            (user.firstName && user.firstName.toLowerCase().includes(lowerTerm)) ||
            (user.lastName && user.lastName.toLowerCase().includes(lowerTerm)) ||
            (user.email && user.email.toLowerCase().includes(lowerTerm)) ||
            (user.role && user.role.toLowerCase().includes(lowerTerm))
        );
        setFilteredUsers(filtered);
        setCurrentPage(1); // Reset to first page on search
    }, [searchTerm, users]);

    const fetchUsers = async () => {
        try {
            const response = await adminService.getUsers();
            if (response.data) {
                setUsers(response.data);
                setFilteredUsers(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch users", error);
        } finally {
            setLoading(false);
        }
    };

    // Pagination Logic
    const indexOfLastUser = currentPage * usersPerPage;
    const indexOfFirstUser = indexOfLastUser - usersPerPage;
    const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
    const totalPages = Math.ceil(filteredUsers.length / usersPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
        <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-black text-slate-800">User Management</h2>
                <div className="bg-white px-4 py-2 rounded-lg border border-slate-200 shadow-sm text-sm font-bold text-slate-600">
                    Total Users: {users.length}
                </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {/* Toolbar */}
                <div className="p-6 border-b border-slate-100 flex gap-4">
                    <div className="relative flex-1 max-w-md">
                        <FaSearch className="absolute top-3.5 left-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by name, email, or role..."
                            className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-slate-500 animate-pulse">Loading users...</div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-100 text-left">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">ID</th>
                                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">User</th>
                                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Role</th>
                                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Contact</th>
                                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-slate-50">
                                    {currentUsers.map((user) => (
                                        <tr key={`${user.role}-${user.id}`} className="hover:bg-slate-50/80 transition-colors group">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400 font-mono">#{user.id}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="h-10 w-10 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-slate-600 font-bold mr-3 border border-slate-100">
                                                        {user.fullName ? user.fullName.charAt(0).toUpperCase() : 'U'}
                                                    </div>
                                                    <div>
                                                        <div className="text-sm font-bold text-slate-800">{user.fullName || 'Unknown User'}</div>
                                                        <div className="text-xs text-slate-400">{user.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-bold rounded-lg border ${user.role === 'DRIVER'
                                                    ? 'bg-purple-50 text-purple-600 border-purple-100'
                                                    : 'bg-blue-50 text-blue-600 border-blue-100'
                                                    }`}>
                                                    {user.role || 'PASSENGER'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                                                {user.phone || 'N/A'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-bold rounded-full border flex items-center gap-1 w-fit ${user.status === 'APPROVED' ? 'bg-green-50 text-green-600 border-green-200' :
                                                    user.status === 'PENDING' ? 'bg-orange-50 text-orange-600 border-orange-200' :
                                                        'bg-red-50 text-red-600 border-red-200'
                                                    }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'APPROVED' ? 'bg-green-500' :
                                                        user.status === 'PENDING' ? 'bg-orange-500' :
                                                            'bg-red-500'
                                                        }`}></span>
                                                    {user.status || 'PENDING'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => setEditingUser(user)}
                                                    className="text-slate-400 hover:text-primary transition-colors font-bold text-xs uppercase tracking-wider flex items-center gap-2 ml-auto"
                                                >
                                                    <FaEdit /> Edit
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {filteredUsers.length === 0 && (
                                        <tr>
                                            <td colSpan="6" className="px-6 py-12 text-center text-slate-400">
                                                No users found matching "{searchTerm}"
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between">
                                <div className="text-sm text-slate-500">
                                    Showing <span className="font-bold">{indexOfFirstUser + 1}</span> to <span className="font-bold">{Math.min(indexOfLastUser, filteredUsers.length)}</span> of <span className="font-bold">{filteredUsers.length}</span> users
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => paginate(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        className="p-2 rounded-lg border border-slate-200 text-slate-500 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition"
                                    >
                                        <FaChevronLeft size={12} />
                                    </button>
                                    {[...Array(totalPages).keys()].map(number => (
                                        <button
                                            key={number + 1}
                                            onClick={() => paginate(number + 1)}
                                            className={`w-8 h-8 rounded-lg text-sm font-bold transition flex items-center justify-center ${currentPage === number + 1
                                                ? 'bg-primary text-white shadow-md shadow-primary/30'
                                                : 'text-slate-500 hover:bg-slate-50'
                                                }`}
                                        >
                                            {number + 1}
                                        </button>
                                    ))}
                                    <button
                                        onClick={() => paginate(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                        className="p-2 rounded-lg border border-slate-200 text-slate-500 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50 transition"
                                    >
                                        <FaChevronRight size={12} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>

            {editingUser && (
                <EditUserModal
                    user={editingUser}
                    onClose={() => setEditingUser(null)}
                    onUpdate={fetchUsers}
                />
            )}
        </div>
    );
};

export default UserManagement;
