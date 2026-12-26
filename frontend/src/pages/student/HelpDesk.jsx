import { useState, useRef, useEffect } from "react";
import Card from "../../components/ui/Card";
import ideaLabLogo from "../../assets/logos/idealab.jpeg";

/* ================= APPROVED KNOWLEDGE BASE ================= */
const KNOWLEDGE_BASE = [
  {
    keywords: ["register", "registration"],
    answer:
      "Students can register only for LIVE AICTE IDEA Lab events from the Live Events page. Registration creates a pending approval state until verified by the administrator.",
  },
  {
    keywords: ["attendance", "mark attendance"],
    answer:
      "Attendance is marked strictly via a Google Form provided by the coordinator. No QR codes or in-app attendance marking is used. Submission using registered email and roll number is mandatory.",
  },
  {
    keywords: ["feedback", "why feedback", "feedback mandatory"],
    answer:
      "Feedback submission is mandatory for all participants. If feedback is not submitted successfully, the participation certificate will not be generated, even if attendance is marked.",
  },
  {
    keywords: ["certificate", "certificate eligibility"],
    answer:
      "Certificates are generated only for students who have approved registration, attendance submitted, feedback submitted, and event completed. No manual requests or overrides are permitted.",
  },
  {
    keywords: ["my registrations", "registrations"],
    answer:
      "You can view all events you have registered for, along with approval and completion status, in the My Registrations section of the student portal.",
  },
];

const FALLBACK_MESSAGE =
  "I don't have that specific information in my system yet. Please contact the IDEA Lab coordinator for further assistance.";

