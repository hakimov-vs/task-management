const express = require("express");
const {
    createTask,
    getProjectTasks,
    updateTask,
    updateTaskStatus,
    deleteTask,
    getProjectProgress
} = require("../controllers/taskController");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/project/:project_id", authenticateToken, getProjectTasks);
router.post("/", authenticateToken, createTask);
router.put("/:id", authenticateToken, updateTask);
router.patch("/:id/status", authenticateToken, updateTaskStatus);
router.delete("/:id", authenticateToken, deleteTask);
router.get("/project/:project_id/progress", authenticateToken, getProjectProgress);
module.exports = router;
