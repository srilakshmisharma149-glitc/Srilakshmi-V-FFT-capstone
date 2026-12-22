
import React, { useState, useEffect } from "react";
import {
  BrowserRouter, Routes, Route, Link, useNavigate
} from "react-router-dom";
import {
  ShieldCheck, Shield, Home, FileText, Search, Users,
  Menu, X, Lock, AlertTriangle, CheckCircle, Activity,
  BookOpen, LogOut, LayoutDashboard
} from "lucide-react";
import "./App.css";

const ADMIN_EMAIL = "admin@cyberstrace.demo";
const ADMIN_PASSWORD = "Admin@123";

const readData = (key, fallback) => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch {
    return fallback;
  }
};

function AppContent() {
  const navigate = useNavigate();

  const [user, setUser] = useState(() => readData("cyberUser", null));
  const [users, setUsers] = useState(() => readData("cyberUsers", []));
  const [cases, setCases] = useState(() => readData("cyberCases", []));
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (user) localStorage.setItem("cyberUser", JSON.stringify(user));
    else localStorage.removeItem("cyberUser");
  }, [user]);

  useEffect(() => {
    localStorage.setItem("cyberUsers", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem("cyberCases", JSON.stringify(cases));
  }, [cases]);

  const registerUser = (newUser) => {
    if (users.some(u => u.email.toLowerCase() === newUser.email.toLowerCase())) {
      return false;
    }
    setUsers(old => [...old, newUser]);
    setUser({ name: newUser.name, email: newUser.email, role: "user" });
    return true;
  };

  const loginUser = (email, password) => {
    const found = users.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) return false;
    setUser({ name: found.name, email: found.email, role: "user" });
    return true;
  };

  const logout = () => {
    setUser(null);
    navigate("/");
  };

  const addCase = (data) => {
    const complaint = {
      ...data,
      id: "CTS" + Date.now().toString().slice(-8),
      status: "Submitted",
      date: new Date().toLocaleDateString()
    };
    setCases(old => [complaint, ...old]);
    return complaint.id;
  };

  const updateCase = (id, status) => {
    setCases(old => old.map(c => c.id === id ? { ...c, status } : c));
  };

  const isAdmin = user?.role === "admin";

  return (
    <div className="app">
      <header className="navbar">
        <Link to="/" className="logo" onClick={() => setMenuOpen(false)}>
          <span className="logo-icon"><ShieldCheck size={25} /></span>
          CYBERS<span className="logo-highlight">TRACE</span>
        </Link>

        <button className="menu-btn" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </button>

        <nav className={menuOpen ? "nav open" : "nav"}>
          <Link to="/" onClick={() => setMenuOpen(false)}>Home</Link>
          <Link to="/report" onClick={() => setMenuOpen(false)}>Report Crime</Link>
          <Link to="/track" onClick={() => setMenuOpen(false)}>Track Complaint</Link>
          <Link to="/cases" onClick={() => setMenuOpen(false)}>Case Records</Link>
          <Link to="/awareness" onClick={() => setMenuOpen(false)}>Awareness</Link>
          <Link to="/admin-login" onClick={() => setMenuOpen(false)}>
            <ShieldCheck size={15} /> Admin
          </Link>
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="welcome">Hello, {user.name}</span>
              {isAdmin && <Link to="/admin" className="btn orange">Dashboard</Link>}
              <button className="btn nav-logout" onClick={logout}>
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-login">Login</Link>
              <Link to="/register" className="btn orange">Register</Link>
            </>
          )}
        </div>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<HomePage cases={cases} />} />
          <Route path="/login" element={<LoginPage loginUser={loginUser} navigate={navigate} />} />
          <Route path="/register" element={<RegisterPage registerUser={registerUser} navigate={navigate} />} />
          <Route path="/admin-login" element={<AdminLogin setUser={setUser} navigate={navigate} />} />
          <Route path="/report" element={
            <ProtectedPage user={user}>
              <ReportPage user={user} addCase={addCase} />
            </ProtectedPage>
          } />
          <Route path="/track" element={<TrackPage cases={cases} />} />
          <Route path="/cases" element={
            <CasesPage cases={cases} isAdmin={isAdmin} updateCase={updateCase} />
          } />
          <Route path="/admin" element={
            <AdminPage user={user} cases={cases} users={users} updateCase={updateCase} />
          } />
          <Route path="/awareness" element={<AwarenessPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
    </div>
  );
}

