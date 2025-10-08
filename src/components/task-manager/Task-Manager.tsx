import { useState, useEffect } from "react";

import { setTask, getTasks, updateTask, deleteTask } from "../../lib/supabase-client";

import type { Task, TaskWithoutId, Tasks } from "../../types/tasks.types";

export function TaskManager () {
  const [newTask, setNewTask] = useState<Task>({ id: '', title: '', description: '' });
  const [fetchedTasks, setFetchedTasks] = useState<Tasks>([]);
  const [updatedTaskDescription, setUpdatedTaskDescription] = useState<string>('');

  useEffect(() => {
    const fetchData = async () => {
      const tasks: Tasks = await getTasks() as Tasks;

      setFetchedTasks(tasks);
    }

    fetchData();
  }, []);

  const handleSubmit = async (inputEvent: React.FormEvent) => {
    inputEvent.preventDefault();

    const task: TaskWithoutId = {
      title: newTask.title,
      description: newTask.description
    };

    await setTask(task);

    setNewTask({ id: '', title: '', description: '' });
  };

  return (
    <>
      <h1>Supabase Task Manager</h1>
        <section>
          <form onSubmit={ (e) => handleSubmit(e) }>
            <div>
              <label htmlFor="title">Title</label>
              <input type="text" value={ newTask.title } onChange={(e) => setNewTask({...newTask, title: e.target.value })} />
            </div>
            <div>
              <label htmlFor="description">Description</label>
              <textarea value={ newTask.description } onChange={(e) => setNewTask({...newTask, description: e.target.value })} />
            </div>
            <button type="submit">Add Task</button>
          </form>
        </section>
        <section>
          <h2>Tasks</h2>
          {
            fetchedTasks && fetchedTasks.map((task) => (
              <div key={ task.id }>
                <h3>{ task.title }</h3>
                <p>{ task.description }</p>
                <textarea
                  value={ updatedTaskDescription }
                  onChange={ (e) => setUpdatedTaskDescription(e.target.value) }
                />
                <button onClick={ () => updateTask(updatedTaskDescription, task.id) }>Edit</button>
                <button onClick={ () => deleteTask(task.id) }>Delete</button>
              </div>
            ))
          }
          {
            !fetchedTasks && <p>No tasks found</p>
          }
        </section>
    </>
  )
};