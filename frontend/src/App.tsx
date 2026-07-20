import React, { useState, useEffect } from "react";
import {
  Search,
  Globe,
  Tag,
  Building2,
  Calendar,
  Layers,
  Award,
  ArrowRight,
  TrendingUp,
  Coins,
  Users,
  Briefcase,
  ExternalLink,
  Mail,
  Copy,
  Check,
  Download,
  Moon,
  Sun,
  ChevronRight,
  History,
  AlertCircle,
  HelpCircle,
  Sparkles,
  Flame,
  MousePointerClick
} from "lucide-react";
import confetti from "canvas-confetti";

// Custom inline LinkedIn icon to avoid dependency version mismatch
const LinkedInIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

interface Post {
  id: string;
  source: string;
  title: string;
  content: string;
  url: string | null;
  publishedAt: string;
  detectedSignal: string;
  signalScore: number;
  signalKeywords: string[];
  analysis: string;
}

interface ScoreBreakdown {
  brandSimilarity: number;
  industryRelevance: number;
  growthSizeScore: number;
  fundingFactor: number;
  brandingFactor: number;
  productLaunchFactor: number;
  domainQuality: number;
}

interface CompanyReport {
  companyId: string;
  companyName: string;
  website: string;
  industry: string;
  country: string;
  employees: number;
  funding: string;
  ceo: string;
  linkedinUrl: string;
  buyerScore: number;
  recommendation: string;
  reasoning: string;
  suggestedEmail: string;
  suggestedLinkedinMessage: string;
  posts: Post[];
  scoreBreakdown?: ScoreBreakdown;
}

interface DomainAnalysis {
  id: string;
  domain: string;
  brand: string;
  keywords: string[];
  extension: string;
  industries: string[];
  reports: CompanyReport[];
  analyzedAt: string;
}

interface HistoricDomain {
  id: string;
  domainName: string;
  brand: string;
  createdAt: string;
}

