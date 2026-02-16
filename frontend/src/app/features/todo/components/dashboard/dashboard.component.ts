import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TodoService, Todo } from '../../services/todo.service';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="dashboard-container">
      <header>
        <h1>My To-Do List</h1>
        <div class="user-info">
          <span>Welcome, {{ authService.currentUser()?.username }}</span>
          <button class="logout-btn" (click)="authService.logout()">Logout</button>
        </div>
      </header>

      <section class="add-todo">
        <input [(ngModel)]="newTodoTitle" placeholder="What needs to be done?" (keyup.enter)="addTodo()">
        <button [disabled]="!newTodoTitle.trim()" (click)="addTodo()">Add Task</button>
      </section>

      <section class="filters">
        <select [(ngModel)]="filterStatus" (change)="onFilterChange()">
          <option value="">All Tasks</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </select>
        <select [(ngModel)]="sortBy" (change)="onSortChange()">
          <option value="created_at">Date Created</option>
          <option value="title">Title</option>
        </select>
        <select [(ngModel)]="sortOrder" (change)="onSortChange()" [disabled]="sortBy === 'title'">
          <option value="DESC">Newest First</option>
          <option value="ASC">Oldest First</option>
        </select>
      </section>

      <ul class="todo-list">
        @for (todo of todoService.todos(); track todo.id) {
          <li [class.completed]="todo.completed">
            <input type="checkbox" [checked]="todo.completed" (change)="toggleTodo(todo)">
            <div class="todo-content">
              <span class="title">{{ todo.title }}</span>
              <span class="date">{{ todo.created_at | date:'short' }}</span>
              @if (todo.description) {
                <p class="description">{{ todo.description }}</p>
              }
            </div>
            <button class="delete-btn" (click)="deleteTodo(todo.id)">Delete</button>
          </li>
        } @empty {
          <p class="empty-msg">No tasks found. Add your first task above!</p>
        }
      </ul>

      @if (todoService.pagination(); as pg) {
        <footer class="pagination">
          <button [disabled]="pg.page === 1" (click)="changePage(pg.page - 1)">Previous</button>
          <span>Page {{ pg.page }} of {{ pg.totalPages }}</span>
          <button [disabled]="pg.page === pg.totalPages" (click)="changePage(pg.page + 1)">Next</button>
        </footer>
      }
    </div>
  `,
  styles: [`
    .dashboard-container { max-width: 800px; margin: 50px auto; padding: 20px; font-family: sans-serif; }
    header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #eee; padding-bottom: 20px; }
    .user-info { display: flex; align-items: center; gap: 15px; }
    .logout-btn { background: #dc3545; color: white; border: none; padding: 5px 10px; border-radius: 4px; cursor: pointer; }
    .add-todo { display: flex; gap: 10px; margin: 20px 0; }
    .add-todo input { flex: 1; padding: 10px; border: 1px solid #ccc; border-radius: 4px; }
    .add-todo button { padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
    .filters { display: flex; gap: 10px; margin-bottom: 20px; }
    .filters select { padding: 5px; border-radius: 4px; }
    .todo-list { list-style: none; padding: 0; }
    .todo-list li { display: flex; align-items: center; gap: 15px; padding: 15px; border-bottom: 1px solid #eee; transition: background 0.2s; }
    .todo-list li:hover { background: #f9f9f9; }
    .todo-list li.completed .title { text-decoration: line-through; color: #888; }
    .todo-content { flex: 1; }
    .title { font-weight: bold; margin-right: 10px; }
    .date { font-size: 0.8em; color: #999; }
    .description { margin: 5px 0 0; font-size: 0.9em; color: #666; }
    .delete-btn { background: none; border: none; color: #dc3545; cursor: pointer; font-size: 0.9em; }
    .delete-btn:hover { text-decoration: underline; }
    .pagination { display: flex; justify-content: center; align-items: center; gap: 20px; margin-top: 30px; }
    .pagination button { padding: 5px 15px; border: 1px solid #ccc; background: white; border-radius: 4px; cursor: pointer; }
    .pagination button:disabled { opacity: 0.5; cursor: not-allowed; }
    .empty-msg { text-align: center; color: #888; margin-top: 40px; }
  `]
})
export class DashboardComponent implements OnInit {
  public todoService = inject(TodoService);
  public authService = inject(AuthService);

  newTodoTitle = '';
  filterStatus = '';
  sortBy = 'created_at';
  sortOrder = 'DESC';
  currentPage = 1;

  ngOnInit() {
    this.fetchTodos();
  }

  onFilterChange() {
    this.currentPage = 1;
    this.fetchTodos();
  }

  onSortChange() {
    this.currentPage = 1;
    this.fetchTodos();
  }

  fetchTodos() {
    this.todoService.getTodos(this.currentPage, 10, this.filterStatus, this.sortBy, this.sortOrder).subscribe();
  }

  addTodo() {
    if (this.newTodoTitle.trim()) {
      this.todoService.createTodo(this.newTodoTitle, '').subscribe(() => {
        this.newTodoTitle = '';
        this.fetchTodos();
      });
    }
  }

  toggleTodo(todo: Todo) {
    this.todoService.updateTodo(todo.id, { completed: !todo.completed }).subscribe();
  }

  deleteTodo(id: number) {
    this.todoService.deleteTodo(id).subscribe(() => {
      this.fetchTodos();
    });
  }

  changePage(page: number) {
    this.currentPage = page;
    this.fetchTodos();
  }
}
