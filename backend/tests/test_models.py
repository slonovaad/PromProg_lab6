import pytest
import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import db, Todo
from datetime import datetime

class TestTodoModel:
    """Тесты для модели Todo"""
    
    def test_create_todo(self, db_session):
        """Тест создания задачи"""
        todo = Todo(
            title='Test Task',
            completed=False
        )
        db_session.add(todo)
        db_session.commit()
        
        assert todo.id is not None
        assert todo.title == 'Test Task'
        assert todo.completed is False
        assert isinstance(todo.created_at, datetime)
    
    def test_todo_to_dict(self, db_session):
        """Тест метода to_dict()"""
        todo = Todo(
            title='Test Task',
            completed=True
        )
        db_session.add(todo)
        db_session.commit()
        
        todo_dict = todo.to_dict()
        
        assert 'id' in todo_dict
        assert 'title' in todo_dict
        assert 'completed' in todo_dict
        assert 'created_at' in todo_dict
        assert todo_dict['title'] == 'Test Task'
        assert todo_dict['completed'] is True
    
    def test_default_values(self, db_session):
        """Тест значений по умолчанию"""
        todo = Todo(title='Test Task')
        db_session.add(todo)
        db_session.commit()
        
        assert todo.completed is False
        assert todo.created_at is not None