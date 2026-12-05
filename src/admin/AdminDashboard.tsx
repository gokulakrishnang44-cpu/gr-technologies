import { useEffect, useMemo, useState, type FormEvent } from "react";
import { supabase } from "../supabaseClient";

type ConsultationStatus = "Pending" | "Approved" | "Rejected" | "Completed";

type Consultation = {
  id: string;
  tracking_id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  customer_type: string | null;
  service: string | null;
  message: string | null;
  status: ConsultationStatus;
  created_at: string;
};

type PortfolioProject = {
  id: string;
  project_name: string;
  project_type: string;
  description: string;
  project_url: string;
  image_path: string;
  created_at: string;
};

type NotificationItem = {
  id: string;
  name: string;
  type: "Consultation";
  created_at: string;
  read: boolean;
};

type Props = {
  email: string;
  onLogout: () => Promise<void>;
};

export default function AdminDashboard({ email, onLogout }: Props) {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const [activeTab, setActiveTab] = useState("Overview");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const [projectName, setProjectName] = useState("");
  const [projectType, setProjectType] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectUrl, setProjectUrl] = useState("");
  const [projectImage, setProjectImage] = useState<File | null>(null);
  const [savingProject, setSavingProject] = useState(false);

  async function loadData() {
    setLoading(true);
    setMessage("");

    const [consultationResult, portfolioResult] = await Promise.all([
      supabase
        .from("consultations")
        .select("*")
        .order("created_at", { ascending: false }),

      supabase
        .from("portfolio")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (consultationResult.error || portfolioResult.error) {
      setMessage("Could not load some records. Please refresh and try again.");
    }

    setConsultations((consultationResult.data ?? []) as Consultation[]);
    setProjects((portfolioResult.data ?? []) as PortfolioProject[]);

    setLoading(false);
  }

  useEffect(() => {
    void loadData();

    const channel = supabase
      .channel("admin-consultation-notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "consultations",
        },
        (payload) => {
          const newConsultation = payload.new as Consultation;

          setConsultations((current) => {
            if (current.some((item) => item.id === newConsultation.id)) {
              return current;
            }

            return [newConsultation, ...current];
          });

          setNotifications((current) => [
            {
              id: `consultation-${newConsultation.id}`,
              name: newConsultation.name,
              type: "Consultation",
              created_at: newConsultation.created_at,
              read: false,
            },
            ...current,
          ]);
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  const unreadCount = notifications.filter(
    (item) => !item.read
  ).length;

  const pendingConsultations = consultations.filter(
    (item) => item.status === "Pending"
  ).length;

  const completedCount = consultations.filter(
    (item) => item.status === "Completed"
  ).length;

  const filteredConsultations = useMemo(() => {
    const term = search.toLowerCase();

    return consultations.filter((item) =>
      [
        item.name,
        item.email,
        item.phone ?? "",
        item.service ?? "",
        item.customer_type ?? "",
        item.tracking_id ?? "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [consultations, search]);

  function markAllNotificationsRead() {
    setNotifications((current) =>
      current.map((item) => ({ ...item, read: true }))
    );
  }

  function openNotification(item: NotificationItem) {
    setActiveTab("Consultations");
    setSearch("");
    setShowNotifications(false);

    setNotifications((current) =>
      current.map((notification) =>
        notification.id === item.id
          ? { ...notification, read: true }
          : notification
      )
    );
  }

  async function updateConsultationStatus(
    id: string,
    status: ConsultationStatus
  ) {
    const { error } = await supabase
      .from("consultations")
      .update({ status })
      .eq("id", id);

    if (error) {
      setMessage("Unable to update consultation status.");
      return;
    }

    setConsultations((current) =>
      current.map((item) => (item.id === id ? { ...item, status } : item))
    );

    setMessage("Consultation status updated.");
  }

  async function addPortfolioProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!projectImage) {
      setMessage("Please select a project image.");
      return;
    }

    if (!projectImage.type.startsWith("image/")) {
      setMessage("Please select a valid image file.");
      return;
    }

    if (projectImage.size > 5 * 1024 * 1024) {
      setMessage("Image size must be less than 5 MB.");
      return;
    }

    try {
      setSavingProject(true);

      const safeFileName = projectImage.name.replace(
        /[^a-zA-Z0-9.-]/g,
        "-"
      );

      const imagePath = `${Date.now()}-${safeFileName}`;

      const { error: uploadError } = await supabase.storage
        .from("portfolio-images")
        .upload(imagePath, projectImage, {
          contentType: projectImage.type,
          upsert: false,
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data, error: insertError } = await supabase
        .from("portfolio")
        .insert({
          project_name: projectName.trim(),
          project_type: projectType.trim(),
          description: projectDescription.trim(),
          project_url: projectUrl.trim(),
          image_path: imagePath,
        })
        .select()
        .single();

      if (insertError) {
        await supabase.storage
          .from("portfolio-images")
          .remove([imagePath]);

        throw insertError;
      }

      setProjects((current) => [data as PortfolioProject, ...current]);

      setProjectName("");
      setProjectType("");
      setProjectDescription("");
      setProjectUrl("");
      setProjectImage(null);

      const fileInput = document.getElementById(
        "project-image"
      ) as HTMLInputElement | null;

      if (fileInput) {
        fileInput.value = "";
      }

      setMessage("Portfolio project added successfully.");
    } catch (error) {
      console.error("Portfolio upload error:", error);

      setMessage(
        error instanceof Error
          ? `Unable to add project: ${error.message}`
          : "Unable to add project. Please try again."
      );
    } finally {
      setSavingProject(false);
    }
  }

  async function deletePortfolioProject(project: PortfolioProject) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${project.project_name}"?`
    );

    if (!confirmed) return;

    setMessage("");

    const { error: deleteError } = await supabase
      .from("portfolio")
      .delete()
      .eq("id", project.id);

    if (deleteError) {
      setMessage("Unable to delete portfolio project.");
      return;
    }

    const { error: imageError } = await supabase.storage
      .from("portfolio-images")
      .remove([project.image_path]);

    setProjects((current) =>
      current.filter((item) => item.id !== project.id)
    );

    if (imageError) {
      setMessage("Project deleted, but its image could not be deleted.");
    } else {
      setMessage("Portfolio project deleted successfully.");
    }
  }

  function getProjectImage(imagePath: string) {
    return supabase.storage
      .from("portfolio-images")
      .getPublicUrl(imagePath).data.publicUrl;
  }

  const tabs = [
    { name: "Overview", icon: "▦" },
    { name: "Consultations", icon: "▣" },
    { name: "Portfolio", icon: "▧" },
  ];

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark small">GR</div>
          <div>
            <strong>GR TECHNOLOGIES</strong>
            <span>ADMIN PANEL</span>
          </div>
        </div>

        <nav className="admin-nav">
          {tabs.map((tab) => (
            <button
              key={tab.name}
              className={
                activeTab === tab.name ? "nav-item active" : "nav-item"
              }
              onClick={() => {
                setActiveTab(tab.name);
                setSearch("");
                setMessage("");
              }}
            >
              {tab.icon}
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <span className="admin-email">{email}</span>
          <button className="logout-button" onClick={() => void onLogout()}>
            Log Out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="eyebrow">MANAGEMENT PORTAL</p>
            <h1>{activeTab}</h1>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <div style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setShowNotifications((current) => !current)}
                aria-label="Notifications"
                style={{
                  position: "relative",
                  border: "1px solid #e2e8f0",
                  background: "#ffffff",
                  borderRadius: "10px",
                  padding: "10px 14px",
                  cursor: "pointer",
                  fontSize: "20px",
                }}
              >
                🔔

                {unreadCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: "-7px",
                      right: "-7px",
                      background: "#ef4444",
                      color: "#ffffff",
                      borderRadius: "50%",
                      minWidth: "20px",
                      height: "20px",
                      fontSize: "11px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "0 4px",
                    }}
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div
                  style={{
                    position: "absolute",
                    top: "50px",
                    right: 0,
                    width: "310px",
                    maxWidth: "85vw",
                    background: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "12px",
                    boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
                    zIndex: 100,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      padding: "14px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderBottom: "1px solid #e2e8f0",
                    }}
                  >
                    <strong>Notifications</strong>

                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      style={{
                        border: "none",
                        background: "none",
                        color: "#2563eb",
                        cursor: "pointer",
                        fontSize: "12px",
                      }}
                    >
                      Mark all read
                    </button>
                  </div>

                  <div style={{ maxHeight: "300px", overflowY: "auto" }}>
                    {notifications.length === 0 ? (
                      <p
                        style={{
                          padding: "20px",
                          textAlign: "center",
                          color: "#64748b",
                          fontSize: "13px",
                        }}
                      >
                        No new notifications.
                      </p>
                    ) : (
                      notifications.map((item) => (
                        <button
                          type="button"
                          key={item.id}
                          onClick={() => openNotification(item)}
                          style={{
                            width: "100%",
                            display: "block",
                            textAlign: "left",
                            padding: "13px",
                            border: "none",
                            borderBottom: "1px solid #f1f5f9",
                            background: item.read ? "#ffffff" : "#eff6ff",
                            cursor: "pointer",
                          }}
                        >
                          <strong
                            style={{
                              display: "block",
                              color: "#1e293b",
                              fontSize: "13px",
                            }}
                          >
                            New Consultation
                          </strong>

                          <span
                            style={{
                              display: "block",
                              color: "#475569",
                              fontSize: "12px",
                              marginTop: "4px",
                            }}
                          >
                            {item.name} submitted a new consultation.
                          </span>

                          <small
                            style={{
                              display: "block",
                              color: "#94a3b8",
                              marginTop: "5px",
                            }}
                          >
                            {new Date(item.created_at).toLocaleString("en-IN")}
                          </small>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button className="refresh-button" onClick={() => void loadData()}>
              Refresh Data
            </button>
          </div>
        </header>

        {message && <div className="notice">{message}</div>}

        {loading ? (
          <div className="loading-panel">Loading dashboard data...</div>
        ) : (
          <>
            {activeTab === "Overview" && (
              <>
                <section className="stats-grid">
                  <StatCard
                    title="Total Consultations"
                    value={consultations.length}
                  />

                  <StatCard
                    title="Pending Consultations"
                    value={pendingConsultations}
                  />

                  <StatCard
                    title="Portfolio Projects"
                    value={projects.length}
                  />

                  <StatCard
                    title="Completed Requests"
                    value={completedCount}
                  />
                </section>

                <section className="content-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Recent Consultations</h2>
                      <p>Latest consultation requests received</p>
                    </div>

                    <button
                      className="text-button"
                      onClick={() => setActiveTab("Consultations")}
                    >
                      View All
                    </button>
                  </div>

                  <ConsultationTable
                    items={consultations.slice(0, 5)}
                    onStatusChange={updateConsultationStatus}
                  />
                </section>
              </>
            )}

            {activeTab === "Consultations" && (
              <section className="content-panel">
                <div className="panel-heading">
                  <div>
                    <h2>All Consultations</h2>
                    <p>View consultation details and update request status</p>
                  </div>

                  <input
                    className="search-input"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search name, email or tracking ID..."
                  />
                </div>

                <ConsultationTable
                  items={filteredConsultations}
                  onStatusChange={updateConsultationStatus}
                />
              </section>
            )}

            {activeTab === "Portfolio" && (
              <>
                <section className="content-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Add New Project</h2>
                      <p>
                        Add a project here to display it on your public website.
                      </p>
                    </div>
                  </div>

                  <form
                    className="portfolio-form"
                    onSubmit={addPortfolioProject}
                  >
                    <label>
                      Project Name
                      <input
                        type="text"
                        value={projectName}
                        onChange={(event) =>
                          setProjectName(event.target.value)
                        }
                        placeholder="Enter project name"
                        required
                      />
                    </label>

                    <label>
                      Project Type
                      <input
                        type="text"
                        value={projectType}
                        onChange={(event) =>
                          setProjectType(event.target.value)
                        }
                        placeholder="Example: Website Development"
                        required
                      />
                    </label>

                    <label>
                      Project Description
                      <textarea
                        rows={4}
                        value={projectDescription}
                        onChange={(event) =>
                          setProjectDescription(event.target.value)
                        }
                        placeholder="Describe your project..."
                        required
                      />
                    </label>

                    <label>
                      Project URL
                      <input
                        type="url"
                        value={projectUrl}
                        onChange={(event) => setProjectUrl(event.target.value)}
                        placeholder="https://example.com"
                        required
                      />
                    </label>

                    <label>
                      Project Image
                      <input
                        id="project-image"
                        type="file"
                        accept="image/*"
                        onChange={(event) =>
                          setProjectImage(event.target.files?.[0] ?? null)
                        }
                        required
                      />
                      <small className="field-help">
                        Select an image from your computer. Maximum size: 5 MB.
                      </small>
                    </label>

                    {projectImage && (
                      <div className="selected-file">
                        Selected image: {projectImage.name}
                      </div>
                    )}

                    <button
                      className="primary-button portfolio-submit"
                      type="submit"
                      disabled={savingProject}
                    >
                      {savingProject ? "Uploading Project..." : "Add Project"}
                    </button>
                  </form>
                </section>

                <section className="content-panel">
                  <div className="panel-heading">
                    <div>
                      <h2>Portfolio Projects ({projects.length})</h2>
                      <p>Projects currently saved in your portfolio</p>
                    </div>
                  </div>

                  {projects.length === 0 ? (
                    <p className="empty-state">
                      No portfolio projects added yet.
                    </p>
                  ) : (
                    <div className="admin-portfolio-grid">
                      {projects.map((project) => (
                        <article
                          className="admin-portfolio-card"
                          key={project.id}
                        >
                          <img
                            src={getProjectImage(project.image_path)}
                            alt={project.project_name}
                          />

                          <div className="admin-portfolio-info">
                            <span>{project.project_type}</span>
                            <h3>{project.project_name}</h3>
                            <p>{project.description}</p>

                            <a
                              href={project.project_url}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Visit Project ↗
                            </a>

                            <button
                              type="button"
                              className="delete-project-button"
                              onClick={() =>
                                void deletePortfolioProject(project)
                              }
                            >
                              Delete Project
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              </>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function StatCard({
  title,
  value,
}: {
  title: string;
  value: number;
}) {
  return (
    <article className="stat-card">
      <p>{title}</p>
      <strong>{value}</strong>
    </article>
  );
}

function ConsultationTable({
  items,
  onStatusChange,
}: {
  items: Consultation[];
  onStatusChange: (
    id: string,
    status: ConsultationStatus
  ) => Promise<void>;
}) {
  if (!items.length) {
    return <p className="empty-state">No consultations found.</p>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Customer</th>
            <th>Contact</th>
            <th>Service</th>
            <th>Submitted On</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>
                <strong>{item.name}</strong>
                <small>{item.customer_type || "Individual"}</small>
                <small style={{ color: "#2563eb", fontWeight: 600 }}>
                  ID: {item.tracking_id}
                </small>
                {item.company && <small>{item.company}</small>}
                {item.message && <small>{item.message}</small>}
              </td>

              <td>
                {item.email}
                <small>{item.phone || "No phone provided"}</small>
              </td>

              <td>{item.service || "Not specified"}</td>

              <td>
                {new Date(item.created_at).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
                <small>
                  {new Date(item.created_at).toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                    second: "2-digit",
                    hour12: true,
                  })}
                </small>
              </td>

              <td>
                <select
                  className="status-select"
                  value={item.status}
                  onChange={(event) =>
                    void onStatusChange(
                      item.id,
                      event.target.value as ConsultationStatus
                    )
                  }
                >
                  <option>Pending</option>
                  <option>Approved</option>
                  <option>Rejected</option>
                  <option>Completed</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}