/* HOME */

function HomePage({ cases }) {
  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="tag"><ShieldCheck size={15} /> DIGITAL SAFETY AND AWARENESS</span>
          <h1>Your Digital World.<span>Your Safety.</span></h1>
          <p>
            An educational platform to understand cybercrime reporting,
            complaint tracking and digital safety awareness.
          </p>
          <div className="hero-buttons">
            <Link to="/report" className="btn orange"><FileText size={18} /> Report a Complaint</Link>
            <Link to="/track" className="btn light-btn"><Search size={18} /> Track Complaint</Link>
          </div>
          <div className="trust"><ShieldCheck size={17} /> Learn. Report. Stay Protected.</div>
        </div>

        <div className="hero-visual">
          <div className="hero-image">
            <img
              src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1000&q=85"
              alt="Cybersecurity technology"
            />
          </div>
          <div className="floating-card">
            <ShieldCheck size={25} />
            <div><strong>Digital Protection</strong><small>Awareness starts here</small></div>
          </div>
        </div>
      </section>

      <section className="stats">
        <Stat icon={<FileText />} number={cases.length} label="Demo Complaints" />
        <Stat icon={<CheckCircle />} number={cases.filter(c => c.status === "Resolved").length} label="Resolved Cases" />
        <Stat icon={<Activity />} number={cases.filter(c => c.status !== "Resolved").length} label="Active Cases" />
        <Stat icon={<Users />} number="24/7" label="Safety Awareness" />
      </section>

      <section className="section">
        <div className="section-heading">
          <span className="eyebrow">OUR SERVICES</span>
          <h2>Explore Our Platform</h2>
          <p>Simple tools to understand and manage cybercrime complaints.</p>
        </div>
        <div className="service-grid">
          <Service icon={<FileText />} color="orange" title="Report Cyber Crime"
            description="Submit a demonstration complaint with the necessary information." link="/report" />
          <Service icon={<Search />} color="purple" title="Track Complaint"
            description="Check the current status of a complaint using its ID." link="/track" />
          <Service icon={<ShieldCheck />} color="green" title="Case Records"
            description="View demonstration complaint records." link="/cases" />
          <Service icon={<BookOpen />} color="pink" title="Cyber Awareness"
            description="Learn about online fraud, phishing and digital safety." link="/awareness" />
        </div>
      </section>

      <section className="awareness-banner">
        <div>
          <span className="eyebrow">STAY INFORMED</span>
          <h2>Think Before You Click.</h2>
          <p>Learn to identify suspicious links and protect your online accounts.</p>
        </div>
        <Link to="/awareness" className="btn orange">Explore Safety Tips</Link>
      </section>

      <div className="official-note">
        <AlertTriangle size={21} />
        <p>
          <strong>Project demonstration only:</strong> CYBERS TRACE is an educational
          student project. It does not submit complaints to government authorities.
          For actual cybercrime reporting in India, visit{" "}
          <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">cybercrime.gov.in</a>.
          For financial cyber fraud assistance, call 1930.
        </p>
      </div>
    </>
  );
}

function Stat({ icon, number, label }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <h2>{number}</h2>
      <p>{label}</p>
    </div>
  );
}

function Service({ icon, color, title, description, link }) {
  return (
    <Link to={link} className="service-card">
      <div className={`service-icon ${color}`}>{icon}</div>
      <h3>{title}</h3>
      <p>{description}</p>
      <span className="service-more">Explore service →</span>
    </Link>
  );
}

/* USER LOGIN */

function LoginPage({ loginUser, navigate }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (loginUser(email, password)) navigate("/");
    else setError("Invalid email or password. Please register first.");
  };

  return (
    <AuthLayout title="Welcome Back" subtitle="Login to your user account">
      <form onSubmit={submit}>
        <label>Email Address</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)}
          placeholder="Enter your email" required />
        <label>Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)}
          placeholder="Enter your password" required />
        {error && <p className="error">{error}</p>}
        <button className="btn orange full">Login</button>
      </form>
      <p className="auth-bottom">Don't have an account? <Link to="/register">Register here</Link></p>
      <p className="auth-bottom">Administrator? <Link to="/admin-login">Admin Login</Link></p>
    </AuthLayout>
  );
}

/* REGISTER */

