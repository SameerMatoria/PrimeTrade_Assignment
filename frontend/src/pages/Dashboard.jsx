import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function Dashboard() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [newTask, setNewTask] = useState({ title: "", description: "" });
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ title: "", description: "" });
  const [error, setError] = useState("");
  const [allTasks, setAllTasks] = useState([]);
  const [showAdmin, setShowAdmin] = useState(false);

  useEffect(() => {
    fetchUser();
    fetchTasks();
  }, []);

  const fetchUser = async () => {
    try {
      const res = await api.get("/auth/me");
      setUser(res.data);
    } catch {
      localStorage.removeItem("token");
      navigate("/");
    }
  };

  const fetchTasks = async () => {
    try {
      const res = await api.get("/tasks/");
      setTasks(res.data);
    } catch (err) {
      setError("Failed to load tasks");
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/tasks/", newTask);
      setNewTask({ title: "", description: "" });
      fetchTasks();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create task");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      fetchTasks();
    } catch (err) {
      setError("Failed to delete task");
    }
  };

  const handleToggle = async (task) => {
    try {
      await api.put(`/tasks/${task.id}`, { completed: !task.completed });
      fetchTasks();
    } catch (err) {
      setError("Failed to update task");
    }
  };

  const startEdit = (task) => {
    setEditingId(task.id);
    setEditForm({ title: task.title, description: task.description });
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/tasks/${editingId}`, editForm);
      setEditingId(null);
      fetchTasks();
    } catch (err) {
      setError("Failed to update task");
    }
  };

  const fetchAllTasks = async () => {
    try {
      const res = await api.get("/tasks/admin/all");
      setAllTasks(res.data);
      setShowAdmin(true);
    } catch (err) {
      setError(err.response?.data?.detail || err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="dashboard">
      <header>
        <h1>My Tasks</h1>
        <div className="header-right">
          {user && <span>Hi, {user.username} ({user.role})</span>}
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </header>

      {error && <div className="msg error">{error}</div>}

      <form onSubmit={handleCreate} className="task-form">
        <input
          type="text"
          placeholder="Task title"
          value={newTask.title}
          onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
          required
        />
        <input
          type="text"
          placeholder="Description (optional)"
          value={newTask.description}
          onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
        />
        <button type="submit">Add Task</button>
      </form>

      <div className="task-list">
        {tasks.length === 0 && <p className="empty">No tasks yet. Create one above!</p>}

        {tasks.map((task) => (
          <div key={task.id} className={`task-item ${task.completed ? "done" : ""}`}>
            {editingId === task.id ? (
              <form onSubmit={handleEdit} className="edit-form">
                <input
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  required
                />
                <input
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                />
                <button type="submit">Save</button>
                <button type="button" onClick={() => setEditingId(null)}>Cancel</button>
              </form>
            ) : (
              <>
                <div className="task-content" onClick={() => handleToggle(task)}>
                  <input type="checkbox" checked={task.completed} readOnly />
                  <div>
                    <strong>{task.title}</strong>
                    {task.description && <p>{task.description}</p>}
                  </div>
                </div>
                <div className="task-actions">
                  <button onClick={() => startEdit(task)}>Edit</button>
                  <button onClick={() => handleDelete(task.id)} className="btn-delete">Delete</button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {user && user.role === "admin" && (
        <div className="admin-panel">
          <div className="admin-header">
            <h2>Admin Panel</h2>
            <button onClick={fetchAllTasks} className="btn-admin">
              {showAdmin ? "Refresh" : "View All Users' Tasks"}
            </button>
          </div>
          {showAdmin && (
            <div className="task-list">
              {allTasks.length === 0 && <p className="empty">No tasks from any user.</p>}
              {allTasks.map((task) => (
                <div key={task.id} className={`task-item ${task.completed ? "done" : ""}`}>
                  <div className="task-content">
                    <input type="checkbox" checked={task.completed} readOnly />
                    <div>
                      <strong>{task.title}</strong>
                      {task.description && <p>{task.description}</p>}
                      <span className="owner-tag">{task.owner_name}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Dashboard;
