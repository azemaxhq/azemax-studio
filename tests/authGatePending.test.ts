import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { AuthGate } from '../src/components/Auth/AuthGate';

const { useAuth } = vi.hoisted(() => ({ useAuth: vi.fn() }));

vi.mock('../src/context/AuthContext', () => ({ useAuth }));
vi.mock('../src/components/Auth/LoginPage', () => ({ LoginPage: () => 'Studio login form' }));

describe('Studio workspace sign-in gate', () => {
    it('leaves the sign-in form mounted during credential submission', () => {
        useAuth.mockReturnValue({ status: 'unauthenticated', loading: true, user: null });
        const html = renderToStaticMarkup(createElement(AuthGate, { children: 'Private editor' }));
        expect(html).toContain('Studio login form');
        expect(html).not.toContain('Private editor');
    });

    it('continues to wait during initial session restore', () => {
        useAuth.mockReturnValue({ status: 'initializing', loading: true, user: null });
        const html = renderToStaticMarkup(createElement(AuthGate, { children: 'Private editor' }));
        expect(html).toContain('Securing your session');
        expect(html).not.toContain('Studio login form');
        expect(html).not.toContain('Private editor');
    });
});
