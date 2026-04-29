import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { Dashboard } from './pages/Dashboard';
import { OrderList } from './pages/OrderList';
import { Orders } from './pages/Orders';
import { Distributors } from './pages/Distributors';
import { Schemes } from './pages/Schemes';
import { FieldTeam } from './pages/FieldTeam';
import { Escalations } from './pages/Escalations';
import { Reports } from './pages/Reports';
import { Settings } from './pages/Settings';
import { JBP } from './pages/JBP';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="orders" element={<OrderList />} />
          <Route path="orders/create" element={<Orders />} />
          <Route path="distributors" element={<Distributors />} />
          <Route path="schemes" element={<Schemes />} />
          <Route path="field-team" element={<FieldTeam />} />
          <Route path="escalations" element={<Escalations />} />
          <Route path="reports" element={<Reports />} />
          <Route path="jbp" element={<JBP />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