function RegisterPage({ registerUser, navigate }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }
    if (!registerUser({ name, email, password })) {
      setError("This email is already registered.");
      return;
    }
    navigate("/");
  };

  return (
    <AuthLayout title="Create Account" subtitle="Register to use the platform">
      <form onSubmit={submit}>
        <label>Full Name</label>
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Enter your full name" required />
        <label>Email Address</label>
        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Enter your email" required />
        <label>Password</label>
        <input type="password" value={password} onChange={e => setPassword(e.target.value)}
          placeholder="Minimum 6 characters" required />
        {error && <p className="error">{error}</p>}
        <button className="btn orange full">Create Account</button>
      </form>
      <p className="auth-bottom">Already registered? <Link to="/login">Login here</Link></p>
    </AuthLayout>
  );
}

/* ADMIN LOGIN */

function AdminLogin({ setUser, navigate }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      setUser({ name: "Administrator", email: ADMIN_EMAIL, role: "admin" });
      navigate("/admin");
    } else {
      setError("Invalid administrator email or password.");
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-decoration">
        <div className="admin-shield"><ShieldCheck size={65} /></div>
        <span className="eyebrow">RESTRICTED ACCESS</span>
        <h1>Administrator Portal</h1>
        <p>Manage demonstration complaints, review records and monitor platform activity.</p>
      </div>

      <div className="auth-box admin-auth-box">
        <div className="admin-lock"><Lock size={25} /></div>
        <h2>Admin Login</h2>
        <p>Sign in with your administrator credentials.</p>
        <form onSubmit={submit}>
          <label>Admin Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)}
            placeholder="Enter admin email" required />
          <label>Password</label>
          <input type="password" value={password} onChange={e => setPassword(e.target.value)}
            placeholder="Enter admin password" required />
          {error && <p className="error">{error}</p>}
          <button className="btn orange full"><Lock size={17} /> Login as Admin</button>
        </form>
        <div className="demo-credentials">
          <strong>Project demo credentials</strong>
          <p>Email: {ADMIN_EMAIL}</p>
          <p>Password: {ADMIN_PASSWORD}</p>
        </div>
        <Link to="/login" className="back-link">← Back to User Login</Link>
      </div>
    </div>
  );
}

function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="auth-container">
      <div className="auth-decoration">
        <div className="auth-large-icon"><ShieldCheck size={55} /></div>
        <span className="eyebrow">CYBERS TRACE</span>
        <h1>Your safety matters.</h1>
        <p>Access the platform to explore complaint reporting and digital safety awareness.</p>
      </div>
      <div className="auth-box">
        <h2>{title}</h2>
        <p>{subtitle}</p>
        {children}
      </div>
    </div>
  );
}

/* PROTECTED PAGE */

function ProtectedPage({ user, children }) {
  if (!user) {
    return (
      <div className="access-denied">
        <Lock size={45} />
        <h2>Login Required</h2>
        <p>Please login or register to submit a demonstration complaint.</p>
        <Link to="/login" className="btn orange">Login</Link>
      </div>
    );
  }
  return children;
}

/* REPORT COMPLAINT */

function ReportPage({ user, addCase }) {
  const [form, setForm] = useState({
    category: "", description: "", contact: "", incidentDate: ""
  });
  const [complaintId, setComplaintId] = useState("");

  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = e => {
    e.preventDefault();
    const id = addCase({ ...form, name: user.name, email: user.email });
    setComplaintId(id);
    setForm({ category: "", description: "", contact: "", incidentDate: "" });
  };

  return (
    <section className="page">
      <div className="section-heading">
        <span className="eyebrow">COMPLAINT CENTRE</span>
        <h1>Report Cyber Crime</h1>
        <p>Fill in the details to create a demonstration complaint record.</p>
      </div>

      {complaintId && (
        <div className="success-box">
          <CheckCircle size={22} />
          <div>
            <strong>Demo complaint created successfully!</strong>
            <p>Your complaint ID: <b>{complaintId}</b></p>
            <p>Save this ID to track the demo complaint.</p>
          </div>
        </div>
      )}

      <form className="report-form" onSubmit={submit}>
        <div className="form-grid">
          <div>
            <label>Full Name</label>
            <input value={user.name} disabled />
          </div>
          <div>
            <label>Email Address</label>
            <input value={user.email} disabled />
          </div>
          <div>
            <label>Crime Category</label>
            <select name="category" value={form.category} onChange={change} required>
              <option value="">Select category</option>
              <option>Online Financial Fraud</option>
              <option>Phishing</option>
              <option>Identity Theft</option>
              <option>Social Media Crime</option>
              <option>Cyberbullying</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label>Contact Number</label>
            <input name="contact" value={form.contact} onChange={change}
              placeholder="Enter contact number" required />
          </div>
          <div className="form-full">
            <label>Incident Date</label>
            <input type="date" name="incidentDate" value={form.incidentDate}
              onChange={change} required />
          </div>
          <div className="form-full">
            <label>Complaint Description</label>
            <textarea name="description" value={form.description}
              onChange={change} placeholder="Describe the incident..." required />
          </div>
        </div>
        <label>ENTER PROOF</label>
        <input type ="file"></input>
        <button className="btn orange"><FileText size={18} /> Submit Demo Complaint</button>
      </form>
    </section>
  );
}

