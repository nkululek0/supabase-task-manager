import { useState, useEffect } from "react";

import supabase from "../../lib/supabase-client";

type Task = {
  id: string;
  title: string;
  description: string;
};

type Tasks = Array<Task>;

type DatabaseNames = Record<string, string>;

const databaseNames: DatabaseNames = {
  tasks: 'tasks',
};

export function TaskManager () {
  const [task, setTask] = useState<Task>({ id: '', title: '', description: '' });
  const [fetchedTasks, setFetchedTasks] = useState<Tasks>([]);

  useEffect(() => {
    getTasks();
  }, []);

  const handleSubmit = async (inputEvent: React.FormEvent) => {
    try {
      inputEvent.preventDefault();

      const { error } = await supabase
        .from(databaseNames.tasks)
        .insert({ title: task.title, description: task.description })
        .single();

        if (error) {
          console.error(error.message);
          return;
        }

      setTask({ id: '', title: '', description: '' });
    }
    catch (error: unknown) {
      const castError = error as Error;
      console.log(`Create Task Error: ${castError.message}`);
    }
  };

  const getTasks = async () => {
    try {
      const { data, error } = await supabase.from(databaseNames.tasks).select('*');
      let fetchedTasks: Tasks = [];

      if (error) {
        console.error(error.message);
        return;
      }

      if (data) {
          fetchedTasks = data.map((task) => {
            return {
              id: task.id,
              title: task.title,
              description: task.description,
            };
          });
      }

      console.log(data);
      setFetchedTasks(fetchedTasks);
      return;
    }
    catch (error: unknown) {
      const castError = error as Error;
      console.log(`Get Tasks Error: ${castError.message}`);
    }
  };

  const deleteTask = async (id: string) => {
    try {
      const { error } = await supabase.from(databaseNames.tasks).delete().match({ id });

      if (error) {
        console.error(error.message);
        return;
      }
    }
    catch (error: unknown) {
      const castError = error as Error;
      console.log(`Delete Task Error: ${castError.message}`);
    }
  };

  return (
    <>
      <h1>Supabase Task Manager</h1>
        <section>
          <form onSubmit={ (e) => handleSubmit(e) }>
            <div>
              <label htmlFor="title">Title</label>
              <input type="text" value={ task.title } onChange={(e) => setTask({...task, title: e.target.value })} />
            </div>
            <div>
              <label htmlFor="description">Description</label>
              <input type="area" value={ task.description } onChange={(e) => setTask({...task, description: e.target.value })} />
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