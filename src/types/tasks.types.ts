export type Task = {
  id: string;
  title: string;
  description: string;
};

export type TaskWithoutId = {
  title: string;
  description: string;
};

export type Tasks = Array<Task>;

type DatabaseName = 'tasks';

export type DatabaseNames = Record<string, DatabaseName>;