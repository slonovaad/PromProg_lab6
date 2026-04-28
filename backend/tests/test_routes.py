import pytest
import json
import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import db, Todo

class TestTodoRoutes:
    """Тесты для API эндпоинтов"""
    
    def test_get_empty_todos(self, client):
        """Тест получения пустого списка задач"""
        response = client.get('/api/todos')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert isinstance(data, list)
        assert len(data) == 0
    
    def test_create_todo_success(self, client, db_session):
        """Тест успешного создания задачи"""
        todo_data = {
            'title': 'New Test Task'
        }
        
        response = client.post(
            '/api/todos',
            data=json.dumps(todo_data),
            content_type='application/json'
        )
        
        assert response.status_code == 201
        data = json.loads(response.data)
        
        assert data['id'] is not None
        assert data['title'] == 'New Test Task'
        assert data['completed'] is False
        assert 'created_at' in data
    
    def test_create_todo_missing_title(self, client):
        """Тест создания задачи без заголовка"""
        todo_data = {}
        
        response = client.post(
            '/api/todos',
            data=json.dumps(todo_data),
            content_type='application/json'
        )
        
        assert response.status_code == 400
        data = json.loads(response.data)
        assert 'error' in data
        assert 'Title is required' in data['error']
    
    def test_get_todos_with_data(self, client, db_session):
        """Тест получения списка задач с данными"""
        # Создаём задачу вручную с коммитом
        todo = Todo(title='Test Todo Item')
        db_session.add(todo)
        db_session.commit()  # Коммитим, чтобы задача была видна в приложении
        
        response = client.get('/api/todos')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        
        assert isinstance(data, list)
        assert len(data) == 1
        assert data[0]['title'] == 'Test Todo Item'
    
    def test_update_todo(self, client, db_session):
        """Тест обновления задачи"""
        # Создаём задачу вручную с коммитом
        todo = Todo(title='Test Todo Item')
        db_session.add(todo)
        db_session.commit()
        
        update_data = {
            'title': 'Updated Title',
            'completed': True
        }
        
        response = client.put(
            f'/api/todos/{todo.id}',
            data=json.dumps(update_data),
            content_type='application/json'
        )
        
        assert response.status_code == 200
        data = json.loads(response.data)
        
        assert data['id'] == todo.id
        assert data['title'] == 'Updated Title'
        assert data['completed'] is True
    
    def test_update_nonexistent_todo(self, client):
        """Тест обновления несуществующей задачи"""
        update_data = {'title': 'Updated'}
        
        response = client.put(
            '/api/todos/999',
            data=json.dumps(update_data),
            content_type='application/json'
        )
        
        # Ожидаем 404, так как задача не найдена
        assert response.status_code == 404
    
    def test_delete_todo(self, client, db_session):
        """Тест удаления задачи"""
        # Создаём задачу вручную с коммитом
        todo = Todo(title='Test Todo Item')
        db_session.add(todo)
        db_session.commit()
        
        response = client.delete(f'/api/todos/{todo.id}')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['message'] == 'Todo deleted'
        
        # Проверяем, что задача удалена
        response = client.get('/api/todos')
        data = json.loads(response.data)
        assert len(data) == 0
    
    def test_delete_nonexistent_todo(self, client):
        """Тест удаления несуществующей задачи"""
        response = client.delete('/api/todos/999')
        assert response.status_code == 404
    
    def test_health_check(self, client):
        """Тест проверки работоспособности API"""
        response = client.get('/api/health')
        
        assert response.status_code == 200
        data = json.loads(response.data)
        assert data['status'] == 'healthy'