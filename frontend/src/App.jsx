
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Bot, Plus, MessageSquare, FolderOpen, Workflow,
  Settings, Search, Paperclip, Send, Globe, FileText,
  Brain, Sparkles, Menu, PanelLeftClose, ArrowLeft,
  Trash2, Activity, CheckCircle, AlertCircle
} from "lucide-react";
import "./App.css";

const API_URL = "http://localhost:8000";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [activePage, setActivePage] = useState("Chats");
  const [projects, setProjects] = useState([]);
  const [projectName, setProjectName] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [backendStatus, setBackendStatus] = useState("Not checked");

  async function sendMessage(e) {
    e.preventDefault();
    if (!message.trim() || loading) return;

    const userMessage = message.trim();
    setMessages((prev) => [
      ...prev,
      { role: "user", content: userMessage }
    ]);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "AI request failed");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `**Connection error:** ${error.message}`
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function newChat() {
    setMessages([]);
    setMessage("");
    setActivePage("Chats");
    setSelectedProject(null);
  }

  function navigate(page) {
    setActivePage(page);
    setSelectedProject(null);
  }

  function createProject(e) {
    e.preventDefault();
    if (!projectName.trim()) return;

    const project = {
      id: Date.now(),
      name: projectName.trim(),
      createdAt: new Date().toLocaleDateString(),
    };

    setProjects((prev) => [...prev, project]);
    setProjectName("");
  }

  function deleteProject(id) {
    setProjects((prev) => prev.filter((project) => project.id !== id));
    setSelectedProject(null);
  }

  async function checkBackend() {
    setBackendStatus("Checking...");
    try {
      const response = await fetch(`${API_URL}/api/health`);
      if (!response.ok) throw new Error("Backend unavailable");
      const data = await response.json();
      setBackendStatus(
        data.status === "healthy" && data.ai_configured
          ? "Connected"
          : "Needs attention"
      );
    } catch {
      setBackendStatus("Disconnected");
    }
  }

  const navItems = [
    { name: "Chats", icon: MessageSquare },
    { name: "Projects", icon: FolderOpen },
    { name: "Agents", icon: Workflow },
  ];

  const cardStyle = {
    background: "rgba(255,255,255,0.045)",
    border: "1px solid rgba(255,255,255,0.10)",
    borderRadius: "14px",
    padding: "22px",
    color: "inherit",
  };

  const actionStyle = {
    background: "rgba(255,255,255,0.07)",
    border: "1px solid rgba(255,255,255,0.13)",
    borderRadius: "10px",
    padding: "12px 16px",
    color: "inherit",
    cursor: "pointer",
  };

  function renderProjects() {
    if (selectedProject) {
      return (
        <div style={{ maxWidth: 900, margin: "35px auto", padding: 20 }}>
          <button style={actionStyle} onClick={() => setSelectedProject(null)}>
            <ArrowLeft size={16} /> Back to Projects
          </button>

          <h1 style={{ marginTop: 30 }}>{selectedProject.name}</h1>
          <p>This is your project workspace.</p>

          <div style={{ ...cardStyle, marginTop: 25 }}>
            <FolderOpen size={28} />
            <h3>Project overview</h3>
            <p>Created: {selectedProject.createdAt}</p>
            <p>
              Project storage and persistent project files will be added
              in a future development stage.
            </p>
            <button
              style={{ ...actionStyle, marginTop: 12 }}
              onClick={() => deleteProject(selectedProject.id)}
            >
              <Trash2 size={16} /> Delete project
            </button>
          </div>
        </div>
      );
    }

    return (
      <div style={{ maxWidth: 1000, margin: "35px auto", padding: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 15, flexWrap: "wrap" }}>
          <div>
            <h1>My Projects</h1>
            <p>Organize and manage your work in NEXUS.</p>
          </div>
          <span>{projects.length} projects</span>
        </div>

        <form
          onSubmit={createProject}
          style={{ ...cardStyle, display: "flex", gap: 10, marginTop: 25, flexWrap: "wrap" }}
        >
          <input
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="Enter a new project name..."
            style={{
              flex: 1,
              minWidth: 180,
              padding: 13,
              borderRadius: 8,
              border: "1px solid #555",
              background: "#171923",
              color: "white",
            }}
          />
          <button type="submit" style={actionStyle}>
            <Plus size={17} /> Create Project
          </button>
        </form>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))",
          gap: 18,
          marginTop: 25
        }}>
          {projects.map((project) => (
            <button
              key={project.id}
              onClick={() => setSelectedProject(project)}
              style={{ ...cardStyle, textAlign: "left", cursor: "pointer" }}
            >
              <FolderOpen size={27} />
              <h3>{project.name}</h3>
              <p>Created {project.createdAt}</p>
              <span>Open project →</span>
            </button>
          ))}
        </div>

        {projects.length === 0 && (
          <div style={{ ...cardStyle, marginTop: 20, textAlign: "center" }}>
            <FolderOpen size={35} />
            <h3>No projects yet</h3>
            <p>Create your first project using the box above.</p>
          </div>
        )}
      </div>
    );
  }

  function renderAgents() {
    return (
      <div style={{ maxWidth: 1000, margin: "35px auto", padding: 20 }}>
        <h1>NEXUS Agents</h1>
        <p>Your AI workspace and agent capabilities.</p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))",
          gap: 18,
          marginTop: 28
        }}>
          <div style={cardStyle}>
            <Bot size={30} />
            <h3>NEXUS AI Assistant</h3>
            <p>Chat with Gemini using natural language.</p>
            <span style={{ color: "#55d99a" }}>● Available</span>
            <br />
            <button
              style={{ ...actionStyle, marginTop: 18 }}
              onClick={() => navigate("Chats")}
            >
              Open Assistant →
            </button>
          </div>

          <div style={cardStyle}>
            <Globe size={30} />
            <h3>Research Agent</h3>
            <p>Web research and source gathering.</p>
            <span>Planned feature</span>
          </div>

          <div style={cardStyle}>
            <FileText size={30} />
            <h3>Document Agent</h3>
            <p>Read and create documents and reports.</p>
            <span>Planned feature</span>
          </div>

          <div style={cardStyle}>
            <Workflow size={30} />
            <h3>Automation Agent</h3>
            <p>Execute approved multi-step tasks.</p>
            <span>Planned feature</span>
          </div>
        </div>
      </div>
    );
  }

  function renderSettings() {
    return (
      <div style={{ maxWidth: 850, margin: "35px auto", padding: 20 }}>
        <h1>Settings</h1>
        <p>Manage your NEXUS workspace configuration.</p>

        <div style={{ ...cardStyle, marginTop: 25 }}>
          <h3><Activity size={20} /> AI Provider</h3>
          <p>Provider: Google Gemini</p>
          <p>Model: gemini-3.5-flash-lite</p>
          <p>API URL: {API_URL}</p>
          <p>
            API credentials are stored on the backend, not in this
            dashboard.
          </p>
        </div>

        <div style={{ ...cardStyle, marginTop: 18 }}>
          <h3>Backend connection</h3>
          <p>
            Status:{" "}
            <strong>
              {backendStatus === "Connected" ? (
                <span style={{ color: "#55d99a" }}>
                  <CheckCircle size={16} /> Connected
                </span>
              ) : backendStatus === "Disconnected" ? (
                <span style={{ color: "#ff7979" }}>
                  <AlertCircle size={16} /> Disconnected
                </span>
              ) : backendStatus}
            </strong>
          </p>
          <button style={actionStyle} onClick={checkBackend}>
            Check connection
          </button>
        </div>

        <div style={{ ...cardStyle, marginTop: 18 }}>
          <h3>Workspace</h3>
          <p>Application: NEXUS AI AGENT</p>
          <p>Frontend: React + Vite</p>
          <p>Backend: FastAPI</p>
        </div>
      </div>
    );
  }

  function renderChat() {
    return (
      <>
        <section className="chat-area">
          {messages.length === 0 ? (
            <div className="welcome">
              <div className="welcome-icon"><Sparkles size={30} /></div>
              <div className="eyebrow">YOUR PERSONAL AI WORKSPACE</div>
              <h1>Think bigger.<br /><span>Build with NEXUS.</span></h1>
              <p>Your intelligent assistant for research, creativity, problem-solving and productivity.</p>

              <div className="suggestion-grid">
                <button onClick={() => setMessage("Help me research a topic and summarize the findings.")}>
                  <Globe size={21} /><strong>Research anything</strong><span>Explore topics and understand information.</span>
                </button>
                <button onClick={() => setMessage("Help me create a professional document.")}>
                  <FileText size={21} /><strong>Create documents</strong><span>Draft reports, plans and content.</span>
                </button>
                <button onClick={() => setMessage("Help me plan and execute a complex project.")}>
                  <Workflow size={21} /><strong>Plan a project</strong><span>Break ideas into actionable steps.</span>
                </button>
                <button onClick={() => setMessage("Explain how AI agents and memory work.")}>
                  <Brain size={21} /><strong>Learn with AI</strong><span>Understand complex concepts simply.</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="messages">
              {messages.map((item, index) => (
                <div className={`message-row ${item.role}`} key={index}>
                  <div className="message-avatar">
                    {item.role === "assistant" ? <Bot size={19} /> : "Y"}
                  </div>
                  <div className="message-content">
                    <strong>{item.role === "assistant" ? "NEXUS" : "You"}</strong>
                    <div className="markdown-content">
                      <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {item.content}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="loading-text">
                  <Sparkles size={17} /> NEXUS is thinking...
                </div>
              )}
            </div>
          )}
        </section>

        <footer className="composer-section">
          <form className="composer" onSubmit={sendMessage}>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage(e);
                }
              }}
              placeholder="Message NEXUS... Ask anything or describe a task."
              rows={2}
            />
            <div className="composer-bottom">
              <div className="composer-tools">
                <button type="button" className="icon-button" title="File upload coming soon">
                  <Paperclip size={18} />
                </button>
                <span>Gemini 3.5 Flash-Lite</span>
              </div>
              <button
                className="send-button"
                type="submit"
                disabled={!message.trim() || loading}
              >
                <Send size={17} /> Send
              </button>
            </div>
          </form>
          <p className="disclaimer">
            NEXUS can make mistakes. Verify important information.
          </p>
        </footer>
      </>
    );
  }

  return (
    <div className="app-shell">
      {sidebarOpen && (
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-icon"><Bot size={24} /></div>
            <div>
              <h2>NEXUS</h2>
              <span>AI WORKSPACE</span>
            </div>
            <button
              className="icon-button"
              onClick={() => setSidebarOpen(false)}
            >
              <PanelLeftClose size={19} />
            </button>
          </div>

          <button className="new-chat" onClick={newChat}>
            <Plus size={19} /> New Chat
          </button>

          <div className="nav-label">WORKSPACE</div>
          <nav className="navigation">
            {navItems.map(({ name, icon: Icon }) => (
              <button
                key={name}
                className={`nav-item ${activePage === name ? "active" : ""}`}
                onClick={() => navigate(name)}
              >
                <Icon size={18} /> {name}
              </button>
            ))}
          </nav>

          <div className="nav-label history-label">RECENT CHATS</div>
          <div className="history-empty">
            Your conversations will appear here.
          </div>

          <div className="sidebar-bottom">
            <button
              className={`nav-item ${activePage === "Settings" ? "active" : ""}`}
              onClick={() => navigate("Settings")}
            >
              <Settings size={18} /> Settings
            </button>
            <div className="profile">
              <div className="avatar">N</div>
              <div>
                <strong>NEXUS User</strong>
                <span>Personal workspace</span>
              </div>
            </div>
          </div>
        </aside>
      )}

      <main className="main-panel">
        <header className="topbar">
          <div className="topbar-left">
            {!sidebarOpen && (
              <button
                className="icon-button"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu size={21} />
              </button>
            )}
            <span className="breadcrumb">
              Workspace / <strong>{selectedProject?.name || activePage}</strong>
            </span>
          </div>
          <div className="topbar-right">
            <span className="connection-status">
              <span className="status-dot"></span> Gemini connected
            </span>
            <button
              className="icon-button"
              onClick={() => navigate("Settings")}
              title="Settings"
            >
              <Search size={19} />
            </button>
          </div>
        </header>

        {activePage === "Chats" && renderChat()}
        {activePage === "Projects" && renderProjects()}
        {activePage === "Agents" && renderAgents()}
        {activePage === "Settings" && renderSettings()}
      </main>
    </div>
  );
}

export default App;
