
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_API_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

import type { Tasks, TaskWithoutId, DatabaseNames } from '../types/tasks.types';

const databaseNames: DatabaseNames = {
  tasks: 'tasks',
};

export const setTask = async (task: TaskWithoutId) => {
  const { error } = await supabase
    .from(databaseNames.tasks)
    .insert({ title: task.title, description: task.description })
    .single();

    if (error) {
      console.log(`Create Task Error: ${ error.message }`);
      return;
    }
};

export const getTasks = async () => {
  const { data, error } = await supabase.from(databaseNames.tasks).select('*');
  const tasks: Tasks = data as Tasks;
  let result: Tasks = [];

  if (error) {
    console.log(`Get Tasks Error: ${ error.message }`);
    return;
  }

  if (tasks) {
      result = tasks.map((task) => {
        return {
          id: task.id,
          title: task.title,
          description: task.description,
        };
      });
  }

  return result;
};

export const deleteTask = async (id: string) => {
  const { error } = await supabase.from(databaseNames.tasks).delete().match({ id });

  if (error) {
    console.log(`Delete Task Error: ${ error.message }`);
    return;
  }
};

export const updateTask = async (description: string,  id: string) => {
  const { error } = await supabase
  .from(databaseNames.tasks)
  .update({ description: description })
  .match({ id });

  if (error) {
    console.log(`Update Task Error: ${ error.message }`);
    return;
  }
};

export default supabase;