function HelpDesk() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hello! 👋 I'm your AICTE IDEA Lab assistant. How can I help you today?",
    },
  ]);
  const [input, setInput] = useState("");
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Absolutely lock parent scrolling and height when help desk is open
    const parent = document.querySelector('main');
    if (parent) {
      parent.style.overflow = "hidden";
      parent.style.height = "calc(100vh - 56px)";
      parent.style.minHeight = "0";
      parent.style.padding = "0"; // Remove padding to fit entire page
    }
    return () => {
      if (parent) {
        parent.style.overflow = "auto";
        parent.style.height = "auto";
        parent.style.minHeight = "100vh";
        parent.style.padding = "24px"; // Restore padding
      }
    };
  }, []);

  const getResponse = (question) => {
    const q = question.toLowerCase();
    const matched = KNOWLEDGE_BASE.find((item) =>
      item.keywords.some((keyword) => q.includes(keyword))
    );
    return matched ? matched.answer : FALLBACK_MESSAGE;
  };

  const handleSend = (textInput = input) => {
    if (!textInput.trim()) return;

    const userMessage = { role: "user", text: textInput };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    // Simulate assistant typing delay
    setTimeout(() => {
      const assistantReply = {
        role: "assistant",
        text: getResponse(textInput),
      };
      setMessages((prev) => [...prev, assistantReply]);
    }, 600);
  };

  const suggestedQuestions = [
    "How do I register for an event?",
    "How is attendance marked?",
    "Why is feedback mandatory?",
    "When will I get my certificate?",
    "Where can I see my registrations?",
  ];

  return (
    <div style={containerStyle}>
      <style>
        {`
          /* Hide internal chat scrollbar */
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
          .hide-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }

          /* Force hide main layout scrollbar when Help Desk is active */
          main::-webkit-scrollbar {
            display: none !important;
          }
          main {
            -ms-overflow-style: none !important;
            scrollbar-width: none !important;
          }
          
          /* Hide body scrollbar just in case */
          body::-webkit-scrollbar {
            display: none !important;
          }
          body {
            -ms-overflow-style: none !important;
            scrollbar-width: none !important;
            overflow: hidden !important;
          }

          .suggested-box:hover .suggested-box-text {
            color: #0F172A !important;
          }
          
          .input-field-custom::placeholder {
            color: #94A3B8 !important;
          }

          .send-btn-custom {
            background-color: #2563EB !important;
            color: #FFFFFF !important;
            box-shadow: 0 2px 6px rgba(0,0,0,0.25) !important;
          }
          .send-btn-custom:hover:not(:disabled) {
            background-color: #1D4ED8 !important;
          }
          .send-btn-custom:active:not(:disabled) {
            background-color: #1E40AF !important;
          }
          .send-btn-custom:disabled {
            background-color: #e5e5e5 !important;
            color: #a3a3a3 !important;
            box-shadow: none !important;
          }

          .assistant-bubble-custom:hover {
            background-color: rgba(255, 255, 255, 0.12) !important;
          }
        `}
      </style>
      {/* ================= CHAT HEADER ================= */}
      <div style={headerStyle}>
        <h2 style={headerTitleStyle}>IDEALab Support</h2>
        <p style={headerSubtitleStyle}>AI Assistant</p>
      </div>

      {/* ================= CHAT BOX ================= */}
      <div style={messageContainerStyle} className="hide-scrollbar">
        {messages.length === 1 && (
          <div style={welcomeContainer}>
            <div style={logoCircle}>
              <img src={ideaLabLogo} alt="Logo" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
            </div>
            <h1 style={welcomeTitle}>How can I help you today?</h1>
            <div style={suggestedGrid}>
              {suggestedQuestions.map((q, i) => (
                <button
                  key={i}
                  className="suggested-box"
                  style={suggestedBox}
                  onClick={() => handleSend(q)}
                >
                  <span style={suggestedBoxText} className="suggested-box-text">{q}</span>
                  <span style={suggestedBoxIcon}>→</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div key={idx} style={messageWrapper}>
            <div
              style={msg.role === "assistant" ? assistantRow : userRow}
            >
              {msg.role === "assistant" && (
                <div style={assistantIcon}>
                  <img src={ideaLabLogo} alt="AI" style={{ width: "100%", height: "100%", borderRadius: "50%", objectFit: "cover" }} />
                </div>
              )}
              <div
                className={msg.role === "assistant" ? "assistant-bubble-custom" : ""}
                style={msg.role === "assistant" ? assistantBubble : userBubble}
              >
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* ================= INPUT AREA ================= */}
      <div style={inputAreaWrapper}>
        {messages.length > 1 && (
          <div style={minimalSuggestions}>
            {suggestedQuestions.slice(0, 3).map((q, i) => (
              <button key={i} style={miniChip} onClick={() => handleSend(q)}>
                {q}
              </button>
            ))}
          </div>
        )}

        <div style={inputContainerStyle}>
          <input
            type="text"
            placeholder="Message IDEALab Support..."
            className="input-field-custom"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            style={inputFieldStyle}
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim()}
            className="send-btn-custom"
            style={sendButtonStyle}
          >
            ↑
          </button>
        </div>
        <p style={disclaimerStyle}>
          IDEALab Assistant may provide info based on system guidelines. Always verify with your coordinator.
        </p>
      </div>
    </div >
  );
}

/* ================= MODERN CHATGPT-INSPIRED STYLES ================= */

const containerStyle = {
  display: "flex",
  flexDirection: "column",
  height: "calc(100vh - 56px)", /* Exact height minus app header */
  width: "100%",
  background: "linear-gradient(90deg, #5c6ff4, #e870c2)",
  overflow: "hidden",
  position: "relative",
  borderTopLeftRadius: "24px",
};

const headerStyle = {
  padding: "12px 20px",
  textAlign: "center",
  flexShrink: 0,
  background: "rgba(255, 255, 255, 0.08)",
  backdropFilter: "blur(20px)",
  WebkitBackdropFilter: "blur(20px)",
  borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
  zIndex: 10,
};

const headerTitleStyle = {
  fontSize: "16px",
  fontWeight: "700",
  margin: 0,
  color: "#FFFFFF",
};

const headerSubtitleStyle = {
  fontSize: "11px",
  color: "rgba(255, 255, 255, 0.8)",
  margin: "2px 0 0 0",
};

const messageContainerStyle = {
  flex: 1,
  overflowY: "auto",
  padding: "40px 0",
  display: "flex",
  flexDirection: "column",
  gap: "32px",
  scrollBehavior: "smooth",
  backgroundColor: "transparent",
  msOverflowStyle: "none",
  scrollbarWidth: "none",
};

const welcomeContainer = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  padding: "60px 20px",
  maxWidth: "768px",
  margin: "auto",
};

const logoCircle = {
  width: "56px",
  height: "56px",
  backgroundColor: "#000",
  borderRadius: "50%",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "28px",
  marginBottom: "20px",
};

const welcomeTitle = {
  fontSize: "28px",
  fontWeight: "600",
  marginBottom: "40px",
  textAlign: "center",
  color: "#F1F5F9",
};

const suggestedGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "12px",
  width: "100%",
};

