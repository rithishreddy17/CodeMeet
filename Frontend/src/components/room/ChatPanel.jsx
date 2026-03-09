import { Send } from 'lucide-react';

const ChatPanel = ({ 
  messages, 
  chatInput, 
  setChatInput, 
  handleSendChat, 
  currentUserId, 
  messagesEndRef 
}) => {
  return (
    <div className="flex-1 flex flex-col min-h-0 max-h-[calc(100vh-360px)] p-5 overflow-hidden">
      <h3 className="text-lg font-semibold text-white mb-3">💬 Chat</h3>
      <div className="flex-1 bg-slate-950 rounded-2xl p-4 overflow-y-auto space-y-3 text-sm min-h-0">
        {messages.map((msg) => {
          const mine = msg.userId === currentUserId;
          return (
            <div key={msg.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] px-4 py-3 rounded-2xl break-words shadow-sm
                ${mine ? 'bg-cyan-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-100 rounded-bl-none'}`}>
                <div className="text-[11px] opacity-80 mb-1 flex items-center gap-1.5">
                  <span className="font-medium">{msg.username}</span>
                  <span className="text-[10px] opacity-60">• {msg.time}</span>
                </div>
                <div className="leading-relaxed">{msg.text}</div>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>
      <div className="mt-4 flex gap-2">
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendChat(); } }}
          placeholder="Type a message…"
          className="flex-1 bg-slate-800 border border-slate-700 focus:border-cyan-500 rounded-2xl px-5 py-3 text-sm outline-none placeholder:text-slate-500"
        />
        <button onClick={handleSendChat}
          className="bg-cyan-600 hover:bg-cyan-500 w-12 h-12 flex items-center justify-center rounded-2xl transition-colors">
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

export default ChatPanel;