const API_BASE = "http://localhost:5000";

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("theme") === "dark";
  });
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<DomainAnalysis | null>(null);
  const [history, setHistory] = useState<HistoricDomain[]>([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState<boolean>(false);
  const [copiedLinkedin, setCopiedLinkedin] = useState<boolean>(false);
  const [outreachTab, setOutreachTab] = useState<"email" | "linkedin">("email");

  // Load theme and history
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/domain/list`);
      const data = await res.json();
      if (data.success) {
        setHistory(data.domains);
      }
    } catch (err) {
      console.error("Failed to load search history:", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleSearch = async (domainToAnalyze?: string) => {
    const targetDomain = domainToAnalyze || searchQuery;
    if (!targetDomain || targetDomain.trim() === "") return;

    setLoading(true);
    setError(null);
    setCopiedEmail(false);
    setCopiedLinkedin(false);

    try {
      const response = await fetch(`${API_BASE}/api/domain/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domain: targetDomain }),
      });

      const resJson = await response.json();
      if (resJson.success) {
        setAnalysis(resJson.data);
        if (resJson.data.reports && resJson.data.reports.length > 0) {
          setSelectedCompanyId(resJson.data.reports[0].companyId);
        } else {
          setSelectedCompanyId(null);
        }
        fetchHistory();
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.8 }
        });
      } else {
        setError(resJson.error || "An error occurred while analyzing the domain.");
      }
    } catch (err: any) {
      setError("Failed to connect to DomainHunter backend server. Ensure it is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleLoadHistory = async (id: string) => {
    setLoading(true);
    setError(null);
    setCopiedEmail(false);
    setCopiedLinkedin(false);
    try {
      const response = await fetch(`${API_BASE}/api/domain/report/${id}`);
      const resJson = await response.json();
      if (resJson.success) {
        setAnalysis(resJson.data);
        if (resJson.data.reports && resJson.data.reports.length > 0) {
          setSelectedCompanyId(resJson.data.reports[0].companyId);
        } else {
          setSelectedCompanyId(null);
        }
      } else {
        setError(resJson.error || "Failed to load report from database.");
      }
    } catch (err) {
      setError("Error loading saved domain analysis.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string, type: "email" | "linkedin") => {
    navigator.clipboard.writeText(text);
    if (type === "email") {
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } else {
      setCopiedLinkedin(true);
      setTimeout(() => setCopiedLinkedin(false), 2000);
    }
    // Mini confetti burst
    confetti({
      particleCount: 30,
      angle: 60,
      spread: 55,
      origin: { x: 0 }
    });
  };

  const exportToCSV = () => {
    if (!analysis) return;
    const headers = [
      "Company Name", "Website", "Buyer Score", "Recommendation",
      "Industry", "Country", "Employees", "Funding", "CEO", "LinkedIn URL"
    ];
    const rows = analysis.reports.map(r => [
      `"${r.companyName}"`,
      `"${r.website}"`,
      r.buyerScore,
      `"${r.recommendation}"`,
      `"${r.industry}"`,
      `"${r.country}"`,
      r.employees,
      `"${r.funding}"`,
      `"${r.ceo}"`,
      `"${r.linkedinUrl}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8,"
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${analysis.domain}_buyer_leads.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getScoreColorClass = (score: number) => {
    if (score >= 85) return "text-emerald-500 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20";
    if (score >= 70) return "text-blue-500 border-blue-500 bg-blue-50 dark:bg-blue-950/20";
    if (score >= 50) return "text-amber-500 border-amber-500 bg-amber-50 dark:bg-amber-950/20";
    return "text-rose-500 border-rose-500 bg-rose-50 dark:bg-rose-950/20";
  };

  const getRecommendationBadge = (rec: string) => {
    const text = rec.replace(".", "");
    if (text.includes("Excellent")) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
          <Flame className="w-3 h-3 fill-current" /> Excellent Buyer
        </span>
      );
    }
    if (text.includes("Strong")) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
          <Sparkles className="w-3 h-3" /> Strong Buyer
        </span>
      );
    }
    if (text.includes("Moderate")) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300">
          <TrendingUp className="w-3 h-3" /> Moderate Buyer
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
        <Users className="w-3 h-3" /> Low Buyer
      </span>
    );
  };

  const activeReport = analysis?.reports.find(r => r.companyId === selectedCompanyId);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">

      {/* Upper Top Navbar */}
      <nav className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-40 backdrop-blur-md bg-opacity-90 dark:bg-opacity-90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">

            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-gradient-to-tr from-brand-600 to-indigo-600 rounded-xl text-white shadow-lg shadow-brand-500/20">
                <Globe className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-brand-600 to-indigo-500 bg-clip-text text-transparent">
                  DomainHunter
                </span>
                <span className="ml-1 px-1.5 py-0.5 bg-brand-100 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 text-[10px] font-bold rounded-md">
                  AI v1.0
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-all"
                title="Toggle Theme"
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
            </div>

          </div>
        </div>
      </nav>

      {/* Main Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* Banner Area */}
        <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-10 shadow-xl relative overflow-hidden">
          <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
            <Sparkles className="w-96 h-96 text-indigo-500" />
          </div>
          <div className="max-w-3xl space-y-4">
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Find Your Premium Domain's Best End Users in Seconds
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              DomainHunter AI analyzes target domains to identify branding, split keywords, and map relevant industries. It scans top startup hubs and active corporate registries to detect high-intent buying signals like launching products, funding rounds, rebranding campaigns, and massive hiring.
            </p>
          </div>
        </div>

        {/* Search & Input Box */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-300">
                Enter Domain to Analyze
              </label>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                    placeholder="e.g. orinext.com, solartech.io, medbio.com"
                    className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 focus:ring-2 focus:ring-brand-500 dark:focus:ring-brand-600 focus:bg-white dark:focus:bg-slate-900 outline-none transition-all text-slate-900 dark:text-white"
                  />
                </div>
                <button
                  onClick={() => handleSearch()}
                  disabled={loading || !searchQuery.trim()}
                  className="px-6 py-3.5 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-700 hover:to-indigo-700 text-white font-semibold rounded-xl shadow-lg shadow-brand-500/15 hover:shadow-brand-500/25 disabled:opacity-50 disabled:pointer-events-none transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <span>Analyze Domain</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>

              {/* Suggestions / Tags */}
              <div className="flex flex-wrap items-center gap-2 text-xs pt-1">
                <span className="text-slate-500 dark:text-slate-400 font-medium">Try these examples:</span>
                {["orinext.com", "solartech.io", "medbio.com", "finpay.co"].map((domain) => (
                  <button
                    key={domain}
                    onClick={() => {
                      setSearchQuery(domain);
                      handleSearch(domain);
                    }}
                    className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-md font-medium text-slate-700 dark:text-slate-300 transition-colors"
                  >
                    {domain}
                  </button>
                ))}
              </div>

              {error && (
                <div className="flex gap-2.5 items-start p-4 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-rose-800 dark:text-rose-300 text-sm rounded-xl">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>
          </div>

          {/* Search History Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4 h-full flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                  <History className="w-4 h-4 text-slate-400" /> Recent Searches
                </h3>
                <div className="mt-3 space-y-1 max-h-[140px] overflow-y-auto pr-1">
                  {history.length === 0 ? (
                    <div className="text-xs text-slate-400 py-3 text-center">No search history yet.</div>
                  ) : (
                    history.slice(0, 5).map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleLoadHistory(item.id)}
                        className="w-full text-left px-3 py-2 text-xs rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center justify-between transition-colors"
                      >
                        <span className="truncate">{item.domainName}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      </button>
                    ))
                  )}
                </div>
              </div>
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1 flex-row">
                  <HelpCircle className="w-3.5 h-3.5 mr-1" /> Direct Database Persistence
                </span>
              </div>
            </div>
          </div>

        </div>

        {/* Display Results */}
        {analysis ? (
          <div className="space-y-8 animate-fade-in">

            {/* STEP 1: Extracted Domain Details Bar */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 bg-brand-100 dark:bg-brand-950/50 text-brand-700 dark:text-brand-300 text-xs font-bold rounded">
                      STEP 1: Brand & Industry Extraction
                    </span>
                  </div>
                  <h2 className="text-2xl font-bold flex items-center gap-2 text-slate-950 dark:text-white">
                    <Globe className="w-6 h-6 text-brand-500" /> {analysis.domain}
                  </h2>
                  <p className="text-xs text-slate-400 font-medium">
                    Analyzed on {new Date(analysis.analyzedAt).toLocaleString()}
                  </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 w-full md:w-auto">
                  <div className="space-y-1">
                    <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">Brand</span>
                    <span className="text-base font-bold text-slate-800 dark:text-slate-200 block bg-slate-50 dark:bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800/50">
                      {analysis.brand}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">Keywords</span>
                    <div className="flex gap-1.5 flex-wrap">
                      {analysis.keywords.map((kw, idx) => (
                        <span key={idx} className="text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="col-span-2 sm:col-span-1 space-y-1">
                    <span className="text-xs text-slate-400 font-bold block uppercase tracking-wider">Extension</span>
                    <span className="text-base font-bold text-slate-800 dark:text-slate-200 block bg-slate-50 dark:bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-100 dark:border-slate-800/50">
                      .{analysis.extension}
                    </span>
                  </div>
                </div>

              </div>

              {/* Guessed Industries */}
              <div className="mt-5 pt-5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Guessed Industries:</span>
                {analysis.industries.map((ind, i) => (
                  <span key={i} className="inline-flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold bg-brand-50 text-brand-700 dark:bg-brand-950/20 dark:text-brand-300 border border-brand-100 dark:border-brand-900/30">
                    <Tag className="w-3.5 h-3.5" /> {ind}
                  </span>
                ))}
              </div>
            </div>

            {/* Main Segment: Buyer Leads Grid */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="space-y-0.5">
                  <h3 className="text-lg font-bold text-slate-950 dark:text-white flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-indigo-500" /> High-Fit Buyer Leads Detected
                  </h3>
                  <p className="text-xs text-slate-400 font-medium">
                    We found {analysis.reports.length} matching companies with actionable buying signals in our registry database.
                  </p>
                </div>

                <button
                  onClick={exportToCSV}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-lg text-xs transition-colors"
                >
                  <Download className="w-4 h-4" /> Export CSV
                </button>
              </div>

              {/* Two-Column Detail Board */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

                {/* LEFT COLUMN: Table/List of buyers */}
                <div className="lg:col-span-5 space-y-3">
                  {analysis.reports.map((report) => {
                    const isSelected = report.companyId === selectedCompanyId;
                    return (
                      <button
                        key={report.companyId}
                        onClick={() => {
                          setSelectedCompanyId(report.companyId);
                          setCopiedEmail(false);
                          setCopiedLinkedin(false);
                        }}
                        className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between gap-4 ${
                          isSelected
                            ? "bg-brand-100 dark:bg-brand-950/30 border-brand-500 dark:border-brand-600 shadow-sm"
                            : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                        }`}
                      >
                        <div className="space-y-1.5 overflow-hidden">
                          <h4 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                            {report.companyName}
                          </h4>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                            <span className="truncate">{report.industry}</span>
                            <span>•</span>
                            <span>{report.funding !== "N/A" ? report.funding : `${report.employees} Emps`}</span>
                          </div>
                        </div>

                        {/* Interactive score circle */}
                        <div className={`shrink-0 w-12 h-12 rounded-xl border flex flex-col items-center justify-center ${getScoreColorClass(report.buyerScore)}`}>
                          <span className="text-base font-extrabold">{report.buyerScore}</span>
                          <span className="text-[8px] font-bold uppercase tracking-wider">Score</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* RIGHT COLUMN: Active Lead Report Analyzer */}
                <div className="lg:col-span-7">
                  {activeReport ? (
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-6">

                      {/* Company Header Card */}
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
                        <div className="space-y-2">
                          <h3 className="text-2xl font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
                            {activeReport.companyName}
                            <a
                              href={activeReport.website}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                              title="Visit company website"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </h3>

                          <div className="flex flex-wrap gap-2">
                            {getRecommendationBadge(activeReport.recommendation)}
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300">
                              CEO: {activeReport.ceo}
                            </span>
                          </div>
                        </div>

                        {/* Giant Buyer Score */}
                        <div className="flex items-center gap-3">
                          <div className={`p-4 rounded-2xl border flex flex-col items-center justify-center w-20 h-20 ${getScoreColorClass(activeReport.buyerScore)}`}>
                            <span className="text-3xl font-extrabold">{activeReport.buyerScore}</span>
                            <span className="text-[10px] font-bold uppercase tracking-widest text-center mt-0.5">Score</span>
                          </div>
                        </div>
                      </div>

                      {/* Score Breakdown Analysis */}
                      {activeReport.scoreBreakdown && (
                        <div className="space-y-3 bg-slate-50 dark:bg-slate-950 rounded-xl p-4 border border-slate-100 dark:border-slate-800">
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                            <Layers className="w-3.5 h-3.5" /> Buyer Score Calculation Breakdown
                          </h4>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-1">
                            <div className="space-y-0.5">
                              <span className="text-[10px] text-slate-400 font-medium">Brand Similarity</span>
                              <span className="block font-bold text-sm text-slate-800 dark:text-slate-200">
                                {activeReport.scoreBreakdown.brandSimilarity} / 25
                              </span>
                            </div>
                            <div className="space-y-0.5">
                              <span className="text-[10px] text-slate-400 font-medium">Industry Relevance</span>
                              <span className="block font-bold text-sm text-slate-800 dark:text-slate-200">
                                {activeReport.scoreBreakdown.industryRelevance} / 15
                              </span>
                            </div>
                            <div className="space-y-0.5">
                              <span className="text-[10px] text-slate-400 font-medium">Growth & Funding</span>
                              <span className="block font-bold text-sm text-slate-800 dark:text-slate-200">
                                {activeReport.scoreBreakdown.growthSizeScore + activeReport.scoreBreakdown.fundingFactor} / 30
                              </span>
                            </div>
                            <div className="space-y-0.5">
                              <span className="text-[10px] text-slate-400 font-medium">Signal Activity</span>
                              <span className="block font-bold text-sm text-slate-800 dark:text-slate-200">
                                {activeReport.scoreBreakdown.brandingFactor + activeReport.scoreBreakdown.productLaunchFactor} / 25
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Company Firmographics info */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                        <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-1">
                          <span className="text-slate-400 font-medium flex items-center gap-1">
                            <Briefcase className="w-3.5 h-3.5 text-slate-400" /> Industry
                          </span>
                          <span className="font-bold text-slate-800 dark:text-slate-200 block">{activeReport.industry}</span>
                        </div>
                        <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-1">
                          <span className="text-slate-400 font-medium flex items-center gap-1">
                            <Users className="w-3.5 h-3.5 text-slate-400" /> Employees
                          </span>
                          <span className="font-bold text-slate-800 dark:text-slate-200 block">{activeReport.employees}</span>
                        </div>
                        <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-1">
                          <span className="text-slate-400 font-medium flex items-center gap-1">
                            <Coins className="w-3.5 h-3.5 text-slate-400" /> Funding
                          </span>
                          <span className="font-bold text-slate-800 dark:text-slate-200 block">{activeReport.funding}</span>
                        </div>
                        <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-1">
                          <span className="text-slate-400 font-medium flex items-center gap-1">
                            <LinkedInIcon className="w-3.5 h-3.5 text-slate-400" /> LinkedIn
                          </span>
                          {activeReport.linkedinUrl ? (
                            <a
                              href={activeReport.linkedinUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="font-bold text-brand-600 dark:text-brand-400 hover:underline block truncate"
                            >
                              View Profile
                            </a>
                          ) : (
                            <span className="text-slate-400 font-bold block">None</span>
                          )}
                        </div>
                      </div>

                      {/* Strategic Reasoning */}
                      <div className="space-y-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <Award className="w-4 h-4 text-indigo-500" /> AI Report & Match Reasoning
                        </h4>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                          {activeReport.reasoning}
                        </p>
                      </div>

                      {/* Signal Timeline / Recent Posts */}
                      {activeReport.posts && activeReport.posts.length > 0 && (
                        <div className="space-y-4">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <Calendar className="w-4 h-4 text-emerald-500" /> Signal Timeline & Activity Posts
                          </h4>

                          <div className="space-y-3">
                            {activeReport.posts.map((post) => (
                              <div key={post.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm space-y-2">
                                <div className="flex justify-between items-start gap-4">
                                  <div className="space-y-1">
                                    <div className="flex items-center gap-2">
                                      <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                        {post.source}
                                      </span>
                                      {post.detectedSignal && post.detectedSignal !== "None" && (
                                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                                          ⚡ Buying Signal: {post.detectedSignal} ({post.signalScore}%)
                                        </span>
                                      )}
                                    </div>
                                    <h5 className="font-bold text-xs text-slate-800 dark:text-slate-200">
                                      {post.title || "Social / Network Update"}
                                    </h5>
                                  </div>
                                </div>
                                <p className="text-xs text-slate-500 dark:text-slate-400 italic">
                                  "{post.content}"
                                </p>
                                {post.signalKeywords && post.signalKeywords.length > 0 && (
                                  <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px]">
                                    <span className="text-slate-400 font-bold">Detected Phrases:</span>
                                    {post.signalKeywords.map((kw, i) => (
                                      <span key={i} className="px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 dark:bg-brand-950/20 dark:text-brand-300 border border-brand-100 dark:border-brand-900/10">
                                        {kw}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* AI Suggested outreach tool */}
                      <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                        <div className="flex justify-between items-center">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <Sparkles className="w-4 h-4 text-indigo-500" /> AI Suggested Outreach message
                          </h4>

                          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-lg">
                            <button
                              onClick={() => setOutreachTab("email")}
                              className={`px-3 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1.5 ${
                                outreachTab === "email"
                                  ? "bg-white dark:bg-slate-900 text-brand-600 dark:text-brand-400 shadow-sm"
                                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                              }`}
                            >
                              <Mail className="w-3.5 h-3.5" /> Email
                            </button>
                            <button
                              onClick={() => setOutreachTab("linkedin")}
                              className={`px-3 py-1 text-xs font-bold rounded-md transition-all flex items-center gap-1.5 ${
                                outreachTab === "linkedin"
                                  ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm"
                                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                              }`}
                            >
                              <LinkedInIcon className="w-3.5 h-3.5" /> LinkedIn
                            </button>
                          </div>
                        </div>

                        {outreachTab === "email" ? (
                          <div className="bg-slate-50 dark:bg-slate-950 rounded-xl p-4 border border-slate-100 dark:border-slate-800 relative space-y-3">
                            <div className="absolute right-3 top-3">
                              <button
                                onClick={() => handleCopy(activeReport.suggestedEmail, "email")}
                                className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-bold"
                              >
                                {copiedEmail ? (
                                  <>
                                    <Check className="w-4 h-4 text-emerald-500" />
                                    <span className="text-emerald-500">Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-4 h-4" />
                                    <span>Copy Email</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <pre className="text-xs font-mono text-slate-700 dark:text-slate-300 overflow-x-auto whitespace-pre-wrap leading-relaxed pr-24 pt-2">
                              {activeReport.suggestedEmail}
                            </pre>
                          </div>
                        ) : (
                          <div className="bg-slate-50 dark:bg-slate-950 rounded-xl p-4 border border-slate-100 dark:border-slate-800 relative space-y-3">
                            <div className="absolute right-3 top-3">
                              <button
                                onClick={() => handleCopy(activeReport.suggestedLinkedinMessage, "linkedin")}
                                className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-bold"
                              >
                                {copiedLinkedin ? (
                                  <>
                                    <Check className="w-4 h-4 text-emerald-500" />
                                    <span className="text-emerald-500">Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-4 h-4" />
                                    <span>Copy Invite</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <p className="text-xs font-mono text-slate-700 dark:text-slate-300 pr-24 pt-2 leading-relaxed">
                              {activeReport.suggestedLinkedinMessage}
                            </p>
                          </div>
                        )}
                      </div>

                    </div>
                  ) : (
                    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center text-slate-400 text-sm">
                      Select a company from the left column to view its fully detailed buying signal report.
                    </div>
                  )}
                </div>

              </div>

            </div>

          </div>
        ) : (
          !loading && (
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800 shadow-sm max-w-2xl mx-auto space-y-4">
              <div className="mx-auto w-16 h-16 rounded-2xl bg-brand-50 dark:bg-brand-950/30 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                <MousePointerClick className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Start Your Acquisition Hunt</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">
                Type in any domain name like <strong className="text-slate-700 dark:text-slate-300 font-semibold">Orinext.com</strong> to test how our platform splits keywords, matches registries, tracks social posts, identifies buying signals, and maps calculated buyer scores.
              </p>
            </div>
          )
        )}

      </main>

      {/* Modern Footer */}
      <footer className="mt-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-xs text-slate-400 font-medium space-y-2">
          <p>© {new Date().getFullYear()} DomainHunter AI. Built with React, TypeScript, Tailwind, Sequelize, PostgreSQL, and OpenAI GPT-4o-mini.</p>
          <p>Scans public signals and computes business relevance indexes strictly respecting terms of service policies.</p>
        </div>
      </footer>

    </div>
  );
}
