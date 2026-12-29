import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  FileSpreadsheet,
  FileText,
  ImagePlus,
  LoaderCircle,
  MessageCircle,
  Plus,
  QrCode,
  RefreshCw,
  Save,
  Send,
  Trash2,
  Unplug,
  Users,
  X
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import { CKEditorField, EditorToolbar } from '../../components/CKEditorField';
import {
  createWhatsappCampaign,
  createWhatsappInstance,
  deleteWhatsappInstance,
  deleteWhatsappTemplate,
  disconnectWhatsappInstance,
  fetchWhatsappAudience,
  fetchWhatsappCampaign,
  fetchWhatsappCampaigns,
  fetchWhatsappEvents,
  fetchWhatsappInstances,
  fetchWhatsappTemplates,
  pollWhatsappStatus,
  previewWhatsappRecipients,
  refreshWhatsappQr,
  saveWhatsappTemplate,
  uploadWhatsappDocument,
  uploadWhatsappImage
} from '../../api/whatsappApi';

const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100';
const buttonClass = 'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-50';
const tabs = ['Dashboard', 'Instances', 'Templates', 'Campaigns', 'Send Messages'];

const errorText = (error) => error?.message || 'Something went wrong.';
const connected = (status) => ['open', 'connected'].includes(String(status || '').toLowerCase());
const statusClass = (status) => connected(status)
  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
  : status === 'failed'
    ? 'bg-rose-50 text-rose-700 border-rose-200'
    : 'bg-amber-50 text-amber-800 border-amber-200';

