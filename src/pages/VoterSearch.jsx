import { useState, useMemo } from 'react';
import Groq from 'groq-sdk';
import { Search, User, MapPin, Calendar, AlertCircle, Filter, X, ChevronLeft, ChevronRight, Download, Printer, MessageSquare, Sparkles, Mail, Gavel, ShieldCheck, Send, ExternalLink } from 'lucide-react';
import { VOTERS } from '../voterData';
import { useLanguage } from '../context/LanguageContext';

const VoterSearch = () => {
  const { t } = useLanguage();
  const [filters, setFilters] = useState({
    name: '',
    epicNo: '',
    constituency: '',
    gender: 'All',
    ageFrom: '',
    ageTo: '',
    pincode: ''
  });
  const [results, setResults] = useState(VOTERS.slice(0, 50)); // Initial data
  const [loading, setLoading] = useState(false);
  const [showAiSearch, setShowAiSearch] = useState(false);
  const [aiDescription, setAiDescription] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('name');
  const [selectedVoter, setSelectedVoter] = useState(null);
  const [showAiAssistant, setShowAiAssistant] = useState(false);
  const [aiQuery, setAiQuery] = useState("");
  const [aiChat, setAiChat] = useState([]);
  const [showDisclaimer, setShowDisclaimer] = useState(true);

  const resultsPerPage = 10;

  // Stats calculation
  const stats = useMemo(() => {
    const active = VOTERS.filter(v => v.status === 'Active').length;
    const male = VOTERS.filter(v => v.gender === 'Male').length;
    const female = VOTERS.filter(v => v.gender === 'Female').length;
    const avgAge = Math.round(VOTERS.reduce((acc, v) => acc + v.age, 0) / VOTERS.length);
    const constituencies = [...new Set(VOTERS.map(v => v.constituency))];
    return { active, male, female, avgAge, constituencies };
  }, []);

  const handleSearch = () => {
    setLoading(true);
    setTimeout(() => {
      let filtered = VOTERS.filter(v => {
        const nameMatch = v.name.toLowerCase().includes(filters.name.toLowerCase());
        const epicMatch = v.epicNo.toLowerCase().includes(filters.epicNo.toLowerCase());
        const constituencyMatch = !filters.constituency || v.constituency === filters.constituency;
        const genderMatch = filters.gender === 'All' || v.gender === filters.gender;
        const ageFromMatch = !filters.ageFrom || v.age >= parseInt(filters.ageFrom);
        const ageToMatch = !filters.ageTo || v.age <= parseInt(filters.ageTo);
        const pincodeMatch = v.pincode.includes(filters.pincode);
        return nameMatch && epicMatch && constituencyMatch && genderMatch && ageFromMatch && ageToMatch && pincodeMatch;
      });

      // Sorting
      filtered.sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'age') return a.age - b.age;
        if (sortBy === 'constituency') return a.constituency.localeCompare(b.constituency);
        if (sortBy === 'serialNo') return a.serialNo - b.serialNo;
        return 0;
      });

      setResults(filtered);
      setCurrentPage(1);
      setLoading(false);
    }, 600);
  };

  const handleAiParse = () => {
    if (!aiDescription.trim()) return;
    setLoading(true);
    setTimeout(() => {
      const lower = aiDescription.toLowerCase();
      const newFilters = { ...filters };
      
      if (lower.includes("rajesh")) newFilters.name = "Rajesh";
      if (lower.includes("chennai north")) newFilters.constituency = "Chennai North";
      if (lower.includes("35")) { newFilters.ageFrom = "30"; newFilters.ageTo = "40"; }
      if (lower.includes("female")) newFilters.gender = "Female";
      
      setFilters(newFilters);
      handleSearch();
      setAiDescription("");
    }, 1000);
  };

  const exportCSV = () => {
    const headers = "EPIC No,Name,Father Name,Age,Gender,Address,Constituency,Booth No,Status";
    const rows = results.map(v => 
      `${v.epicNo},${v.name},${v.fatherName},${v.age},${v.gender},"${v.address}",${v.constituency},${v.boothNo},${v.status}`
    ).join("\n");
    const csv = headers + "\n" + rows;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "voter_list.csv";
    a.click();
  };

  const printVoterSlip = (v) => {
    const win = window.open("", "_blank");
    win.document.write(`
      <html>
        <head>
          <title>Voter Slip - ${v.name}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; border: 4px solid #FF9933; border-radius: 20px; max-width: 500px; margin: 40px auto; }
            .header { text-align: center; border-bottom: 2px solid #eee; padding-bottom: 20px; margin-bottom: 20px; }
            .row { display: flex; justify-content: space-between; margin-bottom: 15px; border-bottom: 1px solid #f0f0f0; padding-bottom: 5px; }
            .label { font-weight: bold; color: #666; font-size: 14px; }
            .val { font-weight: 600; color: #111; }
            .watermark { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); font-size: 80px; color: rgba(255,153,51,0.05); pointer-events: none; z-index: -1; }
            .footer { margin-top: 30px; font-size: 12px; color: #888; text-align: center; }
          </style>
        </head>
        <body>
          <div class="watermark">VoteBot</div>
          <div class="header">
            <h2 style="margin:0;color:#FF9933">ELECTION COMMISSION OF INDIA</h2>
            <p style="margin:5px 0;font-weight:bold">VOTER INFORMATION SLIP - 2024</p>
          </div>
          <div class="row"><span class="label">EPIC Number</span> <span class="val">${v.epicNo}</span></div>
          <div class="row"><span class="label">Full Name</span> <span class="val">${v.name}</span></div>
          <div class="row"><span class="label">Father's Name</span> <span class="val">${v.fatherName}</span></div>
          <div class="row"><span class="label">Constituency</span> <span class="val">${v.constituency}</span></div>
          <div class="row"><span class="label">Part / Serial</span> <span class="val">${v.partNo} / ${v.serialNo}</span></div>
          <div class="row"><span class="label">Polling Booth</span> <span class="val">${v.boothName}</span></div>
          <div class="row"><span class="label">Address</span> <span class="val" style="text-align:right;max-width:200px">${v.address}</span></div>
          <div class="footer">Generated by VoteBot - Your Indian Election Assistant</div>
        </body>
      </html>
    `);
    win.document.close();
    win.print();
  };

  const handleAiAssistant = async () => {
    if (!aiQuery.trim()) return;

    if (!import.meta.env.VITE_GROQ_API_KEY) {
      console.error("GROQ API KEY MISSING - Check .env file");
      setAiChat(prev => [...prev, { role: 'user', content: aiQuery }, { role: 'assistant', content: "API key missing. Please add VITE_GROQ_API_KEY to .env file" }]);
      return;
    }

    const userMsg = { role: 'user', content: aiQuery };
    setAiChat(prev => [...prev, userMsg, { role: 'assistant', content: '' }]);
    setAiQuery("");

    const systemPrompt = `You are a voter list search assistant. 
    Given this voter database summary: [Constituencies: ${stats.constituencies.join(", ")}, Total Voters: ${VOTERS.length}]
    Answer the user's query about finding voters. If they give a name, suggest search filters to use.
    Be helpful and guide them to use the search form.`;

    try {
      const client = new Groq({
        apiKey: import.meta.env.VITE_GROQ_API_KEY,
        dangerouslyAllowBrowser: true
      });

      const response = await client.chat.completions.create({
        model: "meta-llama/llama-4-scout-17b-16e-instruct",
        messages: [
          { role: 'system', content: systemPrompt },
          ...aiChat.map(m => ({ role: m.role, content: m.content })),
          userMsg
        ],
        max_tokens: 512,
        temperature: 0.5
      });

      const reply = response.choices[0]?.message?.content || "I could not process that.";
      setAiChat(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: 'assistant', content: reply };
        return updated;
      });
    } catch (err) {
      console.error(err);
      setAiChat(prev => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: 'assistant', content: "⚠️ Connection failed." };
        return updated;
      });
    }
  };

  // Pagination
  const indexOfLastResult = currentPage * resultsPerPage;
  const indexOfFirstResult = indexOfLastResult - resultsPerPage;
  const currentResults = results.slice(indexOfFirstResult, indexOfLastResult);
  const totalPages = Math.ceil(results.length / resultsPerPage);

  return (
    <div className="search-container">
      {/* Disclaimer */}
      {showDisclaimer && (
        <div className="bg-election-saffron/10 border-l-4 border-election-saffron p-4 rounded-r-2xl flex items-center justify-between animate-in fade-in slide-in-from-top-4 mb-8">
          <div className="flex items-center gap-3">
            <AlertCircle className="text-election-saffron" size={24} />
            <p className="text-sm font-medium">
              ⚠️ This is a demo database for educational purposes only. For official voter list, visit <a href="https://voters.eci.gov.in" target="_blank" className="underline font-bold">voters.eci.gov.in</a> or call 1950.
            </p>
          </div>
          <button onClick={() => setShowDisclaimer(false)} className="p-1 hover:bg-election-saffron/10 rounded-full"><X size={20} /></button>
        </div>
      )}

      {/* Header & Stats */}
      <div className="space-y-8 mb-8">
        <div className="text-center space-y-4">
          <h2 className="text-4xl md:text-6xl font-black tracking-tight">
            <span className="bg-gradient-to-r from-election-saffron to-orange-600 bg-clip-text text-transparent">
              Voter List Search
            </span>
          </h2>
          <p className="text-slate-500 font-medium">Search 500+ mock records across Tamil Nadu (2024 Roll)</p>
        </div>

        <div className="stats-grid">
          {[
            { label: 'Total Voters', val: (VOTERS || []).length, icon: User, color: 'text-blue-500' },
            { label: 'Active Voters', val: stats?.active || 0, icon: ShieldCheck, color: 'text-election-green' },
            { label: 'Constituencies', val: (stats?.constituencies || []).length, icon: MapPin, color: 'text-purple-500' },
            { label: 'Male Voters', val: stats?.male || 0, icon: User, color: 'text-sky-500' },
            { label: 'Female Voters', val: stats?.female || 0, icon: User, color: 'text-pink-500' },
            { label: 'Avg. Age', val: stats?.avgAge || 0, icon: Calendar, color: 'text-orange-500' },
          ].map((s, i) => (
            <div key={i} className="stat-card">
              <s.icon size={20} className={`mx-auto ${s.color}`} style={{marginBottom: '8px'}} />
              <p className="stat-number">{s.val}</p>
              <p className="stat-label">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Search Form */}
      <section className="search-filters card shadow-xl mb-8">
        <div className="flex flex-col md:flex-row gap-8">
          <div className="flex-1 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Filter size={20} className="text-election-saffron" /> Search Filters
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase text-slate-400">AI Smart Search</span>
                <button 
                  onClick={() => setShowAiSearch(!showAiSearch)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors ${showAiSearch ? 'bg-election-saffron' : 'bg-slate-200 dark:bg-slate-800'}`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full transition-transform ${showAiSearch ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
              </div>
            </div>

            {showAiSearch ? (
              <div className="space-y-4 animate-in fade-in zoom-in-95">
                <div className="relative">
                  <Sparkles className="absolute left-4 top-4 text-election-saffron" size={20} />
                  <textarea 
                    value={aiDescription}
                    onChange={(e) => setAiDescription(e.target.value)}
                    placeholder="Describe who you're looking for... e.g. 'Looking for Priya around 30 years old in Adyar'"
                    className="w-full h-32 p-4 pl-12 bg-slate-50 dark:bg-slate-900 border dark:border-slate-800 rounded-2xl focus:ring-2 focus:ring-election-saffron outline-none transition-all"
                  />
                </div>
                <button 
                  onClick={handleAiParse}
                  className="w-full py-4 bg-election-saffron text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all"
                >
                  <Sparkles size={20} /> AI Auto-Fill & Search
                </button>
              </div>
            ) : (
              <>
                <div className="filters-grid">
                  <input 
                    placeholder="Full Name"
                    value={filters.name}
                    onChange={(e) => setFilters({...filters, name: e.target.value})}
                    className="filter-input"
                  />
                  <input 
                    placeholder="EPIC Number"
                    value={filters.epicNo}
                    onChange={(e) => setFilters({...filters, epicNo: e.target.value})}
                    className="filter-input"
                  />
                  <select 
                    value={filters.constituency}
                    onChange={(e) => setFilters({...filters, constituency: e.target.value})}
                    className="filter-input"
                  >
                    <option value="">All Constituencies</option>
                    {(stats?.constituencies || []).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                  <select 
                    value={filters.gender}
                    onChange={(e) => setFilters({...filters, gender: e.target.value})}
                    className="filter-input"
                  >
                    <option value="All">All Genders</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                
                <div className="filters-grid">
                  <input 
                    type="number"
                    placeholder="Age From"
                    value={filters.ageFrom}
                    onChange={(e) => setFilters({...filters, ageFrom: e.target.value})}
                    className="filter-input"
                  />
                  <input 
                    type="number"
                    placeholder="Age To"
                    value={filters.ageTo}
                    onChange={(e) => setFilters({...filters, ageTo: e.target.value})}
                    className="filter-input"
                  />
                  <input 
                    placeholder="Pincode"
                    value={filters.pincode}
                    onChange={(e) => setFilters({...filters, pincode: e.target.value})}
                    className="filter-input"
                  />
                </div>

                <div className="search-actions flex flex-wrap gap-3 mt-4">
                  <button onClick={handleSearch} disabled={loading} className="search-btn" style={{flex: 1, borderRadius: '24px', justifyContent: 'center', display: 'flex', gap: '8px'}}>
                    {loading ? 'Searching...' : <><Search size={20} /> Search Voter List</>}
                  </button>
                  <button onClick={() => setFilters({ name:'', epicNo:'', constituency:'', gender:'All', ageFrom:'', ageTo:'', pincode:'' })} className="clear-search-btn px-6 py-4 bg-slate-100 dark:bg-slate-800 rounded-2xl font-bold hover:bg-slate-200 transition-all text-slate-700 dark:text-slate-300">
                    ✕ Clear
                  </button>
                </div>
              </>
            )}
          </div>
          
          <div className="w-full md:w-80 bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 border dark:border-slate-800 flex flex-col">
            <h4 className="font-bold mb-4 flex items-center gap-2"><Sparkles className="text-election-saffron" size={18}/> Search Assistant</h4>
            <div className="flex-1 min-h-[250px] overflow-y-auto space-y-3 mb-4 pr-2">
              {aiChat.map((msg, i) => (
                <div key={i} className={`p-3 rounded-xl text-sm ${msg.role === 'user' ? 'bg-election-saffron text-white ml-4 rounded-tr-none' : 'bg-white dark:bg-slate-800 border dark:border-slate-700 mr-4 rounded-tl-none'}`}>
                  {msg.content}
                </div>
              ))}
              {aiChat.length === 0 && <p className="text-sm text-slate-400 text-center mt-10">Ask me how to search or find specific voters!</p>}
            </div>
            <div className="flex gap-2 relative mt-auto">
              <input 
                value={aiQuery}
                onChange={e => setAiQuery(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleAiAssistant()}
                placeholder="Ask assistant..."
                className="w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-election-saffron transition-all"
              />
              <button onClick={handleAiAssistant} className="bg-election-saffron text-white p-3 rounded-xl hover:opacity-90 transition-all flex-shrink-0">
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Results Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <h3 className="text-2xl font-bold">Found {results.length} results</h3>
          <div className="flex items-center gap-4">
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="p-2 bg-white dark:bg-slate-900 border dark:border-slate-800 rounded-lg text-sm outline-none"
            >
              <option value="name">Sort by Name (A-Z)</option>
              <option value="age">Sort by Age</option>
              <option value="constituency">Sort by Constituency</option>
              <option value="serialNo">Sort by Serial No</option>
            </select>
            <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-election-green text-white rounded-lg font-bold text-sm">
              <Download size={16} /> Export CSV
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-24 text-center space-y-4">
            <div className="w-12 h-12 border-4 border-election-saffron border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-slate-500 font-medium">Scanning electoral roll...</p>
          </div>
        ) : results.length === 0 ? (
          <div className="glass-card p-16 text-center space-y-4">
            <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-full w-fit mx-auto text-slate-400">
              <Search size={48} />
            </div>
            <h4 className="text-xl font-bold">No results found</h4>
            <p className="text-slate-500">Try adjusting your filters or use <button onClick={() => setShowAiSearch(true)} className="text-election-saffron font-bold">AI Smart Search</button></p>
            <a href="https://voters.eci.gov.in" target="_blank" className="inline-block mt-4 text-sm font-bold text-blue-500">Visit Official ECI Portal</a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(currentResults || []).map((v, i) => (
              <div 
                key={v.id} 
                onClick={() => setSelectedVoter(v)}
                className="voter-card hover:scale-[1.02] transition-all cursor-pointer group"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-500">
                      <User size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-lg">{v.name}</h4>
                      <p className="text-xs font-mono text-slate-400">EPIC: {v.epicNo}</p>
                    </div>
                  </div>
                  <div className={`status-badge px-2 py-1 rounded-full text-[10px] font-bold uppercase flex items-center gap-1 ${
                    v.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'
                  }`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${v.status === 'Active' ? 'bg-green-600' : 'bg-orange-600'}`} />
                    {v.status}
                  </div>
                </div>
                
                <div className="voter-details space-y-2 text-sm text-slate-500">
                  <p className="flex items-center gap-2"><MapPin size={14} /> {v.address}</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <p><span className="font-bold">Age:</span> {v.age} | {v.gender}</p>
                    <p><span className="font-bold">Constituency:</span> {v.constituency}</p>
                  </div>
                  <div className="pt-2 flex items-center gap-4 border-t dark:border-slate-800 text-[10px] font-bold uppercase tracking-wider">
                    <span>Part: {v.partNo}</span>
                    <span>Serial: {v.serialNo}</span>
                    <span className="ml-auto text-election-saffron">Click for details →</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {results.length > resultsPerPage && (
          <div className="flex justify-center items-center gap-2 mt-8">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => prev - 1)}
              className="p-2 glass-card disabled:opacity-30"
            >
              <ChevronLeft size={24} />
            </button>
            <span className="font-bold text-sm">Page {currentPage} of {totalPages}</span>
            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(prev => prev + 1)}
              className="p-2 glass-card disabled:opacity-30"
            >
              <ChevronRight size={24} />
            </button>
          </div>
        )}
      </section>

      {/* Voter Detail Modal */}
      {selectedVoter && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 border dark:border-slate-800">
            <div className="p-6 border-b dark:border-slate-800 flex items-center justify-between">
              <h3 className="text-xl font-bold flex items-center gap-2"><Gavel className="text-election-saffron" /> Voter Details</h3>
              <button onClick={() => setSelectedVoter(null)} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-all"><X size={24} /></button>
            </div>
            
            <div className="p-8 overflow-y-auto max-h-[70vh] space-y-8">
              <div className="flex flex-col items-center text-center space-y-4">
                <div className="w-24 h-24 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-400">
                  <User size={48} />
                </div>
                <div>
                  <h2 className="text-3xl font-black">{selectedVoter.name}</h2>
                  <p className="text-election-saffron font-mono text-lg font-bold tracking-widest">{selectedVoter.epicNo}</p>
                </div>
                <div className={`px-4 py-1.5 rounded-full text-xs font-black uppercase flex items-center gap-2 ${
                  selectedVoter.status === 'Active' ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${selectedVoter.status === 'Active' ? 'bg-green-600' : 'bg-orange-600'} animate-pulse`} />
                  {selectedVoter.status} Voter
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Personal Information</h4>
                  <div className="space-y-2">
                    <p className="text-sm"><span className="text-slate-400 mr-2">Father:</span> <span className="font-bold">{selectedVoter.fatherName}</span></p>
                    <p className="text-sm"><span className="text-slate-400 mr-2">DOB:</span> <span className="font-bold">{selectedVoter.dob}</span></p>
                    <p className="text-sm"><span className="text-slate-400 mr-2">Age:</span> <span className="font-bold">{selectedVoter.age}</span></p>
                    <p className="text-sm"><span className="text-slate-400 mr-2">Gender:</span> <span className="font-bold">{selectedVoter.gender}</span></p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Electoral Details</h4>
                  <div className="space-y-2">
                    <p className="text-sm"><span className="text-slate-400 mr-2">Constituency:</span> <span className="font-bold">{selectedVoter.constituency}</span></p>
                    <p className="text-sm"><span className="text-slate-400 mr-2">Part No:</span> <span className="font-bold">{selectedVoter.partNo}</span></p>
                    <p className="text-sm"><span className="text-slate-400 mr-2">Serial No:</span> <span className="font-bold">{selectedVoter.serialNo}</span></p>
                    <p className="text-sm"><span className="text-slate-400 mr-2">State:</span> <span className="font-bold">{selectedVoter.state}</span></p>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border dark:border-slate-800 space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest text-slate-400">Polling Booth Location</h4>
                <div className="space-y-2">
                  <p className="text-sm font-bold flex items-start gap-2"><MapPin size={18} className="text-election-saffron shrink-0" /> {selectedVoter.boothName}</p>
                  <p className="text-sm flex items-start gap-2 pl-6 text-slate-500">
                    {selectedVoter.address}, PIN - {selectedVoter.pincode}
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedVoter.boothName + " " + selectedVoter.address)}`} 
                      target="_blank"
                      className="ml-2 text-blue-500 hover:underline flex items-center gap-1"
                    >
                      <ExternalLink size={12} /> View on Maps
                    </a>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-4 border-t dark:border-slate-800">
                <button onClick={() => printVoterSlip(selectedVoter)} className="flex-1 py-3 bg-election-saffron text-white rounded-xl font-bold flex items-center justify-center gap-2">
                  <Printer size={18} /> Print Card
                </button>
                <button className="flex-1 py-3 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold flex items-center justify-center gap-2">
                  <Mail size={18} /> Email Details
                </button>
                <button onClick={() => setSelectedVoter(null)} className="w-full py-3 text-slate-500 font-bold">Close</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Assistant Chat Popup */}
      <div className="fixed bottom-8 right-8 z-[80] flex flex-col items-end gap-4 pointer-events-none">
        {showAiAssistant && (
          <div className="w-[350px] h-[450px] glass-card flex flex-col shadow-2xl pointer-events-auto animate-in slide-in-from-bottom-8 overflow-hidden border-2 border-election-saffron/20">
            <div className="p-4 bg-election-saffron text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles size={18} />
                <span className="font-bold">Search Assistant</span>
              </div>
              <button onClick={() => setShowAiAssistant(false)}><X size={18} /></button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
              <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-2xl rounded-tl-none text-xs">
                I'm VoteBot Search Assistant. I can help you find voters, constituencies, or explain electoral data. Try asking: 
                <br/><br/>
                • "How many female voters?"
                <br/>
                • "Where is Rajesh Kumar?"
              </div>
              {(aiChat || []).map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`p-3 rounded-2xl max-w-[80%] text-xs ${msg.role === 'user' ? 'bg-election-saffron text-white rounded-tr-none' : 'bg-slate-100 dark:bg-slate-800 rounded-tl-none'}`}>
                    {msg.content}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t dark:border-slate-800">
              <div className="flex gap-2">
                <input 
                  value={aiQuery}
                  onChange={(e) => setAiQuery(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleAiAssistant()}
                  placeholder="Ask search assistant..."
                  className="flex-1 p-2 bg-slate-50 dark:bg-slate-900 border dark:border-slate-800 rounded-lg text-xs outline-none focus:ring-1 focus:ring-election-saffron"
                />
                <button onClick={handleAiAssistant} className="p-2 bg-election-saffron text-white rounded-lg"><ChevronRight size={18} /></button>
              </div>
            </div>
          </div>
        )}
        <button 
          onClick={() => setShowAiAssistant(!showAiAssistant)}
          className="p-4 bg-election-saffron text-white rounded-full shadow-2xl hover:scale-110 transition-all pointer-events-auto"
        >
          {showAiAssistant ? <X size={28} /> : <MessageSquare size={28} />}
        </button>
      </div>
    </div>
  );
};

export default VoterSearch;
