import { lazy, Suspense } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";
import {
  HomeLayout,
  Landing,
  Error
} from "./pages";
const CustomerLayout = lazy(() => import("./pages/customer/customerlayout"));
const CustomerMenu = lazy(() => import("./pages/customer/menu"));
const Restaurants = lazy(() => import("./pages/customer/restaurants"));
const MyReservations = lazy(() => import("./pages/customer/reservations"));

const Menu = lazy(() => import("./pages/dashboard/menu"));
const Edibles = lazy(() => import("./pages/dashboard/edibles"));
const Orders = lazy(() => import("./pages/dashboard/orders"));
const Edible = lazy(() => import("./pages/dashboard/edible"));
const Overview = lazy(() => import("./pages/dashboard/overview"));
const Profile = lazy(() => import("./pages/dashboard/profile"));
const Settings = lazy(() => import("./pages/dashboard/settings"));
const Tables = lazy(() => import("./pages/dashboard/tables"));
const Images = lazy(() => import("./pages/dashboard/images"));
const Dashboard = lazy(() => import("./pages/dashboard/dashboard"));
const DashboardError = lazy(() => import("./pages/dashboard/dashboarderror"));
const Notifications = lazy(() => import("./pages/dashboard/notifications"));
const Reservations = lazy(() => import("./pages/dashboard/reservations"));

import Register, { action as resigterAction } from "./pages/dashboard/register";
import Login, { action as loginAction } from "./pages/dashboard/login";

const router = createBrowserRouter([
  {
    path: "/",
    element: <HomeLayout />,
    errorElement: <Error />,
    children: [
      {
        index: true,
        element: <Landing />,
      },
      {
        path: "/dashboard/login",
        element: <Login />,
        action: loginAction,
      },
      {
        path: "/dashboard/register",
        element: <Register />,
        action: resigterAction,
      }
    ]
  },
  {
    path: "/dashboard",
    errorElement: <DashboardError />,
    children: [
      {
        element: <Dashboard />,
        loader: async () => (await import("./pages/dashboard/dashboard")).loader(),
        children: [
          {
            index: true,
            element: <Overview />,
          },
          {
            path: "profile",
            element: <Profile />,
          },
          {
            path: "menu",
            element: <Menu />,
          },
          {
            path: "edibles",
            element: <Edibles />,
          },
          {
            path: "orders",
            element: <Orders />,
          },
          {
            path: "edible",
            element: <Edible />,
          },
          {
            path: "edible/:id",
            element: <Edible />,
          },
          {
            path: "settings",
            element: <Settings />,
          },
          {
            path: "tables",
            element: <Tables />,
          },
          {
            path: "reservations",
            element: <Reservations />,
          },
          {
            path: "images",
            element: <Images />,
          },
          {
            path: "notifications",
            element: <Notifications />,
          },
        ],
      },
    ],
  },
  {
    path: '/restaurants',
    element: <CustomerLayout />,
    errorElement: <Error />,
    children: [
      {
        index: true,
        element: <Restaurants />
      },
      {
        path: 'menu/:restaurantId/:table',
        element: <CustomerMenu />
      },
      {
        path: 'reservations',
        element: <MyReservations />
      }
    ]
  },
]);

function App() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-cream dark:bg-gray-900" aria-label="در حال بارگذاری" />}>
      <RouterProvider router={router} />
    </Suspense>
  );
}

export default App;