export const AdminWhatsAppPage = () => {
  const toast = useToast();
  const editorRef = useRef(null);
  const [activeTab, setActiveTab] = useState('Dashboard');
  const [instances, setInstances] = useState([]);
  const [events, setEvents] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [workingId, setWorkingId] = useState(null);
  const [instanceName, setInstanceName] = useState('');
  const [templateDraft, setTemplateDraft] = useState({ name: '', message: '', imageUrl: '' });
  const [editingTemplateId, setEditingTemplateId] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [campaignDraft, setCampaignDraft] = useState({
    audienceType: 'manual',
    eventId: '',
    instanceId: '',
    templateId: '',
    name: '',
    message: '',
    imageUrl: '',
    documentUrl: '',
    mediaFileName: ''
  });
  const [audience, setAudience] = useState(null);
  const [csvPreview, setCsvPreview] = useState(null);
  const [csvConsentConfirmed, setCsvConsentConfirmed] = useState(false);
  const [uploadingCsv, setUploadingCsv] = useState(false);
  const [report, setReport] = useState(null);

  // Calculate dashboard stats
  const dashboardStats = {
    connectedNumbers: instances.filter(i => connected(i.status)).length,
    activeCampaigns: campaigns.filter(c => ['queued', 'sending'].includes(c.status)).length,
    messagesToday: campaigns
      .filter(c => new Date(c.createdAt).toDateString() === new Date().toDateString())
      .reduce((sum, c) => sum + (c.sentCount || 0), 0),
    messagesThisWeek: campaigns
      .filter(c => {
        const campaignDate = new Date(c.createdAt);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return campaignDate >= weekAgo;
      })
      .reduce((sum, c) => sum + (c.sentCount || 0), 0)
  };

  const loadInstances = useCallback(async () => {
    const response = await fetchWhatsappInstances();
    setInstances(response.data || []);
  }, []);

  const loadTemplates = useCallback(async () => {
    const response = await fetchWhatsappTemplates();
    setTemplates(response.data || []);
  }, []);

  const loadCampaigns = useCallback(async () => {
    const response = await fetchWhatsappCampaigns();
    setCampaigns(response.data || []);
  }, []);

  const loadPage = useCallback(async () => {
    setLoading(true);
    try {
      const [instanceResponse, eventResponse, templateResponse, campaignResponse] = await Promise.all([
        fetchWhatsappInstances(),
        fetchWhatsappEvents(),
        fetchWhatsappTemplates(),
        fetchWhatsappCampaigns()
      ]);
      setInstances(instanceResponse.data || []);
      setEvents(eventResponse.data || []);
      setTemplates(templateResponse.data || []);
      setCampaigns(campaignResponse.data || []);
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadPage();
  }, [loadPage]);

  useEffect(() => {
    if (!campaigns.some((campaign) => ['queued', 'sending'].includes(campaign.status))) return undefined;
    const timer = setInterval(() => {
      loadCampaigns().catch((error) => console.error('Could not refresh WhatsApp campaign status:', error));
    }, 3500);
    return () => clearInterval(timer);
  }, [campaigns, loadCampaigns]);

  useEffect(() => {
    if (campaignDraft.audienceType !== 'event' || !campaignDraft.eventId) {
      setAudience(null);
      return undefined;
    }
    let active = true;
    fetchWhatsappAudience(campaignDraft.eventId)
      .then((response) => {
        if (active) setAudience(response.data);
      })
      .catch((error) => {
        if (active) {
          setAudience(null);
          toast.error(errorText(error));
        }
      });
    return () => { active = false; };
  }, [campaignDraft.audienceType, campaignDraft.eventId, toast]);

  const handleCreateInstance = async (event) => {
    event.preventDefault();
    setWorkingId('create-instance');
    try {
      const response = await createWhatsappInstance(instanceName);
      setInstances((current) => [response.data, ...current]);
      setInstanceName('');
      toast.success('Evolution instance created. Scan its QR code to connect.');
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setWorkingId(null);
    }
  };

  const handleInstanceAction = async (instance, action) => {
    setWorkingId(`${action}-${instance.id}`);
    try {
      if (action === 'qr') {
        const response = await refreshWhatsappQr(instance.id);
        setInstances((current) => current.map((item) => item.id === instance.id
          ? { ...item, qrCode: response.data.qrCode, status: response.data.status }
          : item));
      } else if (action === 'status') {
        const response = await pollWhatsappStatus(instance.id);
        setInstances((current) => current.map((item) => item.id === instance.id
          ? { ...item, status: response.data.status, qrCode: connected(response.data.status) ? null : item.qrCode }
          : item));
      } else if (action === 'disconnect') {
        await disconnectWhatsappInstance(instance.id);
        setInstances((current) => current.map((item) => item.id === instance.id
          ? { ...item, status: 'close', qrCode: null }
          : item));
        toast.success('WhatsApp instance disconnected.');
      } else if (action === 'delete') {
        if (!window.confirm(`Delete Evolution instance "${instance.instanceName}"?`)) return;
        await deleteWhatsappInstance(instance.id);
        setInstances((current) => current.filter((item) => item.id !== instance.id));
        toast.success('WhatsApp instance deleted.');
      }
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setWorkingId(null);
    }
  };

  const resetTemplateForm = () => {
    setEditingTemplateId(null);
    setTemplateDraft({ name: '', message: '', imageUrl: '' });
  };

  const editTemplate = (template) => {
    setEditingTemplateId(template.id);
    setTemplateDraft({
      name: template.name,
      message: template.message,
      imageUrl: template.imageUrl || ''
    });
  };

  const handleTemplateSave = async (event) => {
    event.preventDefault();
    setWorkingId('save-template');
    try {
      await saveWhatsappTemplate(templateDraft, editingTemplateId);
      await loadTemplates();
      resetTemplateForm();
      toast.success(editingTemplateId ? 'Template updated.' : 'Template saved.');
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setWorkingId(null);
    }
  };

  const handleImageUpload = async (event, target) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploadingImage(true);
    try {
      const response = await uploadWhatsappImage(file);
      if (target === 'template') {
        setTemplateDraft((current) => ({ ...current, imageUrl: response.data.url }));
      } else if (target === 'manual') {
        setCampaignDraft((current) => ({
          ...current,
          imageUrl: response.data.url,
          documentUrl: '',
          mediaFileName: ''
        }));
      } else {
        setCampaignDraft((current) => ({
          ...current,
          imageUrl: response.data.url,
          documentUrl: '',
          mediaFileName: ''
        }));
      }
      toast.success('Image uploaded to Viewers24 media storage.');
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleDocumentUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploadingImage(true);
    try {
      const response = await uploadWhatsappDocument(file);
      setCampaignDraft((current) => ({
        ...current,
        imageUrl: '',
        documentUrl: response.data.url,
        mediaFileName: response.data.fileName
      }));
      toast.success('PDF uploaded to Viewers24 media storage.');
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setUploadingImage(false);
    }
  };

  const handleCsvUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploadingCsv(true);
    try {
      const response = await previewWhatsappRecipients(file);
      setCsvPreview(response.data);
      setCsvConsentConfirmed(false);
      if (!response.data.total) {
        toast.error('The CSV has no valid contacts with explicit opt-in.');
      }
    } catch (error) {
      setCsvPreview(null);
      toast.error(errorText(error));
    } finally {
      setUploadingCsv(false);
    }
  };

  const handleCampaignTemplateChange = (templateId) => {
    const template = templates.find((item) => String(item.id) === templateId);
    setCampaignDraft((current) => ({
      ...current,
      templateId,
      ...(template ? {
        message: template.message,
        imageUrl: template.imageUrl || '',
        documentUrl: '',
        mediaFileName: ''
      } : {})
    }));
  };

  const handleCampaignSubmit = async (event) => {
    event.preventDefault();
    const selectedAudience = campaignDraft.audienceType === 'csv' ? csvPreview : audience;
    if (!selectedAudience?.total) {
      toast.error(campaignDraft.audienceType === 'csv'
        ? 'Upload a CSV with valid, opted-in contacts first.'
        : 'There are no interested users with WhatsApp numbers for this event.');
      return;
    }
    if (campaignDraft.audienceType === 'csv' && !csvConsentConfirmed) {
      toast.error('Confirm that every imported contact opted in to WhatsApp messages.');
      return;
    }
    if (campaignDraft.audienceType === 'csv' && selectedAudience.total > 5000) {
      toast.error('A CSV campaign can include up to 5,000 opted-in contacts.');
      return;
    }
    const confirmed = window.confirm(campaignDraft.audienceType === 'csv'
      ? `Send this campaign to ${selectedAudience.total} CSV contacts who explicitly opted in?`
      : `Send this campaign to ${selectedAudience.total} users who marked interest in "${selectedAudience.eventTitle}"?`);
    if (!confirmed) return;

    setWorkingId('send-campaign');
    try {
      const response = await createWhatsappCampaign({
        ...campaignDraft,
        mediaUrl: campaignDraft.documentUrl || campaignDraft.imageUrl,
        mediaType: campaignDraft.documentUrl ? 'document' : campaignDraft.imageUrl ? 'image' : 'none',
        recipients: campaignDraft.audienceType === 'csv' ? csvPreview.recipients : undefined,
        consentConfirmed: campaignDraft.audienceType === 'csv' && csvConsentConfirmed
      });
      await loadCampaigns();
      setCampaignDraft((current) => ({ ...current, name: '' }));
      setCsvConsentConfirmed(false);
      toast.success(`Campaign #${response.data.id} queued for ${response.data.totalRecipients} ${campaignDraft.audienceType === 'csv' ? 'opted-in contacts' : 'interested users'}.`);
      setActiveTab('Campaigns');
    } catch (error) {
      toast.error(errorText(error));
    } finally {
      setWorkingId(null);
    }
  };

  const openReport = async (campaignId) => {
    try {
      const response = await fetchWhatsappCampaign(campaignId);
      setReport(response.data);
    } catch (error) {
      toast.error(errorText(error));
    }
  };

  const displayDate = (value) => value ? new Date(value).toLocaleDateString() : '—';

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-3 py-20 text-slate-500">
        <LoaderCircle className="h-5 w-5 animate-spin" />
        Loading WhatsApp admin...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`${buttonClass} ${activeTab === tab ? 'bg-gold-btn text-white' : 'text-slate-600 hover:bg-slate-50'}`}
          >
            {tab === 'Dashboard' ? <Activity className="h-4 w-4" /> : null}
            {tab === 'Instances' ? <QrCode className="h-4 w-4" /> : null}
            {tab === 'Templates' ? <MessageCircle className="h-4 w-4" /> : null}
            {tab === 'Campaigns' ? <Send className="h-4 w-4" /> : null}
            {tab === 'Send Messages' ? <Send className="h-4 w-4" /> : null}
            {tab}
          </button>
        ))}
        <button
          type="button"
          onClick={loadPage}
          className={`${buttonClass} ml-auto border border-slate-200 bg-white text-slate-600 hover:bg-slate-50`}
          title="Refresh WhatsApp data"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'Dashboard' && (
        <section className="space-y-6">
          {/* Stats Cards Row */}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {/* Connected Numbers */}
            <div className="glass-panel rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-emerald-100 p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">Connected Numbers</p>
                  <p className="mt-3 text-4xl font-extrabold text-emerald-900">{dashboardStats.connectedNumbers}</p>
                </div>
                <div className="rounded-full bg-emerald-500 p-3">
                  <QrCode className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>

            {/* Active Campaigns */}
            <div className="glass-panel rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50 to-amber-100 p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-amber-700">Active Campaigns</p>
                  <p className="mt-3 text-4xl font-extrabold text-amber-900">{dashboardStats.activeCampaigns}</p>
                </div>
                <div className="rounded-full bg-amber-500 p-3">
                  <Send className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>

            {/* Messages Today */}
            <div className="glass-panel rounded-2xl border border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100 p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Messages Today</p>
                  <p className="mt-3 text-4xl font-extrabold text-blue-900">{dashboardStats.messagesToday}</p>
                </div>
                <div className="rounded-full bg-blue-500 p-3">
                  <MessageCircle className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>

            {/* This Week */}
            <div className="glass-panel rounded-2xl border border-purple-200 bg-gradient-to-br from-purple-50 to-purple-100 p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-purple-700">This Week</p>
                  <p className="mt-3 text-4xl font-extrabold text-purple-900">{dashboardStats.messagesThisWeek}</p>
                </div>
                <div className="rounded-full bg-purple-500 p-3">
                  <Activity className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="glass-panel rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-lg font-extrabold text-slate-900">⚡ Quick Actions</h2>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('Campaigns')}
                className={`${buttonClass} bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:from-emerald-600 hover:to-emerald-700`}
              >
                <Send className="h-4 w-4" />
                Send Message
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('Templates')}
                className={`${buttonClass} bg-gradient-to-r from-amber-500 to-amber-600 text-white hover:from-amber-600 hover:to-amber-700`}
              >
                <MessageCircle className="h-4 w-4" />
                Templates
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('Instances')}
                className={`${buttonClass} bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700`}
              >
                <QrCode className="h-4 w-4" />
                Connect Number
              </button>
              <button
                type="button"
                onClick={loadPage}
                className={`${buttonClass} border border-slate-200 bg-white text-slate-700 hover:bg-slate-50`}
              >
                <Activity className="h-4 w-4" />
                Reports
              </button>
            </div>
          </div>

          {/* Connected Numbers Section */}
          <div className="grid gap-6 xl:grid-cols-2">
            {/* Connected Instances */}
            <div className="glass-panel rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-slate-900">📱 Connected Numbers</h3>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                  {instances.filter(i => connected(i.status)).length} Connected
                </span>
              </div>
              {instances.filter(i => connected(i.status)).length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
                  No connected numbers yet. Create an instance to get started!
                </div>
              ) : (
                <div className="space-y-3">
                  {instances.filter(i => connected(i.status)).map((instance) => (
                    <div key={instance.id} className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                      <div>
                        <p className="font-bold text-slate-900">{instance.instanceName}</p>
                        <p className="text-xs text-slate-500">Connected {displayDate(instance.updatedAt)}</p>
                      </div>
                      <span className="rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white">
                        Connected
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Campaigns */}
            <div className="glass-panel rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-extrabold text-slate-900">📊 Recent Campaigns</h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('Campaigns')}
                  className="text-xs font-bold text-amber-600 hover:text-amber-700"
                >
                  View All →
                </button>
              </div>
              {campaigns.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
                  No campaigns yet. Start your first campaign!
                </div>
              ) : (
                <div className="space-y-3">
                  {campaigns.slice(0, 3).map((campaign) => (
                    <div key={campaign.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <div className="flex items-start justify-between">
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold text-slate-900">{campaign.name}</p>
                          <p className="text-xs text-slate-500">
                            {campaign.sentCount || 0} of {campaign.totalRecipients} sent
                          </p>
                        </div>
                        <span className={`ml-2 shrink-0 rounded-full px-2 py-1 text-xs font-bold ${
                          campaign.status === 'sent' ? 'bg-emerald-100 text-emerald-700' :
                          campaign.status === 'sending' ? 'bg-amber-100 text-amber-700' :
                          campaign.status === 'queued' ? 'bg-blue-100 text-blue-700' :
                          'bg-rose-100 text-rose-700'
                        }`}>
                          {campaign.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {activeTab === 'Instances' && (
        <section className="space-y-5">
          <form onSubmit={handleCreateInstance} className="glass-panel flex flex-col gap-3 rounded-2xl border border-gold-500/20 p-5 shadow-sm sm:flex-row sm:items-end">
            <label className="flex-1 space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-600">New Evolution instance</span>
              <input
                className={inputClass}
                value={instanceName}
                onChange={(event) => setInstanceName(event.target.value)}
                placeholder="event-announcements"
                pattern="[A-Za-z0-9][A-Za-z0-9._\-]{2,49}"
                required
              />
            </label>
            <button type="submit" disabled={workingId === 'create-instance'} className={`${buttonClass} bg-gold-btn text-white`}>
              {workingId === 'create-instance' ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Create instance
            </button>
          </form>

          {!instances.length ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              No WhatsApp instances yet. Create one, then scan its QR code from WhatsApp Linked Devices.
            </div>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {instances.map((instance) => (
                <article key={instance.id} className="glass-panel rounded-2xl border border-gold-500/20 bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900">{instance.instanceName}</h2>
                      <p className="mt-1 text-xs text-slate-500">Created {displayDate(instance.createdAt)}</p>
                    </div>
                    <span className={`rounded-full border px-3 py-1 text-xs font-bold capitalize ${statusClass(instance.status)}`}>
                      {instance.status}
                    </span>
                  </div>
                  {instance.qrCode && (
                    <div className="my-4 flex flex-col items-center rounded-xl bg-slate-50 p-4">
                      <img src={instance.qrCode} alt={`QR code for ${instance.instanceName}`} className="h-52 w-52 object-contain" />
                      <p className="mt-2 text-center text-xs text-slate-600">Scan with WhatsApp → Linked Devices</p>
                    </div>
                  )}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" onClick={() => handleInstanceAction(instance, 'status')} disabled={workingId === `status-${instance.id}`} className={`${buttonClass} border border-slate-200 bg-white text-slate-700`}>
                      <Activity className="h-4 w-4" /> Check status
                    </button>
                    {!connected(instance.status) && (
                      <button type="button" onClick={() => handleInstanceAction(instance, 'qr')} disabled={workingId === `qr-${instance.id}`} className={`${buttonClass} bg-amber-100 text-amber-900`}>
                        <QrCode className="h-4 w-4" /> Show / refresh QR
                      </button>
                    )}
                    {connected(instance.status) && (
                      <button type="button" onClick={() => handleInstanceAction(instance, 'disconnect')} disabled={workingId === `disconnect-${instance.id}`} className={`${buttonClass} border border-slate-200 bg-white text-slate-700`}>
                        <Unplug className="h-4 w-4" /> Disconnect
                      </button>
                    )}
                    <button type="button" onClick={() => handleInstanceAction(instance, 'delete')} disabled={workingId === `delete-${instance.id}`} className={`${buttonClass} border border-rose-200 bg-white text-rose-700`}>
                      <Trash2 className="h-4 w-4" /> Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'Templates' && (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(300px,0.8fr)]">
          <form onSubmit={handleTemplateSave} className="glass-panel space-y-4 rounded-2xl border border-gold-500/20 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-slate-900">{editingTemplateId ? 'Edit template' : 'Create message template'}</h2>
              {editingTemplateId && (
                <button type="button" onClick={resetTemplateForm} className="text-sm font-bold text-slate-500 hover:text-slate-900">
                  Cancel edit
                </button>
              )}
            </div>
            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-600">Template name</span>
              <input className={inputClass} value={templateDraft.name} maxLength={100} onChange={(event) => setTemplateDraft({ ...templateDraft, name: event.target.value })} required />
            </label>
            
            <div className="space-y-3">
              <label className="block space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-600">Message</span>
                <CKEditorField
                  ref={editorRef}
                  value={templateDraft.message}
                  onChange={(newContent) => setTemplateDraft({ ...templateDraft, message: newContent })}
                  placeholder="Hi {name}, join us for {event}..."
                  height={250}
                />
              </label>
              
              <EditorToolbar 
                onInsert={(text) => {
                  if (editorRef.current?.insertText) {
                    editorRef.current.insertText(text);
                  }
                }}
              />
            </div>
            
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-600">Optional image (WebP)</span>
              <label className={`${buttonClass} cursor-pointer border border-slate-200 bg-white text-slate-700`}>
                <ImagePlus className="h-4 w-4" />
                {uploadingImage ? 'Uploading...' : 'Upload image'}
                <input type="file" accept="image/webp,.webp" className="sr-only" onChange={(event) => handleImageUpload(event, 'template')} disabled={uploadingImage} />
              </label>
              {templateDraft.imageUrl && (
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-2">
                  <img src={templateDraft.imageUrl} alt="Template media preview" className="h-16 w-16 rounded-lg object-cover" />
                  <span className="min-w-0 flex-1 truncate text-xs text-slate-500">{templateDraft.imageUrl}</span>
                  <button type="button" onClick={() => setTemplateDraft({ ...templateDraft, imageUrl: '' })} aria-label="Remove template image" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></button>
                </div>
              )}
            </div>
            
            {/* Live Preview */}
            {templateDraft.message && (
              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-600">Preview (with sample data)</span>
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                  {templateDraft.imageUrl && (
                    <img src={templateDraft.imageUrl} alt="Preview" className="mb-3 max-h-48 rounded-lg" />
                  )}
                  <div 
                    className="whitespace-pre-wrap text-sm text-slate-800"
                    dangerouslySetInnerHTML={{
                      __html: (templateDraft.message || '')
                        .replace(/{name}/gi, '<strong class="text-amber-700">Rajesh Kumar</strong>')
                        .replace(/{phone}/gi, '<strong class="text-amber-700">9876543210</strong>')
                        .replace(/{event}/gi, '<strong class="text-amber-700">Diwali Celebration 2026</strong>')
                        .replace(/{eventDate}/gi, '<strong class="text-amber-700">Nov 1, 2026</strong>')
                        .replace(/{eventLocation}/gi, '<strong class="text-amber-700">Grand Ballroom, Mumbai</strong>')
                    }}
                  />
                </div>
              </div>
            )}
            
            <button type="submit" disabled={workingId === 'save-template' || uploadingImage} className={`${buttonClass} bg-gold-btn text-white`}>
              <Save className="h-4 w-4" /> {editingTemplateId ? 'Update template' : 'Save template'}
            </button>
          </form>

          <section className="space-y-3">
            <h2 className="text-lg font-extrabold text-slate-900">Saved templates</h2>
            {!templates.length && <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">No templates created.</div>}
            {templates.map((template) => (
              <article key={template.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900">{template.name}</h3>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{template.message || 'Image only'}</p>
                    {template.imageUrl && <img src={template.imageUrl} alt="" className="mt-3 h-24 w-24 rounded-xl object-cover" />}
                  </div>
                  <div className="flex shrink-0 gap-1">
                    <button type="button" onClick={() => editTemplate(template)} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50">Edit</button>
                    <button type="button" onClick={async () => {
                      if (!window.confirm(`Delete template "${template.name}"?`)) return;
                      try {
                        await deleteWhatsappTemplate(template.id);
                        await loadTemplates();
                        toast.success('Template deleted.');
                      } catch (error) {
                        toast.error(errorText(error));
                      }
                    }} className="rounded-lg border border-rose-200 px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50">Delete</button>
                  </div>
                </div>
              </article>
            ))}
          </section>
        </div>
      )}

      {activeTab === 'Campaigns' && (
        <div className="space-y-6">
          <form onSubmit={handleCampaignSubmit} className="glass-panel space-y-4 rounded-2xl border border-gold-500/20 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Send className="h-5 w-5 text-amber-700" />
              <h2 className="text-lg font-extrabold text-slate-900">Create WhatsApp campaign</h2>
            </div>
            <p className="text-sm text-slate-600">Choose event-interest users or import contacts who explicitly opted in to WhatsApp messages.</p>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-600">Audience source</span>
                <select
                  className={inputClass}
                  value={campaignDraft.audienceType}
                  onChange={(event) => {
                    setCampaignDraft({ ...campaignDraft, audienceType: event.target.value });
                    setCsvConsentConfirmed(false);
                  }}
                >
                  <option value="event">Users interested in an event</option>
                  <option value="csv">Upload opted-in CSV contacts</option>
                </select>
              </label>
              <label className="space-y-1.5">
                {campaignDraft.audienceType === 'event' ? (
                  <>
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-600">Event</span>
                    <select className={inputClass} value={campaignDraft.eventId} onChange={(event) => setCampaignDraft({ ...campaignDraft, eventId: event.target.value })} required>
                      <option value="">Select an event</option>
                      {events.map((item) => <option key={item.id} value={item.id}>{item.title} · {displayDate(item.eventDate)}</option>)}
                    </select>
                  </>
                ) : (
                  <>
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-600">Contact CSV (max 2 MB)</span>
                    <label className={`${buttonClass} cursor-pointer border border-slate-200 bg-white text-slate-700`}>
                      <FileSpreadsheet className="h-4 w-4" />
                      {uploadingCsv ? 'Reading contacts...' : 'Choose CSV and preview'}
                      <input type="file" accept=".csv,text/csv" className="sr-only" onChange={handleCsvUpload} disabled={uploadingCsv} />
                    </label>
                  </>
                )}
              </label>
              <label className="space-y-1.5">
                <span className="text-xs font-bold uppercase tracking-wide text-slate-600">Connected WhatsApp instance</span>
                <select className={inputClass} value={campaignDraft.instanceId} onChange={(event) => setCampaignDraft({ ...campaignDraft, instanceId: event.target.value })} required>
                  <option value="">Select an instance</option>
                  {instances.map((item) => <option key={item.id} value={item.id} disabled={!connected(item.status)}>{item.instanceName} · {item.status}</option>)}
                </select>
              </label>
            </div>
            {campaignDraft.audienceType === 'csv' && (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-xs text-slate-600">
                  Required columns: <code>phone</code> (or <code>whatsapp_number</code>) and <code>consent</code> (or <code>whatsapp_opt_in</code>). Only yes/true/1 values are included.
                </p>
                {csvPreview && (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold text-slate-700">
                    <span>{csvPreview.total} opted-in valid contacts</span>
                    <span>{csvPreview.optedOutCount} not opted in</span>
                    <span>{csvPreview.invalidCount} invalid phone(s)</span>
                    <span>{csvPreview.duplicateCount} duplicate(s) removed</span>
                    <span>Maximum 5,000 contacts per campaign</span>
                  </div>
                )}
                <label className="flex items-start gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    className="mt-1 accent-amber-600"
                    checked={csvConsentConfirmed}
                    onChange={(event) => setCsvConsentConfirmed(event.target.checked)}
                    disabled={!csvPreview?.total}
                  />
                  <span>I confirm these contacts explicitly opted in to receive WhatsApp messages.</span>
                </label>
              </div>
            )}
            {(campaignDraft.audienceType === 'event' ? audience : csvPreview) && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900">
                <Users className="h-4 w-4 shrink-0" />
                {campaignDraft.audienceType === 'event'
                  ? `${audience.total} unique WhatsApp ${audience.total === 1 ? 'number' : 'numbers'} for interested users${audience.invalidCount > 0 ? ` · ${audience.invalidCount} invalid record(s) will be marked failed` : ''}`
                  : `${csvPreview.total} unique opted-in WhatsApp ${csvPreview.total === 1 ? 'number' : 'numbers'}`}
              </div>
            )}
            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-600">Use saved template (optional)</span>
              <select className={inputClass} value={campaignDraft.templateId} onChange={(event) => handleCampaignTemplateChange(event.target.value)}>
                <option value="">Write a custom message</option>
                {templates.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-600">Campaign name</span>
              <input className={inputClass} value={campaignDraft.name} maxLength={150} onChange={(event) => setCampaignDraft({ ...campaignDraft, name: event.target.value })} placeholder="Event reminder - December" required />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-600">Message text / image caption</span>
              <textarea className={`${inputClass} min-h-28 resize-y`} value={campaignDraft.message} maxLength={4000} onChange={(event) => setCampaignDraft({ ...campaignDraft, message: event.target.value })} placeholder="Hi {name}, we look forward to seeing you at {event}!" />
            </label>
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-600">Optional campaign attachment</span>
              <div className="flex flex-wrap gap-2">
                <label className={`${buttonClass} cursor-pointer border border-slate-200 bg-white text-slate-700`}>
                  <ImagePlus className="h-4 w-4" />
                  {uploadingImage ? 'Uploading...' : 'Upload WebP image'}
                  <input type="file" accept="image/webp,.webp" className="sr-only" onChange={(event) => handleImageUpload(event, 'campaign')} disabled={uploadingImage} />
                </label>
                <label className={`${buttonClass} cursor-pointer border border-slate-200 bg-white text-slate-700`}>
                  <FileText className="h-4 w-4" />
                  {uploadingImage ? 'Uploading...' : 'Upload PDF'}
                  <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={handleDocumentUpload} disabled={uploadingImage} />
                </label>
              </div>
              {campaignDraft.imageUrl && (
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-2">
                  <img src={campaignDraft.imageUrl} alt="Campaign media preview" className="h-16 w-16 rounded-lg object-cover" />
                  <span className="min-w-0 flex-1 truncate text-xs text-slate-500">{campaignDraft.imageUrl}</span>
                  <button type="button" onClick={() => setCampaignDraft({ ...campaignDraft, imageUrl: '' })} aria-label="Remove campaign image" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></button>
                </div>
              )}
              {campaignDraft.documentUrl && (
                <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-2">
                  <FileText className="h-8 w-8 shrink-0 text-rose-700" />
                  <span className="min-w-0 flex-1 truncate text-sm text-slate-700">{campaignDraft.mediaFileName}</span>
                  <button
                    type="button"
                    onClick={() => setCampaignDraft({ ...campaignDraft, documentUrl: '', mediaFileName: '' })}
                    aria-label="Remove campaign PDF"
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
              <p className="text-xs text-slate-500">Variables: {'{name}'}, {'{phone}'}, {'{event}'}. Attach a WebP image, PDF, or send text-only.</p>
            </div>
            <button
              type="submit"
              disabled={
                workingId === 'send-campaign'
                || !(campaignDraft.audienceType === 'csv' ? csvPreview?.total : audience?.total)
                || (campaignDraft.audienceType === 'csv' && csvPreview?.total > 5000)
                || (campaignDraft.audienceType === 'csv' && !csvConsentConfirmed)
              }
              className={`${buttonClass} bg-gold-btn text-white`}
            >
              {workingId === 'send-campaign' ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Queue campaign
            </button>
          </form>

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-slate-900">Campaign history</h2>
              <button type="button" onClick={() => loadCampaigns().catch((error) => toast.error(errorText(error)))} className="rounded-lg p-2 text-slate-600 hover:bg-slate-100" title="Refresh campaigns"><RefreshCw className="h-4 w-4" /></button>
            </div>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr><th className="px-4 py-3">Campaign / event</th><th className="px-4 py-3">State</th><th className="px-4 py-3">Delivery</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Report</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {campaigns.map((campaign) => (
                    <tr key={campaign.id}>
                      <td className="px-4 py-3"><p className="font-bold text-slate-900">{campaign.name}</p><p className="mt-0.5 text-xs text-slate-500">{campaign.eventTitle}</p></td>
                      <td className="px-4 py-3"><span className={`rounded-full border px-2.5 py-1 text-xs font-bold capitalize ${statusClass(campaign.status)}`}>{campaign.status}</span></td>
                      <td className="px-4 py-3 text-slate-700">{campaign.sentCount}/{campaign.totalRecipients} sent · {campaign.failedCount} failed</td>
                      <td className="px-4 py-3 text-slate-500">{displayDate(campaign.createdAt)}</td>
                      <td className="px-4 py-3"><button type="button" onClick={() => openReport(campaign.id)} className="font-bold text-amber-800 hover:underline">View</button></td>
                    </tr>
                  ))}
                  {!campaigns.length && <tr><td colSpan="5" className="px-4 py-8 text-center text-slate-500">No campaigns created yet.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* Send Messages Tab - Manual + CSV Options */}
      {activeTab === 'Send Messages' && (
        <section className="space-y-5">
          <div className="glass-panel rounded-2xl border border-gold-500/20 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <Send className="h-6 w-6 text-amber-700" />
              <div>
                <h2 className="text-xl font-extrabold text-slate-900">Send WhatsApp Messages</h2>
                <p className="mt-1 text-sm text-slate-600">Send to single number or bulk via CSV</p>
              </div>
            </div>

            {/* Sub-tabs: Single Message vs Bulk CSV */}
            <div className="mb-6 flex gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2">
              <button
                type="button"
                onClick={() => setCampaignDraft({ ...campaignDraft, audienceType: 'manual', eventId: '', name: '' })}
                className={`flex-1 rounded-lg px-4 py-3 text-sm font-bold transition ${
                  campaignDraft.audienceType === 'manual'
                    ? 'bg-white text-amber-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Users className="mx-auto mb-1 h-5 w-5" />
                Single Message
              </button>
              <button
                type="button"
                onClick={() => {
                  setCampaignDraft({ ...campaignDraft, audienceType: 'csv', eventId: '', name: '' });
                  setCsvPreview(null);
                  setCsvConsentConfirmed(false);
                }}
                className={`flex-1 rounded-lg px-4 py-3 text-sm font-bold transition ${
                  campaignDraft.audienceType === 'csv'
                    ? 'bg-white text-amber-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileSpreadsheet className="mx-auto mb-1 h-5 w-5" />
                Bulk CSV Campaign
              </button>
            </div>

            {/* Single Message Form */}
            {campaignDraft.audienceType === 'manual' && (
              <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
                <div className="space-y-5">
                  {/* Step 1: WhatsApp Instance */}
                  <div className="rounded-xl border-2 border-purple-200 bg-purple-50/50 p-5">
                    <label className="block space-y-2">
                      <span className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-purple-900">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-600 text-xs font-bold text-white">1</span>
                        Choose WhatsApp Instance
                      </span>
                      <select 
                        className={inputClass}
                        value={campaignDraft.instanceId}
                        onChange={(event) => setCampaignDraft({ ...campaignDraft, instanceId: event.target.value })}
                        required
                      >
                        <option value="">Select connected number</option>
                        {instances.filter(i => connected(i.status)).map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.instanceName} - Connected
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {/* Step 2: Phone Number */}
                  <div className="rounded-xl border-2 border-green-200 bg-green-50/50 p-5">
                    <label className="block space-y-2">
                      <span className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-green-900">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-600 text-xs font-bold text-white">2</span>
                        WhatsApp Number
                      </span>
                      <div className="flex gap-2">
                        <span className="flex items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-600">+91</span>
                        <input
                          type="tel"
                          className={inputClass}
                          value={campaignDraft.eventId}
                          onChange={(event) => {
                            const value = event.target.value.replace(/\D/g, '').slice(0, 10);
                            setCampaignDraft({ ...campaignDraft, eventId: value });
                          }}
                          placeholder="9820595029"
                          maxLength={10}
                          pattern="[0-9]{10}"
                          required
                        />
                      </div>
                      <p className="text-xs text-green-700">Enter 10-digit mobile number</p>
                    </label>
                  </div>

                  {/* Step 3: Template */}
                  <div className="rounded-xl border-2 border-blue-200 bg-blue-50/50 p-5">
                    <label className="block space-y-2">
                      <span className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-blue-900">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">3</span>
                        Template (Optional)
                      </span>
                      <select 
                        className={inputClass}
                        value={campaignDraft.templateId}
                        onChange={(event) => handleCampaignTemplateChange(event.target.value)}
                      >
                        <option value="">Type custom message</option>
                        {templates.map((item) => (
                          <option key={item.id} value={item.id}>{item.name}</option>
                        ))}
                      </select>
                    </label>
                  </div>

                  {/* Step 4: Message */}
                  <div className="rounded-xl border-2 border-amber-200 bg-amber-50/50 p-5">
                    <label className="block space-y-2">
                      <span className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-amber-900">
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-600 text-xs font-bold text-white">4</span>
                        Message Text
                      </span>
                      <textarea
                        id="manual_message_textarea"
                        className={`${inputClass} min-h-40`}
                        value={campaignDraft.message}
                        onChange={(event) => setCampaignDraft({ ...campaignDraft, message: event.target.value })}
                        placeholder="Type your message..."
                        maxLength={4000}
                        required
                      />
                      
                      {/* Quick Emoji Toolbar */}
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-amber-900">Quick Emojis:</span>
                        {['😊', '🎉', '❤️', '👍', '🔥', '✨', '🎊', '💐', '🎁', '🌟'].map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => {
                              const textarea = document.getElementById('manual_message_textarea');
                              const start = textarea.selectionStart;
                              const end = textarea.selectionEnd;
                              const text = campaignDraft.message;
                              const newText = text.substring(0, start) + emoji + text.substring(end);
                              setCampaignDraft({ ...campaignDraft, message: newText });
                              setTimeout(() => {
                                textarea.focus();
                                textarea.setSelectionRange(start + emoji.length, start + emoji.length);
                              }, 0);
                            }}
                            className="rounded px-2 py-1 text-lg hover:bg-amber-100"
                            title={`Insert ${emoji}`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                      
                      <div className="flex justify-between text-xs">
                        <span className="text-amber-700">💡 Variables: <code>{'{name}'}</code> <code>{'{phone}'}</code></span>
                        <span className="font-semibold text-slate-600">{campaignDraft.message.length}/4000</span>
                      </div>
                    </label>
                    
                    {/* Media Upload Buttons */}
                    <div className="mt-3 space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wide text-amber-900">Attach Media (Optional)</span>
                      <div className="flex flex-wrap gap-2">
                        <label className={`${buttonClass} cursor-pointer border border-amber-300 bg-white text-amber-900`}>
                          <ImagePlus className="h-4 w-4" />
                          {uploadingImage ? 'Uploading...' : 'Upload Image'}
                          <input 
                            type="file" 
                            accept="image/webp,image/jpeg,image/jpg,image/png,.webp,.jpg,.jpeg,.png" 
                            className="sr-only" 
                            onChange={(event) => handleImageUpload(event, 'manual')}
                            disabled={uploadingImage}
                          />
                        </label>
                        <label className={`${buttonClass} cursor-pointer border border-amber-300 bg-white text-amber-900`}>
                          <FileText className="h-4 w-4" />
                          {uploadingImage ? 'Uploading...' : 'Upload PDF'}
                          <input 
                            type="file" 
                            accept="application/pdf,.pdf" 
                            className="sr-only" 
                            onChange={handleDocumentUpload}
                            disabled={uploadingImage}
                          />
                        </label>
                      </div>
                      <p className="text-xs text-slate-600">
                        Images: JPG, PNG, WebP (max 10MB) · Documents: PDF (max 10MB)
                      </p>
                    </div>
                    
                    {campaignDraft.imageUrl && (
                      <div className="mt-3 flex items-start gap-3 rounded-lg border border-amber-300 bg-white p-3">
                        <img 
                          src={campaignDraft.imageUrl} 
                          alt="Preview" 
                          className="h-20 w-20 rounded-lg object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="80"%3E%3Crect fill="%23ddd" width="80" height="80"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23999" font-size="12"%3EImage%3C/text%3E%3C/svg%3E';
                          }}
                        />
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-slate-700">Image attached</p>
                          <p className="mt-1 truncate text-xs text-slate-500">{campaignDraft.imageUrl}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCampaignDraft({ ...campaignDraft, imageUrl: '', documentUrl: '', mediaFileName: '' })}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                    
                    {campaignDraft.documentUrl && (
                      <div className="mt-3 flex items-start gap-3 rounded-lg border border-amber-300 bg-white p-3">
                        <FileText className="h-12 w-12 shrink-0 text-rose-700" />
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-slate-700">PDF attached</p>
                          <p className="mt-1 truncate text-xs text-slate-500">{campaignDraft.mediaFileName}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setCampaignDraft({ ...campaignDraft, imageUrl: '', documentUrl: '', mediaFileName: '' })}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Send Button */}
                  <button
                    type="button"
                    onClick={async () => {
                      const phoneNumber = campaignDraft.eventId;
                      if (!phoneNumber || phoneNumber.length !== 10) {
                        toast.error('Enter valid 10-digit phone number');
                        return;
                      }
                      if (!campaignDraft.message.trim() && !campaignDraft.imageUrl && !campaignDraft.documentUrl) {
                        toast.error('Message or media is required');
                        return;
                      }
                      if (!campaignDraft.instanceId) {
                        toast.error('Select WhatsApp instance');
                        return;
                      }
                      
                      const confirmed = window.confirm(`Send to +91 ${phoneNumber}?`);
                      if (!confirmed) return;

                      setWorkingId('send-manual');
                      try {
                        const payload = {
                          audienceType: 'manual',
                          phoneNumber: `91${phoneNumber}`,
                          instanceId: campaignDraft.instanceId,
                          name: `Manual message to ${phoneNumber}`,
                          message: campaignDraft.message,
                          mediaUrl: campaignDraft.documentUrl || campaignDraft.imageUrl || '',
                          mediaType: campaignDraft.documentUrl ? 'document' : campaignDraft.imageUrl ? 'image' : 'none',
                          mediaFileName: campaignDraft.mediaFileName || null
                        };
                        
                        const response = await createWhatsappCampaign(payload);
                        toast.success(`Message sent to +91 ${phoneNumber}! Campaign #${response.data.id}`);
                        
                        setCampaignDraft({
                          ...campaignDraft,
                          eventId: '',
                          message: '',
                          imageUrl: '',
                          documentUrl: '',
                          mediaFileName: '',
                          templateId: ''
                        });
                        
                        setActiveTab('Campaigns');
                      } catch (error) {
                        toast.error(errorText(error));
                      } finally {
                        setWorkingId(null);
                      }
                    }}
                    disabled={
                      workingId === 'send-manual' 
                      || !campaignDraft.instanceId
                      || !campaignDraft.eventId 
                      || campaignDraft.eventId.length !== 10
                      || (!campaignDraft.message.trim() && !campaignDraft.imageUrl && !campaignDraft.documentUrl)
                    }
                    className={`${buttonClass} w-full bg-gradient-to-r from-emerald-600 to-green-600 py-4 text-lg font-bold text-white shadow-lg hover:from-emerald-700 hover:to-green-700 disabled:from-slate-300 disabled:to-slate-400`}
                  >
                    {workingId === 'send-manual' ? (
                      <><LoaderCircle className="h-5 w-5 animate-spin" /> Sending...</>
                    ) : (
                      <><Send className="h-5 w-5" /> Send Message Now</>
                    )}
                  </button>
                </div>

                {/* Right Sidebar: Preview */}
                <div className="space-y-4">
                  <div className="glass-panel rounded-2xl border border-slate-200 bg-white p-5">
                    <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-600">Preview</h3>
                    <div className="rounded-xl bg-gradient-to-b from-slate-100 to-slate-50 p-4">
                      <div className="rounded-lg border border-green-200 bg-white p-4 shadow-sm">
                        {(campaignDraft.imageUrl || campaignDraft.documentUrl) && (
                          <div className="mb-3">
                            {campaignDraft.imageUrl && (
                              <img 
                                src={campaignDraft.imageUrl} 
                                alt="Preview" 
                                className="max-h-40 w-full rounded-lg object-cover"
                                onError={(e) => {
                                  console.log('Image load error:', campaignDraft.imageUrl);
                                  e.target.style.display = 'none';
                                }}
                              />
                            )}
                            {campaignDraft.documentUrl && (
                              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3">
                                <FileText className="h-8 w-8 text-rose-700" />
                                <span className="text-sm font-semibold text-slate-700">
                                  {campaignDraft.mediaFileName || 'Document.pdf'}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                        <p className="whitespace-pre-wrap text-sm text-slate-800">
                          {campaignDraft.message || 'Your message will appear here...'}
                        </p>
                        <div className="mt-2 flex items-center justify-end gap-1 text-xs text-slate-400">
                          <span>12:34 PM</span>
                          <svg className="h-4 w-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/>
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>

                  {campaignDraft.eventId && campaignDraft.eventId.length === 10 && (
                    <div className="glass-panel rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                      <p className="text-sm font-bold text-emerald-900">
                        📲 Sending to: <span className="font-mono">+91 {campaignDraft.eventId}</span>
                      </p>
                    </div>
                  )}
                  
                  <div className="glass-panel rounded-2xl border border-blue-200 bg-blue-50 p-5">
                    <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-blue-900">📱 Tips</h3>
                    <ul className="space-y-2 text-sm text-blue-800">
                      <li>✓ Click emojis to insert</li>
                      <li>✓ Upload images or PDFs</li>
                      <li>✓ Max 4000 characters</li>
                      <li>✓ Instant delivery</li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Bulk CSV Campaign Form */}
            {campaignDraft.audienceType === 'csv' && (
              <form onSubmit={handleCampaignSubmit} className="space-y-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <label className="space-y-2">
                    <span className="text-sm font-bold uppercase tracking-wide text-slate-700">WhatsApp Instance</span>
                    <select className={inputClass} value={campaignDraft.instanceId} onChange={(event) => setCampaignDraft({ ...campaignDraft, instanceId: event.target.value })} required>
                      <option value="">Select connected number</option>
                      {instances.filter(i => connected(i.status)).map((item) => (
                        <option key={item.id} value={item.id}>{item.instanceName} - Connected</option>
                      ))}
                    </select>
                  </label>
                  <label className="space-y-2">
                    <span className="text-sm font-bold uppercase tracking-wide text-slate-700">Template</span>
                    <select className={inputClass} value={campaignDraft.templateId} onChange={(event) => handleCampaignTemplateChange(event.target.value)}>
                      <option value="">Select template (optional)</option>
                      {templates.map((item) => (
                        <option key={item.id} value={item.id}>{item.name}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block space-y-2">
                  <span className="text-sm font-bold uppercase tracking-wide text-slate-700">Campaign Name</span>
                  <input className={inputClass} value={campaignDraft.name} onChange={(event) => setCampaignDraft({ ...campaignDraft, name: event.target.value })} placeholder="e.g., December Event Promo" required />
                </label>

                <label className="block space-y-2">
                  <span className="text-sm font-bold uppercase tracking-wide text-slate-700">Message</span>
                  <textarea className={`${inputClass} min-h-32`} value={campaignDraft.message} onChange={(event) => setCampaignDraft({ ...campaignDraft, message: event.target.value })} placeholder="Type message..." maxLength={4000} />
                  <p className="text-xs text-slate-600">Use <code>{'{name}'}</code> <code>{'{phone}'}</code> for personalization</p>
                </label>

                <div className="rounded-xl border-2 border-blue-200 bg-blue-50 p-5">
                  <label className="block space-y-2">
                    <span className="text-sm font-bold uppercase tracking-wide text-blue-900">📄 Upload CSV File</span>
                    <label className={`${buttonClass} cursor-pointer border border-blue-300 bg-white text-blue-900`}>
                      <FileSpreadsheet className="h-4 w-4" />
                      {uploadingCsv ? 'Reading...' : csvPreview ? `✓ ${csvPreview.total} contacts` : 'Choose CSV'}
                      <input type="file" accept=".csv" className="sr-only" onChange={handleCsvUpload} disabled={uploadingCsv} />
                    </label>
                    <p className="text-xs text-blue-800">
                      Required columns: <code>phone</code>, <code>consent</code> (yes/true/1). Max 2MB.
                    </p>
                  </label>

                  {csvPreview && (
                    <div className="mt-3 space-y-3">
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-blue-900">
                        <span>✓ {csvPreview.total} valid</span>
                        <span>✗ {csvPreview.optedOutCount} not opted in</span>
                        <span>⚠ {csvPreview.invalidCount} invalid</span>
                        <span>🔁 {csvPreview.duplicateCount} duplicates removed</span>
                      </div>
                      <label className="flex items-start gap-2 text-sm text-blue-900">
                        <input
                          type="checkbox"
                          className="mt-1 accent-blue-600"
                          checked={csvConsentConfirmed}
                          onChange={(event) => setCsvConsentConfirmed(event.target.checked)}
                          disabled={!csvPreview.total}
                        />
                        <span>I confirm all contacts explicitly opted in to WhatsApp messages.</span>
                      </label>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={
                    workingId === 'send-campaign'
                    || !csvPreview?.total
                    || !csvConsentConfirmed
                    || csvPreview.total > 5000
                  }
                  className={`${buttonClass} w-full bg-gradient-to-r from-blue-600 to-indigo-600 py-4 text-lg font-bold text-white shadow-lg hover:from-blue-700 hover:to-indigo-700 disabled:from-slate-300 disabled:to-slate-400`}
                >
                  {workingId === 'send-campaign' ? (
                    <><LoaderCircle className="h-5 w-5 animate-spin" /> Queueing...</>
                  ) : (
                    <><Send className="h-5 w-5" /> Queue Campaign ({csvPreview?.total || 0} contacts)</>
                  )}
                </button>
              </form>
            )}
          </div>
        </section>
      )}

      {report && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={() => setReport(null)}>
          <section className="max-h-[85vh] w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl" onClick={(event) => event.stopPropagation()}>
            <header className="flex items-center justify-between border-b border-slate-200 p-5">
              <div>
                <h2 className="font-extrabold text-slate-900">{report.name}</h2>
                <p className="mt-1 text-xs text-slate-500">{report.eventTitle} · {report.sentCount} sent · {report.failedCount} failed</p>
              </div>
              <button type="button" onClick={() => setReport(null)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Close report"><X className="h-5 w-5" /></button>
            </header>
            <div className="max-h-[65vh] overflow-auto">
              <table className="w-full text-left text-sm">
                <thead className="sticky top-0 bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Recipient</th><th className="px-4 py-3">Phone</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Details</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {report.recipients.map((recipient, index) => (
                    <tr key={`${recipient.phone}-${index}`}>
                      <td className="px-4 py-3 font-semibold">{recipient.name || '—'}</td>
                      <td className="px-4 py-3 font-mono text-xs">{recipient.phone}</td>
                      <td className="px-4 py-3 capitalize">{recipient.status}</td>
                      <td className="max-w-xs px-4 py-3 text-xs text-rose-700">{recipient.error || recipient.messageId || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
