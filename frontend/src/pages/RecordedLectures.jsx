import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import { FaPlay, FaTrash, FaClock, FaUser, FaTimes, FaCalendar } from "react-icons/fa";
import api from "../services/api";
import Sidebar from "../components/Sidebar";
import Loader from "../components/Loader";

export default function RecordedLectures() {
  const [lectures, setLectures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLecture, setSelectedLecture] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const userRole = localStorage.getItem("role");

  useEffect(() => {
    fetchLectures();
  }, []);

  const fetchLectures = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/api/lectures?classId=class101");
      setLectures(data);
    } catch (error) {
      console.error("Error fetching lectures:", error);
      toast.error("Failed to load lectures");
      // Demo data for fallback
      setLectures([
        {
          _id: "demo1",
          title: "Introduction to Emergency Protocols",
          description: "Learn about emergency evacuation procedures and safety protocols.",
          uploadedByName: "Dr. Sarah Johnson",
          createdAt: new Date().toISOString(),
          videoUrl: "/uploads/demo1.mp4",
          fileSize: 25000000,
        },
        {
          _id: "demo2",
          title: "Online Learning Best Practices",
          description: "Tips and tricks for effective online learning during lockdowns.",
          uploadedByName: "Prof. Michael Chen",
          createdAt: new Date(Date.now() - 86400000).toISOString(),
          videoUrl: "/uploads/demo2.mp4",
          fileSize: 35000000,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this lecture?")) return;

    setDeleting(id);
    try {
      await api.delete(`/api/lectures/${id}`);
      toast.success("Lecture deleted successfully");
      fetchLectures();
    } catch (error) {
      console.error("Error deleting lecture:", error);
      toast.error("Failed to delete lecture");
    } finally {
      setDeleting(null);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-[calc(100vh-56px)] flex">
      <Sidebar />
      <div className="flex-1 p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-7xl mx-auto"
        >
          <div className="mb-6">
            <h1 className="text-2xl font-semibold">Recorded Lectures</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Access all recorded class sessions
            </p>
          </div>

          {loading ? (
            <Loader label="Loading lectures..." />
          ) : lectures.length === 0 ? (
            <div className="text-center py-12 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
              <div className="text-6xl mb-4">🎥</div>
              <h3 className="text-xl font-semibold mb-2">No Lectures Available</h3>
              <p className="text-gray-500 dark:text-gray-400">
                {userRole === "teacher"
                  ? "Upload your first lecture to get started"
                  : "Check back later for new content"}
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {lectures.map((lecture) => (
                <motion.div
                  key={lecture._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* Video Thumbnail */}
                  <div className="relative bg-gradient-to-br from-indigo-500 to-purple-600 h-48 flex items-center justify-center">
                    <FaPlay className="text-6xl text-white opacity-80" />
                    <div className="absolute top-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">
                      {formatFileSize(lecture.fileSize)}
                    </div>
                  </div>

                  {/* Lecture Info */}
                  <div className="p-4">
                    <h3 className="font-semibold text-lg mb-2 line-clamp-2">
                      {lecture.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                      {lecture.description}
                    </p>

                    <div className="space-y-2 text-xs text-gray-500 dark:text-gray-400 mb-4">
                      <div className="flex items-center gap-2">
                        <FaUser className="text-indigo-600" />
                        <span>{lecture.uploadedByName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FaCalendar className="text-indigo-600" />
                        <span>{formatDate(lecture.createdAt)}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedLecture(lecture)}
                        className="flex-1 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2"
                      >
                        <FaPlay /> Watch
                      </button>
                      {userRole === "teacher" && (
                        <button
                          onClick={() => handleDelete(lecture._id)}
                          disabled={deleting === lecture._id}
                          className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors disabled:opacity-50"
                        >
                          {deleting === lecture._id ? "..." : <FaTrash />}
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>

      {/* Video Player Modal */}
      <AnimatePresence>
        {selectedLecture && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedLecture(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-gray-900 rounded-xl overflow-hidden max-w-4xl w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-lg">{selectedLecture.title}</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {selectedLecture.uploadedByName}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedLecture(null)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <FaTimes />
                </button>
              </div>

              <div className="bg-black">
                <video
                  controls
                  autoPlay
                  className="w-full max-h-[70vh]"
                  src={`${import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"}${selectedLecture.videoUrl}`}
                >
                  Your browser does not support the video tag.
                </video>
              </div>

              <div className="p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {selectedLecture.description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
