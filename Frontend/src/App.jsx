import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import WriterPosts from "./pages/WriterPosts";
import Navbar from "./components/Navbar";
import CreateStory from "./pages/CreateStory";
import StoryDetails from "./pages/StoryDetails";
import EditStory from "./pages/EditStory";
import PublicProfile from "./pages/PublicProfile";
import ProducerPosts from "./pages/ProducerPosts";
import CreateProducerPost from "./pages/CreateProducerPost";
import RoleRoute from "./components/RoleRoute";
import ProducerPostDetails from "./pages/ProducerPostDetails";
import EditProducerPost from "./pages/EditProducerPost";
import DirectorPosts from "./pages/DirectorPosts";
import CreateDirectorPost from "./pages/CreateDirectorPost";
import DirectorPostDetails from "./pages/DirectorPostDetails";
import EditDirectorPost from "./pages/EditDirectorPost";
import Feed from "./pages/Feed";
import Chat from "./pages/Chat";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/profile" element={<Profile />} />

        <Route
          path="/create-story"
          element={
            <RoleRoute role="Writer">
              <CreateStory />
            </RoleRoute>
          }
        />

        <Route
          path="/writer-post/:storyId/edit"
          element={
            <RoleRoute role="Writer">
              <EditStory />
            </RoleRoute>
          }
        />

        <Route
          path="/create-producer-post"
          element={
            <RoleRoute role="Producer">
              <CreateProducerPost />
            </RoleRoute>
          }
        />

        <Route path="/writer-post/:storyId" element={<StoryDetails />} />

        <Route path="/writer-posts" element={<WriterPosts />} />

        <Route path="/user/:userId" element={<PublicProfile />} />

        <Route path="/producer-posts" element={<ProducerPosts />} />
        <Route path="/feed" element={<Feed />} />

        <Route
          path="/producer-post/:producerPostId"
          element={<ProducerPostDetails />}
        />
        <Route path="/producer-post/:id/edit" element={<EditProducerPost />} />
        <Route path="/director-posts" element={<DirectorPosts />} />
        <Route
          path="/create-director-post"
          element={
            <RoleRoute role="Director">
              <CreateDirectorPost />
            </RoleRoute>
          }
        />
        <Route
          path="/director-post/:directorPostId"
          element={<DirectorPostDetails />}
        />
        <Route
          path="/director-post/:directorPostId/edit"
          element={
            <RoleRoute role="Director">
              <EditDirectorPost />
            </RoleRoute>
          }
        />
        <Route path="/chat/:userId" element={<Chat />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
