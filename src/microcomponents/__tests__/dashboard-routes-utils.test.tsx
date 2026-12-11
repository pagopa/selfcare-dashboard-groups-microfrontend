import { act, render, screen, fireEvent } from '@testing-library/react';
import { createMemoryHistory } from 'history';
import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router';
import HistoryRouter from '../../utils/HistoryRouter';
import { buildRoutes, DashboardDecoratorsType } from '../dashboard-routes-utils';
import { RoutesObject } from '../../routes';
import { mockedParties } from '../mock_dashboard/data/party';

test('preserves decorated form state on query navigation and passes updated page props', () => {
  const onMount = vi.fn();
  const Page = ({ products }: { products: Array<{ id: string }> }) => {
    const [name, setName] = useState('');
    useEffect(() => {
      onMount();
    }, []);
    return (
      <>
        <input
          aria-label="Group name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <div>{products[0]?.id}</div>
      </>
    );
  };
  const identity = (Component: React.ComponentType<any>) => Component;
  const decorators: DashboardDecoratorsType = {
    withProductRolesMap: (Component) => (props) => <Component {...props} />,
    withSelectedProduct: identity,
    withSelectedProductRoles: identity,
  };
  const routes: RoutesObject = {
    GROUPS: { path: '/dashboard/:partyId/groups', component: Page, withProductRolesMap: true },
  };
  const history = createMemoryHistory({ initialEntries: ['/dashboard/party/groups'] });
  const renderRoutes = (products: Array<any>) => (
    <HistoryRouter history={history}>
      <Routes>
        <Route
          path="/dashboard/:partyId/*"
          element={
            <Routes>
              {buildRoutes(
                mockedParties[0],
                products,
                [],
                {},
                decorators,
                routes,
                '/dashboard/:partyId'
              )}
            </Routes>
          }
        />
      </Routes>
    </HistoryRouter>
  );
  const { rerender } = render(renderRoutes([{ id: 'first' }]));
  fireEvent.change(screen.getByLabelText('Group name'), { target: { value: 'Unsaved group' } });
  act(() => history.push('/dashboard/party/groups?page=2'));
  rerender(renderRoutes([{ id: 'updated' }]));

  expect(screen.getByLabelText('Group name')).toHaveValue('Unsaved group');
  expect(screen.getByText('updated')).toBeInTheDocument();
  expect(onMount).toHaveBeenCalledTimes(1);
});
