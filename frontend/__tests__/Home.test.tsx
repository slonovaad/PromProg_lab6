import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Home from '../app/page';
import '@testing-library/jest-dom';


const mockFetch = jest.fn();
global.fetch = mockFetch;

describe('Home Component - Полное покрытие', () => {
  const mockTodos = [
    {
      id: 1,
      title: 'Test Todo 1',
      completed: false,
      created_at: '2024-01-01T12:00:00Z',
    },
    {
      id: 2,
      title: 'Test Todo 2',
      completed: true,
      created_at: '2024-01-02T12:00:00Z',
    },
  ];

  beforeEach(() => {
    mockFetch.mockClear();
  });

  test('отображает форму для добавления задач', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as Response);

    render(<Home />);
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/What needs to be done?/i)).toBeInTheDocument();
    });
    
    expect(screen.getByRole('button', { name: /Add/i })).toBeInTheDocument();
  });

  test('не позволяет добавить пустую задачу', async () => {
    const user = userEvent.setup();
    
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as Response);

    render(<Home />);
    
    await waitFor(() => {
      const addButton = screen.getByRole('button', { name: /Add/i });
      expect(addButton).toBeDisabled();
    });

    const input = screen.getByPlaceholderText(/What needs to be done?/i);
    await user.type(input, '   ');
    
    const addButton = screen.getByRole('button', { name: /Add/i });
    expect(addButton).toBeDisabled();
  });

  test('успешно загружает и отображает список задач', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockTodos,
    } as Response);

    render(<Home />);
    
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/todos')
      );
    });

    await waitFor(() => {
      expect(screen.getByText('Test Todo 1')).toBeInTheDocument();
      expect(screen.getByText('Test Todo 2')).toBeInTheDocument();
    });

    const todo2 = screen.getByText('Test Todo 2');
    expect(todo2).toHaveClass('line-through');

    const createdElements = screen.getAllByText(/Created:/);
    expect(createdElements.length).toBeGreaterThan(0);

    const deleteButtons = screen.getAllByText('Delete');
    expect(deleteButtons).toHaveLength(2);
  });

  test('отображает сообщение об ошибке при неудачной загрузке', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'));

    render(<Home />);
    
    await waitFor(() => {
      expect(screen.getByText(/Failed to load todos/)).toBeInTheDocument();
    });
  });

  test('успешно добавляет новую задачу', async () => {
    const user = userEvent.setup();
    
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as Response);

    const newTodo = {
      id: 3,
      title: 'New Task',
      completed: false,
      created_at: '2024-01-03T12:00:00Z',
    };
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => newTodo,
    } as Response);

    render(<Home />);
    
    await waitFor(() => {
      expect(screen.getByText(/No todos yet/)).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText(/What needs to be done?/i);
    const addButton = screen.getByRole('button', { name: /Add/i });

    await user.type(input, 'New Task');
    await user.click(addButton);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledTimes(2);
      expect(mockFetch).toHaveBeenLastCalledWith(
        expect.stringContaining('/api/todos'),
        expect.objectContaining({
          method: 'POST',
        })
      );
    });
  });

  test('отображает ошибку при неудачном добавлении задачи', async () => {
    const user = userEvent.setup();
    
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as Response);

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ error: 'Internal Server Error' }),
    } as Response);

    render(<Home />);
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/What needs to be done?/i)).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText(/What needs to be done?/i);
    const addButton = screen.getByRole('button', { name: /Add/i });

    await user.type(input, 'Task with error');
    await user.click(addButton);

    await waitFor(() => {
      expect(screen.getByText(/Internal Server Error/)).toBeInTheDocument();
    });
  });

  test('переключает статус задачи (completed/not completed)', async () => {
    const user = userEvent.setup();
    
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockTodos,
    } as Response);

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ ...mockTodos[0], completed: true }),
    } as Response);

    render(<Home />);
    
    await waitFor(() => {
      expect(screen.getByText('Test Todo 1')).toBeInTheDocument();
    });

    const checkboxes = screen.getAllByRole('checkbox');
    const firstCheckbox = checkboxes[0];

    expect(firstCheckbox).not.toBeChecked();

    await user.click(firstCheckbox);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/todos/1'),
        expect.objectContaining({
          method: 'PUT',
        })
      );
    }, { timeout: 3000 });
  });

  test('удаляет задачу', async () => {
    const user = userEvent.setup();
    
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockTodos,
    } as Response);

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({}),
    } as Response);

    render(<Home />);
    
    await waitFor(() => {
      expect(screen.getByText('Test Todo 1')).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByText('Delete');
    await user.click(deleteButtons[0]);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/todos/1'),
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });
  });

  test('отображает состояние загрузки при добавлении задачи', async () => {
    const user = userEvent.setup();
    
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as Response);

    let resolveFetch: (value: any) => void;
    const fetchPromise = new Promise(resolve => {
      resolveFetch = resolve;
    });

    mockFetch.mockImplementationOnce(() => fetchPromise);

    render(<Home />);
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText(/What needs to be done?/i)).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText(/What needs to be done?/i);
    const addButton = screen.getByRole('button', { name: /Add/i });

    await user.type(input, 'Slow Task');
    await user.click(addButton);

    expect(screen.getByText('Adding...')).toBeInTheDocument();
    expect(addButton).toBeDisabled();
    expect(input).toBeDisabled();

    resolveFetch!({
      ok: true,
      json: async () => ({
        id: 3,
        title: 'Slow Task',
        completed: false,
        created_at: '2024-01-03T12:00:00Z',
      }),
    } as Response);

    await waitFor(() => {
      expect(screen.queryByText('Adding...')).not.toBeInTheDocument();
    });
  });

  test('отображает информацию о API URL и окружении', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as Response);

    render(<Home />);
    
    await waitFor(() => {
      expect(screen.getByText(/API URL:/)).toBeInTheDocument();
      expect(screen.getByText(/Environment:/)).toBeInTheDocument();
    });
  });

  test('обрабатывает ошибку при переключении статуса задачи', async () => {
    const user = userEvent.setup();
    
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockTodos,
    } as Response);

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
    } as Response);

    render(<Home />);
    
    await waitFor(() => {
      expect(screen.getByText('Test Todo 1')).toBeInTheDocument();
    });

    const checkboxes = screen.getAllByRole('checkbox');
    await user.click(checkboxes[0]);

    await waitFor(() => {
      expect(screen.getByText(/Failed to update todo/)).toBeInTheDocument();
    });
  });

  test('обрабатывает ошибку при удалении задачи', async () => {
    const user = userEvent.setup();
    
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockTodos,
    } as Response);

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
    } as Response);

    render(<Home />);
    
    await waitFor(() => {
      expect(screen.getByText('Test Todo 1')).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByText('Delete');
    await user.click(deleteButtons[0]);

    await waitFor(() => {
      expect(screen.getByText(/Failed to delete todo/)).toBeInTheDocument();
    });
  });

  test('обрабатывает HTTP ошибку при загрузке задач', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      statusText: 'Internal Server Error',
    } as Response);

    render(<Home />);
    
    await waitFor(() => {
      expect(screen.getByText(/Failed to load todos/)).toBeInTheDocument();
    });
  });
});