/* TRACK COMPLAINT */

function TrackPage({ cases }) {
  const [id, setId] = useState("");
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);

  const search = e => {
    e.preventDefault();
    const found = cases.find(c => c.id.toLowerCase() === id.trim().toLowerCase());
    setResult(found || null);
    setSearched(true);
  };

  return (
    <section className="page">
      <div className="section-heading">
        <span className="eyebrow">CASE TRACKING</span>
        <h1>Track Your Complaint</h1>
        <p>Enter your demonstration complaint ID to check its status.</p>
      </div>
      <form className="track-form" onSubmit={search}>
        <input value={id} onChange={e => setId(e.target.value)}
          placeholder="Example: CTS12345678" required />
        <button className="btn orange"><Search size={18} /> Track</button>
      </form>
      {searched && !result && <div className="error">No demonstration complaint found with this ID.</div>}
      {result && (
        <div className="result-box">
          <span className="eyebrow">COMPLAINT DETAILS</span>
          <h2>{result.id}</h2>
          <p><strong>Name:</strong> {result.name}</p>
          <p><strong>Category:</strong> {result.category}</p>
          <p><strong>Date:</strong> {result.date}</p>
          <p><strong>Status:</strong> <Status status={result.status} /></p>
          <p><strong>Description:</strong> {result.description}</p>
        </div>
      )}
    </section>
  );
}

function Status({ status }) {
  const className = status.toLowerCase().replaceAll(" ", "-");
  return <span className={`status ${className}`}>{status}</span>;
}

/* CASE RECORDS */

