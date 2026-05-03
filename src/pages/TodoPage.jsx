import { useState, useEffect } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, ListFilter } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const TodoPage = () => {
  const { t } = useLanguage();
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('voter-tasks');
    return saved ? JSON.parse(saved) : [
      { id: 1, text: 'Check Voter List Status', completed: false },
      { id: 2, text: 'Locate Polling Booth', completed: false },
      { id: 3, text: 'Verify Identity Proofs', completed: false },
      { id: 4, text: 'Understand EVM/VVPAT Process', completed: false }
    ];
  });
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState('all'); // all, pending, completed

  useEffect(() => {
    localStorage.setItem('voter-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: input.trim(), completed: false }]);
    setInput("");
  };

  const toggleTask = (id) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const filteredTasks = tasks.filter(t => {
    if (filter === 'pending') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const completionRate = Math.round((tasks.filter(t => t.completed).length / tasks.length) * 100);

  return (
    <div className="tasks-wrapper">
      <div className="task-readiness mb-12">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">Voting Readiness</span>
          <span className="text-sm font-bold text-election-green">{completionRate}% Ready</span>
        </div>
        <div className="readiness-bar">
          <div 
            className="readiness-fill" 
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold">Voter Readiness</h2>
          <p className="text-slate-600 dark:text-slate-400">Prepare yourself for the upcoming election day.</p>
        </div>
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
          {['all', 'pending', 'completed'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest transition-all ${
                filter === f ? 'bg-white dark:bg-slate-700 shadow-sm' : 'text-slate-500'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={addTask} className="add-task-row">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Add a new task..."
          className="add-task-input"
        />
        <button type="submit" className="add-task-btn">
          <Plus size={24} />
        </button>
      </form>

      <div className="tasks-list">
        {filteredTasks.length === 0 ? (
          <div className="text-center py-12 card opacity-50">
            <ListFilter size={48} className="mx-auto mb-4" />
            <p>No tasks found in this category.</p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div 
              key={task.id}
              className={`task-item ${
                task.completed ? 'opacity-60' : ''
              }`}
            >
              <button 
                onClick={() => toggleTask(task.id)}
                className={`task-checkbox ${task.completed ? 'text-election-green' : 'text-slate-300'}`}
              >
                {task.completed ? <CheckCircle2 size={24} /> : <Circle size={24} />}
              </button>
              <span className={`flex-1 font-medium ${task.completed ? 'line-through text-slate-400' : ''}`}>
                {task.text}
              </span>
              <button 
                onClick={() => deleteTask(task.id)}
                className="task-delete-btn"
              >
                <Trash2 size={20} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TodoPage;
