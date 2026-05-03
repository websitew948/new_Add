import { Switch, Route, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { AppLayout } from "@/components/layout/app-layout";
import { MaintenanceOverlay } from "@/components/maintenance-overlay";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import CarrierDashboard from "@/pages/carrier-dashboard";
import ShipperDashboard from "@/pages/shipper-dashboard";
import DriverDashboard from "@/pages/driver-dashboard";
import Loads from "@/pages/loads";
import LoadsNew from "@/pages/loads-new";
import Tracking from "@/pages/tracking";
import Drivers from "@/pages/drivers";
import DriversNew from "@/pages/drivers-new";
import DriverDetail from "@/pages/driver-detail";
import Vehicles from "@/pages/vehicles";
import VehiclesNew from "@/pages/vehicles-new";
import VehicleDetail from "@/pages/vehicle-detail";
import Trailers from "@/pages/trailers";
import TrailersNew from "@/pages/trailers-new";
import Companies from "@/pages/companies";
import CompaniesNew from "@/pages/companies-new";
import Tachometer from "@/pages/tachometer";
import Subscriptions from "@/pages/subscriptions";
import AIAssistant from "@/pages/ai-assistant";
import Admin from "@/pages/admin";
import Dispatch from "@/pages/dispatch";
import HOS from "@/pages/hos";
import DVIR from "@/pages/dvir";
import Compliance from "@/pages/compliance";
import Settlements from "@/pages/settlements";
import IFTA from "@/pages/ifta";
import MaintenancePage from "@/pages/maintenance";
import Documents from "@/pages/documents";
import RouteCalculator from "@/pages/route-calculator";
import Customers from "@/pages/customers";
import ShipmentTracking from "@/pages/shipment-tracking";
import Banking from "@/pages/banking";
import Currency from "@/pages/currency";
import SystemStatus from "@/pages/system-status";
import SecurityScanner from "@/pages/security-scanner";
import Tutorial from "@/pages/tutorial";
import Escrow from "@/pages/escrow";
import AdminTest from "@/pages/admin-test";

setAuthTokenGetter(() => localStorage.getItem("biter_token"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

function RoleDashboard() {
  const { user } = useAuth();
  const role = user?.role;
  if (role === "admin")      return <Dashboard />;
  if (role === "dispatcher") return <CarrierDashboard />;
  if (role === "shipper")    return <ShipperDashboard />;
  if (role === "driver")     return <DriverDashboard />;
  return <Dashboard />;
}

function ProtectedRoute({ children, allowedRoles }: { children: React.ReactNode; allowedRoles?: string[] }) {
  const { token, user } = useAuth();
  if (!token) return <Redirect to="/login" />;
  if (allowedRoles && user?.role && !allowedRoles.includes(user.role))
    return <Redirect to="/dashboard" />;
  return <AppLayout>{children}</AppLayout>;
}

function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { token } = useAuth();
  if (token) return <Redirect to="/dashboard" />;
  return <>{children}</>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <MaintenanceOverlay />
      <Switch>
        {/* Public */}
        <Route path="/"><PublicOnlyRoute><Landing /></PublicOnlyRoute></Route>
        <Route path="/login"><PublicOnlyRoute><Login /></PublicOnlyRoute></Route>
        <Route path="/register"><PublicOnlyRoute><Register /></PublicOnlyRoute></Route>

        {/* Dashboard */}
        <Route path="/dashboard"><ProtectedRoute><RoleDashboard /></ProtectedRoute></Route>

        {/* Operations */}
        <Route path="/dispatch"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><Dispatch /></ProtectedRoute></Route>
        <Route path="/loads/new"><ProtectedRoute allowedRoles={["admin","dispatcher","shipper"]}><LoadsNew /></ProtectedRoute></Route>
        <Route path="/loads"><ProtectedRoute><Loads /></ProtectedRoute></Route>
        <Route path="/tracking"><ProtectedRoute><Tracking /></ProtectedRoute></Route>
        <Route path="/documents"><ProtectedRoute allowedRoles={["admin","dispatcher","shipper"]}><Documents /></ProtectedRoute></Route>

        {/* Fleet */}
        <Route path="/drivers/new"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><DriversNew /></ProtectedRoute></Route>
        <Route path="/drivers/:id"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><DriverDetail /></ProtectedRoute></Route>
        <Route path="/drivers"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><Drivers /></ProtectedRoute></Route>
        <Route path="/vehicles/new"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><VehiclesNew /></ProtectedRoute></Route>
        <Route path="/vehicles/:id"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><VehicleDetail /></ProtectedRoute></Route>
        <Route path="/vehicles"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><Vehicles /></ProtectedRoute></Route>
        <Route path="/trailers/new"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><TrailersNew /></ProtectedRoute></Route>
        <Route path="/trailers"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><Trailers /></ProtectedRoute></Route>
        <Route path="/maintenance"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><MaintenancePage /></ProtectedRoute></Route>

        {/* Compliance */}
        <Route path="/compliance"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><Compliance /></ProtectedRoute></Route>
        <Route path="/hos"><ProtectedRoute allowedRoles={["admin","dispatcher","driver"]}><HOS /></ProtectedRoute></Route>
        <Route path="/dvir"><ProtectedRoute allowedRoles={["admin","dispatcher","driver"]}><DVIR /></ProtectedRoute></Route>

        {/* Finance */}
        <Route path="/settlements"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><Settlements /></ProtectedRoute></Route>
        <Route path="/ifta"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><IFTA /></ProtectedRoute></Route>
        <Route path="/banking"><ProtectedRoute><Banking /></ProtectedRoute></Route>
        <Route path="/currency"><ProtectedRoute><Currency /></ProtectedRoute></Route>
        <Route path="/subscriptions"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><Subscriptions /></ProtectedRoute></Route>

        {/* Tools */}
        <Route path="/route-calculator"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><RouteCalculator /></ProtectedRoute></Route>
        <Route path="/shipment-tracking"><ProtectedRoute><ShipmentTracking /></ProtectedRoute></Route>
        <Route path="/customers"><ProtectedRoute allowedRoles={["admin","dispatcher"]}><Customers /></ProtectedRoute></Route>
        <Route path="/ai"><ProtectedRoute><AIAssistant /></ProtectedRoute></Route>
        <Route path="/tachometer"><ProtectedRoute><Tachometer /></ProtectedRoute></Route>
        <Route path="/tutorial"><ProtectedRoute><Tutorial /></ProtectedRoute></Route>

        {/* System */}
        <Route path="/security"><ProtectedRoute allowedRoles={["admin"]}><SecurityScanner /></ProtectedRoute></Route>
        <Route path="/system-status"><ProtectedRoute><SystemStatus /></ProtectedRoute></Route>
        <Route path="/companies/new"><ProtectedRoute allowedRoles={["admin"]}><CompaniesNew /></ProtectedRoute></Route>
        <Route path="/companies"><ProtectedRoute allowedRoles={["admin"]}><Companies /></ProtectedRoute></Route>
        <Route path="/admin"><ProtectedRoute allowedRoles={["admin"]}><Admin /></ProtectedRoute></Route>
        <Route path="/admin-test"><ProtectedRoute allowedRoles={["admin"]}><AdminTest /></ProtectedRoute></Route>

        {/* Finance - Escrow */}
        <Route path="/escrow"><ProtectedRoute><Escrow /></ProtectedRoute></Route>

        <Route><Redirect to="/" /></Route>
      </Switch>
    </QueryClientProvider>
  );
}