function CasesPage({ cases, isAdmin, updateCase }) {
  return (
    <section className="page">
      <span className="eyebrow">RECORD MANAGEMENT</span>
      <h1>Complaint Records</h1>
      <p>Demonstration records submitted through CYBERS TRACE.</p>
      {cases.length === 0 ? (
        <div className="empty-state">
          <FileText size={35} />
          <h3>No complaints yet</h3>
          <p>Submitted demonstration complaints will appear here.</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="case-table">
            <thead>
              <tr>
                <th>Complaint ID</th><th>Name</th><th>Category</th><th>Date</th><th>Status</th>
                {isAdmin && <th>Update Status</th>}
              </tr>
            </thead>
            <tbody>
              {cases.map(item => (
                <tr key={item.id}>
                  <td>{item.id}</td><td>{item.name}</td><td>{item.category}</td>
                  <td>{item.date}</td><td><Status status={item.status} /></td>
                  {isAdmin && (
                    <td>
                      <select value={item.status} onChange={e => updateCase(item.id, e.target.value)}>
                        <option>Submitted</option>
                        <option>Under Review</option>
                        <option>Investigation</option>
                        <option>Resolved</option>
                      </select>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/* COMPLETE ADMIN DASHBOARD */

function AdminPage({ user, cases, users, updateCase }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [search, setSearch] = useState("");

  if (user?.role !== "admin") {
    return (
      <div className="access-denied">
        <Lock size={45} />
        <h2>Admin Access Required</h2>
        <p>Please login as administrator to access this dashboard.</p>
        <Link to="/admin-login" className="btn orange">Admin Login</Link>
      </div>
    );
  }

  const resolved = cases.filter(c => c.status === "Resolved").length;
  const pending = cases.filter(c => c.status === "Submitted").length;
  const reviewing = cases.filter(c => c.status === "Under Review").length;
  const investigation = cases.filter(c => c.status === "Investigation").length;

  const filteredCases = cases.filter(c =>
    `${c.id} ${c.name} ${c.category}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand"><ShieldCheck size={28} /> CYBERS TRACE</div>
        <p className="sidebar-label">ADMIN MENU</p>

        <button className={activeTab === "overview" ? "sidebar-item active" : "sidebar-item"}
          onClick={() => setActiveTab("overview")}>
          <LayoutDashboard size={18} /> Dashboard
        </button>

        <button className={activeTab === "complaints" ? "sidebar-item active" : "sidebar-item"}
          onClick={() => setActiveTab("complaints")}>
          <FileText size={18} /> Complaints
        </button>

        <button className={activeTab === "users" ? "sidebar-item active" : "sidebar-item"}
          onClick={() => setActiveTab("users")}>
          <Users size={18} /> Registered Users
        </button>

        <button className={activeTab === "analytics" ? "sidebar-item active" : "sidebar-item"}
          onClick={() => setActiveTab("analytics")}>
          <Activity size={18} /> Analytics
        </button>

        <Link to="/" className="sidebar-home"><Home size={18} /> Back to Website</Link>
      </aside>

      <section className="admin-main">
        <div className="admin-topbar">
          <div>
            <span className="eyebrow">ADMIN CONTROL PANEL</span>
            <h1>
              {activeTab === "overview" && "Dashboard Overview"}
              {activeTab === "complaints" && "Complaint Management"}
              {activeTab === "users" && "Registered Users"}
              {activeTab === "analytics" && "Platform Analytics"}
            </h1>
          </div>
          <div className="admin-profile">
            <div className="admin-avatar"><ShieldCheck /></div>
            <div><strong>Administrator</strong><small>System Admin</small></div>
          </div>
        </div>

        {activeTab === "overview" && (
          <>
            <div className="dashboard-welcome">
              <div>
                <h2>Welcome back, Administrator!</h2>
                <p>Here is what's happening on your platform today.</p>
              </div>
              <ShieldCheck size={55} />
            </div>

            <div className="dashboard-cards">
              <DashboardCard icon={<FileText />} title="Total Complaints" value={cases.length} note="All submitted records" color="orange-card" />
              <DashboardCard icon={<AlertTriangle />} title="Pending Complaints" value={pending} note="Awaiting review" color="purple-card" />
              <DashboardCard icon={<CheckCircle />} title="Resolved Cases" value={resolved} note="Marked as resolved" color="green-card" />
              <DashboardCard icon={<Users />} title="Registered Users" value={users.length} note="Platform accounts" color="pink-card" />
            </div>

            <div className="admin-content-card">
              <div className="admin-content-heading">
                <div><h2>Recent Complaints</h2><p>Latest submitted demonstration records</p></div>
                <button className="btn orange" onClick={() => setActiveTab("complaints")}>View All</button>
              </div>
              {cases.length === 0 ? (
                <p className="empty-message">No complaints available yet.</p>
              ) : (
                <div className="table-wrapper">
                  <table className="case-table">
                    <thead><tr><th>Complaint ID</th><th>Name</th><th>Category</th><th>Status</th></tr></thead>
                    <tbody>
                      {cases.slice(0, 5).map(item => (
                        <tr key={item.id}>
                          <td>{item.id}</td><td>{item.name}</td><td>{item.category}</td>
                          <td><Status status={item.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === "complaints" && (
          <div className="admin-content-card">
            <h2>All Complaints</h2>
            <p>Review complaints and update their status.</p>
            <input className="admin-search" value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by complaint ID, name or category..." />

            {filteredCases.length === 0 ? (
              <p className="empty-message">No matching complaints found.</p>
            ) : (
              <div className="table-wrapper">
                <table className="case-table">
                  <thead>
                    <tr><th>Complaint ID</th><th>Complainant</th><th>Category</th><th>Date</th><th>Status</th><th>Update Status</th></tr>
                  </thead>
                  <tbody>
                    {filteredCases.map(item => (
                      <tr key={item.id}>
                        <td>{item.id}</td><td>{item.name}</td><td>{item.category}</td>
                        <td>{item.date}</td><td><Status status={item.status} /></td>
                        <td>
                          <select value={item.status} onChange={e => updateCase(item.id, e.target.value)}>
                            <option>Submitted</option>
                            <option>Under Review</option>
                            <option>Investigation</option>
                            <option>Resolved</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "users" && (
          <div className="admin-content-card">
            <h2>Registered Users</h2>
            <p>Accounts registered on the demonstration website.</p>
            <div className="user-summary">
              <Users size={25} />
              <div><h2>{users.length}</h2><p>Total registered accounts</p></div>
            </div>
            {users.length === 0 ? (
              <p className="empty-message">No users registered yet.</p>
            ) : (
              <div className="table-wrapper">
                <table className="case-table">
                  <thead><tr><th>Sl. No.</th><th>Full Name</th><th>Email Address</th><th>Account Type</th></tr></thead>
                  <tbody>
                    {users.map((item, index) => (
                      <tr key={index}>
                        <td>{index + 1}</td><td>{item.name}</td><td>{item.email}</td>
                        <td><span className="user-label">User</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "analytics" && (
          <>
            <div className="dashboard-cards">
              <DashboardCard icon={<FileText />} title="Total Cases" value={cases.length} color="orange-card" />
              <DashboardCard icon={<AlertTriangle />} title="Under Review" value={reviewing} color="purple-card" />
              <DashboardCard icon={<Activity />} title="Investigation" value={investigation} color="pink-card" />
              <DashboardCard icon={<CheckCircle />} title="Resolved" value={resolved} color="green-card" />
            </div>

            <div className="admin-content-card">
              <h2>Complaint Status Distribution</h2>
              {cases.length === 0 ? (
                <p className="empty-message">Submit demo complaints to display analytics.</p>
              ) : (
                <div className="analytics-bars">
                  {[
                    ["Submitted", pending, "#e99537"],
                    ["Under Review", reviewing, "#8756c9"],
                    ["Investigation", investigation, "#d95782"],
                    ["Resolved", resolved, "#328653"]
                  ].map(([label, value, color]) => (
                    <div className="analytics-row" key={label}>
                      <div className="analytics-label"><strong>{label}</strong><span>{value}</span></div>
                      <div className="analytics-track">
                        <div className="analytics-fill" style={{
                          width: `${cases.length ? value / cases.length * 100 : 0}%`,
                          background: color
                        }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}

function DashboardCard({ icon, title, value, note, color }) {
  return (
    <div className={`dashboard-card ${color}`}>
      {icon}
      <span>{title}</span>
      <h2>{value}</h2>
      {note && <small>{note}</small>}
    </div>
  );
}

/* AWARENESS */

function AwarenessPage() {
  const tips = [
    ["Avoid suspicious links", "Check website addresses before opening links or downloading files."],
    ["Protect your passwords", "Use unique passwords and never share your login credentials."],
    ["Enable two-factor authentication", "Add another layer of protection to important accounts."],
    ["Be careful with payments", "Verify payment requests and never share OTPs or PINs."],
    ["Report suspicious activity", "Keep relevant information and contact the appropriate authorities."]
  ];

  return (
    <section className="page">
      <div className="section-heading">
        <span className="eyebrow">DIGITAL SAFETY</span>
        <h1>Cyber Awareness Centre</h1>
        <p>Build safer online habits with these simple precautions.</p>
      </div>
      <div className="tips-grid">
        {tips.map((tip, index) => (
          <div className="tip-card" key={tip[0]}>
            <div className="tip-number">0{index + 1}</div>
            <h3>{tip[0]}</h3>
            <p>{tip[1]}</p>
          </div>
        ))}
      </div>
      <div className="official-note">
        <AlertTriangle size={21} />
        <p>
          For actual complaints in India, use the{" "}
          <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">
            National Cyber Crime Reporting Portal
          </a>. For financial cyber fraud assistance, call 1930.
        </p>
      </div>
    </section>
  );
}

function NotFound() {
  return (
    <div className="access-denied">
      <h1>404</h1><h2>Page Not Found</h2>
      <Link to="/" className="btn orange">Back to Home</Link>
    </div>
  );
}

/* FOOTER */

function Footer() {
  return (
    <footer>
      <div className="footer-main">
        <div>
          <div className="logo footer-logo"><ShieldCheck size={27} /> CYBERS<span className="logo-highlight">TRACE</span></div>
          <p>An educational project focused on cybercrime awareness and digital safety.</p>
        </div>
        <div className="footer-links">
          <h3>Quick Links</h3>
          <Link to="/">Home</Link>
          <Link to="/report">Report Crime</Link>
          <Link to="/track">Track Complaint</Link>
          <Link to="/awareness">Awareness</Link>
          <Link to="/admin-login">Admin Login</Link>
        </div>
      </div>
      <div className="footer-small">
        © {new Date().getFullYear()} CYBERS TRACE. Student Project Demonstration.
        Not an official government portal.
      </div>
    </footer>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
