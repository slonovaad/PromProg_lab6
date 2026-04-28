import pytest
import sys
import os
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from app import app as flask_app
from app import db
from datetime import datetime, timezone

@pytest.fixture(scope='session')
def app():
    """Создаёт приложение Flask для тестирования."""
    # Используем SQLite в памяти для тестов
    flask_app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///:memory:'
    flask_app.config['TESTING'] = True
    flask_app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    flask_app.config['SECRET_KEY'] = 'test-secret-key'
    
    with flask_app.app_context():
        db.create_all()
        
    yield flask_app
    
    # Очистка после тестов
    with flask_app.app_context():
        db.drop_all()

@pytest.fixture
def client(app):
    """Создаёт тестовый клиент."""
    return app.test_client()

@pytest.fixture
def db_session(app):
    """Обеспечивает чистую базу данных для каждого теста."""
    with app.app_context():
        # Начинаем новую транзакцию
        db.session.begin()
        
        yield db.session
        
        # Откатываем и очищаем
        db.session.rollback()
        # Удаляем все данные из всех таблиц
        for table in reversed(db.metadata.sorted_tables):
            db.session.execute(table.delete())
        db.session.commit()