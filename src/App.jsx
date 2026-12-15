import { useEffect, useState } from "react";
import CareerTips from "./components/CareerTips";
import Header from "./components/Header";
import AuthForm from "./components/AuthForm";
import JobForm from "./components/JobForm";
import JobList from "./components/JobList";
import Footer from "./components/Footer";
import "./App.css";

const API_URL = "http://localhost:3000";
const TOKEN_KEY = "access_token";

function App() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingJob, setEditingJob] = useState(null);

  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [authLoading, setAuthLoading] = useState(true);

  useEffect(() => {
    async function verifyToken() {
      if (!token) {
        setUser(null);
        setAuthLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error("Sesi login sudah berakhir.");
        }

        const data = await response.json();
        setUser(data.user);
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
      } finally {
        setAuthLoading(false);
      }
    }

    verifyToken();
  }, [token]);

  useEffect(() => {
    async function fetchJobs() {
      try {
        const response = await fetch(`${API_URL}/jobs`);

        if (!response.ok) {
          throw new Error("Gagal mengambil data lowongan.");
        }

        const data = await response.json();
        setJobs(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchJobs();
  }, []);

  function handleLoginSuccess(data) {
    localStorage.setItem(TOKEN_KEY, data.access_token);
    setToken(data.access_token);
    setUser(data.user);
    setError("");
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setEditingJob(null);
    setError("");
  }

  function getAuthHeaders() {
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }

  async function handleAddJob(newJob) {
    const response = await fetch(`${API_URL}/jobs`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: JSON.stringify(newJob),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message || "Gagal menambahkan lowongan.",
      );
    }

    setJobs((currentJobs) => [data, ...currentJobs]);
  }

  async function handleUpdateJob(id, updatedJob) {
    const response = await fetch(`${API_URL}/jobs/${id}`, {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify(updatedJob),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message || "Gagal memperbarui lowongan.",
      );
    }

    setJobs((currentJobs) =>
      currentJobs.map((job) => (job.id === id ? data : job)),
    );

    setEditingJob(null);
  }

  function handleEditJob(job) {
    setEditingJob(job);
  }

  async function handleDeleteJob(id) {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin menghapus lowongan ini?",
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/jobs/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal menghapus lowongan.");
      }

      setJobs((currentJobs) => currentJobs.filter((job) => job.id !== id));

      if (editingJob?.id === id) {
        setEditingJob(null);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="app">
      <Header />

      <main className="main-content">
        <section className="hero">
          <p className="eyebrow">CAREER OPPORTUNITIES</p>
          <h2>Temukan peluang yang tepat untukmu.</h2>
          <p>
            Kelola dan jelajahi lowongan kerja dalam satu tempat bersama
            SkillBridge.
          </p>
        </section>

        {authLoading ? (
          <p>Memeriksa sesi login...</p>
        ) : user ? (
          <>
            <section className="job-form-section">
              <p>
                Login sebagai: <strong>{user.email}</strong>
              </p>

              <button
                type="button"
                className="cancel-button"
                onClick={handleLogout}
              >
                Logout
              </button>
            </section>

            <JobForm
              token={token}
              onAddJob={handleAddJob}
              editingJob={editingJob}
              onUpdateJob={handleUpdateJob}
              onCancelEdit={() => setEditingJob(null)}
            />
          </>
        ) : (
          <AuthForm onLoginSuccess={handleLoginSuccess} />
        )}

        {loading && <p>Memuat data lowongan...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && (
          <JobList
            jobs={jobs}
            onEdit={handleEditJob}
            onDelete={handleDeleteJob}
          />
        )}

        <CareerTips />
      </main>

      <Footer />
    </div>
  );
}

export default App;