const suggestedBox = {
  padding: "16px 20px",
  backgroundColor: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: "12px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  textAlign: "left",
  transition: "all 0.2s ease",
  outline: "none",
};

const suggestedBoxText = {
  fontSize: "14px",
  fontWeight: "600",
  color: "#1E293B",
  lineHeight: "1.4",
  transition: "color 0.2s ease",
};

const suggestedBoxIcon = {
  color: "#64748B",
  fontSize: "18px",
  marginLeft: "12px",
};

const messageWrapper = {
  width: "100%",
  maxWidth: "768px",
  margin: "0 auto",
  padding: "0 20px",
  boxSizing: "border-box",
};

const assistantRow = {
  display: "flex",
  gap: "16px",
  alignItems: "flex-start",
};

const userRow = {
  display: "flex",
  justifyContent: "flex-end",
};

const assistantIcon = {
  width: "32px",
  height: "32px",
  borderRadius: "50%",
  backgroundColor: "rgba(255,255,255,0.08)",
  color: "#fff",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: "16px",
  flexShrink: 0,
};

const assistantBubble = {
  padding: "12px 16px",
  fontSize: "16px",
  lineHeight: "1.6",
  color: "#E5E7EB",
  backgroundColor: "rgba(255, 255, 255, 0.06)",
  border: "1px solid rgba(255,255,255,0.12)",
  backdropFilter: "blur(4px)",
  borderRadius: "16px",
  flex: "0 1 auto",
  maxWidth: "80%",
  transition: "background-color 0.2s ease",
};

const userBubble = {
  padding: "10px 20px",
  backgroundColor: "#f4f4f4",
  borderRadius: "24px",
  fontSize: "16px",
  lineHeight: "1.5",
  maxWidth: "80%",
  color: "#111827",
};

const inputAreaWrapper = {
  padding: "16px 20px 32px",
  backgroundColor: "transparent",
  flexShrink: 0,
  zIndex: 10,
};

const minimalSuggestions = {
  display: "flex",
  gap: "8px",
  marginBottom: "16px",
  justifyContent: "center",
  flexWrap: "wrap",
  maxWidth: "768px",
  margin: "0 auto 16px",
};

const miniChip = {
  padding: "6px 14px",
  backgroundColor: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: "20px",
  fontSize: "13px",
  color: "#374151",
  fontWeight: "500",
  cursor: "pointer",
  transition: "all 0.2s ease",
};

const inputContainerStyle = {
  display: "flex",
  alignItems: "center",
  position: "relative",
  maxWidth: "768px",
  margin: "0 auto",
  border: "1px solid #e5e5e5",
  borderRadius: "24px",
  padding: "10px 10px 10px 20px",
  backgroundColor: "#fff",
  boxShadow: "0 2px 12px rgba(0, 0, 0, 0.04)",
};

const inputFieldStyle = {
  flex: 1,
  border: "none",
  outline: "none",
  fontSize: "16px",
  backgroundColor: "transparent",
  color: "#0F172A",
  padding: "4px 0",
};

const sendButtonStyle = {
  width: "36px",
  height: "36px",
  borderRadius: "18px",
  border: "none",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  cursor: "pointer",
  fontSize: "20px",
  transition: "all 0.2s ease",
};

const disclaimerStyle = {
  fontSize: "12px",
  color: "#CBD5E1",
  opacity: "0.85",
  fontWeight: "400",
  textAlign: "center",
  marginTop: "12px",
};

export default HelpDesk;