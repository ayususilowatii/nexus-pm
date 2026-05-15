import { Routes } from '@angular/router';

export const taskRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./task-board/task-board.component').then(
        (c) => c.TaskBoardComponent,
      ),
  },
  {
    path: 'list',
    loadComponent: () =>
      import('./task-list/task-list.component').then(
        (c) => c.TaskListComponent,
      ),
  },
];
