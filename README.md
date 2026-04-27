# ИПР. Лабораторная работа №3
Слонова Анна, М8О-101БВ-25

## Описание приложения
ToDo List приложение с бэкендом на Python (Flask), фронтендом на Next.js и БД Postgresql.
Позволяет добавлять/удалять задачи и отмечать их, как выполненные

Архитектура:
```
  +----------+      +----------+      +----------+ 
  | Фронтенд | <--> |  Бэкенд  | <--> |    БД    |
  +----------+      +----------+      +----------+
```

Образы публикуются на DockerHub:
- [Бэкенд](https://hub.docker.com/repository/docker/annsln/todo-app-backend)
- [Фронтенд](https://hub.docker.com/repository/docker/annsln/todo-app-frontend/general)

## Инструкции к запуску
**Создание secret:**

```
kubectl create secret generic db-secret \
--from-literal=POSTGRES_USER=username \
--from-literal=POSTGRES_PASSWORD=password \
--from-literal=POSTGRES_DB=appdb
```

Где ```username``` - имя пользователя postgres, ```password``` - пароль, ```appdb``` - название базы данных.

**Применение манифестов:**
```
kubectl apply -f db-pvc.yaml
kubectl apply -f db-deployment.yaml
kubectl apply -f db-service.yaml
kubectl apply -f backend-configmap.yaml
kubectl apply -f backend-deployment.yaml
kubectl apply -f backend-service.yaml
kubectl apply -f frontend-configmap.yaml
kubectl apply -f frontend-deployment.yaml
kubectl apply -f frontend-service.yaml
kubectl apply -f ingress.yaml
```

**Маршрутизация домена:**

Прописать домен в файле локальной маршрутизации доменных имён. В файле должна присутствовать строка:

```127.0.0.1 todo-app.local```

Расположение файла:
 - Windows: ```C:\Windows\System32\drivers\etc\hosts```
 - Linux/macOS: ```/etc/hosts```


Сайт будет доступен по адресу ```todo-app.local```