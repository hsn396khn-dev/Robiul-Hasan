import React, { useState, useEffect } from "react";
import ReactMarkdown from 'react-markdown';
import { 
  MessageSquare, 
  Phone, 
  ShieldAlert, 
  Trash2, 
  History, 
  Activity, 
  Search,
  Settings,
  Bell,
  Cpu,
  Lock,
  Globe,
  Zap,
  ChevronRight,
  ShieldCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { auth, db } from "../lib/firebase";
import { collection, query, where, onSnapshot, orderBy, limit } from "firebase/firestore";
import { format } from "date-fns";

// Simulation Data for "Unified Apps"
const APPS = [
  { id: 'whatsapp', name: 'WhatsApp', color: '#25D366' },
  { id: 'messenger', name: 'Messenger', color: '#00B2FF' },
  { id: 'telegram', name: 'Telegram', color: '#24A1DE' },
  { id: 'signal', name: 'Signal', color: '#3A71F1' },
];

export function SecureHub() {
  const [activeTab, setActiveTab] = useState<'messages' | 'calls' | 'security'>('messages');
  const [searchQuery, setSearchQuery] = useState("");
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Real-time listener for messages
  useEffect(() => {
    if (!auth.currentUser) return;

    const messagesRef = collection(db, "users", auth.currentUser.uid, "messages");
    const q = query(messagesRef, orderBy("timestamp", "desc"), limit(50));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setMessages(msgs);
      setLoading(false);
    }, (error) => {
      console.error("Firestore error:", error);
      setLoading(false);
      // Fallback for demo if permission denied (likely empty DB)
      setMessages(DUMMY_MESSAGES);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="flex h-screen bg-[#0A0A0A] text-white font-sans overflow-hidden">
      {/* --- Sidebar (Tactical Navigation) --- */}
      <aside className="w-20 bg-[#151619] border-r border-[#2A2B2F] flex flex-col items-center py-8 gap-8">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF4E00] to-[#FF8C00] flex items-center justify-center shadow-[0_0_15px_rgba(255,78,0,0.3)]">
          <ShieldAlert className="w-6 h-6 text-white" />
        </div>

        <nav className="flex-1 flex flex-col gap-6">
          <NavIcon 
            icon={<MessageSquare />} 
            active={activeTab === 'messages'} 
            onClick={() => setActiveTab('messages')}
            label="Inbound"
          />
          <NavIcon 
            icon={<Phone />} 
            active={activeTab === 'calls'} 
            onClick={() => setActiveTab('calls')}
            label="Voice"
          />
          <NavIcon 
            icon={<Activity />} 
            active={activeTab === 'security'} 
            onClick={() => setActiveTab('security')}
            label="Status"
          />
        </nav>

        <div className="flex flex-col gap-6 mt-auto">
          <NavIcon icon={<Bell />} active={false} onClick={() => {}} />
          <NavIcon icon={<Settings />} active={false} onClick={() => {}} />
          <div className="w-10 h-10 rounded-full border border-[#2A2B2F] bg-[#151619] flex items-center justify-center overflow-hidden">
             <img src={auth.currentUser?.photoURL || ""} alt="U" className="w-full h-full object-cover" />
          </div>
        </div>
      </aside>

      {/* --- Main Content Area --- */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header Bar */}
        <header className="h-16 border-bottom border-[#2A2B2F] bg-[#0A0A0A]/80 backdrop-blur-md flex items-center px-8 justify-between z-10">
          <div className="flex items-center gap-4">
             <div className="h-8 w-[1px] bg-[#2A2B2F]" />
             <div className="text-xs font-mono text-[#8E9299] tracking-[0.2em] uppercase">
                HUB // {activeTab}
             </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative group">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#5A5A40]" />
               <input 
                 type="text" 
                 placeholder="SEARCH SECURE CHANNEL..."
                 className="bg-[#151619] border border-[#2A2B2F] rounded-lg py-1.5 pl-10 pr-4 text-xs font-mono focus:outline-none focus:border-[#FF4E00] w-64 transition-all"
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
               />
            </div>
            <div className="flex items-center gap-2 text-[10px] text-[#25D366] font-mono">
               <div className="w-1.5 h-1.5 bg-[#25D366] rounded-full animate-pulse" />
               ENCRYPTION: ACTIVE
            </div>
          </div>
        </header>

        {/* Content View */}
        <div className="flex-1 overflow-y-auto p-8 relative">
          <AnimatePresence mode="wait">
            {activeTab === 'messages' && (
              <motion.div 
                key="msg"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-4xl mx-auto space-y-6"
              >
                <div className="flex items-center justify-between mb-8">
                   <h2 className="text-3xl font-bold tracking-tight">Intercepted Data</h2>
                   <div className="flex gap-2">
                      {APPS.map(app => (
                        <div key={app.id} className="px-3 py-1 bg-[#151619] border border-[#2A2B2F] rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-2">
                           <div className="w-2 h-2 rounded-full" style={{ background: app.color }} />
                           {app.name}
                        </div>
                      ))}
                   </div>
                </div>

                <div className="space-y-4">
                   {messages.map((msg, i) => (
                     <MessageItem key={msg.id || i} message={msg} i={i} />
                   ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'security' && (
               <SecurityView />
            )}
            
            {activeTab === 'calls' && (
               <CallsView />
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* --- Right Panel (Context/Metadata) --- */}
      <aside className="w-80 bg-[#151619] border-l border-[#2A2B2F] flex flex-col p-6 overflow-y-auto hidden xl:flex">
         <div className="mb-8">
            <h3 className="text-xs font-mono text-[#5A5A40] uppercase tracking-widest mb-4">Security Analytics</h3>
            <div className="bg-[#0A0A0A] border border-[#2A2B2F] rounded-xl p-4 space-y-4">
               <StatRow label="Monitored Apps" value="12" />
               <StatRow label="Encrypted Traffic" value="4.2 GB" />
               <StatRow label="Deleted Recovery" value="84" highlight />
               <StatRow label="Threats Blocked" value="1,024" />
            </div>
         </div>

         <div className="mb-8">
            <h3 className="text-xs font-mono text-[#5A5A40] uppercase tracking-widest mb-4">AI Recovery Status</h3>
            <div className="relative h-2 bg-[#0A0A0A] rounded-full overflow-hidden border border-[#2A2B2F]">
               <motion.div 
                 className="absolute inset-0 bg-[#FF4E00]" 
                 initial={{ width: 0 }}
                 animate={{ width: '88%' }}
                 transition={{ duration: 2 }}
               />
            </div>
            <div className="flex justify-between mt-2 text-[10px] font-mono">
               <span>Deep Kernel Scan</span>
               <span>88% Accuracy</span>
            </div>
         </div>

         <div className="flex-1">
            <h3 className="text-xs font-mono text-[#5A5A40] uppercase tracking-widest mb-4">System Alerts</h3>
            <ul className="space-y-3">
               <AlertItem 
                 type="deleted" 
                 title="Message Recovered" 
                 desc="A message from 'David' was recovered on WhatsApp."
               />
               <AlertItem 
                 type="security" 
                 title="Global Scan" 
                 desc="No unauthorized access attempts in the last 24h."
               />
            </ul>
         </div>
      </aside>
    </div>
  );
}

function NavIcon({ icon, active, onClick, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={`group relative w-12 h-12 flex flex-col items-center justify-center rounded-xl transition-all ${
        active 
          ? 'bg-[#FF4E00] text-white shadow-[0_0_15px_rgba(255,78,0,0.2)]' 
          : 'bg-transparent text-[#5A5A40] hover:text-white hover:bg-[#2A2B2F]'
      }`}
    >
      {React.cloneElement(icon, { size: 20 })}
      {label && (
        <span className="absolute left-16 px-2 py-1 bg-[#151619] border border-[#2A2B2F] text-[9px] uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap rounded pointer-events-none">
          {label}
        </span>
      )}
    </button>
  );
}

function MessageItem({ message, i }: any) {
  const [showHistory, setShowHistory] = useState(false);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: i * 0.05 }}
      className={`group bg-[#151619] border border-[#2A2B2F] rounded-2xl p-5 hover:border-[#FF4E00]/50 transition-all ${message.isDeleted ? 'bg-[#1A0A0A] border-[#FF4444]/30' : ''}`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#2A2B2F] rounded-full flex items-center justify-center font-bold text-sm">
            {message.senderName[0]}
          </div>
          <div>
            <div className="font-semibold text-sm flex items-center gap-2">
              {message.senderName}
              {message.isDeleted && <span className="bg-[#FF4444]/20 text-[#FF4444] text-[8px] px-1.5 py-0.5 rounded uppercase tracking-widest border border-[#FF4444]/40">RECOVERED</span>}
            </div>
            <div className="text-[10px] text-[#5A5A40] font-mono flex items-center gap-1">
               <Globe className="w-3 h-3" />
               {message.app} • {format(message.timestamp, 'HH:mm')}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
           {message.isDeleted && (
             <button 
               onClick={() => setShowHistory(!showHistory)}
               className="p-2 hover:bg-white/5 rounded-lg text-[#FF4E00]"
             >
               <History size={16} />
             </button>
           )}
           <button className="p-2 hover:bg-white/5 rounded-lg text-[#5A5A40]">
             <ChevronRight size={16} />
           </button>
        </div>
      </div>
      
      <div className="text-sm text-[#E4E3E0] leading-relaxed relative markdown-body">
        <ReactMarkdown>{message.content}</ReactMarkdown>
        {message.isDeleted && (
           <div className="mt-2 pl-3 border-l-2 border-[#FF4444] italic text-[#8E9299]">
             "Deleted by user instantly after delivery"
           </div>
        )}
      </div>

      <AnimatePresence>
        {showHistory && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-[#0A0A0A] rounded-lg mt-4 mt-4 border border-[#2A2B2F] p-4 text-xs font-mono"
          >
             <div className="text-[#FF4E00] mb-2 uppercase tracking-widest text-[9px]">INTERCEPT LOG:</div>
             <div className="space-y-1 opacity-70">
                <div>[04:22:12] Incoming stream from Telegram API...</div>
                <div className="text-[#25D366]">[04:22:13] Payload Intercepted: "{message.content}"</div>
                <div className="text-[#FF4444]">[04:22:15] DELETE command received from peer device.</div>
                <div>[04:22:15] Action: BLOCK_DELETE | Status: SAVED TO SECURE VAULT.</div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function StatRow({ label, value, highlight }: any) {
  return (
    <div className="flex justify-between items-center text-xs">
       <span className="text-[#5A5A40] font-mono flex items-center gap-2">
          {label}
       </span>
       <span className={`font-bold font-mono ${highlight ? 'text-[#FF4E00]' : 'text-[#E4E3E0]'}`}>{value}</span>
    </div>
  );
}

function AlertItem({ type, title, desc }: any) {
  return (
    <li className="flex gap-3">
       <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${type === 'deleted' ? 'bg-[#FF4444]' : 'bg-[#FF4E00]'}`} />
       <div className="space-y-0.5">
          <div className="text-[11px] font-bold tracking-tight">{title}</div>
          <div className="text-[10px] text-[#5A5A40] leading-tight">{desc}</div>
       </div>
    </li>
  );
}

function SecurityView() {
  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
       <div className="col-span-full mb-8">
          <h2 className="text-3xl font-bold mb-2">Omni-Vault Security Monitoring</h2>
          <p className="text-[#8E9299]">AI-driven intrusion detection and message integrity scans.</p>
       </div>

       <div className="bg-[#151619] border border-[#2A2B2F] rounded-3xl p-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
             <Zap size={120} />
          </div>
          <div className="flex items-center gap-4 mb-8">
             <div className="p-3 bg-[#FF4E00]/10 rounded-2xl">
                <Cpu className="text-[#FF4E00]" />
             </div>
             <div>
                <h4 className="font-bold">Neural Engine v5.0</h4>
                <p className="text-xs text-[#5A5A40]">Processing 854 ops/sec</p>
             </div>
          </div>
          <div className="space-y-6">
             <SecurityMetric label="Encryption Strength" value="RSA-4096" />
             <SecurityMetric label="Anomaly Detection" value="Active (High)" />
             <SecurityMetric label="Quantum Resistance" value="Enabled" />
          </div>
       </div>

       <div className="bg-[#151619] border border-[#2A2B2F] rounded-3xl p-8 flex flex-col items-center justify-center text-center">
          <div className="relative w-32 h-32 mb-6">
             <svg className="w-full h-full transform -rotate-90">
                <circle cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-[#2A2B2F]" />
                <circle cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="377" strokeDashoffset="37" className="text-[#FF4E00]" />
             </svg>
             <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-2xl font-bold">92%</span>
                <span className="text-[8px] uppercase tracking-widest text-[#5A5A40]">Safe</span>
             </div>
          </div>
          <h4 className="font-bold text-lg mb-2">Real-time Perimeter</h4>
          <p className="text-xs text-[#8E9299] max-w-[200px]">System integrity checked 3 minutes ago. All protocols operating nominally.</p>
       </div>
    </div>
  );
}

function SecurityMetric({ label, value }: any) {
  return (
    <div className="space-y-2">
       <div className="flex justify-between text-[11px] font-mono text-[#5A5A40]">
          <span>{label}</span>
          <span className="text-[#E4E3E0]">{value}</span>
       </div>
       <div className="h-1 bg-[#0A0A0A] rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-[#FF4E00]" 
            initial={{ width: 0 }} 
            animate={{ width: '100%' }}
            transition={{ duration: 1.5 }}
          />
       </div>
    </div>
  );
}

function CallsView() {
  return (
     <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
           <h2 className="text-3xl font-bold">Encrypted Voice Portal</h2>
           <button className="px-6 py-2 bg-[#FF4E00] rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-[#FF8C00] transition-colors shadow-lg shadow-[#FF4E00]/20">
              New Secure Call
           </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
           {DUMMY_CALLS.map((call, i) => (
             <div key={i} className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-gradient-to-br from-[#2A2B2F] to-[#151619] rounded-xl flex items-center justify-center">
                      <Phone size={20} className="text-[#8E9299]" />
                   </div>
                   <div>
                      <div className="font-bold">{call.callerName}</div>
                      <div className="text-[10px] text-[#5A5A40] font-mono uppercase">{call.status} • {call.app}</div>
                   </div>
                </div>
                <div className="text-[10px] font-mono text-[#5A5A40]">
                   {call.time}
                </div>
             </div>
           ))}
        </div>
     </div>
  );
}

const DUMMY_MESSAGES = [
  { 
    id: '1', 
    senderName: 'David Miller', 
    content: "Hey, check the file I just sent you about the project specifications. It's really sensitive so handle with care.", 
    app: 'WhatsApp', 
    timestamp: Date.now() - 3600000,
    isDeleted: false
  },
  { 
    id: '2', 
    senderName: 'Unknown Node', 
    content: "WARNING: Payload Detected. Accessing encrypted session 2948-ABX.", 
    app: 'Telegram', 
    timestamp: Date.now() - 7200000,
    isDeleted: true
  },
  { 
    id: '3', 
    senderName: 'Sarah Connors', 
    content: "Are we still meeting at 8? Don't forget to bring the key to the main terminal.", 
    app: 'Messenger', 
    timestamp: Date.now() - 86400000,
    isDeleted: false
  },
  { 
    id: '4', 
    senderName: 'Alex Rivera', 
    content: "The transaction ID was TR-99482. Please confirm receipt immediately.", 
    app: 'Signal', 
    timestamp: Date.now() - 90400000,
    isDeleted: true
  },
];

const DUMMY_CALLS = [
  { callerName: 'Project Leader', status: 'Missed', app: 'WhatsApp', time: '10:44' },
  { callerName: 'Alex Rivera', status: 'Incoming', app: 'Signal', time: '09:12' },
  { callerName: 'David Miller', status: 'Outgoing', app: 'Telegram', time: '08:05' },
];
