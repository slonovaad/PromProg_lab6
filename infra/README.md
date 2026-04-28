# PostgreSQL Infrastructure

## Контракт подключения

Приложение должно подключаться к БД через переменную `DATABASE_URL`.

| Параметр | dev | prod |
|----------|-----|------|
| Host | `postgresql` | `postgresql` |
| Port | `5432` | `5432` |
| Database | `todo_dev` | `todo_prod` |
| User | `todo_user` | `todo_user` |

Формат строки подключения:

```DATABASE_URL=postgresql://<user>:<password>@postgresql:5432/<db>```

Пример для dev:

```DATABASE_URL=postgresql://todo_user:devpassword123@postgresql:5432/todo_dev```

## Деплой

Сначала создать namespace, затем деплоить:

```bash
# dev
kubectl create namespace dev
helm upgrade --install postgresql ./infra/helm/postgresql \
  -f ./infra/helm/postgresql/values-dev.yaml \
  -n dev

# prod
kubectl create namespace prod
helm upgrade --install postgresql ./infra/helm/postgresql \
  -f ./infra/helm/postgresql/values-prod.yaml \
  -n prod
```