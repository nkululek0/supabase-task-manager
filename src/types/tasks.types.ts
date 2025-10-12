export type Task = {
  id: string;
  title: string;
  description: string;
  image_url: string;
};

export type TaskWithoutId = {
  title: string;
  description: string;
  image_url: string;
};

export type Tasks = Array<Task>;

export type FetchedTasksMutations = {
  setTasks: (newTask: Task) => void;
  updateTasks: (newTask: TaskWithoutId, id: string) => void;
  deleteTasks: (id: string) => void;
};

type DatabaseName = 'tasks';

export type DatabaseNames = Record<string, DatabaseName>;

type StorageBucketName = 'tasks';

export type StorageBucketNames = Record<string, StorageBucketName>;