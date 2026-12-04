import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { extractPageContent } from '../../utils/apiHelper';
import {
  HiShieldCheck,
  HiExclamationTriangle,
  HiBell,
  HiArrowTrendingUp,
  HiPlus,
  HiMagnifyingGlass,
  HiArrowRight,
  HiGlobeAlt,
} from 'react-icons/hi2';

function StatCard({ icon: Icon, label, value, colorClass, borderGlow, to, badge }) {
  const content = (
    <div
      className={`relative overflow-hidden rounded-2xl p-6 glass-card glass-card-hover border border-slate-800/80 group cursor-pointer`}
    >
      {/* Top radiant border accent */}
      <div
        className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${borderGlow} opacity-70 group-hover:opacity-100 transition-opacity`}
      />

      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">{label}</p>
          <div className="flex items-baseline gap-2 mt-2">
            <p className="text-3xl font-extrabold text-white tracking-tight">{value ?? '0'}</p>
            {badge && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {badge}
              </span>
            )}
          </div>
        </div>
        <div className={`p-3 rounded-xl bg-slate-900/80 border border-slate-800/90 ${colorClass} group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
          <Icon className="text-2xl" />
        </div>
      </div>
    </div>
  );
  return to ? <Link to={to} className="block">{content}</Link> : content;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [brands, setBrands] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [threatStats, setThreatStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [brandsRes, alertsRes] = await Promise.all([
          api.get('/brands'),
          api.get('/alerts/unread-count').catch(() => ({ data: { count: 0 } })),
        ]);
        const brandList = extractPageContent(brandsRes.data);
        setBrands(brandList);
        setUnreadCount(alertsRes.data?.count ?? 0);

        if (brandList.length > 0) {
          try {
            const statsRes = await api.get(`/threats/stats/${brandList[0].id}`);
            setThreatStats(statsRes.data);
          } catch (e) {
            console.error('Failed to load initial threat stats:', e);
          }
        }
      } catch (err) {
        console.error('Dashboard data fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-2 border-slate-800 border-t-cyan-400 animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <HiShieldCheck className="text-cyan-400 text-lg" />
          </div>
        </div>
      </div>
    );
  }

  const activeBrandsCount = Array.isArray(brands)
    ? brands.filter((b) => b.status === 'ACTIVE').length
    : 0;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl p-7 glass-card border border-slate-800/80 shadow-2xl">
        <div className="absolute -right-20 -top-20 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -bottom-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-950/60 text-emerald-400 border border-emerald-700/40 mb-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Monitoring Active
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-300">{user?.fullName || 'Security Analyst'}</span> 👋
            </h1>
            <p className="text-slate-400 text-sm mt-1 max-w-xl">
              BrandShield is actively scanning DNS zones, SSL Certificate Transparency logs, and typosquatting vectors.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/brands/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-semibold shadow-lg shadow-blue-500/20 hover:shadow-cyan-500/30 transition-all duration-200 active:scale-95"
            >
              <HiPlus className="text-sm" /> Add New Brand
            </Link>
            <Link
              to="/threats"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700/80 hover:border-slate-600 transition-all duration-200"
            >
              <HiMagnifyingGlass className="text-sm" /> Analyze Target
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          icon={HiShieldCheck}
          label="Active Brands"
          value={activeBrandsCount}
          colorClass="text-cyan-400"
          borderGlow="from-transparent via-cyan-400 to-transparent"
          to="/brands"
          badge="Live Protection"
        />
        <StatCard
          icon={HiExclamationTriangle}
          label="Detected Threats"
          value={threatStats?.totalThreats ?? 0}
          colorClass="text-orange-400"
          borderGlow="from-transparent via-orange-400 to-transparent"
          to="/threats"
          badge={threatStats?.criticalCount ? `${threatStats.criticalCount} Critical` : null}
        />
        <StatCard
          icon={HiArrowTrendingUp}
          label="Avg Threat Score"
          value={threatStats?.averageScore != null ? Math.round(threatStats.averageScore) : 0}
          colorClass="text-indigo-400"
          borderGlow="from-transparent via-indigo-400 to-transparent"
          badge="Risk Index"
        />
        <StatCard
          icon={HiBell}
          label="Unread Alerts"
          value={unreadCount}
          colorClass="text-rose-400"
          borderGlow="from-transparent via-rose-500 to-transparent"
          to="/alerts"
          badge={unreadCount > 0 ? 'Requires Review' : 'All Clear'}
        />
      </div>

      {/* Brands Quick View & Threat Intelligence Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monitored Brands */}
        <div className="lg:col-span-2 rounded-2xl glass-card border border-slate-800/80 p-6 shadow-xl">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Monitored Brands</h2>
              <p className="text-xs text-slate-400 mt-0.5">Your official organizations and registered domains</p>
            </div>
            <Link
              to="/brands"
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition"
            >
              View all brands <HiArrowRight className="text-xs" />
            </Link>
          </div>

          {brands.length === 0 ? (
            <div className="text-center py-12 rounded-xl bg-slate-900/40 border border-slate-800/60">
              <HiGlobeAlt className="text-4xl text-slate-600 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-300">No brands registered yet</p>
              <p className="text-xs text-slate-500 mt-1 mb-4">Add your official website to start detecting lookalikes.</p>
              <Link
                to="/brands/new"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition"
              >
                <HiPlus /> Add Your First Brand
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="text-xs text-slate-400 uppercase border-b border-slate-800">
                    <th className="pb-3 pr-4 font-semibold">Brand Name</th>
                    <th className="pb-3 pr-4 font-semibold">Official Domain</th>
                    <th className="pb-3 pr-4 font-semibold">Status</th>
                    <th className="pb-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {brands.slice(0, 5).map((b) => (
                    <tr key={b.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3.5 pr-4">
                        <Link
                          to={`/brands/${b.id}`}
                          className="font-semibold text-white hover:text-cyan-400 transition"
                        >
                          {b.name}
                        </Link>
                        {b.industry && (
                          <span className="block text-[11px] text-slate-500">{b.industry}</span>
                        )}
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-mono text-slate-300">
                        {b.officialWebsite || b.officialDomains?.[0] || '—'}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                            b.status === 'ACTIVE'
                              ? 'bg-emerald-950/70 text-emerald-400 border border-emerald-700/50'
                              : 'bg-yellow-950/70 text-yellow-400 border border-yellow-700/50'
                          }`}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                          {b.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <Link
                          to={`/brands/${b.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 hover:text-white transition"
                        >
                          Details →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Security Health & Engine Card */}
        <div className="rounded-2xl glass-card border border-slate-800/80 p-6 flex flex-col justify-between shadow-xl">
          <div>
            <h3 className="text-base font-bold text-white mb-2">Detection Engine Health</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Real-time feeds validating network reachability and domain impersonation attempts.
            </p>

            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between">
                <span className="text-xs text-slate-300 font-medium">DNS A/AAAA Resolver</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span> Online
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between">
                <span className="text-xs text-slate-300 font-medium">Certificate Transparency</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span> Synced
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between">
                <span className="text-xs text-slate-300 font-medium">Typosquatting Tokenizer</span>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-cyan-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-cyan-400"></span> Active
                </span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800/80">
            <Link
              to="/threats"
              className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-cyan-400 border border-cyan-500/30 text-xs font-semibold transition"
            >
              Open Threat Scanner →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
