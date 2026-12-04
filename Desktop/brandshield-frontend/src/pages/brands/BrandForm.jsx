import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/axios';
import { formatApiErrorMessage } from '../../utils/apiHelper';
import toast, { Toaster } from 'react-hot-toast';

export default function BrandForm() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [officialWebsite, setOfficialWebsite] = useState('');
  const [industry, setIndustry] = useState('');
  const [description, setDescription] = useState('');
  const [keywords, setKeywords] = useState('');
  const [officialDomains, setOfficialDomains] = useState('');
  const [status, setStatus] = useState('ACTIVE');
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(isEditing);

  useEffect(() => {
    if (isEditing) {
      api.get(`/brands/${id}`)
        .then((res) => {
          const b = res.data;
          setName(b.name || '');
          setOfficialWebsite(b.officialWebsite || '');
          setIndustry(b.industry || '');
          setDescription(b.description || '');
          setStatus(b.status || 'ACTIVE');
          setKeywords(b.keywords?.join(', ') || '');
          setOfficialDomains(b.officialDomains?.join(', ') || '');
        })
        .catch((err) => {
          toast.error(formatApiErrorMessage(err, 'Brand not found'));
          navigate('/brands');
        })
        .finally(() => setLoading(false));
    }
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!officialWebsite.trim()) {
      toast.error('Official website is required');
      return;
    }

    setSubmitting(true);

    const parsedKeywords = keywords
      .split(',')
      .map((k) => k.trim())
      .filter(Boolean);

    const parsedDomains = officialDomains
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);

    const payload = isEditing
      ? {
          name: name.trim(),
          officialWebsite: officialWebsite.trim(),
          industry: industry.trim() || null,
          description: description.trim() || null,
          status,
        }
      : {
          name: name.trim(),
          officialWebsite: officialWebsite.trim(),
          industry: industry.trim() || null,
          description: description.trim() || null,
          keywords: parsedKeywords,
          officialDomains: parsedDomains,
        };

    try {
      if (isEditing) {
        await api.put(`/brands/${id}`, payload);
        toast.success('Brand updated successfully');
      } else {
        await api.post('/brands', payload);
        toast.success('Brand created successfully');
      }
      navigate('/brands');
    } catch (err) {
      toast.error(formatApiErrorMessage(err, 'Failed to save brand'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <Toaster position="top-right" />
      <h1 className="text-2xl font-bold mb-6 text-white tracking-tight">{isEditing ? 'Edit Brand' : 'Add New Brand'}</h1>

      <form onSubmit={handleSubmit} className="relative rounded-2xl p-8 glass-card space-y-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
            Brand Name *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-4 py-2.5 glass-input rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none"
            placeholder="e.g. Demo Brand"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
            Official Website *
          </label>
          <input
            type="text"
            value={officialWebsite}
            onChange={(e) => setOfficialWebsite(e.target.value)}
            required
            className="w-full px-4 py-2.5 glass-input rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none"
            placeholder="https://example.com"
          />
          <p className="text-xs text-slate-400 mt-1">Your legitimate corporate website URL</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
              Industry
            </label>
            <input
              type="text"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full px-4 py-2.5 glass-input rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none"
              placeholder="e.g. Technology / SaaS"
            />
          </div>

          {isEditing && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-2.5 glass-input rounded-xl text-white text-sm focus:outline-none"
              >
                <option value="ACTIVE" className="bg-slate-900">ACTIVE</option>
                <option value="PAUSED" className="bg-slate-900">PAUSED</option>
                <option value="ARCHIVED" className="bg-slate-900">ARCHIVED</option>
              </select>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
            Description
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={2}
            className="w-full px-4 py-2.5 glass-input rounded-xl text-white placeholder-slate-400 resize-none text-sm focus:outline-none"
            placeholder="e.g. Demo corporate brand and online identity"
          />
        </div>

        {!isEditing && (
          <>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
                Keywords (comma-separated)
              </label>
              <input
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                className="w-full px-4 py-2.5 glass-input rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none"
                placeholder="e.g. demo, brand, portal"
              />
              <p className="text-xs text-slate-400 mt-1">Associated brand keywords to flag suspicious registrations</p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-200 mb-1.5">
                Official Domains (comma-separated)
              </label>
              <input
                type="text"
                value={officialDomains}
                onChange={(e) => setOfficialDomains(e.target.value)}
                className="w-full px-4 py-2.5 glass-input rounded-xl text-white placeholder-slate-400 text-sm focus:outline-none"
                placeholder="example.com, demo.com"
              />
              <p className="text-xs text-slate-400 mt-1">Domains owned by you (whitelisted from threat scans)</p>
            </div>
          </>
        )}

        <div className="flex gap-3 pt-3">
          <button
            type="submit"
            disabled={submitting}
            className="bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 text-slate-950 font-semibold px-6 py-2.5 rounded-xl transition-colors text-sm cursor-pointer"
          >
            {submitting ? 'Saving...' : isEditing ? 'Update Brand' : 'Create Brand'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/brands')}
            className="bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white px-6 py-2.5 rounded-xl transition text-sm cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
