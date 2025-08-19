import React from 'react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [items, setItems] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
 
  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = () => {
    setIsLoading(true);
    axios.get("http://localhost:5000/gettask")
      .then(arr => {
        setItems(arr.data);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Error fetching tasks:", err);
        setIsLoading(false);
      });
  };

  function submission(e) {
    e.preventDefault();
    if (inputValue.trim() !== '') {
      setIsLoading(true);
      axios.post("http://localhost:5000/addtask", {todo: inputValue})
        .then(() => {
          fetchTasks();
          setInputValue('');
        })
        .catch(err => {
          console.error("Error adding task:", err);
          setIsLoading(false);
        });
    }
  }

  function deleting(id) {
    setIsLoading(true);
    axios.delete(`http://localhost:5000/delete/${id}`)
      .then(() => {
        fetchTasks();
      })
      .catch(err => {
        console.error("Error deleting task:", err);
        setIsLoading(false);
      });
  }

  function startEditing(task) {
    setEditingId(task._id);
    setEditValue(task.todo);
  }

  function cancelEditing() {
    setEditingId(null);
    setEditValue('');
  }

  function updateTask(id) {
    if (editValue.trim() !== '') {
      setIsLoading(true);
      axios.patch(`http://localhost:5000/patch/${id}`, {todo: editValue})
        .then(() => {
          fetchTasks();
          setEditingId(null);
          setEditValue('');
        })
        .catch(err => {
          console.error("Error updating task:", err);
          setIsLoading(false);
        });
    }
  }

  return (
    <div className="app-container">
      <h1 className="app-title">Todo App</h1>
      
      <form onSubmit={submission} className="input-container">
        <input
          type="text"
          value={inputValue}
          placeholder="What needs to be done?"
          onChange={(e) => setInputValue(e.target.value)}
          disabled={isLoading}
        />
        <button type="submit" disabled={isLoading || !inputValue.trim()}>
          {isLoading ? 'Adding...' : 'Add'}
        </button>
      </form>
      
      {isLoading && items.length === 0 ? (
        <p className="loading-state">Loading your tasks...</p>
      ) : items.length === 0 ? (
        <p className="empty-state">Your todo list is empty</p>
      ) : (
        <div className="todo-list">
          {items.map((task) => (
            <div className="todo-item" key={task._id}>
              {editingId === task._id ? (
                <>
                  <input
                    type="text"
                    className="edit-input"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    autoFocus
                  />
                  <div className="edit-buttons">
                    <button 
                      className="save-button"
                      onClick={() => updateTask(task._id)}
                      disabled={isLoading}
                    >
                      Save
                    </button>
                    <button 
                      className="cancel-button"
                      onClick={cancelEditing}
                      disabled={isLoading}
                    >
                      Cancel
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <span>{task.todo}</span>
                  <div className="action-buttons">
                    <button 
                      className="edit-button"
                      onClick={() => startEditing(task)}
                      disabled={isLoading}
                    >
                      Edit
                    </button>
                    <button 
                      className="delete-button"
                      onClick={() => deleting(task._id)}
                      disabled={isLoading}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;