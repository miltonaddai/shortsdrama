import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import AppLayout from "@/components/layout/AppLayout"
import HomePage from "@/pages/HomePage"
import LandingPage from "@/pages/LandingPage"
import SeriesDetailPage from "@/pages/SeriesDetailPage"
import WatchPage from "@/pages/WatchPage"
import ForYouPage from "@/pages/ForYouPage"
import AdminPage from "@/pages/AdminPage"
import CreatorPage from "@/pages/CreatorPage"
import { BrowsePage, ContinuePage, LibraryPage } from "@/pages/LibraryPages"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route index element={<LandingPage />} />
        <Route element={<AppLayout />}>
          <Route path="home" element={<HomePage />} />
          <Route path="browse" element={<BrowsePage />} />
          <Route path="for-you" element={<ForYouPage />} />
          <Route path="series/:id" element={<SeriesDetailPage />} />
          <Route path="watch/:id" element={<WatchPage />} />
          <Route path="watch/:id/:episode" element={<WatchPage />} />
          <Route path="continue" element={<ContinuePage />} />
          <Route path="library" element={<LibraryPage />} />
          <Route path="creator" element={<CreatorPage />} />
          <Route path="admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
