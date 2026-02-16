import { Injectable, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { tap } from 'rxjs';

export interface Todo {
    id: number;
    user_id: number;
    title: string;
    description: string;
    completed: boolean;
    created_at: string;
    updated_at: string;
}

export interface TodoResponse {
    todos: Todo[];
    pagination: {
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    };
}

@Injectable({
    providedIn: 'root'
})
export class TodoService {
    private http = inject(HttpClient);
    private apiUrl = 'http://localhost:3000/api/todos';

    todos = signal<Todo[]>([]);
    pagination = signal<TodoResponse['pagination'] | null>(null);

    getTodos(page = 1, limit = 10, status?: string, sortBy = 'created_at', order = 'DESC') {
        let params = new HttpParams()
            .set('page', page.toString())
            .set('limit', limit.toString())
            .set('sortBy', sortBy)
            .set('order', order);

        if (status) {
            params = params.set('status', status);
        }

        return this.http.get<TodoResponse>(this.apiUrl, { params }).pipe(
            tap(res => {
                this.todos.set(res.todos);
                this.pagination.set(res.pagination);
            })
        );
    }

    createTodo(title: string, description: string) {
        return this.http.post<Todo>(this.apiUrl, { title, description }).pipe(
            tap(newTodo => {
                this.todos.update(current => [newTodo, ...current]);
            })
        );
    }

    updateTodo(id: number, updates: Partial<Todo>) {
        return this.http.put<Todo>(`${this.apiUrl}/${id}`, updates).pipe(
            tap(updatedTodo => {
                this.todos.update(current =>
                    current.map(todo => todo.id === id ? { ...todo, ...updatedTodo } : todo)
                );
            })
        );
    }

    deleteTodo(id: number) {
        return this.http.delete(`${this.apiUrl}/${id}`).pipe(
            tap(() => {
                this.todos.update(current => current.filter(todo => todo.id !== id));
            })
        );
    }
}
