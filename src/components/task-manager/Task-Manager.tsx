import { useState, useEffect } from "react";

import {
  setTask,
  uploadImage,
  getTasks,
  updateTask,
  deleteTask,
  allTasksMutationsChannel
} from "../../lib/supabase-client";

import type { Task, TaskWithoutId, Tasks, FetchedTasksMutations } from "../../types/tasks.types";

export function TaskManager () {
  const [newTask, setNewTask] = useState<Task>({ id: '', title: '', description: '', image_url: '' });
  const [taskImage, setTaskImage] = useState<File | null>(null);
  const [fetchedTasks, setFetchedTasks] = useState<Tasks>([]);
  const [updatedTaskDescription, setUpdatedTaskDescription] = useState<string>('');
  const fetchedTasksMutations: FetchedTasksMutations = {
    setTasks(task: Task) {
      setFetchedTasks((previousTasks) => [...previousTasks, task]);
    },
    updateTasks: (newTask: TaskWithoutId, id: string) => {
      setFetchedTasks((previousTasks) =>
        previousTasks.map((task) => {
          if (task.id === id) {
            return { ...task, ...newTask };
          }
          return task;
        })
      );
    },
    deleteTasks: (id: string) => {
      setFetchedTasks((previousTasks) => previousTasks.filter((task) => task.id !== id));
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const imageUrl = await uploadImage(taskImage!);

    if (imageUrl) {
      newTask.image_url = imageUrl;

      const task: TaskWithoutId = {
        title: newTask.title,
        description: newTask.description,
        image_url: newTask.image_url
      };

      await setTask(task);

      setNewTask({ id: '', title: '', description: '', image_url: '' });
    }
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];

    if (file) {
      setTaskImage(file);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      const tasks: Tasks = await getTasks() as Tasks;

      setFetchedTasks(tasks);
    };

    fetchData();
    allTasksMutationsChannel(fetchedTasksMutations);
  }, []);

  return (
    <>
      <h1>Supabase Task Manager</h1>
        <section>
          <form onSubmit={ handleSubmit }>
            <div>
              <label htmlFor="title">Title</label>
              <input type="text" value={ newTask.title } onChange={(e) => setNewTask({...newTask, title: e.target.value })} />
            </div>
            <div>
              <label htmlFor="description">Description</label>
              <textarea value={ newTask.description } onChange={(e) => setNewTask({...newTask, description: e.target.value })} />
            </div>
            <input type="file" accept="image/*" onChange={ handleFileChange } />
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