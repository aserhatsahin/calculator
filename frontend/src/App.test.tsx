import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';
import { apiMock, http, HttpResponse, problemResponse } from './test/apiMock';

async function click(...names: string[]) {
  for (const name of names) {
    await userEvent.click(screen.getByRole('button', { name }));
  }
}

/**
 * End-to-end in the browser environment: the real App, API client and HTTP
 * client, with MSW answering in place of the Go API.
 */
describe('App', () => {
  it('has a page heading and the calculator', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Calculator' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Calculator' })).toBeInTheDocument();
  });

  it('shows a result computed by the API', async () => {
    let body = '';
    apiMock.use(
      http.post('/api/v1/operations/divide', async ({ request }) => {
        body = await request.text();
        return HttpResponse.text(
          '{"operation":"divide","operands":[1,3],"result":0.3333333333333333333333333333333333}',
        );
      }),
    );
    render(<App />);

    await click('1', 'Divide', '3', 'Equals');

    expect(await screen.findByText('0.3333333333333333')).toBeInTheDocument();
    expect(body).toBe('{"operands":[1,3]}');
  });

  it('explains a calculation error', async () => {
    apiMock.use(
      http.post('/api/v1/operations/divide', () =>
        problemResponse(422, 'division_by_zero', 'division by zero: cannot divide by zero'),
      ),
    );
    render(<App />);

    await click('5', 'Divide', '0', 'Equals');

    expect(await screen.findByRole('alert')).toHaveTextContent("Can't divide by zero");
  });

  it('explains that the server cannot be reached', async () => {
    apiMock.use(http.post('/api/v1/operations/sqrt', () => HttpResponse.error()));
    render(<App />);

    await click('9', 'Square root');

    expect(await screen.findByRole('alert')).toHaveTextContent("Can't reach the server");
  });
});
