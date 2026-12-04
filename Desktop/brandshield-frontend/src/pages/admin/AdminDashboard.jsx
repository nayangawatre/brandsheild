import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { extractPageContent, formatApiErrorMessage } from '../../utils/apiHelper';
import {
  HiUsers,
  HiShieldCheck,
  HiClipboardDocumentList,
  HiCheckCircle,
  HiXCircle,
  HiInboxStack,
  HiUserPlus,
  HiXMark,
} from 'react-icons/hi2';
import toast, { Toaster } from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'inquiries' | 'logs'

  // Provision User Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState('USER');
  const [creatingUser, setCreatingUser] = useState(false);
  const [linkedInquiryId, setLinkedInquiryId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, logsRes, inquiriesRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/audit-logs'),
        api.get('/admin/inquiries').catch(() => ({ data: { content: [] } })),
      ]);
      setStats(statsRes.data);
      setUsers(extractPageContent(usersRes.data));
      setAuditLogs(extractPageContent(logsRes.data));
      setInquiries(extractPageContent(inquiriesRes.data));
    } catch (err) {
      toast.error(formatApiErrorMessage(err, 'Failed to load admin data'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleUserStatus = async (user) => {
    const newStatus = !user.enabled;
    try {
      await api.patch(`/admin/users/${user.id}/status`, { enabled: newStatus });
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, enabled: newStatus } : u))
      );
      toast.success(`User ${user.email} ${newStatus ? 'enabled' : 'disabled'}`);
    } catch (err) {
      toast.error(formatApiErrorMessage(err, 'Failed to update user status'));
    }
  };

  const handleUpdateInquiryStatus = async (inquiryId, status) => {
    try {
      const res = await api.patch(`/admin/inquiries/${inquiryId}/status`, { status });
      setInquiries((prev) =>
        prev.map((inq) => (inq.id === inquiryId ? res.data : inq))
      );
      toast.success(`Inquiry marked as ${status}`);
    } catch (err) {
      toast.error(formatApiErrorMessage(err, 'Failed to update inquiry status'));
    }
  };

  const openProvisionModal = (inquiry = null) => {
    if (inquiry) {
      setNewFullName(inquiry.fullName || '');
      setNewEmail(inquiry.email || '');
      setLinkedInquiryId(inquiry.id);
    } else {
      setNewFullName('');
      setNewEmail('');
      setLinkedInquiryId(null);
    }
    setNewPassword('');
    setNewRole('USER');
    setCreateModalOpen(true);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (!newFullName.trim() || !newEmail.trim() || newPassword.length < 8) {
      toast.error('Please enter name, valid email, and password (min 8 chars)');
      return;
    }

    setCreatingUser(true);
    try {
      const res = await api.post('/admin/users', {
        fullName: newFullName.trim(),
        email: newEmail.trim().toLowerCase(),
        password: newPassword,
        role: newRole,
      });

      setUsers((prev) => [res.data, ...prev]);

      if (linkedInquiryId) {
        await api
          .patch(`/admin/inquiries/${linkedInquiryId}/status`, { status: 'APPROVED' })
          .then((inqRes) => {
            setInquiries((prev) =>
              prev.map((i) => (i.id === linkedInquiryId ? inqRes.data : i))
            );
          })
          .catch(() => {});
      }

      toast.success(`Account provisioned for ${res.data.email}`);
      setCreateModalOpen(false);
    } catch (err) {
      toast.error(formatApiErrorMessage(err, 'Failed to create user'));
    } finally {
      setCreatingUser(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#00D4F5]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Toaster position="top-right" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2 text-white">
            <HiShieldCheck className="text-[#00D4F5]" />
            Admin &amp; Analytics Console
          </h1>
          <p className="text-[#A9BCD6] text-sm mt-1">
            System-wide brand protection statistics, access inquiries, user provisioning, and audit trails
          </p>
        </div>
        <button
          type="button"
          onClick={() => openProvisionModal(null)}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-[#00D4F5] to-[#00A9D6] hover:brightness-110 text-[#061329] font-semibold px-4 py-2.5 rounded-xl text-sm shadow-[0_0_20px_rgba(0,212,245,0.3)] transition-all cursor-pointer"
        >
          <HiUserPlus className="text-lg" />
          <span>Add User</span>
        </button>
      </div>

      {/* Metrics Row */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          <div className="glass-card rounded-xl p-4">
            <p className="text-xs text-[#A9BCD6]">Total Users</p>
            <p className="text-2xl font-bold text-white mt-1">{stats.totalUsers}</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <p className="text-xs text-[#A9BCD6]">Active Users</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">{stats.activeUsers}</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <p className="text-xs text-[#A9BCD6]">Total Brands</p>
            <p className="text-2xl font-bold text-[#00D4F5] mt-1">{stats.totalBrands}</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <p className="text-xs text-[#A9BCD6]">Total Threats</p>
            <p className="text-2xl font-bold text-orange-400 mt-1">{stats.totalThreats}</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <p className="text-xs text-[#A9BCD6]">Critical Threats</p>
            <p className="text-2xl font-bold text-red-400 mt-1">{stats.criticalThreats}</p>
          </div>
          <div className="glass-card rounded-xl p-4">
            <p className="text-xs text-[#A9BCD6]">Access Inquiries</p>
            <p className="text-2xl font-bold text-yellow-400 mt-1">{inquiries.length}</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-[#00D4F5]/20 gap-6">
        <button
          type="button"
          onClick={() => setActiveTab('users')}
          className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition cursor-pointer ${
            activeTab === 'users'
              ? 'border-[#00D4F5] text-[#00D4F5]'
              : 'border-transparent text-[#A9BCD6] hover:text-white'
          }`}
        >
          <HiUsers /> User Management ({users.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('inquiries')}
          className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition cursor-pointer ${
            activeTab === 'inquiries'
              ? 'border-[#00D4F5] text-[#00D4F5]'
              : 'border-transparent text-[#A9BCD6] hover:text-white'
          }`}
        >
          <HiInboxStack /> Access Inquiries ({inquiries.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('logs')}
          className={`pb-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition cursor-pointer ${
            activeTab === 'logs'
              ? 'border-[#00D4F5] text-[#00D4F5]'
              : 'border-transparent text-[#A9BCD6] hover:text-white'
          }`}
        >
          <HiClipboardDocumentList /> Audit Trail ({auditLogs.length})
        </button>
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-200">
              <thead className="bg-[#061329]/60 text-[#A9BCD6] uppercase text-xs border-b border-[#00D4F5]/20">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Joined</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00D4F5]/10">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/5 transition">
                    <td className="px-6 py-4">
                      <div className="font-medium text-white">{u.fullName}</div>
                      <div className="text-xs text-[#A9BCD6]">{u.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-0.5 rounded text-xs font-semibold ${
                          u.role === 'ADMIN'
                            ? 'bg-[#00D4F5]/15 text-[#00D4F5] border border-[#00D4F5]/30'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {u.enabled ? (
                        <span className="flex items-center gap-1.5 text-xs text-emerald-400">
                          <HiCheckCircle className="text-sm" /> Enabled
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-xs text-red-400">
                          <HiXCircle className="text-sm" /> Disabled
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-[#A9BCD6]">
                      {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleToggleUserStatus(u)}
                        className={`px-3 py-1 text-xs rounded-lg font-medium transition cursor-pointer ${
                          u.enabled
                            ? 'bg-red-900/40 text-red-400 hover:bg-red-900/60'
                            : 'bg-emerald-900/40 text-emerald-400 hover:bg-emerald-900/60'
                        }`}
                      >
                        {u.enabled ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Inquiries Tab */}
      {activeTab === 'inquiries' && (
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-200">
              <thead className="bg-[#061329]/60 text-[#A9BCD6] uppercase text-xs border-b border-[#00D4F5]/20">
                <tr>
                  <th className="px-6 py-4">Applicant</th>
                  <th className="px-6 py-4">Company</th>
                  <th className="px-6 py-4">Notes</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00D4F5]/10">
                {inquiries.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-[#A9BCD6]">
                      No access inquiries submitted yet.
                    </td>
                  </tr>
                ) : (
                  inquiries.map((inq) => (
                    <tr key={inq.id} className="hover:bg-white/5 transition">
                      <td className="px-6 py-4">
                        <div className="font-medium text-white">{inq.fullName}</div>
                        <div className="text-xs text-[#00D4F5]">{inq.email}</div>
                        <div className="text-xs text-[#A9BCD6]">{inq.phoneNumber}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-white">{inq.companyName}</div>
                        {inq.companyWebsite && (
                          <div className="text-xs text-[#A9BCD6]">{inq.companyWebsite}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs text-[#A9BCD6] max-w-xs">
                        {inq.message || '—'}
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={inq.status}
                          onChange={(e) => handleUpdateInquiryStatus(inq.id, e.target.value)}
                          className="glass-input rounded-lg px-2.5 py-1 text-xs text-white focus:outline-none"
                        >
                          <option value="PENDING" className="bg-slate-900">PENDING</option>
                          <option value="CONTACTED" className="bg-slate-900">CONTACTED</option>
                          <option value="APPROVED" className="bg-slate-900">APPROVED</option>
                          <option value="REJECTED" className="bg-slate-900">REJECTED</option>
                        </select>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openProvisionModal(inq)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg font-semibold bg-[#00D4F5]/15 text-[#00D4F5] border border-[#00D4F5]/35 hover:bg-[#00D4F5]/25 transition cursor-pointer"
                        >
                          <HiUserPlus className="text-sm" />
                          <span>Provision User</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Audit Logs Tab */}
      {activeTab === 'logs' && (
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-200">
              <thead className="bg-[#061329]/60 text-[#A9BCD6] uppercase text-xs border-b border-[#00D4F5]/20">
                <tr>
                  <th className="px-6 py-4">Timestamp</th>
                  <th className="px-6 py-4">Action</th>
                  <th className="px-6 py-4">Resource</th>
                  <th className="px-6 py-4">Details</th>
                  <th className="px-6 py-4">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00D4F5]/10">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="text-center py-8 text-[#A9BCD6]">
                      No audit events recorded yet.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-white/5 transition font-mono text-xs">
                      <td className="px-6 py-4 text-[#A9BCD6] whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-[#00D4F5] font-semibold">{log.action}</td>
                      <td className="px-6 py-4 text-slate-200">{log.resourceType || '—'}</td>
                      <td className="px-6 py-4 text-slate-200 break-all max-w-xs">{log.details}</td>
                      <td className="px-6 py-4 text-[#A9BCD6]">{log.ipAddress || '127.0.0.1'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Glassmorphic Provision / Add User Modal */}
      {createModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040c1c]/75 backdrop-blur-sm"
          onClick={() => setCreateModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl p-6 sm:p-7 glass-card relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setCreateModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-[#A9BCD6] hover:text-white hover:bg-white/10 transition cursor-pointer"
              aria-label="Close modal"
            >
              <HiXMark className="text-lg" />
            </button>

            <h2 className="text-lg font-bold text-white mb-1">Provision User Account</h2>
            <p className="text-xs text-[#A9BCD6] mb-5">
              Create login credentials for an approved user or team member.
            </p>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={newFullName}
                  onChange={(e) => setNewFullName(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm focus:outline-none"
                  placeholder="Full name"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm focus:outline-none"
                  placeholder="user@company.com"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
                  Password (min 8 chars) *
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={8}
                  className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm focus:outline-none"
                  placeholder="Assign initial password"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
                  Role
                </label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 glass-input rounded-xl text-white text-sm focus:outline-none"
                >
                  <option value="USER" className="bg-slate-900">USER</option>
                  <option value="ADMIN" className="bg-slate-900">ADMIN</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm text-[#A9BCD6] hover:text-white border border-slate-700/80 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingUser}
                  className="px-4 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-[#00D4F5] to-[#00A9D6] text-[#061329] hover:brightness-110 disabled:opacity-60 transition cursor-pointer"
                >
                  {creatingUser ? 'Provisioning...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
