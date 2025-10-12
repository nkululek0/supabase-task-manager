
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_API_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

import type {
  Task,
  Tasks,
  TaskWithoutId,
  FetchedTasksMutations,
  DatabaseNames,
  StorageBucketNames
 } from '../types/tasks.types';

const databaseNames: DatabaseNames = {
  tasks: 'tasks',
};

const storageBucketNames: StorageBucketNames = {
  tasks: 'tasks'
};

export const setTask = async (task: TaskWithoutId) => {
  const { error } = await supabase
    .from(databaseNames.tasks)
    .insert({ title: task.title, description: task.description, image_url: task.image_url })
    .single();

    if (error) {
      console.log(`Create Task Error: ${ error.message }`);
      return;
    }
};

export const uploadImage = async (image: File): Promise<string | undefined> => {
  if (image) {
    const imageName = `${ image.name }-${ Date.now() }`;
    const { error } = await supabase.storage
      .from(storageBucketNames.tasks)
      .upload(`images/${ imageName }`, image);

    if (error) {
      console.log(`Upload Image Error: ${ error.message }`);
      return;
    }

    const { data } = await supabase.storage.from(storageBucketNames.tasks).getPublicUrl(imageName);

    return data.publicUrl;
  }
};

export const getTasks = async (): Promise<Tasks | undefined> => {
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
          image_url: task.image_url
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

type ChannelEventType = 'INSERT' | 'UPDATE' | 'DELETE';
type ChannelEventTypeRecord = Record<ChannelEventType, ChannelEventType>;

const channelEventTypeRecord: ChannelEventTypeRecord = {
  INSERT: 'INSERT',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
};

export const allTasksMutationsChannel = (mutations: FetchedTasksMutations) => {
  let channel = supabase.getChannels().filter(channel =>channel.subTopic == 'tasks-channel')[0];

  if (channel === undefined) {
    channel = supabase.channel('tasks-channel');
    channel.on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'tasks',
      },
      (payload) => {
        const eventType: ChannelEventType = payload.eventType;
        const { INSERT, UPDATE, DELETE } = channelEventTypeRecord;
        const oldTask: Task = payload.old as Task;
        let newTask: Task = payload.new as Task;
        newTask = { id: newTask.id, title: newTask.title, description: newTask.description, image_url: newTask.image_url };

        if (eventType === INSERT)  mutations.setTasks(newTask);

        else if (eventType === UPDATE) mutations.updateTasks(newTask, oldTask.id);

        else if (eventType === DELETE) mutations.deleteTasks(oldTask.id);
      }
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        console.log('Subscribed to tasks channel');
      }
    });
  }

  return channel;
}

export default supabase;