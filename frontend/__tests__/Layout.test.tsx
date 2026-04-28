import React from 'react';
import { render, screen } from '@testing-library/react';
import Layout from '../app/layout';
import '@testing-library/jest-dom';

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => '/',
}));

jest.mock('next/head', () => ({
  __esModule: true,
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

const MockChild = () => <div>Mock Child Component</div>;

describe('Layout Component', () => {
  test('отображает заголовок страницы', () => {
    render(
      <Layout>
        <MockChild />
      </Layout>
    );

    expect(screen.getByText('Todo List')).toBeInTheDocument();
  });

  test('рендерит переданные children', () => {
    render(
      <Layout>
        <MockChild />
      </Layout>
    );

    expect(screen.getByText('Mock Child Component')).toBeInTheDocument();
  });

  test('применяет правильные классы Tailwind', () => {
    render(
      <Layout>
        <MockChild />
      </Layout>
    );

    const mainElement = screen.getByRole('main');
    expect(mainElement).toHaveClass('min-h-screen', 'bg-gray-50', 'py-8');
  });
});