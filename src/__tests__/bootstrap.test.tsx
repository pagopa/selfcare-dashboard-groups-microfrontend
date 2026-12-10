import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AppRouting } from '../bootstrap';
import { DashboardMicrofrontendPageProps } from '../microcomponents/dashboard-routes-utils';
import { ENV } from '../utils/env';

vi.mock('../remotes/RoutingGroups', () => ({ default: () => <div>Groups</div> }));

test.each([
  '/dashboard/party/groups',
  '/dashboard/party/groups/group-1',
  '/dashboard/party/groups/add',
])('renders the standalone remote at %s', (path) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path={`${ENV.ROUTES.OVERVIEW}/*`}
          element={<Routes>{AppRouting({} as DashboardMicrofrontendPageProps)}</Routes>}
        />
      </Routes>
    </MemoryRouter>
  );
  expect(screen.getByText('Groups')).toBeInTheDocument();
});
