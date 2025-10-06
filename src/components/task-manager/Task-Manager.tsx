import { useState } from "react";

import supabase from "../../lib/supabase-client";

type Task = {
  id: string;
  title: string;
  description: string;
};

export function TaskManager () {
  const [task, setTask] = useState<Task>({ id: '', title: '', description: '' });
  const handleSubmit = async (inputEvent: React.FormEvent) => {
    inputEvent.preventDefault();

    const { error } = await supabase.from('tasks').insert({ title: task.title, description: task.description });

    if (error) {
      console.error(error);
    }
  };

  return (
    <>
      <h1>Supabase Task Manager</h1>
        <section>
          <form onSubmit={ (e) => handleSubmit(e) }>
            <input type="text" value={ task.title } onChange={(e) => setTask({...task, title: e.target.value })} />
            <input type="area" value={ task.description } onChange={(e) => setTask({...task, description: e.target.value })} />
            <button type="submit">Add Task</button>
          </form>
        </section>
    </>
  )
};