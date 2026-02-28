import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ArrowRight, 
  Mail, 
  Sparkles, 
  Zap, 
  Globe, 
  Cpu, 
  ChevronRight,
  Menu,
  X,
  CheckCircle2,
  MessageCircle,
  Plus,
  FileText,
  Trash2,
  Upload,
  TrendingUp,
  QrCode,
  Users
} from 'lucide-react';
import { cn } from './lib/utils';
import { QRCodeSVG } from 'qrcode.react';
import { getNewsletterSummary, getTopTrendingNews } from './services/gemini';

interface Issue {
  id: number;
  title: string;
  date: string;
  excerpt: string;
  pdf_url: string;
  tags: string[];
}

const Navbar = ({ onAdminClick }: { onAdminClick: () => void }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4",
      isScrolled ? "bg-white/80 backdrop-blur-md border-bottom border-zinc-200 py-3" : "bg-transparent"
    )}>
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={onAdminClick}>
          <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
            <Zap className="text-white w-5 h-5" />
          </div>
          <span className="font-serif text-xl font-bold tracking-tight">The Secret</span>
        </div>

        <div className="hidden md:flex items-center gap-8">
          <a href="#features" className="text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors">Features</a>
          <a href="#archive" className="text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors">Archive</a>
          <a href="#about" className="text-sm font-medium text-zinc-600 hover:text-zinc-900 transition-colors">About</a>
          <a href="#subscribe-section" className="bg-zinc-900 text-white px-5 py-2 rounded-full text-sm font-medium hover:bg-zinc-800 transition-all">
            Subscribe
          </a>
        </div>

        <button className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="absolute top-full left-0 right-0 bg-white border-b border-zinc-200 p-6 flex flex-col gap-4 md:hidden shadow-xl"
          >
            <a href="#features" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium">Features</a>
            <a href="#archive" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium">Archive</a>
            <a href="#about" onClick={() => setMobileMenuOpen(false)} className="text-lg font-medium">About</a>
            <a 
              href="#subscribe-section" 
              onClick={() => setMobileMenuOpen(false)}
              className="bg-zinc-900 text-white w-full py-3 rounded-xl font-medium text-center"
            >
              Subscribe Free
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const AdminDashboard = ({ issues, onIssueAdded, onClose }: { issues: Issue[], onIssueAdded: () => void, onClose: () => void }) => {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [tags, setTags] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [subscribers, setSubscribers] = useState<{id: number, email: string, created_at: string}[]>([]);
  const [emailStatus, setEmailStatus] = useState<{configured: boolean, user: string | null, adminEmail: string} | null>(null);

  useEffect(() => {
    const fetchSubscribers = async () => {
      try {
        const response = await fetch('/api/subscribers');
        const data = await response.json();
        setSubscribers(data);
      } catch (error) {
        console.error("Failed to fetch subscribers:", error);
      }
    };
    const fetchEmailStatus = async () => {
      try {
        const response = await fetch('/api/admin/email-status');
        const data = await response.json();
        setEmailStatus(data);
      } catch (error) {
        console.error("Failed to fetch email status:", error);
      }
    };
    fetchSubscribers();
    fetchEmailStatus();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return alert("Please select a PDF file");

    setIsUploading(true);
    const formData = new FormData();
    formData.append('title', title);
    formData.append('date', date);
    formData.append('excerpt', excerpt);
    formData.append('tags', tags);
    formData.append('pdf', file);

    try {
      const response = await fetch('/api/issues', {
        method: 'POST',
        body: formData,
      });
      if (response.ok) {
        onIssueAdded();
        setTitle('');
        setDate('');
        setExcerpt('');
        setTags('');
        setFile(null);
        alert("Issue uploaded successfully!");
      } else {
        alert("Upload failed");
      }
    } catch (error) {
      console.error(error);
      alert("Error uploading issue");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-white overflow-y-auto p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <h2 className="text-3xl font-serif font-bold">Admin Dashboard</h2>
          <button onClick={onClose} className="p-2 hover:bg-zinc-100 rounded-full transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5" /> Add New Issue
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold mb-2">Title</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full p-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/5"
                  placeholder="e.g. The Rise of Agentic Workflows"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">Date</label>
                <input 
                  type="text" 
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full p-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/5"
                  placeholder="e.g. Feb 24, 2026"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">Excerpt</label>
                <textarea 
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  className="w-full p-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/5 min-h-[100px]"
                  placeholder="Brief summary of the issue..."
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">Tags (comma separated)</label>
                <input 
                  type="text" 
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  className="w-full p-3 rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/5"
                  placeholder="e.g. Agents, SaaS, AI"
                />
              </div>
              <div>
                <label className="block text-sm font-bold mb-2">PDF File</label>
                <div className="relative border-2 border-dashed border-zinc-200 rounded-2xl p-8 text-center hover:border-zinc-400 transition-colors">
                  <input 
                    type="file" 
                    accept="application/pdf"
                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Upload className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
                  <p className="text-sm text-zinc-500">
                    {file ? file.name : "Click or drag PDF here to upload"}
                  </p>
                </div>
              </div>
              <button 
                type="submit" 
                disabled={isUploading}
                className="w-full bg-zinc-900 text-white py-4 rounded-2xl font-bold hover:bg-zinc-800 transition-all disabled:opacity-50"
              >
                {isUploading ? "Uploading..." : "Publish Issue"}
              </button>
            </form>
          </div>

          <div>
            <div className="mb-12 p-6 rounded-3xl bg-zinc-50 border border-zinc-100">
              <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-4 flex items-center gap-2">
                <Mail className="w-4 h-4" /> Email Service Status
              </h3>
              {emailStatus ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-600">Configuration:</span>
                    {emailStatus.configured ? (
                      <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Active
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-md flex items-center gap-1">
                        <X className="w-3 h-3" /> Not Configured
                      </span>
                    )}
                  </div>
                  {emailStatus.configured && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-zinc-600">Sending from:</span>
                      <span className="text-xs font-mono text-zinc-500">{emailStatus.user}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-zinc-600">Admin Alerts to:</span>
                    <span className="text-xs font-mono text-zinc-500">{emailStatus.adminEmail}</span>
                  </div>
                  {!emailStatus.configured && (
                    <p className="text-[10px] text-zinc-400 mt-4 leading-relaxed">
                      To enable welcome emails, you must set <code className="bg-zinc-100 px-1 rounded">SMTP_USER</code> and <code className="bg-zinc-100 px-1 rounded">SMTP_PASS</code> in the platform environment variables.
                    </p>
                  )}
                </div>
              ) : (
                <div className="animate-pulse h-20 bg-zinc-100 rounded-xl" />
              )}
            </div>

            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <FileText className="w-5 h-5" /> Existing Issues
            </h3>
            <div className="space-y-4 mb-12">
              {issues.map((issue) => (
                <div key={issue.id} className="p-4 rounded-2xl border border-zinc-100 flex items-center justify-between group">
                  <div>
                    <div className="font-bold">{issue.title}</div>
                    <div className="text-xs text-zinc-400">{issue.date}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <a href={issue.pdf_url} target="_blank" rel="noopener noreferrer" className="p-2 hover:bg-zinc-100 rounded-lg transition-colors">
                      <FileText className="w-4 h-4 text-zinc-400" />
                    </a>
                    <button 
                      onClick={async () => {
                        if (confirm("Delete this issue?")) {
                          const res = await fetch(`/api/issues/${issue.id}`, { method: 'DELETE' });
                          if (res.ok) onIssueAdded();
                        }
                      }}
                      className="p-2 hover:bg-red-50 rounded-lg transition-colors group/del"
                    >
                      <Trash2 className="w-4 h-4 text-zinc-400 group-hover/del:text-red-500" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Users className="w-5 h-5" /> Newsletter Subscribers
            </h3>
            <div className="space-y-2">
              {subscribers.length === 0 ? (
                <p className="text-sm text-zinc-400">No subscribers yet.</p>
              ) : (
                subscribers.map((sub) => (
                  <div key={sub.id} className="p-3 rounded-xl bg-zinc-50 border border-zinc-100 flex justify-between items-center">
                    <span className="text-sm font-medium">{sub.email}</span>
                    <span className="text-[10px] text-zinc-400 uppercase font-bold">{new Date(sub.created_at).toLocaleDateString()}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const QRModal = ({ isOpen, onClose, value }: { isOpen: boolean, onClose: () => void, value: string }) => (
  <AnimatePresence>
    {isOpen && (
      <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative bg-white p-8 rounded-[32px] shadow-2xl max-w-sm w-full text-center"
        >
          <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-zinc-100 rounded-full transition-colors">
            <X className="w-5 h-5" />
          </button>
          <h3 className="text-2xl font-serif font-bold mb-2">Scan to Subscribe</h3>
          <p className="text-sm text-zinc-500 mb-8">Open your camera or WhatsApp scanner to connect instantly.</p>
          <div className="bg-zinc-50 p-6 rounded-2xl inline-block mb-8 border border-zinc-100">
            <QRCodeSVG value={value} size={200} />
          </div>
          <div className="text-xs text-zinc-400 font-bold uppercase tracking-widest">
            The Secret WhatsApp
          </div>
        </motion.div>
      </div>
    )}
  </AnimatePresence>
);

const FeatureCard = ({ icon: Icon, title, description, delay }: { icon: any, title: string, description: string, delay: number }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ delay }}
    className="p-8 rounded-3xl bg-white border border-zinc-100 shadow-sm hover:shadow-md transition-shadow group"
  >
    <div className="w-12 h-12 rounded-2xl bg-zinc-50 flex items-center justify-center mb-6 group-hover:bg-zinc-900 transition-colors">
      <Icon className="w-6 h-6 text-zinc-600 group-hover:text-white transition-colors" />
    </div>
    <h3 className="text-xl font-serif font-bold mb-3">{title}</h3>
    <p className="text-zinc-500 leading-relaxed">{description}</p>
  </motion.div>
);

export default function App() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [aiSources, setAiSources] = useState<{uri: string, title: string}[]>([]);
  const [loadingInsight, setLoadingInsight] = useState(true);
  const [trendingNews, setTrendingNews] = useState<{title: string, description: string, url?: string, source?: string}[]>([]);
  const [loadingTrending, setLoadingTrending] = useState(true);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminClickCount, setAdminClickCount] = useState(0);
  const [showQR, setShowQR] = useState(false);

  const whatsappUrl = "https://wa.me/9462550151?text=I%20want%20to%20subscribe%20to%20Neural%20Pulse";

  const fetchIssues = async () => {
    try {
      const response = await fetch('/api/issues');
      const data = await response.json();
      setIssues(data);
    } catch (error) {
      console.error("Failed to fetch issues:", error);
    }
  };

  useEffect(() => {
    const fetchInsight = async () => {
      try {
        const { text, sources } = await getNewsletterSummary();
        setAiInsight(text || null);
        setAiSources(sources as {uri: string, title: string}[] || []);
      } catch (error) {
        console.error("Failed to fetch AI insight:", error);
      } finally {
        setLoadingInsight(false);
      }
    };
    fetchInsight();
    fetchIssues();
    const fetchTrending = async () => {
      try {
        const news = await getTopTrendingNews();
        setTrendingNews(news);
      } catch (error) {
        console.error("Failed to fetch trending news:", error);
      } finally {
        setLoadingTrending(false);
      }
    };
    fetchTrending();
  }, []);

  const handleAdminClick = () => {
    setAdminClickCount(prev => {
      const next = prev + 1;
      if (next >= 5) {
        setIsAdmin(true);
        return 0;
      }
      return next;
    });
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      try {
        const response = await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        if (response.ok) {
          setSubscribed(true);
          setEmail('');
        }
      } catch (error) {
        console.error("Subscription failed:", error);
      }
    }
  };

  return (
    <div className="min-h-screen">
      <Navbar onAdminClick={handleAdminClick} />

      <AnimatePresence>
        {isAdmin && (
          <AdminDashboard 
            issues={issues} 
            onIssueAdded={fetchIssues} 
            onClose={() => setIsAdmin(false)} 
          />
        )}
      </AnimatePresence>

      <QRModal 
        isOpen={showQR} 
        onClose={() => setShowQR(false)} 
        value={whatsappUrl} 
      />

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-100 text-zinc-600 text-xs font-bold uppercase tracking-wider mb-6">
              <Sparkles className="w-3 h-3" />
              <span>Join 50,000+ AI Builders</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-serif font-bold leading-[0.9] tracking-tight mb-8">
              The AI edge, <br />
              <span className="italic text-zinc-400">delivered.</span>
            </h1>
            <p className="text-xl text-zinc-500 mb-6 max-w-lg leading-relaxed">
              The Secret cuts through the noise to bring you the most critical AI developments, research, and tools every Tuesday morning.
            </p>
            <p className="text-sm text-zinc-400 mb-10 font-medium italic flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-300 animate-pulse" />
              Every secret will drop to your account secretly in PDF format.
            </p>

            {!subscribed ? (
              <div id="subscribe-section" className="flex flex-col gap-4 max-w-md scroll-mt-32">
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-grow">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
                    <input 
                      type="email" 
                      placeholder="Enter your email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-12 pr-4 py-4 rounded-2xl bg-white border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-900/5 focus:border-zinc-900 transition-all"
                    />
                  </div>
                  <button type="submit" className="bg-zinc-900 text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-zinc-800 transition-all active:scale-95 whitespace-nowrap">
                    Join Free <ArrowRight className="w-5 h-5" />
                  </button>
                </form>
                
                <div className="relative flex items-center py-2">
                  <div className="flex-grow border-t border-zinc-200"></div>
                  <span className="flex-shrink mx-4 text-xs text-zinc-400 font-bold uppercase tracking-widest">or</span>
                  <div className="flex-grow border-t border-zinc-200"></div>
                </div>

                <div className="flex gap-2">
                  <a 
                    href={whatsappUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex-grow flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-bold bg-[#25D366] text-white hover:bg-[#20ba5a] transition-all active:scale-95"
                  >
                    <MessageCircle className="w-5 h-5" /> Subscribe via WhatsApp
                  </a>
                  <button 
                    onClick={() => setShowQR(true)}
                    className="p-4 rounded-2xl bg-zinc-100 text-zinc-900 hover:bg-zinc-200 transition-all active:scale-95"
                    title="Show QR Code"
                  >
                    <QrCode className="w-6 h-6" />
                  </button>
                </div>
              </div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex items-center gap-3 p-4 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-100 max-w-md"
              >
                <CheckCircle2 className="w-6 h-6" />
                <span className="font-bold">Welcome to the pulse! Check your inbox.</span>
              </motion.div>
            )}
            
            <p className="mt-4 text-xs text-zinc-400">
              No spam. Unsubscribe at any time.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="relative"
          >
            <div className="aspect-[4/5] rounded-[40px] bg-zinc-900 overflow-hidden shadow-2xl relative group">
              <img 
                src="https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=1000" 
                alt="AI Visualization" 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-900 via-transparent to-transparent" />
              
              <div className="absolute bottom-8 left-8 right-8">
                <div className="p-6 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] uppercase tracking-widest text-white/60 font-bold">Live AI Curator Insight</span>
                  </div>
                  <div className="text-white font-serif text-lg leading-snug italic mb-4">
                    {loadingInsight ? (
                      <div className="space-y-2">
                        <div className="h-4 bg-white/10 rounded w-full animate-pulse" />
                        <div className="h-4 bg-white/10 rounded w-3/4 animate-pulse" />
                      </div>
                    ) : (
                      aiInsight || "The frontier of intelligence is expanding faster than we can map it. Stay curious."
                    )}
                  </div>

                  {aiSources.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
                      {aiSources.slice(0, 2).map((source, idx) => (
                        <a 
                          key={idx} 
                          href={source.uri} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-[10px] text-white/40 hover:text-white/80 transition-colors flex items-center gap-1"
                        >
                          <Globe className="w-2 h-2" /> {source.title.length > 20 ? source.title.substring(0, 20) + '...' : source.title}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Floating elements */}
            <motion.div 
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute -top-6 -right-6 p-4 bg-white rounded-2xl shadow-xl border border-zinc-100 hidden md:block"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center">
                  <Globe className="w-5 h-5 text-zinc-900" />
                </div>
                <div>
                  <div className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Global Reach</div>
                  <div className="text-sm font-bold">140+ Countries</div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Social Proof */}
      <section className="py-12 border-y border-zinc-100 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <p className="text-center text-xs font-bold text-zinc-400 uppercase tracking-[0.2em] mb-8">Trusted by engineers at</p>
          <div className="flex flex-wrap justify-center items-center gap-12 md:gap-24 opacity-40 grayscale">
            <span className="text-xl font-bold tracking-tighter">OPENAI</span>
            <span className="text-xl font-bold tracking-tighter">GOOGLE</span>
            <span className="text-xl font-bold tracking-tighter">ANTHROPIC</span>
            <span className="text-xl font-bold tracking-tighter">META</span>
            <span className="text-xl font-bold tracking-tighter">NVIDIA</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-20">
            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-6">Why The Secret?</h2>
            <p className="text-lg text-zinc-500">We do the reading so you don't have to. Every issue is crafted to give you maximum signal with minimum noise.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={Cpu}
              title="Technical Deep Dives"
              description="We break down the latest research papers and architecture shifts into actionable insights for builders."
              delay={0.1}
            />
            <FeatureCard 
              icon={Zap}
              title="Tool Discovery"
              description="Curated list of the best new AI tools, libraries, and frameworks to supercharge your workflow."
              delay={0.2}
            />
            <FeatureCard 
              icon={Globe}
              title="Industry Shifts"
              description="Analysis of the macro trends, policy changes, and market movements defining the AI era."
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* Trending News Section */}
      <section className="py-32 px-6 bg-white border-y border-zinc-100">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 rounded-xl bg-zinc-900 flex items-center justify-center">
              <TrendingUp className="text-white w-6 h-6" />
            </div>
            <div>
              <h2 className="text-3xl font-serif font-bold">Trending AI Tech News</h2>
              <p className="text-sm text-zinc-500">Top 10 stories defining the industry today.</p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loadingTrending ? (
              Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="p-6 rounded-3xl border border-zinc-100 animate-pulse">
                  <div className="h-4 bg-zinc-100 rounded w-3/4 mb-4" />
                  <div className="h-3 bg-zinc-100 rounded w-full mb-2" />
                  <div className="h-3 bg-zinc-100 rounded w-5/6" />
                </div>
              ))
            ) : (
              trendingNews.map((news, i) => (
                <motion.div 
                  key={i}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                  className="p-6 rounded-3xl border border-zinc-100 hover:border-zinc-300 transition-all group"
                >
                  <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 flex justify-between items-center">
                    <span>#{i + 1} Trending</span>
                    {news.source && <span className="text-zinc-300">{news.source}</span>}
                  </div>
                  <h3 className="text-lg font-serif font-bold mb-3 group-hover:text-zinc-700 transition-colors leading-tight">
                    {news.url ? (
                      <a href={news.url} target="_blank" rel="noopener noreferrer" className="hover:underline">
                        {news.title}
                      </a>
                    ) : (
                      news.title
                    )}
                  </h3>
                  <p className="text-sm text-zinc-500 leading-relaxed mb-6">
                    {news.description}
                  </p>
                  {news.url && (
                    <a 
                      href={news.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="inline-flex items-center gap-2 text-xs font-bold text-zinc-900 hover:gap-3 transition-all group/link"
                    >
                      Read Source <ArrowRight className="w-3 h-3 group-hover/link:translate-x-1 transition-transform" />
                    </a>
                  )}
                </motion.div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Archive Preview */}
      <section id="archive" className="py-32 px-6 bg-zinc-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div className="max-w-xl">
              <h2 className="text-4xl font-serif font-bold mb-4">Inside the Pulse</h2>
              <p className="text-zinc-500">Take a peek at what our subscribers received in their inboxes recently.</p>
            </div>
            <button className="flex items-center gap-2 text-sm font-bold hover:gap-3 transition-all">
              View Full Archive <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {issues.map((issue, i) => (
              <motion.div 
                key={issue.id}
                whileHover={{ y: -5 }}
                className="p-8 rounded-[32px] bg-white border border-zinc-200 shadow-sm flex flex-col h-full"
              >
                <div className="flex gap-2 mb-4 flex-wrap">
                  {issue.tags.filter(t => t.trim() !== "").map(tag => (
                    <span key={tag} className="px-2 py-1 rounded-md bg-zinc-100 text-[10px] font-bold text-zinc-500 uppercase tracking-wider">{tag}</span>
                  ))}
                </div>
                <div className="text-xs text-zinc-400 font-medium mb-2">{issue.date}</div>
                <h3 className="text-2xl font-serif font-bold mb-4">{issue.title}</h3>
                <p className="text-zinc-500 mb-8 flex-grow leading-relaxed">{issue.excerpt}</p>
                <a href={issue.pdf_url} target="_blank" rel="noopener noreferrer" className="text-sm font-bold flex items-center gap-2 group">
                  Read Issue <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </a>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 px-6">
        <div className="max-w-5xl mx-auto rounded-[48px] bg-zinc-900 p-12 md:p-24 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-20">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500 blur-[120px] rounded-full" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500 blur-[120px] rounded-full" />
          </div>
          
          <div className="relative z-10">
            <h2 className="text-4xl md:text-6xl font-serif font-bold text-white mb-8">Ready to stay ahead?</h2>
            <p className="text-xl text-zinc-400 mb-12 max-w-2xl mx-auto">
              Join 50,000+ professionals who get the edge every Tuesday. Free forever.
            </p>
            
            {!subscribed ? (
              <div className="flex flex-col gap-4 max-w-lg mx-auto">
                <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
                  <input 
                    type="email" 
                    placeholder="your@email.com" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-grow px-6 py-4 rounded-2xl bg-white/10 border border-white/20 text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/10 transition-all"
                  />
                  <button type="submit" className="bg-white text-zinc-900 px-10 py-4 rounded-2xl font-bold hover:bg-zinc-100 transition-all active:scale-95 whitespace-nowrap">
                    Subscribe
                  </button>
                </form>

                <div className="relative flex items-center py-2">
                  <div className="flex-grow border-t border-white/10"></div>
                  <span className="flex-shrink mx-4 text-xs text-white/40 font-bold uppercase tracking-widest">or</span>
                  <div className="flex-grow border-t border-white/10"></div>
                </div>

                <div className="flex gap-2">
                  <a 
                    href={whatsappUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex-grow flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-bold bg-[#25D366] text-white hover:bg-[#20ba5a] transition-all active:scale-95"
                  >
                    <MessageCircle className="w-5 h-5" /> Subscribe via WhatsApp
                  </a>
                  <button 
                    onClick={() => setShowQR(true)}
                    className="p-4 rounded-2xl bg-white/10 text-white hover:bg-white/20 transition-all active:scale-95"
                    title="Show QR Code"
                  >
                    <QrCode className="w-6 h-6" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-emerald-400 font-bold text-2xl">
                You're in! Welcome to The Secret.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-6 border-t border-zinc-100">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-12 mb-20">
            <div className="col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
                  <Zap className="text-white w-5 h-5" />
                </div>
                <span className="font-serif text-xl font-bold tracking-tight">The Secret</span>
              </div>
              <p className="text-zinc-500 max-w-sm leading-relaxed">
                The definitive weekly newsletter for AI builders, researchers, and enthusiasts. Stay ahead of the curve with curated insights.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-6">Newsletter</h4>
              <ul className="space-y-4 text-sm text-zinc-500">
                <li><a href="#" className="hover:text-zinc-900 transition-colors">Latest Issue</a></li>
                <li><a href="#" className="hover:text-zinc-900 transition-colors">Archive</a></li>
                <li><a href="#" className="hover:text-zinc-900 transition-colors">Sponsorship</a></li>
                <li><a href="#" className="hover:text-zinc-900 transition-colors">RSS Feed</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6">Company</h4>
              <ul className="space-y-4 text-sm text-zinc-500">
                <li><a href="#" className="hover:text-zinc-900 transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-zinc-900 transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-zinc-900 transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-zinc-900 transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center pt-12 border-t border-zinc-100 gap-6">
            <p className="text-xs text-zinc-400">© 2026 The Secret Media. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="text-zinc-400 hover:text-zinc-900 transition-colors"><Globe className="w-5 h-5" /></a>
              <a href="#" className="text-zinc-400 hover:text-zinc-900 transition-colors"><Cpu className="w-5 h-5" /></a>
              <a href="#" className="text-zinc-400 hover:text-zinc-900 transition-colors"><Mail className="w-5 h-5" /></a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
