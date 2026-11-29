import { getDashboardStats } from "../services/DashboardModel.js";

const getDashboard = async (req, res) => {
  try {
    const stats = await getDashboardStats();
    return res.status(200).json(stats);
  } catch (err) {
    console.error("Error loading dashboard:", err);
    return res.status(500).json({ message: "Failed to load dashboard" });
  }
};

export { getDashboard };
